import type {JournalData} from '../types/journal';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadJournalCardPng(data: JournalData): Promise<void> {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background navy gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#0A1224');
  grad.addColorStop(0.55, '#101B34');
  grad.addColorStop(1, '#080F1E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Micro-dot grid
  ctx.fillStyle = 'rgba(148, 175, 224, 0.12)';
  for (let x = 28; x < width; x += 28) {
    for (let y = 28; y < height; y += 28) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // Outer gold foil frame
  ctx.strokeStyle = 'rgba(229, 184, 92, 0.48)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 22);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 40, 40, width - 80, height - 80, 16);
  ctx.stroke();

  // Top Header
  ctx.fillStyle = '#E5B85C';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(`BUILDER JOURNAL  ·  ${data.profile.journalSerial}`, 72, 86);

  ctx.fillStyle = '#9DB0D4';
  ctx.textAlign = 'right';
  ctx.fillText(data.profile.issueSpan, width - 72, 86);
  ctx.textAlign = 'left';

  // Portrait image or monogram
  const portrait = await loadImage(data.profile.portraitUrl);
  const px = 72;
  const py = 122;
  const ps = 148;
  ctx.save();
  drawRoundedRect(ctx, px, py, ps, ps, 16);
  ctx.clip();
  if (portrait) {
    ctx.drawImage(portrait, px, py, ps, ps);
  } else {
    ctx.fillStyle = '#162340';
    ctx.fillRect(px, py, ps, ps);
    ctx.fillStyle = '#E5B85C';
    ctx.font = '700 44px "Outfit", sans-serif';
    ctx.fillText('MAJ', px + 34, py + 90);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(229, 184, 92, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, px, py, ps, ps, 16);
  ctx.stroke();

  // Identity block
  const ix = 252;
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 42px "Outfit", sans-serif';
  ctx.fillText(data.profile.name, ix, 165);

  ctx.fillStyle = '#E5B85C';
  ctx.font = '500 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${data.profile.title}  ·  ${data.profile.organization}`, ix, 202);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = 'italic 500 24px "Fraunces", Georgia, serif';
  ctx.fillText(`Archetype: ${data.profile.archetypeTitle}`, ix, 244);

  ctx.fillStyle = '#9DB0D4';
  ctx.font = '400 16px "JetBrains Mono", monospace';
  ctx.fillText(`${data.profile.location}  ·  ${data.profile.email}`, ix, 276);

  // Horizontal divider
  ctx.strokeStyle = 'rgba(148, 175, 224, 0.16)';
  ctx.beginPath();
  ctx.moveTo(72, 312);
  ctx.lineTo(width - 72, 312);
  ctx.stroke();

  // 4 Keystone Metrics
  const colW = (width - 144) / 4;
  data.keystoneMetrics.slice(0, 4).forEach((m, idx) => {
    const mx = 72 + idx * colW;
    ctx.fillStyle = '#E5B85C';
    ctx.font = '700 34px "Outfit", sans-serif';
    ctx.fillText(m.value, mx, 368);

    ctx.fillStyle = '#F1F4FA';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.label, mx, 398);

    ctx.fillStyle = '#8CA0C7';
    ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    const shortDetail = m.detail.length > 32 ? `${m.detail.slice(0, 30)}…` : m.detail;
    ctx.fillText(shortDetail, mx, 422);
  });

  // Engineering Stamps Strip
  ctx.fillStyle = '#8CA0C7';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('VERIFIED ENGINEERING STAMPS & STICKERS', 72, 476);

  const seals = data.seals.slice(0, 4);
  const sealW = (width - 144 - 36) / 4;
  seals.forEach((seal, idx) => {
    const sx = 72 + idx * (sealW + 12);
    const sy = 492;
    ctx.fillStyle = 'rgba(16, 26, 50, 0.9)';
    drawRoundedRect(ctx, sx, sy, sealW, 74, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 184, 92, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#E5B85C';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(seal.code, sx + 14, sy + 26);

    ctx.fillStyle = '#F1F4FA';
    ctx.font = '600 15px "Outfit", sans-serif';
    ctx.fillText(seal.title, sx + 14, sy + 52);
  });

  // MRZ Index Bar
  ctx.fillStyle = 'rgba(7, 12, 24, 0.85)';
  drawRoundedRect(ctx, 72, 586, width - 144, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#9DB0D4';
  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillText(
    `JRNL<PAK<<JAYYAD<MUHAMMAD<ALI   ·   ${data.profile.journalSerial}<24PRJ<STM32H7<ALTIUM<PX4<AWS`,
    90,
    612,
  );

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${data.profile.shortName.toLowerCase().replace(/\s+/g, '-')}-builder-journal.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
