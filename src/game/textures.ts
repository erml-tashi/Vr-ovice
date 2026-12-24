import * as THREE from 'three';

export interface ProceduralTextureSet {
  facades: THREE.CanvasTexture[];
  facadeEmissive: THREE.CanvasTexture[];
  snowGround: THREE.CanvasTexture;
  snowBump: THREE.CanvasTexture;
  roadAlbedo: THREE.CanvasTexture;
  parkPath: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  waterAlbedo: THREE.CanvasTexture;
  warmGlow: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  skyGradient: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function hash(n: number): number {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
}

/** Generate rich Prague / Vinohrady / Vršovice apartment facade textures with pilasters, pediments & warm evening windows. */
function createFacadeTexture(
  baseColor: string,
  trimColor: string,
  groundColor: string,
  seed: number,
  maxAnisotropy: number,
  style: 'classic' | 'modernist' | 'timber' | 'glass' | 'panel' | 'church' = 'classic',
): { albedo: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const [canvas, ctx] = makeCanvas(256, 256);
  const [emCanvas, emCtx] = makeCanvas(256, 256);

  // Emissive mask starts pure black so plaster/stone stays shaded by blue-hour lighting
  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, 256, 256);

  // Plaster / timber base
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  if (style === 'timber') {
    // Natural carved wood planks & framing beams for Viniční altán
    for (let y = 0; y < 256; y += 12) {
      ctx.fillStyle = y % 24 === 0 ? 'rgba(42, 24, 12, 0.24)' : 'rgba(182, 134, 88, 0.14)';
      ctx.fillRect(0, y, 256, 2);
    }
    // Stone plinth ground base
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, 198, 256, 58);

    // Timber posts & beams
    ctx.fillStyle = trimColor;
    for (let x = 0; x <= 256; x += 64) {
      ctx.fillRect(x - 4, 0, 8, 200);
    }
    ctx.fillRect(0, 0, 256, 12);
    ctx.fillRect(0, 102, 256, 9);
    ctx.fillRect(0, 194, 256, 9);
    // Decorative X-brace railing
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 4;
    for (let c = 0; c < 4; c++) {
      const bx = c * 64 + 6;
      ctx.beginPath();
      ctx.moveTo(bx, 108);
      ctx.lineTo(bx + 52, 152);
      ctx.moveTo(bx + 52, 108);
      ctx.lineTo(bx, 152);
      ctx.stroke();
    }

    // Large warm glowing panoramic pavilion windows
    for (let c = 0; c < 4; c++) {
      const wx = c * 64 + 10;
      const wg = ctx.createLinearGradient(wx, 20, wx, 96);
      wg.addColorStop(0, '#ffe9b2');
      wg.addColorStop(1, '#dc943d');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, 20, 44, 76);
      emCtx.fillStyle = wg;
      emCtx.fillRect(wx, 20, 44, 76);
      ctx.fillStyle = '#472c18';
      ctx.fillRect(wx + 21, 20, 2.5, 76);
      ctx.fillRect(wx, 54, 44, 2.5);
      emCtx.fillStyle = '#000000';
      emCtx.fillRect(wx + 21, 20, 2.5, 76);
      emCtx.fillRect(wx, 54, 44, 2.5);

