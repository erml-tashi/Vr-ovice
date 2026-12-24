import React, { useEffect, useRef } from 'react';
import { MAP_SCALE } from '../game/geo';
import { getElevationMeters } from '../game/terrain';
import type { MapSource, MinimapData } from '../game/types';

interface FullMapModalProps {
  data: MinimapData | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  elevationMeters: number;
  mapSource: MapSource;
  quests: { x: number; z: number; label: string; kind: 'mia' | 'gift' | 'dinner'; done: boolean }[];
  onClose: () => void;
}

// Real Prague 2 / Vršovice DEM elevation range: ~200 m (Botič) to ~272 m (Vinohrady ridge)
const CONTOUR_LEVELS = [205, 210, 215, 220, 225, 230, 235, 240, 245, 250, 255, 260, 265, 270];

function lerpEdge(
  x1: number,
  y1: number,
  v1: number,
  x2: number,
  y2: number,
  v2: number,
  level: number,
): [number, number] {
  const denom = v2 - v1;
  const t = Math.abs(denom) < 1e-6 ? 0.5 : Math.max(0, Math.min(1, (level - v1) / denom));
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
}

function drawContours(
  ctx: CanvasRenderingContext2D,
  data: MinimapData,
  toX: (wx: number) => number,
  toY: (wz: number) => number,
  w: number,
  h: number,
): void {
  const cols = 64;
  const rows = 48;
  const grid = new Float32Array((cols + 1) * (rows + 1));
  const cellW = w / cols;

  for (let r = 0; r <= rows; r++) {
    const wz = -data.halfDepth + (r / rows) * data.halfDepth * 2;
    for (let c = 0; c <= cols; c++) {
      const wx = -data.halfWidth + (c / cols) * data.halfWidth * 2;
      grid[r * (cols + 1) + c] = getElevationMeters(wx, wz);
    }
  }

  // Real hillshade relief across 200 m -> 272 m
  for (let r = 0; r < rows; r++) {
    const wz0 = -data.halfDepth + (r / rows) * data.halfDepth * 2;
    const wz1 = -data.halfDepth + ((r + 1) / rows) * data.halfDepth * 2;
    const py0 = toY(wz0);
    const py1 = toY(wz1);
    for (let c = 0; c < cols; c++) {
      const v00 = grid[r * (cols + 1) + c];
      const v10 = grid[r * (cols + 1) + c + 1];
      const v01 = grid[(r + 1) * (cols + 1) + c];
      const v11 = grid[(r + 1) * (cols + 1) + c + 1];
      const avg = (v00 + v10 + v01 + v11) * 0.25;
      const t = Math.max(0, Math.min(1, (avg - 200) / 72));
      const slopeX = v10 - v00 + (v11 - v01);
      const slopeZ = v01 - v00 + (v11 - v10);
      const shade = Math.max(-0.08, Math.min(0.08, -slopeX * 0.015 + slopeZ * 0.018));
      const lum = Math.max(0, Math.min(1, t + shade));
      const rr = Math.round(16 + lum * 22);
      const gg = Math.round(28 + lum * 26);
      const bb = Math.round(48 + lum * 32);
      const wx0 = -data.halfWidth + (c / cols) * data.halfWidth * 2;
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      ctx.fillRect(Math.floor(toX(wx0)), Math.floor(py0), Math.ceil(cellW + 1), Math.ceil(Math.abs(py1 - py0) + 1));
    }
  }

  // Marching-squares contour lines every 5 m
  for (const level of CONTOUR_LEVELS) {
    const isMajor = level % 10 === 0;
    ctx.beginPath();
    ctx.strokeStyle = isMajor ? 'rgba(233, 185, 86, 0.26)' : 'rgba(182, 206, 236, 0.13)';
    ctx.lineWidth = isMajor ? 1.15 : 0.65;

    let labelPlaced = false;
    let labelX = 0;
    let labelY = 0;

    for (let r = 0; r < rows; r++) {
      const wz0 = -data.halfDepth + (r / rows) * data.halfDepth * 2;
      const wz1 = -data.halfDepth + ((r + 1) / rows) * data.halfDepth * 2;
      const y0 = toY(wz0);
      const y1 = toY(wz1);

      for (let c = 0; c < cols; c++) {
        const wx0 = -data.halfWidth + (c / cols) * data.halfWidth * 2;
        const wx1 = -data.halfWidth + ((c + 1) / cols) * data.halfWidth * 2;
        const x0 = toX(wx0);
        const x1 = toX(wx1);

        const tl = grid[r * (cols + 1) + c];
        const tr = grid[r * (cols + 1) + c + 1];
        const br = grid[(r + 1) * (cols + 1) + c + 1];
        const bl = grid[(r + 1) * (cols + 1) + c];

        const mask =
          (tl >= level ? 8 : 0) |
          (tr >= level ? 4 : 0) |
          (br >= level ? 2 : 0) |
          (bl >= level ? 1 : 0);

        if (mask === 0 || mask === 15) continue;

        const pts: [number, number][] = [];
        if ((tl >= level) !== (tr >= level)) pts.push(lerpEdge(x0, y0, tl, x1, y0, tr, level));
        if ((tr >= level) !== (br >= level)) pts.push(lerpEdge(x1, y0, tr, x1, y1, br, level));
        if ((br >= level) !== (bl >= level)) pts.push(lerpEdge(x1, y1, br, x0, y1, bl, level));
        if ((bl >= level) !== (tl >= level)) pts.push(lerpEdge(x0, y1, bl, x0, y0, tl, level));

        if (pts.length >= 2) {
          ctx.moveTo(pts[0][0], pts[0][1]);
          ctx.lineTo(pts[1][0], pts[1][1]);
          if (pts.length === 4) {
            ctx.moveTo(pts[2][0], pts[2][1]);
            ctx.lineTo(pts[3][0], pts[3][1]);
          }
          if (!labelPlaced && isMajor && level % 20 === 0 && c > 6 && c < cols - 12 && r > 6 && r < rows - 8) {
            labelPlaced = true;
            labelX = pts[0][0];
            labelY = pts[0][1];
          }
        }
      }
    }
    ctx.stroke();

    if (labelPlaced && isMajor) {
      ctx.save();
      ctx.font = '600 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(12, 20, 36, 0.9)';
      const txt = `${level} m`;
      ctx.strokeText(txt, labelX, labelY);
      ctx.fillStyle = 'rgba(241, 204, 120, 0.86)';
      ctx.fillText(txt, labelX, labelY);
      ctx.restore();
    }
  }
}

