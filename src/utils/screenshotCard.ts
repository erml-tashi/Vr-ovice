import { getCharacterById, type CharacterId } from '../game/characters';
import { formatClock } from '../game/quests';

/**
 * Generates a festive downloadable PNG screenshot card showing the player's result time,
 * chosen character portrait stylized in game art, and completion badge.
 */
export function downloadResultScreenshot(params: {
  characterId: CharacterId;
  timeSeconds: number;
  playerName?: string;
  rank?: number | null;
}): void {
  const spec = getCharacterById(params.characterId);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Twilight Prague winter sky gradient
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#0f1a2e');
  bg.addColorStop(0.55, '#192a47');
  bg.addColorStop(1, '#233657');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle decorative snow stars
  for (let i = 0; i < 60; i++) {
    const sx = ((i * 197 + 43) % 1040) + 20;
    const sy = ((i * 113 + 29) % 620) + 20;
    const sr = (i % 3 === 0 ? 3.2 : 1.9);
    ctx.fillStyle = i % 5 === 0 ? 'rgba(255, 224, 140, 0.55)' : 'rgba(240, 246, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornate golden frame card
  ctx.fillStyle = 'rgba(15, 24, 42, 0.88)';
  ctx.strokeStyle = 'rgba(240, 198, 108, 0.82)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(72, 64, 936, 552, 28);
  ctx.fill();
  ctx.stroke();

  // Inner subtle border
  ctx.strokeStyle = 'rgba(240, 198, 108, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(88, 80, 904, 520, 20);
  ctx.stroke();

  // Bethlehem star accent
  ctx.fillStyle = '#ffd86e';
  ctx.beginPath();
  ctx.moveTo(540, 108);
  ctx.lineTo(548, 128);
  ctx.lineTo(568, 136);
  ctx.lineTo(548, 144);
  ctx.lineTo(540, 164);
  ctx.lineTo(532, 144);
  ctx.lineTo(512, 136);
  ctx.lineTo(532, 128);
  ctx.closePath();
  ctx.fill();

  // Title lockup
  ctx.fillStyle = '#f8f1e1';
  ctx.font = '700 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Vánoční Sámovka', 540, 224);

  ctx.fillStyle = '#f1cc78';
  ctx.font = '600 18px system-ui, Arial, sans-serif';
  ctx.fillText('ŠTĚDROVEČERNÍ VEČEŘE · GRÉBOVKA & VRŠOVICE', 540, 258);

  // Stylized miniature character portrait badge on the left
  const px = 278;
  const py = 408;
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, 92, 0, Math.PI * 2);
  ctx.fillStyle = '#1b2b48';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#f0c66c';
  ctx.stroke();
  ctx.clip();

  // Shoulders / festive coat
  ctx.fillStyle = spec.coatColorCss;
  ctx.beginPath();
  ctx.ellipse(px, py + 86, 70, 56, 0, 0, Math.PI * 2);
  ctx.fill();
  // Scarf
  ctx.fillStyle = spec.scarfColorCss;
  ctx.fillRect(px - 42, py + 34, 84, 24);
  // Hair back
  if (spec.gender === 'female') {
    ctx.fillStyle = spec.hairColorCss;
    ctx.beginPath();
    ctx.ellipse(px, py + 12, 54, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Face
  ctx.fillStyle = spec.skinCss;
  ctx.beginPath();
  ctx.ellipse(px, py - 4, 38, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hair top
  ctx.fillStyle = spec.hairColorCss;
  ctx.beginPath();
  ctx.ellipse(px, py - 34, 40, 22, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Cheeks
  ctx.fillStyle = spec.cheekCss;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.arc(px - 20, py + 6, 8, 0, Math.PI * 2);
  ctx.arc(px + 20, py + 6, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Eyes
  ctx.fillStyle = '#1c1d24';
  ctx.beginPath();
  ctx.arc(px - 13, py - 8, 4, 0, Math.PI * 2);
  ctx.arc(px + 13, py - 8, 4, 0, Math.PI * 2);
  ctx.fill();
  // Glasses
  if (spec.glasses !== 'none') {
    ctx.strokeStyle = spec.glasses === 'cateye-clear' ? '#d8dee6' : '#262930';
    ctx.lineWidth = 3;
    ctx.strokeRect(px - 26, py - 18, 22, 18);
    ctx.strokeRect(px + 4, py - 18, 22, 18);
    ctx.beginPath();
    ctx.moveTo(px - 4, py - 10);
    ctx.lineTo(px + 4, py - 10);
    ctx.stroke();
  }
  // Beard / mustache
  if (spec.beard) {
    ctx.fillStyle = spec.hairColorCss;
    ctx.beginPath();
    ctx.arc(px, py + 18, 28, 0, Math.PI);
    ctx.fill();
  } else if (spec.mustache) {
    ctx.fillStyle = spec.hairColorCss;
    ctx.beginPath();
    ctx.ellipse(px, py + 11, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Smile
  ctx.strokeStyle = '#6f322a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py + 10, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Santa hat
  ctx.fillStyle = '#b92e32';
  ctx.beginPath();
  ctx.moveTo(px - 42, py - 32);
  ctx.quadraticCurveTo(px + 4, py - 94, px + 46, py - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5efe4';
  ctx.beginPath();
  ctx.roundRect(px - 44, py - 40, 88, 16, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(px + 38, py - 52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Character name under portrait
  ctx.fillStyle = '#f8f1e1';
  ctx.font = '700 28px system-ui, Arial, sans-serif';
  ctx.fillText(spec.name, px, py + 132);

  // Result time block on the right
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f1cc78';
  ctx.font = '600 22px system-ui, Arial, sans-serif';
  ctx.fillText('VÝSLEDNÝ ČAS', 432, 350);

  ctx.fillStyle = '#ffe596';
  ctx.font = '700 108px system-ui, Arial, sans-serif';
  ctx.fillText(formatClock(params.timeSeconds), 432, 448);

  const playerLine = params.playerName ? `${params.playerName}${params.rank ? `  ·  #${params.rank}` : ''}` : '6/6 úkolů splněno';
  ctx.fillStyle = '#d9e5f5';
  ctx.font = '600 26px system-ui, Arial, sans-serif';
  ctx.fillText(playerLine, 432, 496);

  ctx.fillStyle = '#9bd4b1';
  ctx.font = '500 20px system-ui, Arial, sans-serif';
  const dateStr = new Date().toLocaleDateString('cs-CZ');
  ctx.fillText(`6/6 úkolů · ${dateStr}`, 432, 532);

  const link = document.createElement('a');
  link.download = `vanocni-samovka-${spec.id}-${formatClock(params.timeSeconds).replace(':', '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