      // Lower terrace warm glow windows
      const lg = ctx.createLinearGradient(wx, 118, wx, 186);
      lg.addColorStop(0, '#ffd890');
      lg.addColorStop(1, '#ba722d');
      ctx.fillStyle = lg;
      ctx.fillRect(wx + 4, 118, 36, 68);
      emCtx.fillStyle = lg;
      emCtx.fillRect(wx + 4, 118, 36, 68);
    }
    // Snow dusting on eaves
    ctx.fillStyle = 'rgba(226, 236, 250, 0.78)';
    ctx.fillRect(0, 0, 256, 4);
    ctx.fillRect(0, 100, 256, 3);
  } else if (style === 'glass') {
    // Sleek modern commercial/office curtain wall with aluminum mullions & glowing office bands
    ctx.fillStyle = '#24354c';
    ctx.fillRect(0, 0, 256, 256);
    const bandRows = [14, 72, 130, 188];
    for (let r = 0; r < bandRows.length; r++) {
      const y = bandRows[r];
      const h = r === 3 ? 58 : 42;
      for (let c = 0; c < 4; c++) {
        const x = c * 64 + 4;
        const w = 56;
        const lit = hash(seed * 9.3 + r * 5.7 + c * 3.1) > 0.36;
        if (lit) {
          const g = ctx.createLinearGradient(x, y, x, y + h);
          g.addColorStop(0, '#cfe8ff');
          g.addColorStop(0.35, '#ffe5a8');
          g.addColorStop(1, '#d99a4a');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, w, h);
          emCtx.fillStyle = g;
          emCtx.fillRect(x, y, w, h);
        } else {
          const g = ctx.createLinearGradient(x, y, x + w, y + h);
          g.addColorStop(0, '#2c4668');
          g.addColorStop(1, '#1a2a42');
          ctx.fillStyle = g;
          ctx.fillRect(x, y, w, h);
        }
        // Subtle vertical glass reflection streak
        ctx.fillStyle = 'rgba(180, 218, 255, 0.14)';
        ctx.fillRect(x + 8, y, 8, h);
      }
      // Horizontal spandrel beam
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, y - 6, 256, 6);
      emCtx.fillStyle = '#000000';
      emCtx.fillRect(0, y - 6, 256, 6);
    }
    // Vertical brushed aluminum mullions
    ctx.fillStyle = trimColor;
    emCtx.fillStyle = '#000000';
    for (let x = 0; x <= 256; x += 64) {
      ctx.fillRect(x - 2, 0, 4, 256);
      emCtx.fillRect(x - 2, 0, 4, 256);
    }
  } else if (style === 'panel') {
    // Classic Prague panelák: rhythmic concrete slab grid, recessed loggia strips & cozy evening windows
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    // Panel seam lines
    ctx.fillStyle = 'rgba(28, 34, 46, 0.22)';
    for (let y = 0; y < 256; y += 52) ctx.fillRect(0, y, 256, 2);
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 2, 256);
    // Subtle weathering per panel
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        const shade = (hash(seed + r * 7 + c * 13) - 0.5) * 0.08;
        ctx.fillStyle = shade > 0 ? `rgba(255,255,255,${shade})` : `rgba(18,22,32,${-shade})`;
        ctx.fillRect(c * 64 + 2, r * 52 + 2, 60, 48);
      }
    }
    // Ground band
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, 208, 256, 48);
    // Windows + occasional balcony rail
    for (let r = 0; r < 4; r++) {
      const y = r * 52 + 12;
      for (let c = 0; c < 4; c++) {
        const x = c * 64 + 14;
        const w = 36;
        const h = 26;
        const isBalcony = c === 1 || c === 2;
        if (isBalcony) {
          ctx.fillStyle = trimColor;
          ctx.fillRect(x - 6, y + 16, w + 12, 14);
        }
        const lit = hash(seed * 11.3 + r * 4.7 + c * 8.1) > 0.42;
        if (lit) {
          const g = ctx.createLinearGradient(x, y, x, y + h);
          g.addColorStop(0, '#ffe3a3');
          g.addColorStop(1, '#cf883a');
          ctx.fillStyle = g;
          emCtx.fillStyle = g;
          emCtx.fillRect(x, y, w, isBalcony ? 18 : h);
        } else {
          ctx.fillStyle = '#253147';
        }
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(30, 34, 44, 0.7)';
        ctx.fillRect(x + w * 0.5 - 1, y, 2, h);
        emCtx.fillStyle = '#000000';
        emCtx.fillRect(x + w * 0.5 - 1, y, 2, h);
        // Thin snow rim on sill/balcony
        ctx.fillStyle = 'rgba(228, 238, 252, 0.75)';
        ctx.fillRect(x - 6, y + (isBalcony ? 15 : h), w + 12, 2.5);
      }
    }
  } else if (style === 'church') {
    // Historic Prague ashlar limestone masonry & tall arched warm stained-glass lancet windows
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    // Coursed stone blocks
    for (let y = 0; y < 256; y += 18) {
      const off = (y / 18) % 2 === 0 ? 0 : 20;
      for (let x = -20; x < 276; x += 40) {
        const alpha = 0.04 + hash(seed + x * 0.3 + y * 1.1) * 0.09;
        ctx.fillStyle = hash(seed + x + y) > 0.5 ? `rgba(255,248,232,${alpha})` : `rgba(28,30,38,${alpha})`;
        ctx.fillRect(x + off + 1, y + 1, 38, 16);
      }
    }
    // Stone plinth & cornice
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, 208, 256, 48);
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 0, 256, 12);
    ctx.fillRect(0, 202, 256, 6);
    ctx.fillStyle = 'rgba(228, 238, 252, 0.78)';
    ctx.fillRect(0, 0, 256, 3.5);
    // Buttress pilasters
    ctx.fillStyle = trimColor;
    for (const px of [0, 82, 166, 248]) ctx.fillRect(px, 12, 10, 192);
    // Tall arched glowing stained-glass windows
    for (const cx of [46, 128, 210]) {
      const w = 36;
      const topY = 48;
      const botY = 178;
      const drawArch = (c2d: CanvasRenderingContext2D, pad: number) => {
        c2d.beginPath();
        c2d.moveTo(cx - w * 0.5 - pad, botY + pad);
        c2d.lineTo(cx - w * 0.5 - pad, topY + w * 0.5);
        c2d.arc(cx, topY + w * 0.5, w * 0.5 + pad, Math.PI, 0, false);
        c2d.lineTo(cx + w * 0.5 + pad, botY + pad);
        c2d.closePath();
      };
      drawArch(ctx, 5);
      ctx.fillStyle = trimColor;
      ctx.fill();
      const sg = ctx.createLinearGradient(cx, topY, cx, botY);
      sg.addColorStop(0, '#ffd480');
      sg.addColorStop(0.45, '#ffad4c');
      sg.addColorStop(1, '#c96b2c');
      drawArch(ctx, 0);
      ctx.fillStyle = sg;
      ctx.fill();
      drawArch(emCtx, 0);
      emCtx.fillStyle = sg;
      emCtx.fill();
      // Gothic/Baroque tracery bars
      ctx.fillStyle = '#3b2c20';
      emCtx.fillStyle = '#000000';
      ctx.fillRect(cx - 1.5, topY, 3, botY - topY);
      emCtx.fillRect(cx - 1.5, topY, 3, botY - topY);
      for (const my of [86, 120, 152]) {
        ctx.fillRect(cx - w * 0.5, my, w, 2.5);
        emCtx.fillRect(cx - w * 0.5, my, w, 2.5);
      }
      // Snow sill
      ctx.fillStyle = 'rgba(232, 241, 255, 0.82)';
      ctx.fillRect(cx - w * 0.5 - 6, botY + 2, w + 12, 3.5);
    }
  } else {
    // Subtle vertical plaster weathering
    for (let i = 0; i < 160; i++) {
      const x = hash(seed + i * 1.1) * 256;
      const y = hash(seed + i * 2.3) * 256;
      const r = 4 + hash(seed + i * 3.7) * 14;
      ctx.fillStyle = hash(seed + i * 4.1) > 0.5 ? 'rgba(255,248,232,0.04)' : 'rgba(24,28,38,0.05)';
      ctx.fillRect(x, y, r, r * 0.6);
    }

    // Subtle neo-Renaissance vertical pilasters between bays
    if (style === 'classic') {
      ctx.fillStyle = 'rgba(255, 250, 240, 0.08)';
      for (const px of [2, 62, 124, 186, 248]) {
        ctx.fillRect(px, 10, 6, 185);
      }
      // Rusticated horizontal joints on ground floor
      ctx.fillStyle = groundColor;
      ctx.fillRect(0, 198, 256, 58);
      ctx.fillStyle = 'rgba(18, 20, 26, 0.22)';
      for (let ry = 212; ry < 256; ry += 14) {
        ctx.fillRect(0, ry, 256, 2);
      }
    } else {
      // Smooth clean functionalist ground band (Husův sbor / Vzlet / HASA)
      ctx.fillStyle = groundColor;
      ctx.fillRect(0, 204, 256, 52);
    }

    // Horizontal cornices
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 0, 256, style === 'modernist' ? 7 : 11);
    if (style === 'classic') {
      ctx.fillRect(0, 66, 256, 5);
      ctx.fillRect(0, 130, 256, 5);
      ctx.fillRect(0, 193, 256, 7);
    } else {
      ctx.fillRect(0, 199, 256, 4);
    }

    // Snow dust resting on ledges
    ctx.fillStyle = 'rgba(226, 236, 250, 0.72)';
    ctx.fillRect(0, 0, 256, 3);
    if (style === 'classic') {
      ctx.fillRect(0, 65, 256, 2);
      ctx.fillRect(0, 129, 256, 2);
    }
    ctx.fillRect(0, 192, 256, 2.5);

    // Upper floor windows (3 rows x 4 cols)
    const rows = [18, 80, 143];
    const cols = style === 'modernist' ? [14, 78, 142, 206] : [18, 80, 142, 204];
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < cols.length; c++) {
        const wx = cols[c];
        const wy = rows[r];
        const ww = style === 'modernist' ? 38 : 32;
        const wh = style === 'modernist' ? 34 : 40;

        // Classic pediment surround vs clean recessed modernist window
        if (style === 'classic') {
          ctx.fillStyle = trimColor;
          ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 7);
          // Tiny triangular/flat neo-Renaissance header molding on piano nobile (middle row)
          if (r === 1) {
            ctx.fillRect(wx - 6, wy - 8, ww + 12, 4);
          }
        } else {
          ctx.fillStyle = 'rgba(30, 38, 52, 0.25)';
          ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        }

        // Lit vs unlit winter evening window
        const litRoll = hash(seed * 13.7 + r * 7.1 + c * 3.9);
        const isLit = litRoll > 0.34;
        if (isLit) {
          const warmGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          if (litRoll > 0.72) {
            warmGrad.addColorStop(0, '#ffe3a3');
            warmGrad.addColorStop(0.65, '#ffbe66');
            warmGrad.addColorStop(1, '#d98c38');
          } else {
            warmGrad.addColorStop(0, '#ffd48c');
            warmGrad.addColorStop(1, '#c97e36');
          }
          ctx.fillStyle = warmGrad;
          emCtx.fillStyle = warmGrad;
          emCtx.fillRect(wx, wy, ww, wh);
        } else {
          ctx.fillStyle = '#253147';
        }
        ctx.fillRect(wx, wy, ww, wh);

        // Window crossbars (Prague špaletová okna / modernist steel mullions)
        ctx.fillStyle = isLit ? 'rgba(65, 42, 24, 0.75)' : 'rgba(20, 26, 38, 0.85)';
        ctx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
        ctx.fillRect(wx, wy + wh * 0.38, ww, 2.5);
        if (isLit) {
          emCtx.fillStyle = '#000000';
          emCtx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);
          emCtx.fillRect(wx, wy + wh * 0.38, ww, 2.5);
        }

        // Snow on window sill
        ctx.fillStyle = 'rgba(232, 241, 255, 0.82)';
        ctx.fillRect(wx - 4, wy + wh + 1, ww + 8, 3);
      }
    }

    // Ground floor arched doors / warm café shopfronts
    for (let c = 0; c < 4; c++) {
      const sx = 16 + c * 62;
      const sw = 36;
      const sy = 210;
      const sh = 46;
      if (c === 1 && seed % 2 === 0 && style === 'classic') {
        ctx.fillStyle = '#3b2c25';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = '#251b17';
        ctx.fillRect(sx + sw * 0.5 - 1, sy, 2, sh);
      } else if (hash(seed * 5.1 + c * 9.3) > 0.32) {
        ctx.fillStyle = trimColor;
        ctx.fillRect(sx - 3, sy - 3, sw + 6, sh + 3);
        const sg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
        sg.addColorStop(0, '#ffdfa0');
        sg.addColorStop(1, '#c97b32');
        ctx.fillStyle = sg;
        ctx.fillRect(sx, sy, sw, sh - 6);
        emCtx.fillStyle = sg;
        emCtx.fillRect(sx, sy, sw, sh - 6);
        ctx.fillStyle = 'rgba(58, 38, 22, 0.65)';
        ctx.fillRect(sx + sw * 0.5 - 1, sy, 2, sh - 6);
        emCtx.fillStyle = '#000000';
        emCtx.fillRect(sx + sw * 0.5 - 1, sy, 2, sh - 6);
      } else {
        ctx.fillStyle = '#242e42';
        ctx.fillRect(sx, sy, sw, sh - 8);
      }
    }
  }

  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.generateMipmaps = true;
  albedo.minFilter = THREE.LinearMipmapLinearFilter;
  albedo.magFilter = THREE.LinearFilter;
  albedo.anisotropy = Math.min(8, maxAnisotropy);
  albedo.needsUpdate = true;

  const emissive = new THREE.CanvasTexture(emCanvas);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.ClampToEdgeWrapping;
  emissive.generateMipmaps = true;
  emissive.minFilter = THREE.LinearMipmapLinearFilter;
  emissive.magFilter = THREE.LinearFilter;
  emissive.anisotropy = Math.min(8, maxAnisotropy);
  emissive.needsUpdate = true;

  return { albedo, emissive };
}

function createStoneWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = '#4f545e';
  ctx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 22) {
    const off = (y / 22) % 2 === 0 ? 0 : 18;
    for (let x = -18; x < 276; x += 36) {
      const shade = 74 + Math.floor(hash(x * 0.9 + y * 2.3) * 28);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
      ctx.fillRect(x + off + 1, y + 1, 33, 19);
    }
  }
  // Frosted stone coping along top edge
  ctx.fillStyle = 'rgba(202, 218, 240, 0.68)';
  ctx.fillRect(0, 0, 256, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createWaterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1b4770';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle icy-edge winter frost along riverbanks
  const leftIce = ctx.createLinearGradient(0, 0, 48, 0);
  leftIce.addColorStop(0, 'rgba(182, 214, 244, 0.72)');
  leftIce.addColorStop(1, 'rgba(182, 214, 244, 0)');
  ctx.fillStyle = leftIce;
  ctx.fillRect(0, 0, 48, 256);
  const rightIce = ctx.createLinearGradient(208, 0, 256, 0);
  rightIce.addColorStop(0, 'rgba(182, 214, 244, 0)');
  rightIce.addColorStop(1, 'rgba(182, 214, 244, 0.72)');
  ctx.fillStyle = rightIce;
  ctx.fillRect(208, 0, 48, 256);
  // Flowing twilight water ripples
  for (let i = 0; i < 90; i++) {
    const rx = 28 + hash(i * 4.1) * 200;
    const ry = hash(i * 7.3) * 256;
    const rw = 2 + hash(i * 3.7) * 5;
    const rh = 18 + hash(i * 5.3) * 44;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(148, 198, 240, 0.22)' : 'rgba(10, 28, 52, 0.28)';
    ctx.fillRect(rx, ry, rw, rh);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createSnowTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(256, 256);
  const [bc, bctx] = makeCanvas(256, 256);

  ctx.fillStyle = '#6f85a6';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = hash(i * 3.1) * 256;
    const y = hash(i * 5.7) * 256;
    const r = 8 + hash(i * 7.3) * 26;
    const light = hash(i * 11.1) > 0.45;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, light ? 'rgba(138, 159, 192, 0.28)' : 'rgba(72, 88, 118, 0.25)');
    g.addColorStop(1, 'rgba(111, 133, 166, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    const bg = bctx.createRadialGradient(x, y, 0, x, y, r);
    bg.addColorStop(0, light ? 'rgba(215, 215, 215, 0.3)' : 'rgba(60, 60, 60, 0.3)');
    bg.addColorStop(1, 'rgba(128, 128, 128, 0)');
    bctx.fillStyle = bg;
    bctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  for (let i = 0; i < 200; i++) {
    const x = hash(i * 19.3) * 256;
    const y = hash(i * 23.7) * 256;
    ctx.fillStyle = 'rgba(220, 234, 255, 0.38)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(36, 36);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = Math.min(8, maxAnisotropy);

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(36, 36);
  bump.generateMipmaps = true;
  bump.minFilter = THREE.LinearMipmapLinearFilter;
  bump.magFilter = THREE.LinearFilter;
  bump.anisotropy = Math.min(8, maxAnisotropy);

  return { map, bump };
}

function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);

  ctx.fillStyle = '#242d3d';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    const offset = (y / 16) % 2 === 0 ? 0 : 12;
    for (let x = -12; x < 268; x += 24) {
      const shade = 34 + Math.floor(hash(x * 0.7 + y * 1.9) * 20);
      ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 18})`;
      ctx.fillRect(x + offset + 1, y + 1, 21, 13);
    }
  }

  // Snowier street-side sidewalks & curbs flanking the darker wet cobblestone carriageway
  const leftEdge = ctx.createLinearGradient(0, 0, 58, 0);
  leftEdge.addColorStop(0, 'rgba(202, 220, 244, 0.92)');
  leftEdge.addColorStop(0.55, 'rgba(176, 198, 228, 0.72)');
  leftEdge.addColorStop(1, 'rgba(148, 170, 204, 0)');
  ctx.fillStyle = leftEdge;
  ctx.fillRect(0, 0, 58, 256);

  const rightEdge = ctx.createLinearGradient(198, 0, 256, 0);
  rightEdge.addColorStop(0, 'rgba(148, 170, 204, 0)');
  rightEdge.addColorStop(0.45, 'rgba(176, 198, 228, 0.72)');
  rightEdge.addColorStop(1, 'rgba(202, 220, 244, 0.92)');
  ctx.fillStyle = rightEdge;
  ctx.fillRect(198, 0, 58, 256);

  // Scattered snow patches tucked along sidewalk edges
  for (let i = 0; i < 42; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side < 0 ? hash(i * 5.1) * 44 : 212 + hash(i * 7.3) * 44;
    const y = hash(i * 11.7) * 256;
    const r = 6 + hash(i * 3.9) * 14;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(218, 232, 250, 0.55)');
    g.addColorStop(1, 'rgba(202, 220, 244, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createParkPathTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);

  // Snow-packed pale blue-gray winter sidewalk / footway base
  ctx.fillStyle = '#7e93b2';
  ctx.fillRect(0, 0, 256, 256);

  // Slightly darker compacted pedestrian tracks down the center so walkways stay readable
  const trackL = ctx.createLinearGradient(56, 0, 122, 0);
  trackL.addColorStop(0, 'rgba(72, 86, 110, 0)');
  trackL.addColorStop(0.5, 'rgba(62, 76, 98, 0.42)');
  trackL.addColorStop(1, 'rgba(72, 86, 110, 0)');
  ctx.fillStyle = trackL;
  ctx.fillRect(56, 0, 66, 256);

  const trackR = ctx.createLinearGradient(134, 0, 200, 0);
  trackR.addColorStop(0, 'rgba(72, 86, 110, 0)');
  trackR.addColorStop(0.5, 'rgba(62, 76, 98, 0.38)');
  trackR.addColorStop(1, 'rgba(72, 86, 110, 0)');
  ctx.fillStyle = trackR;
  ctx.fillRect(134, 0, 66, 256);

  // Soft snow drifts and grit speckles across the trodden snow surface
  for (let i = 0; i < 650; i++) {
    const x = hash(i * 3.7 + 1.2) * 256;
    const y = hash(i * 7.1 + 2.9) * 256;
    const s = 1.6 + hash(i * 11.3) * 3.6;
    const bright = hash(i * 5.3) > 0.34;
    ctx.fillStyle = bright
      ? `rgba(218, 232, 250, ${0.22 + hash(i * 2.1) * 0.24})`
      : `rgba(54, 68, 90, ${0.14 + hash(i * 4.9) * 0.14})`;
    ctx.fillRect(x, y, s, s * (0.7 + hash(i * 6.7) * 0.6));
  }

  // Broad fluffy snow-drifted shoulders merging softly into winter lawns
  const leftSnow = ctx.createLinearGradient(0, 0, 74, 0);
  leftSnow.addColorStop(0, 'rgba(206, 222, 246, 0.86)');
  leftSnow.addColorStop(0.5, 'rgba(182, 202, 232, 0.48)');
  leftSnow.addColorStop(1, 'rgba(164, 186, 220, 0)');
  ctx.fillStyle = leftSnow;
  ctx.fillRect(0, 0, 74, 256);

  const rightSnow = ctx.createLinearGradient(182, 0, 256, 0);
  rightSnow.addColorStop(0, 'rgba(164, 186, 220, 0)');
  rightSnow.addColorStop(0.5, 'rgba(182, 202, 232, 0.48)');
  rightSnow.addColorStop(1, 'rgba(206, 222, 246, 0.86)');
  ctx.fillStyle = rightSnow;
  ctx.fillRect(182, 0, 74, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createRadialTexture(
  stops: [number, string][],
  size = 128,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyGradient(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(4, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#0a1224');
  g.addColorStop(0.32, '#13203b');
  g.addColorStop(0.54, '#1f3154');
  g.addColorStop(0.72, '#304368');
  g.addColorStop(0.84, '#3a4c70');
  g.addColorStop(1.0, '#18243d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(
  maxAnisotropy: number,
  lowMemoryMode = false,
): ProceduralTextureSet {
  const effectiveAniso = lowMemoryMode ? 1 : maxAnisotropy;
  const facadePairs = [
    // 0: Classic Vinohrady / Gröbeho vila warm ochre
    createFacadeTexture('#bc9060', '#e3d5b9', '#7d6247', 11, effectiveAniso, 'classic'),
    // 1: Neo-Renaissance cream / ivory stucco (sv. Mikuláš, Rangherka, Landhauska)
    createFacadeTexture('#d2c5ad', '#ede6d8', '#8e8473', 23, effectiveAniso, 'classic'),
    // 2: Muted dusty sage / sandstone
    createFacadeTexture('#8e9c96', '#dce0db', '#5e6a64', 37, effectiveAniso, 'classic'),
    // 3: Soft Bohemian terracotta rose
    createFacadeTexture('#b07466', '#e2d1c8', '#724c43', 53, effectiveAniso, 'classic'),
    // 4: Functionalist smooth white / light concrete (Husův sbor, Vzlet, HASA)
    createFacadeTexture('#ccd0d6', '#e4e8ee', '#7e8692', 71, effectiveAniso, 'modernist'),
    // 5: Carved natural dark timber pavilion (Viniční altán)
    createFacadeTexture('#785032', '#4c301c', '#6c6862', 89, effectiveAniso, 'timber'),
    // 6: Modern glazed commercial / office / retail curtain wall
    createFacadeTexture('#4d5e74', '#8e9eb2', '#2f3a4a', 103, effectiveAniso, 'glass'),
    // 7: Prague concrete panelák apartment block
    createFacadeTexture('#b6bbc4', '#9aa2af', '#747c8a', 127, effectiveAniso, 'panel'),
    // 8: Historic church / tower limestone masonry with arched stained glass
    createFacadeTexture('#cfc5b0', '#e6dfd0', '#8a8274', 149, effectiveAniso, 'church'),
  ];
  const facades = facadePairs.map((p) => p.albedo);
  const facadeEmissive = facadePairs.map((p) => p.emissive);

  const snow = createSnowTextures(effectiveAniso);
  const roadAlbedo = createRoadTexture(effectiveAniso);
  const parkPath = createParkPathTexture(effectiveAniso);
  const stoneWall = createStoneWallTexture(effectiveAniso);
  const waterAlbedo = createWaterTexture(effectiveAniso);
  const warmGlow = createRadialTexture([
    [0, 'rgba(255, 222, 148, 0.72)'],
    [0.35, 'rgba(255, 182, 84, 0.32)'],
    [0.7, 'rgba(255, 150, 56, 0.08)'],
    [1, 'rgba(255, 140, 40, 0)'],
  ], lowMemoryMode ? 64 : 128);
  const contactShadow = createRadialTexture([
    [0, 'rgba(10, 18, 34, 0.55)'],
    [0.55, 'rgba(10, 18, 34, 0.22)'],
    [1, 'rgba(10, 18, 34, 0)'],
  ], lowMemoryMode ? 32 : 64);
  const snowflake = createRadialTexture([
    [0, 'rgba(255, 255, 255, 0.96)'],
    [0.45, 'rgba(232, 242, 255, 0.65)'],
    [1, 'rgba(232, 242, 255, 0)'],
  ], lowMemoryMode ? 16 : 32);
  const skyGradient = createSkyGradient();

  if (lowMemoryMode) {
    const simplify = (t: THREE.CanvasTexture) => {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = 1;
      t.needsUpdate = true;
    };
    facades.forEach(simplify);
    facadeEmissive.forEach(simplify);
    simplify(snow.map);
    simplify(snow.bump);
    simplify(roadAlbedo);
    simplify(parkPath);
    simplify(stoneWall);
    simplify(waterAlbedo);
  }

  return {
    facades,
    facadeEmissive,
    snowGround: snow.map,
    snowBump: snow.bump,
    roadAlbedo,
    parkPath,
    stoneWall,
    waterAlbedo,
    warmGlow,
    contactShadow,
    snowflake,
    skyGradient,
    dispose: () => {
      facades.forEach((t) => t.dispose());
      facadeEmissive.forEach((t) => t.dispose());
      snow.map.dispose();
      snow.bump.dispose();
      roadAlbedo.dispose();
      parkPath.dispose();
      stoneWall.dispose();
      waterAlbedo.dispose();
      warmGlow.dispose();
      contactShadow.dispose();
      snowflake.dispose();
      skyGradient.dispose();
    },
  };
}