export const FullMapModal: React.FC<FullMapModalProps> = ({
  data,
  playerX,
  playerZ,
  playerYaw,
  elevationMeters,
  mapSource,
  quests,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const logicalW = 780;
    const logicalH = 540;
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = 16;
    const toX = (wx: number) => ((wx + data.halfWidth) / (data.halfWidth * 2)) * (logicalW - pad * 2) + pad;
    const toY = (wz: number) => ((wz + data.halfDepth) / (data.halfDepth * 2)) * (logicalH - pad * 2) + pad;

    // Clip everything inside the exact requested map frame
    ctx.save();
    ctx.fillStyle = '#0e1828';
    ctx.fillRect(0, 0, logicalW, logicalH);
    ctx.beginPath();
    ctx.rect(pad, pad, logicalW - pad * 2, logicalH - pad * 2);
    ctx.clip();

    // 1. Real DEM hillshade + 5 m contour lines (200 m -> 272 m n. m.)
    drawContours(ctx, data, toX, toY, logicalW, logicalH);

    // 2. Real OSM parks, lawns, woodlands & Grébovka vineyard (sorted bottom-to-top)
    const order = (k?: string) => (k === 'park' ? 0 : k === 'grass' ? 1 : k === 'wood' ? 2 : 3);
    const sortedParks = data.parks.slice().sort((a, b) => order(a.kind) - order(b.kind));
    for (const park of sortedParks) {
      if (park.polygon.length < 3) continue;
      ctx.beginPath();
      park.polygon.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      ctx.closePath();
      if (park.kind === 'vineyard') {
        ctx.fillStyle = 'rgba(138, 120, 72, 0.48)';
        ctx.strokeStyle = 'rgba(224, 194, 118, 0.65)';
        ctx.lineWidth = 1.1;
        ctx.fill();
        ctx.stroke();

        // Diagonal grape-row hatch inside the real OSM vineyard polygon
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = 'rgba(226, 196, 120, 0.34)';
        ctx.lineWidth = 1.0;
        for (let x = -200; x < logicalW + 200; x += 8) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + 120, logicalH);
          ctx.stroke();
        }
        ctx.restore();
      } else if (park.kind === 'wood') {
        ctx.fillStyle = 'rgba(30, 76, 56, 0.56)';
        ctx.strokeStyle = 'rgba(92, 152, 116, 0.25)';
        ctx.lineWidth = 0.7;
        ctx.fill();
        ctx.stroke();
      } else if (park.kind === 'grass') {
        ctx.fillStyle = 'rgba(52, 108, 84, 0.32)';
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(46, 102, 78, 0.42)';
        ctx.strokeStyle = 'rgba(110, 174, 136, 0.35)';
        ctx.lineWidth = 0.9;
        ctx.fill();
        ctx.stroke();
      }
    }

    // 3. Real Botič stream
    if (data.waterways.length > 0) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(18, 42, 72, 0.85)';
      ctx.lineWidth = 6.2;
      for (const seg of data.waterways) {
        if (seg.length < 2) continue;
        ctx.beginPath();
        seg.forEach((p, i) => {
          if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
          else ctx.lineTo(toX(p.x), toY(p.z));
        });
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(84, 148, 212, 0.82)';
      ctx.lineWidth = 3.8;
      for (const seg of data.waterways) {
        if (seg.length < 2) continue;
        ctx.beginPath();
        seg.forEach((p, i) => {
          if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
          else ctx.lineTo(toX(p.x), toY(p.z));
        });
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. All 736 real OpenStreetMap streets & park paths by hierarchy
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Pass 1: dark casing for primary & street roads
    for (const r of data.roads) {
      if (r.points.length < 2 || r.kind === 'park') continue;
      ctx.beginPath();
      r.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      ctx.strokeStyle = 'rgba(12, 19, 32, 0.82)';
      ctx.lineWidth = r.kind === 'main' ? 6.2 : 3.8;
      ctx.stroke();
    }
    // Pass 2: inner road fill
    for (const r of data.roads) {
      if (r.points.length < 2) continue;
      ctx.beginPath();
      r.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      if (r.kind === 'main') {
        ctx.strokeStyle = 'rgba(218, 228, 242, 0.68)';
        ctx.lineWidth = 4.0;
        ctx.setLineDash([]);
      } else if (r.kind === 'park') {
        ctx.strokeStyle = 'rgba(202, 212, 198, 0.36)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([2.5, 2.5]);
      } else {
        ctx.strokeStyle = 'rgba(182, 198, 224, 0.50)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([]);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 5. All 615 real OpenStreetMap building polygons (L/U/courtyard/diagonal footprints)
    for (const b of data.buildings) {
      if (b.polygon.length < 3) continue;
      ctx.beginPath();
      b.polygon.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      ctx.closePath();
      if (b.kind === 'villa' || b.kind === 'landmark' || b.kind === 'pavilion') {
        ctx.fillStyle = '#cf9652';
        ctx.strokeStyle = '#ffe5a3';
        ctx.lineWidth = 1.0;
      } else {
        ctx.fillStyle = '#7385a2';
        ctx.strokeStyle = 'rgba(214, 226, 244, 0.55)';
        ctx.lineWidth = 0.55;
      }
      ctx.fill();
      ctx.stroke();
    }

    // 6. Real OSM trees + tree rows + woodland trees
    if (data.trees.length > 0) {
      for (const t of data.trees) {
        const tx = toX(t.x);
        const ty = toY(t.z);
        ctx.beginPath();
        ctx.fillStyle = 'rgba(24, 72, 48, 0.85)';
        ctx.arc(tx, ty, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = 'rgba(128, 190, 148, 0.38)';
        ctx.arc(tx - 0.5, ty - 0.5, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. Real street names
    if (data.streetLabels.length > 0) {
      ctx.save();
      ctx.font = 'italic 600 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const st of data.streetLabels) {
        const sx = toX(st.x);
        const sy = toY(st.z);
        ctx.lineWidth = 2.8;
        ctx.strokeStyle = 'rgba(10, 16, 28, 0.88)';
        ctx.strokeText(st.label, sx, sy);
        ctx.fillStyle = 'rgba(202, 220, 244, 0.88)';
        ctx.fillText(st.label, sx, sy);
      }
      ctx.restore();
    }

    // 8. Quest markers
    for (const q of quests) {
      const qx = toX(q.x);
      const qy = toY(q.z);
      ctx.save();
      ctx.translate(qx, qy);
      ctx.strokeStyle = '#0e1726';
      ctx.lineWidth = 1.8;

      if (q.kind === 'dinner') {
        ctx.fillStyle = '#ffe37a';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? 11.0 : 4.8;
          const ang = (i * Math.PI) / 4 - Math.PI / 2;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (q.kind === 'gift') {
        ctx.fillStyle = q.done ? 'rgba(170, 185, 200, 0.5)' : '#dc474a';
        ctx.fillRect(-5.8, -5.8, 11.6, 11.6);
        ctx.strokeRect(-5.8, -5.8, 11.6, 11.6);
        if (!q.done) {
          ctx.fillStyle = '#f5cb66';
          ctx.fillRect(-1.4, -5.8, 2.8, 11.6);
          ctx.fillRect(-5.8, -1.4, 11.6, 2.8);
        }
      } else {
        ctx.fillStyle = q.done ? 'rgba(170, 185, 200, 0.5)' : '#f28c38';
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (!q.done) {
          ctx.fillStyle = '#fff3de';
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 9. Real landmark labels (smartly offset so zero overlap with quests or buildings)
    ctx.save();
    ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const lm of data.landmarks) {
      let lx = toX(lm.x);
      let ly = toY(lm.z) - 13;
      if (lm.label.includes('altán')) ly = toY(lm.z) + 17;
      else if (lm.label.includes('Pavilon')) {
        ly = toY(lm.z) - 18;
        lx = toX(lm.x) - 14;
      } else if (lm.label.includes('Rangherka')) ly = toY(lm.z) - 12;
      else if (lm.label.includes('Mikuláš')) {
        ly = toY(lm.z) - 15;
        lx = toX(lm.x) - 10;
      } else if (lm.label.includes('Vršovické')) {
        ly = toY(lm.z) + 18;
        lx = toX(lm.x) + 16;
      } else if (lm.label.includes('Heroldovy')) ly = toY(lm.z) - 12;
      else if (lm.label.includes('Husův')) ly = toY(lm.z) + 16;

      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(10, 16, 28, 0.94)';
      ctx.strokeText(lm.label, lx, ly);
      ctx.fillStyle = '#f8f1e1';
      ctx.fillText(lm.label, lx, ly);
    }
    ctx.restore();

    ctx.restore(); // end map frame clip

    // Map border frame
    ctx.strokeStyle = 'rgba(233, 185, 86, 0.36)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(pad, pad, logicalW - pad * 2, logicalH - pad * 2);

    // 11. Compass rose (North)
    ctx.save();
    ctx.translate(logicalW - 42, 42);
    ctx.fillStyle = 'rgba(14, 24, 42, 0.85)';
    ctx.strokeStyle = 'rgba(233, 185, 86, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd86e';
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(4.5, 2);
    ctx.lineTo(0, -1);
    ctx.lineTo(-4.5, 2);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 9px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f7f0e2';
    ctx.fillText('S', 0, 12);
    ctx.restore();

    // 12. TRUE metric scale bar (100 real meters = 100 * MAP_SCALE scene units)
    const sceneUnitsFor100m = 100 * MAP_SCALE;
    const barPx = (sceneUnitsFor100m / (data.halfWidth * 2)) * (logicalW - pad * 2);
    const barX = pad + 14;
    const barY = logicalH - pad - 14;
    ctx.save();
    ctx.strokeStyle = '#f7f0e2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barX, barY - 4);
    ctx.lineTo(barX, barY);
    ctx.lineTo(barX + barPx, barY);
    ctx.lineTo(barX + barPx, barY - 4);
    ctx.stroke();
    ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(10, 16, 28, 0.9)';
    ctx.strokeText('100 m', barX + barPx * 0.5, barY - 9);
    ctx.fillStyle = '#f7f0e2';
    ctx.fillText('100 m', barX + barPx * 0.5, barY - 9);
    ctx.restore();
  }, [data, playerX, playerZ, playerYaw, quests]);

  const sourceLabel =
    mapSource === 'osm' || mapSource === 'osm-cache'
      ? 'OpenStreetMap · Copernicus DEM'
      : 'OpenStreetMap';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-2.5 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 16, 28, 0.78)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mapa Grébovky a Vršovic"
        className="w-full max-w-4xl max-h-[94vh] flex flex-col rounded-xl overflow-hidden"
        style={{
          backgroundColor: '#152238',
          border: '1.5px solid rgba(233, 185, 86, 0.58)',
          boxShadow: '0 22px 58px rgba(4, 7, 14, 0.72)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 border-b border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-xl font-bold text-[#f8f1e1] leading-tight">
              Grébovka &amp; Vršovice
            </h2>
            <p className="text-[11px] sm:text-xs text-[#c7d6ec] leading-tight mt-0.5">
              {sourceLabel} · <span className="text-[#f1cc78] font-semibold tabular-nums">{elevationMeters} m n. m.</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavřít mapu"
            className="px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer hover:brightness-110 active:scale-95 shrink-0 whitespace-nowrap"
            style={{
              backgroundColor: '#b53235',
              color: '#fff8ea',
              border: '1px solid #f0c66c',
            }}
          >
            <span className="sm:hidden">Zavřít</span>
            <span className="hidden sm:inline">Zavřít mapu</span>
          </button>
        </div>

        {/* Map Canvas */}
        <div className="p-2.5 sm:p-3 bg-[#101b2e] flex-1 min-h-0 flex items-center justify-center">
          <div
            className="relative w-full h-auto max-h-[64vh] max-w-[calc(64vh*780/540)] rounded-lg overflow-hidden"
            style={{
              border: '1px solid rgba(233, 185, 86, 0.3)',
              aspectRatio: '780 / 540',
            }}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full block"
              style={{
                objectFit: 'contain',
              }}
            />
            {data && (() => {
              const logicalW = 780;
              const logicalH = 540;
              const pad = 16;
              const pxPct = ((((playerX + data.halfWidth) / (data.halfWidth * 2)) * (logicalW - pad * 2) + pad) / logicalW) * 100;
              const pyPct = ((((playerZ + data.halfDepth) / (data.halfDepth * 2)) * (logicalH - pad * 2) + pad) / logicalH) * 100;
              const rotDeg = ((Math.PI - playerYaw) * 180) / Math.PI;
              return (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute"
                  style={{
                    left: `${pxPct}%`,
                    top: `${pyPct}%`,
                    width: 0,
                    height: 0,
                  }}
                >
                  <span
                    className="player-marker-ring absolute rounded-full"
                    style={{
                      width: 34,
                      height: 34,
                      border: '2.5px solid #ffd970',
                    }}
                  />
                  <svg
                    width="96"
                    height="96"
                    viewBox="-48 -48 96 96"
                    className="player-marker-blink absolute"
                    style={{
                      left: -48,
                      top: -48,
                      transform: `rotate(${rotDeg}deg)`,
                    }}
                  >
                    {/* Facing cone (1.6x) */}
                    <path
                      d="M 0 0 L -14.6 -38.9 A 41.6 41.6 0 0 1 14.6 -38.9 Z"
                      fill="rgba(255, 238, 178, 0.28)"
                    />
                    {/* Player chevron (1.6x) */}
                    <polygon
                      points="0,-16.8 12,12 0,5.6 -12,12"
                      fill="#fff5dc"
                      stroke="#0f1829"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              );
            })()}
          </div>
        </div>

        {/* Legend */}
        <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[11px] sm:text-xs text-[#d6e1f2]">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-2.5 rounded-[2px] bg-[#7385a2] border border-[#d6e2f4]/60" />
            Budovy ({data?.buildings.length ?? 0})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-2.5 rounded-[2px] bg-[#cf9652] border border-[#ffe5a3]" />
            Památky
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-2.5 rounded-[2px] bg-[#2e664e] border border-[#6eae88]" />
            Park
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-2.5 rounded-[2px] bg-[#1e4c38] border border-[#5c9874]" />
            Les / stromy
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-2.5 rounded-[2px] bg-[#8a7848] border border-[#e0c276]" />
            Vinice
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-3 h-1 rounded bg-[#5494d4]" />
            Botič
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 bg-[#dc474a] border border-[#f5cb66]" />
            Balíček
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#f28c38] border border-[#fff3de]" />
            Mia
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ffe37a] border border-[#0e1726]" />
            Večeře
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#f1cc78]">
            Vrstevnice 5 m
          </span>
        </div>
      </div>
    </div>
  );
};
