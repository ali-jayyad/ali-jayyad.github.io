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

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
}

function drawWrappedTechItems(
  ctx: CanvasRenderingContext2D,
  items: string[],
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const lines: string[] = [];
  let current = '';

  for (const item of items) {
    const test = current ? `${current} · ${item}` : item;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = item;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
}

function drawGrayscaleCoverPortrait(
  ctx: CanvasRenderingContext2D,
  portrait: HTMLImageElement,
  px: number,
  py: number,
  pw: number,
  ph: number,
) {
  const imgW = portrait.naturalWidth || portrait.width;
  const imgH = portrait.naturalHeight || portrait.height;
  if (!imgW || !imgH) return;

  const imgAspect = imgW / imgH;
  const boxAspect = pw / ph;

  let sx = 0;
  let sy = 0;
  let sw = imgW;
  let sh = imgH;

  if (imgAspect > boxAspect) {
    sw = imgH * boxAspect;
    sx = (imgW - sw) / 2;
  } else {
    sh = imgW / boxAspect;
    // Slight upward framing bias so head and hair stay cleanly inside the frame
    sy = Math.max(0, (imgH - sh) * 0.12);
  }

  const off = document.createElement('canvas');
  const scale = 2;
  off.width = Math.round(pw * scale);
  off.height = Math.round(ph * scale);
  const octx = off.getContext('2d');

  if (octx) {
    octx.drawImage(portrait, sx, sy, sw, sh, 0, 0, off.width, off.height);
    try {
      const imgData = octx.getImageData(0, 0, off.width, off.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const contrasted = Math.max(0, Math.min(255, (lum - 128) * 1.08 + 131));
        d[i] = contrasted;
        d[i + 1] = contrasted;
        d[i + 2] = contrasted;
      }
      octx.putImageData(imgData, 0, 0);
      ctx.drawImage(off, px, py, pw, ph);
      return;
    } catch {
      // Fallback to canvas filter if pixel readback is blocked
    }
  }

  ctx.save();
  ctx.filter = 'grayscale(100%) contrast(108%) brightness(102%)';
  ctx.drawImage(portrait, sx, sy, sw, sh, px, py, pw, ph);
  ctx.restore();
}

export async function downloadJournalCardPng(data: JournalData): Promise<void> {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm archival paper canvas
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#F5F1E8');
  grad.addColorStop(0.55, '#F1EDE4');
  grad.addColorStop(1, '#E8E1D3');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle dot-grid paper texture
  ctx.fillStyle = 'rgba(29, 30, 28, 0.045)';
  for (let x = 56; x < width - 24; x += 24) {
    for (let y = 24; y < height - 24; y += 24) {
      ctx.fillRect(x, y, 1.4, 1.4);
    }
  }

  // Left saddle-espresso leather spine binding strip + brass crease line
  const spineGrad = ctx.createLinearGradient(0, 0, 38, 0);
  spineGrad.addColorStop(0, '#2B170C');
  spineGrad.addColorStop(0.65, '#462A1A');
  spineGrad.addColorStop(1, '#362013');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 38, height);

  ctx.fillStyle = '#C99B3B';
  ctx.fillRect(38, 0, 3, height);

  // Archival border rule frame
  ctx.strokeStyle = '#C9C0AD';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 64, 28, width - 94, height - 56, 16);
  ctx.stroke();

  // Top Header Row
  ctx.fillStyle = '#3C53E6';
  ctx.font = '400 18px "Patrick Hand", cursive';
  ctx.fillText(`BUILDER JOURNAL  ·  ${data.profile.journalSerial}`, 92, 74);

  ctx.fillStyle = '#626058';
  ctx.textAlign = 'right';
  ctx.fillText(data.profile.issueSpan, width - 58, 74);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#D6D0C2';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(92, 92);
  ctx.lineTo(width - 58, 92);
  ctx.stroke();

  // Portrait block: proportional B&W photo matching portrait aspect without distortion
  const portrait = await loadImage(data.profile.portraitUrl);
  const px = 92;
  const py = 114;
  const pw = 136;
  const ph = 168;

  ctx.fillStyle = '#EB5E5B';
  ctx.fillRect(px + 8, py + 8, pw, ph);

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();
  ctx.fillStyle = '#2E2A26';
  ctx.fillRect(px, py, pw, ph);
  if (portrait) {
    drawGrayscaleCoverPortrait(ctx, portrait, px, py, pw, ph);
  } else {
    ctx.fillStyle = '#F2EFE8';
    ctx.font = '700 44px "Kalam", cursive';
    ctx.fillText('MAJ', px + 34, py + 96);
  }
  ctx.restore();

  ctx.strokeStyle = '#1D1E1C';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px, py, pw, ph);

  // Identity block aligned vertically with the portrait frame
  const ix = 264;
  ctx.fillStyle = '#1D1E1C';
  ctx.font = '700 42px "Kalam", cursive';
  ctx.fillText(data.profile.name.toUpperCase(), ix, 158);

  ctx.fillStyle = '#3C53E6';
  ctx.font = '400 22px "Patrick Hand", cursive';
  ctx.fillText(`${data.profile.title}  ·  ${data.profile.organization}`, ix, 196);

  ctx.fillStyle = '#4A4740';
  ctx.font = '400 22px "Patrick Hand", cursive';
  ctx.fillText(data.profile.archetypeTitle, ix, 234);

  ctx.fillStyle = '#5C5950';
  ctx.font = '400 18px "Patrick Hand", cursive';
  ctx.fillText(`${data.profile.location}  ·  ${data.profile.email}`, ix, 268);

  // Horizontal archival rule
  ctx.strokeStyle = '#D6D0C2';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(92, 304);
  ctx.lineTo(width - 58, 304);
  ctx.stroke();

  // 4 Keystone Metrics
  const colW = (width - 150) / 4;
  data.keystoneMetrics.slice(0, 4).forEach((m, idx) => {
    const mx = 92 + idx * colW;
    ctx.fillStyle = idx === 0 ? '#3C53E6' : '#1D1E1C';
    ctx.font = '700 34px "Kalam", cursive';
    ctx.fillText(m.value, mx, 352);

    ctx.fillStyle = '#1D1E1C';
    ctx.font = '400 19px "Patrick Hand", cursive';
    ctx.fillText(m.label, mx, 380);

    ctx.fillStyle = '#5C5950';
    ctx.font = '400 14.5px "Patrick Hand", cursive';
    drawWrappedText(ctx, m.detail, mx, 403, colW - 22, 18, 2);
  });

  // Technologies Strip (replacing engineering stamps, in the same card manner and style)
  ctx.fillStyle = '#626058';
  ctx.font = '400 16px "Patrick Hand", cursive';
  ctx.fillText('TECHNOLOGIES & CAPABILITIES', 92, 456);

  const cardStyles = [
    {bg: '#E9C44B', fg: '#1D1E1C', border: '#B99424', sub: '#3A2E09'},
    {bg: '#D95353', fg: '#FFFFFF', border: '#A83232', sub: '#FDE8E8'},
    {bg: '#3C53E6', fg: '#FFFFFF', border: '#2235B5', sub: '#DCE4FF'},
    {bg: '#2C8C7C', fg: '#FFFFFF', border: '#1C6357', sub: '#DDF6F1'},
  ];

  const techGroups = data.skillGroups.slice(0, 4);
  const cardW = (width - 150 - 36) / 4;
  const cardH = 144;
  techGroups.forEach((grp, idx) => {
    const st = cardStyles[idx % cardStyles.length];
    const sx = 92 + idx * (cardW + 12);
    const sy = 472;
    ctx.fillStyle = st.bg;
    drawRoundedRect(ctx, sx, sy, cardW, cardH, 8);
    ctx.fill();
    ctx.strokeStyle = st.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = st.sub;
    ctx.font = '400 13.5px "Patrick Hand", cursive';
    ctx.fillText(grp.title.toUpperCase(), sx + 14, sy + 25);

    ctx.fillStyle = st.fg;
    ctx.font = '700 15.5px "Kalam", cursive';
    drawWrappedTechItems(ctx, grp.items, sx + 14, sy + 52, cardW - 26, 22, 4);
  });

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${data.profile.shortName.toLowerCase().replace(/\s+/g, '-')}-builder-journal.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
