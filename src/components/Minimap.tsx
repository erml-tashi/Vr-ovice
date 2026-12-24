import React, { useEffect, useRef } from 'react';
import type { MinimapData } from '../game/types';

interface MinimapProps {
  data: MinimapData | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  quests: { x: number; z: number; label?: string; kind: 'mia' | 'gift' | 'dinner'; done: boolean }[];
  onOpenMap?: () => void;
}

export const Minimap: React.FC<MinimapProps> = ({
  data,
  playerX,
  playerZ,
  playerYaw,
  quests,
  onOpenMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const questKey = quests
    .map((q) => `${q.kind}:${q.done ? 1 : 0}:${Math.round(q.x)}:${Math.round(q.z)}`)
    .join('|');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const pad = 4;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#152238';
    ctx.fillRect(0, 0, w, h);

    const toX = (wx: number) => ((wx + data.halfWidth) / (data.halfWidth * 2)) * (w - pad * 2) + pad;
    const toY = (wz: number) => ((wz + data.halfDepth) / (data.halfDepth * 2)) * (h - pad * 2) + pad;

    // Parks, woods, lawns, vineyard (draw big parks first, vineyard/woods on top)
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
        ctx.fillStyle = 'rgba(136, 120, 72, 0.56)';
      } else if (park.kind === 'wood') {
        ctx.fillStyle = 'rgba(32, 74, 56, 0.62)';
      } else if (park.kind === 'grass') {
        ctx.fillStyle = 'rgba(54, 102, 82, 0.34)';
      } else {
        ctx.fillStyle = 'rgba(46, 98, 76, 0.48)';
      }
      ctx.fill();
    }

    // Real Botič stream
    if (data.waterways.length > 0) {
      ctx.strokeStyle = 'rgba(78, 138, 198, 0.78)';
      ctx.lineWidth = 1.6;
      for (const seg of data.waterways) {
        if (seg.length < 2) continue;
        ctx.beginPath();
        seg.forEach((p, i) => {
          if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
          else ctx.lineTo(toX(p.x), toY(p.z));
        });
        ctx.stroke();
      }
    }

    // Roads by hierarchy
    for (const r of data.roads) {
      if (r.points.length < 2) continue;
      ctx.beginPath();
      r.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      if (r.kind === 'main') {
        ctx.strokeStyle = 'rgba(210, 222, 238, 0.58)';
        ctx.lineWidth = 1.6;
      } else if (r.kind === 'park') {
        ctx.strokeStyle = 'rgba(176, 194, 186, 0.25)';
        ctx.lineWidth = 0.6;
      } else {
        ctx.strokeStyle = 'rgba(182, 198, 224, 0.38)';
        ctx.lineWidth = 1.0;
      }
      ctx.stroke();
    }

    // Real 615 OSM building footprints
    for (const b of data.buildings) {
      if (b.polygon.length < 3) continue;
      ctx.beginPath();
      b.polygon.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p.x), toY(p.z));
        else ctx.lineTo(toX(p.x), toY(p.z));
      });
      ctx.closePath();
      if (b.kind === 'villa' || b.kind === 'landmark' || b.kind === 'pavilion') {
        ctx.fillStyle = 'rgba(214, 168, 108, 0.88)';
      } else {
        ctx.fillStyle = 'rgba(130, 146, 174, 0.72)';
      }
      ctx.fill();
    }

    // Subtle real mapped tree dots
    if (data.trees.length > 0) {
      ctx.fillStyle = 'rgba(30, 82, 56, 0.72)';
      for (const t of data.trees) {
        ctx.beginPath();
        ctx.arc(toX(t.x), toY(t.z), 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Quests
    for (const q of quests) {
      const qx = toX(q.x);
      const qy = toY(q.z);
      ctx.beginPath();
      if (q.kind === 'dinner') {
        ctx.fillStyle = q.done ? '#ffe680' : '#ffd86e';
        ctx.arc(qx, qy, 4.2, 0, Math.PI * 2);
      } else if (q.kind === 'gift') {
        ctx.fillStyle = q.done ? 'rgba(200,200,200,0.38)' : '#e04f4f';
        ctx.arc(qx, qy, 2.9, 0, Math.PI * 2);
      } else {
        ctx.fillStyle = q.done ? 'rgba(200,200,200,0.38)' : '#f28c38';
        ctx.arc(qx, qy, 3.2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.strokeStyle = '#0f1829';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, questKey]);

  if (!data) return null;

  const w = 152;
  const h = 112;
  const pad = 4;
  const pxPct = ((((playerX + data.halfWidth) / (data.halfWidth * 2)) * (w - pad * 2) + pad) / w) * 100;
  const pyPct = ((((playerZ + data.halfDepth) / (data.halfDepth * 2)) * (h - pad * 2) + pad) / h) * 100;
  const rotDeg = ((Math.PI - playerYaw) * 180) / Math.PI;

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Otevřít celou mapu"
      title="Otevřít celou mapu (Tab)"
      onClick={(e) => {
        e.currentTarget.blur();
        onOpenMap?.();
      }}
      className="group relative overflow-hidden rounded-lg pointer-events-auto cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
      style={{
        width: 152,
        height: 112,
        border: '1px solid rgba(233, 185, 86, 0.45)',
        boxShadow: '0 8px 22px rgba(6, 10, 20, 0.48)',
      }}
    >
      <canvas ref={canvasRef} width={152} height={112} className="block w-full h-full" />
      {/* Enlarged (+60%) blinking player icon */}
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
            width: 18,
            height: 18,
            border: '2px solid #ffd970',
          }}
        />
        <svg
          width="24"
          height="24"
          viewBox="-12 -12 24 24"
          className="player-marker-blink absolute"
          style={{
            left: -12,
            top: -12,
            transform: `rotate(${rotDeg}deg)`,
          }}
        >
          <polygon
            points="0,-8.8 6.4,6.4 0,2.88 -6.4,6.4"
            fill="#fff5dc"
            stroke="#142036"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-semibold tracking-wide text-[#f7f0e2] opacity-85 group-hover:opacity-100"
        style={{ backgroundColor: 'rgba(12, 20, 36, 0.82)' }}
      >
        Mapa
      </span>
    </button>
  );
};
