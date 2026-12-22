import * as THREE from 'three';

export interface WorkbenchTextures {
  oakWood: THREE.CanvasTexture;
  oakBump: THREE.CanvasTexture;
  oakRoughness: THREE.CanvasTexture;
  cuttingMat: THREE.CanvasTexture;
  cuttingMatBump: THREE.CanvasTexture;
  cuttingMatRoughness: THREE.CanvasTexture;
  brushedMetal: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  plasticBump: THREE.CanvasTexture;
  plasticRoughness: THREE.CanvasTexture;
  scopeScreen: THREE.CanvasTexture;
  scopePanel: THREE.CanvasTexture;
  funcGenScreen: THREE.CanvasTexture;
  funcGenPanel: THREE.CanvasTexture;
  dmmScreen: THREE.CanvasTexture;
  dmmFaceplate: THREE.CanvasTexture;
  pcbTop: THREE.CanvasTexture;
  pcbSmallBlue: THREE.CanvasTexture;
  pcbBump: THREE.CanvasTexture;
  pcbRoughness: THREE.CanvasTexture;
  rulerMetal: THREE.CanvasTexture;
  brassSponge: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  resistorMaps: Map<string, THREE.CanvasTexture>;
  capMaps: Map<string, THREE.CanvasTexture>;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable');
  return [canvas, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor: boolean,
  repeat = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Rich oiled dark walnut-oak wood grain with matching bump + satin/matte pore roughness maps
 */
function buildOakWood(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(1024, 1024);
  const [bc, bctx] = makeCanvas(1024, 1024);
  const [rc, rctx] = makeCanvas(1024, 1024);
  const rng = seededRand(404);

  const baseGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  baseGrad.addColorStop(0, '#6e4524');
  baseGrad.addColorStop(0.5, '#59351a');
  baseGrad.addColorStop(1, '#492913');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, 1024, 1024);

  // Satin oiled wood base (~0.56 roughness -> grey 142)
  rctx.fillStyle = '#929292';
  rctx.fillRect(0, 0, 1024, 1024);

  const plankCount = 7;
  const plankH = 1024 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const toneShift = Math.floor((rng() - 0.5) * 28);
    ctx.fillStyle = `rgba(${104 + toneShift}, ${64 + Math.round(toneShift * 0.65)}, ${34 + Math.round(toneShift * 0.4)}, 0.42)`;
    ctx.fillRect(0, y0, 1024, plankH);

    // Subtle per-plank satin roughness variation
    const rShade = 128 + Math.floor((rng() - 0.5) * 44);
    rctx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
    rctx.fillRect(0, y0, 1024, plankH);

    // Deep bevelled plank seam
    ctx.fillStyle = 'rgba(22, 11, 4, 0.72)';
    ctx.fillRect(0, y0, 1024, 3);
    ctx.fillStyle = 'rgba(154, 106, 62, 0.24)';
    ctx.fillRect(0, y0 + 3, 1024, 2);

    bctx.fillStyle = '#1e1e1e';
    bctx.fillRect(0, y0, 1024, 4);
    rctx.fillStyle = '#dcdcdc';
    rctx.fillRect(0, y0, 1024, 4);

    // Rich dark + warm flowing oak fibers
    for (let i = 0; i < 110; i++) {
      const gy = y0 + 4 + rng() * (plankH - 8);
      const amp = 1.2 + rng() * 5.8;
      const freq = 0.003 + rng() * 0.011;
      const phase = rng() * Math.PI * 2;
      const dark = rng() > 0.28;
      ctx.strokeStyle = dark
        ? `rgba(38, 18, 6, ${(0.18 + rng() * 0.30).toFixed(2)})`
        : `rgba(154, 104, 58, ${(0.10 + rng() * 0.16).toFixed(2)})`;
      ctx.lineWidth = 0.7 + rng() * 2.4;
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 14) {
        const y = gy + Math.sin(x * freq + phase) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      bctx.strokeStyle = dark ? 'rgba(72,72,72,0.42)' : 'rgba(165,165,165,0.28)';
      bctx.lineWidth = 1.1;
      bctx.stroke();

      // Open wood pores are rougher (lighter), dense winter rings smoother (darker)
      rctx.strokeStyle = dark ? 'rgba(196,196,196,0.38)' : 'rgba(102,102,102,0.28)';
      rctx.lineWidth = 1.2;
      rctx.stroke();
    }

    // Fine medullary ray pores across the grain
    for (let i = 0; i < 240; i++) {
      const px = rng() * 1024;
      const py = y0 + 4 + rng() * (plankH - 8);
      const len = 6 + rng() * 20;
      ctx.fillStyle = `rgba(26, 12, 4, ${(0.16 + rng() * 0.22).toFixed(2)})`;
      ctx.fillRect(px, py, len, 1);
      bctx.fillStyle = '#383838';
      bctx.fillRect(px, py, len, 1.2);
    }

    // Cathedral wood grain rings
    if (rng() > 0.25) {
      const kx = 120 + rng() * 784;
      const ky = y0 + plankH * (0.28 + rng() * 0.44);
      for (let r = 1; r <= 8; r++) {
        ctx.strokeStyle = `rgba(34, 16, 6, ${(0.28 - r * 0.028).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(kx, ky, r * 30, r * 6.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Subtle knot core
      const knot = ctx.createRadialGradient(kx, ky, 2, kx, ky, 20);
      knot.addColorStop(0, 'rgba(24, 11, 3, 0.72)');
      knot.addColorStop(1, 'rgba(24, 11, 3, 0)');
      ctx.fillStyle = knot;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return {
    albedo: finishTexture(c, anisotropy, true, true),
    bump: finishTexture(bc, anisotropy, false, true),
    rough: finishTexture(rc, anisotropy, false, true),
  };
}

/**
 * Deep pine-emerald self-healing PVC cutting mat with authentic stippled grain,
 * knife wear marks, crisp sage-cream drafting grid, protractor arcs, and matte/satin roughness map.
 */
function buildCuttingMatMaps(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(1024, 680);
  const [bc, bctx] = makeCanvas(1024, 680);
  const [rc, rctx] = makeCanvas(1024, 680);
  const rng = seededRand(505);

  // Deep velvety forest-teal rubber tone
  const g = ctx.createRadialGradient(512, 330, 40, 512, 340, 620);
  g.addColorStop(0, '#0e4c46');
  g.addColorStop(0.55, '#093935');
  g.addColorStop(1, '#052320');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 680);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 1024, 680);

  // Slightly burnished center (~0.70), more matte outer edges (~0.92)
  const rg = rctx.createRadialGradient(512, 340, 40, 512, 340, 560);
  rg.addColorStop(0, '#b2b2b2');
  rg.addColorStop(0.6, '#d6d6d6');
  rg.addColorStop(1, '#ececec');
  rctx.fillStyle = rg;
  rctx.fillRect(0, 0, 1024, 680);

  // Fine self-healing rubber micro-stipple
  for (let i = 0; i < 14000; i++) {
    const x = rng() * 1024;
    const y = rng() * 680;
    const light = rng() > 0.5;
    ctx.fillStyle = light ? 'rgba(200,235,228,0.025)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 2, 2);
    bctx.fillStyle = light ? 'rgba(155,155,155,0.4)' : 'rgba(105,105,105,0.4)';
    bctx.fillRect(x, y, 2, 2);
  }

  // Subtle authentic hobby-knife score marks near working zone
  for (let i = 0; i < 48; i++) {
    const sx = 180 + rng() * 660;
    const sy = 140 + rng() * 400;
    const ang = (rng() - 0.5) * 2.4;
    const len = 18 + rng() * 88;
    ctx.strokeStyle = `rgba(3, 18, 16, ${(0.18 + rng() * 0.24).toFixed(2)})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();
    bctx.strokeStyle = 'rgba(40,40,40,0.5)';
    bctx.lineWidth = 1.0;
    bctx.stroke();
  }

  const pad = 34;
  const cols = 30;
  const rows = 20;
  const gw = 1024 - pad * 2;
  const gh = 680 - pad * 2;
  const stepX = gw / cols;
  const stepY = gh / rows;

  // Fine minor grid lines (vintage sage-cream)
  ctx.strokeStyle = 'rgba(196, 224, 214, 0.24)';
  ctx.lineWidth = 0.9;
  for (let i = 0; i <= cols; i++) {
    const x = pad + i * stepX;
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, pad + gh);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = pad + j * stepY;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + gw, y);
    ctx.stroke();
  }

  // Major 5-unit thicker grid lines
  ctx.strokeStyle = 'rgba(218, 240, 230, 0.52)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= cols; i += 5) {
    const x = pad + i * stepX;
    ctx.beginPath();
    ctx.moveTo(x, pad);
    ctx.lineTo(x, pad + gh);
    ctx.stroke();
  }
  for (let j = 0; j <= rows; j += 5) {
    const y = pad + j * stepY;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + gw, y);
    ctx.stroke();
  }

  // Outer perimeter double border
  ctx.strokeStyle = 'rgba(226, 244, 236, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(pad, pad, gw, gh);
  ctx.strokeStyle = 'rgba(226, 244, 236, 0.26)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad - 6, pad - 6, gw + 12, gh + 12);

  // Corner angle guide diagonals & protractor arc
  ctx.strokeStyle = 'rgba(218, 240, 230, 0.24)';
  ctx.lineWidth = 1.1;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(pad, pad + gh);
  ctx.lineTo(pad + gh * 0.65, pad + gh * 0.35);
  ctx.moveTo(pad + gw, pad + gh);
  ctx.lineTo(pad + gw - gh * 0.65, pad + gh * 0.35);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(218, 240, 230, 0.22)';
  ctx.beginPath();
  ctx.arc(pad, pad + gh, stepX * 5, -Math.PI / 2, 0);
  ctx.stroke();

  // Edge cm ruler ticks & subtle numerals
  ctx.fillStyle = 'rgba(218, 240, 232, 0.62)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i <= cols; i++) {
    const x = pad + i * stepX;
    const tall = i % 5 === 0;
    ctx.fillRect(x - 0.5, pad - (tall ? 8 : 4), 1, tall ? 8 : 4);
    ctx.fillRect(x - 0.5, pad + gh, 1, tall ? 8 : 4);
    if (i > 0 && i < cols && i % 2 === 0) {
      ctx.fillText(String(i), x, pad - 12);
      ctx.fillText(String(i), x, pad + gh + 18);
    }
  }
  ctx.textAlign = 'right';
  for (let j = 0; j <= rows; j++) {
    const y = pad + j * stepY;
    const tall = j % 5 === 0;
    ctx.fillRect(pad - (tall ? 8 : 4), y - 0.5, tall ? 8 : 4, 1);
    ctx.fillRect(pad + gw, y - 0.5, tall ? 8 : 4, 1);
    if (j > 0 && j < rows && j % 2 === 0) {
      ctx.fillText(String(rows - j), pad - 11, y + 3.5);
    }
  }

  return {
    albedo: finishTexture(c, anisotropy, true),
    bump: finishTexture(bc, anisotropy, false),
    rough: finishTexture(rc, anisotropy, false),
  };
}

function buildBrushedMetal(anisotropy: number): {
  albedo: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(256, 256);
  const [rc, rctx] = makeCanvas(256, 256);
  const rng = seededRand(101);
  ctx.fillStyle = '#adb4bc';
  ctx.fillRect(0, 0, 256, 256);
  rctx.fillStyle = '#5c5c5c';
  rctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const shade = 160 + Math.floor((rng() - 0.5) * 44);
    ctx.fillStyle = `rgba(${shade},${shade + 3},${shade + 7},${(0.32 + rng() * 0.34).toFixed(2)})`;
    ctx.fillRect(0, y, 256, 1);
    const rv = 48 + Math.floor(rng() * 88);
    rctx.fillStyle = `rgba(${rv},${rv},${rv},0.55)`;
    rctx.fillRect(0, y, 256, 1);
  }
  return {
    albedo: finishTexture(c, anisotropy, true, true),
    rough: finishTexture(rc, anisotropy, false, true),
  };
}

function buildPlasticMaps(anisotropy: number): {
  bump: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [bc, bctx] = makeCanvas(256, 256);
  const [rc, rctx] = makeCanvas(256, 256);
  const bImg = bctx.createImageData(256, 256);
  const rImg = rctx.createImageData(256, 256);
  const rng = seededRand(202);
  for (let i = 0; i < bImg.data.length; i += 4) {
    const v = 90 + Math.floor(rng() * 82);
    bImg.data[i] = v;
    bImg.data[i + 1] = v;
    bImg.data[i + 2] = v;
    bImg.data[i + 3] = 255;

    const rv = 115 + Math.floor(rng() * 75);
    rImg.data[i] = rv;
    rImg.data[i + 1] = rv;
    rImg.data[i + 2] = rv;
    rImg.data[i + 3] = 255;
  }
  bctx.putImageData(bImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);
  return {
    bump: finishTexture(bc, anisotropy, false, true),
    rough: finishTexture(rc, anisotropy, false, true),
  };
}

function buildContactShadow(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
  g.addColorStop(0, 'rgba(6, 4, 2, 0.88)');
  g.addColorStop(0.42, 'rgba(6, 4, 2, 0.58)');
  g.addColorStop(0.74, 'rgba(6, 4, 2, 0.20)');
  g.addColorStop(1, 'rgba(6, 4, 2, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return finishTexture(c, anisotropy, true);
}

// High-contrast Rigol DS1104Z phosphor LCD (deep obsidian black + glowing yellow square / cyan sine)
function buildScopeScreen(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 320);
  ctx.fillStyle = '#03070b';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#0c1a29';
  ctx.fillRect(0, 0, 512, 30);
  ctx.fillStyle = '#24c868';
  drawRoundedRect(ctx, 10, 6, 56, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#031209';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('RUN', 20, 19);
  ctx.fillStyle = '#d4e4f4';
  ctx.fillText('H 1.00ms   1.00GSa/s   12Mpts', 80, 19);
  ctx.fillStyle = '#ffd452';
  ctx.fillText('T 0.00s', 432, 19);

  const gx = 16;
  const gy = 38;
  const gw = 480;
  const gh = 228;
  ctx.strokeStyle = 'rgba(130, 175, 215, 0.26)';
  ctx.lineWidth = 1;
  ctx.strokeRect(gx, gy, gw, gh);
  for (let i = 1; i < 12; i++) {
    const x = gx + (gw / 12) * i;
    ctx.beginPath();
    ctx.setLineDash([2, 4]);
    ctx.moveTo(x, gy);
    ctx.lineTo(x, gy + gh);
    ctx.stroke();
  }
  for (let j = 1; j < 8; j++) {
    const y = gy + (gh / 8) * j;
    ctx.beginPath();
    ctx.setLineDash([2, 4]);
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + gw, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // CH1: vibrant yellow square wave
  ctx.save();
  ctx.strokeStyle = '#ffcf24';
  ctx.lineWidth = 4.2;
  ctx.shadowColor = '#ffbe00';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let i = 0; i <= gw; i += 2) {
    const phase = ((i / gw) * 5.0) % 1;
    const high = phase < 0.5 ? 1 : 0;
    const y = gy + gh * 0.42 - (high - 0.5) * 66;
    if (i === 0) ctx.moveTo(gx + i, y);
    else ctx.lineTo(gx + i, y);
  }
  ctx.stroke();
  ctx.restore();

  // CH2: glowing cyan sine wave
  ctx.save();
  ctx.strokeStyle = '#18dcff';
  ctx.lineWidth = 4.0;
  ctx.shadowColor = '#00c6ff';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  for (let i = 0; i <= gw; i += 2) {
    const t = i / gw;
    const y = gy + gh * 0.72 - Math.sin(t * Math.PI * 6.5) * 38;
    if (i === 0) ctx.moveTo(gx + i, y);
    else ctx.lineTo(gx + i, y);
  }
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#07121e';
  ctx.fillRect(0, 276, 512, 44);
  ctx.fillStyle = '#ffd63a';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CH1  2.00V', 18, 303);
  ctx.fillStyle = '#2de1ff';
  ctx.fillText('CH2  1.00V', 164, 303);
  ctx.fillStyle = '#8fa9bf';
  ctx.fillText('TRIG: AUTO   1.00 kHz', 310, 303);

  return finishTexture(c, anisotropy, true);
}

function buildScopePanel(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#c0c6ce');
  g.addColorStop(1, '#9ca4ae');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#12161b';
  drawRoundedRect(ctx, 18, 30, 278, 174, 8);
  ctx.fill();

  ctx.fillStyle = '#e6af14';
  drawRoundedRect(ctx, 20, 8, 92, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#141414';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('RIGOL', 44, 21);
  ctx.fillStyle = '#191f26';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('DS1104Z  100MHz', 120, 21);

  ctx.strokeStyle = 'rgba(22,30,40,0.34)';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, 314, 18, 182, 152, 8);
  ctx.stroke();

  const chans = [
    {x: 344, c: '#e8b314', l: 'CH1'},
    {x: 386, c: '#15a6d4', l: 'CH2'},
    {x: 428, c: '#c23fe3', l: 'CH3'},
    {x: 470, c: '#2665e0', l: 'CH4'},
  ];
  for (const ch of chans) {
    ctx.fillStyle = '#1d242c';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(ch.l, ch.x - 10, 195);
    ctx.strokeStyle = ch.c;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ch.x, 220, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  return finishTexture(c, anisotropy, true);
}

function buildFuncGenScreen(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 260);
  ctx.fillStyle = '#061326';
  ctx.fillRect(0, 0, 512, 260);

  ctx.fillStyle = '#0a2140';
  drawRoundedRect(ctx, 14, 18, 182, 178, 8);
  ctx.fill();
  ctx.strokeStyle = '#3399ff';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = '#35ccff';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#28a8ff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  for (let i = 0; i <= 156; i += 2) {
    const t = i / 156;
    const x = 27 + i;
    const y = 107 - Math.sin(t * Math.PI * 2) * 52;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#edf6ff';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('1.000 000 kHz', 214, 72);
  ctx.fillStyle = '#bfe0ff';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('5.000 Vpp', 214, 122);
  ctx.fillText('0.000 Vdc', 214, 168);

  const keys = ['Waveform', 'Parameters', 'Ampl/Offset', 'Output'];
  keys.forEach((k, i) => {
    const x = 14 + i * 124;
    ctx.fillStyle = i === 0 ? '#185eb8' : '#0f2b4f';
    drawRoundedRect(ctx, x, 212, 114, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#eef5ff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(k, x + 16, 234);
  });

  return finishTexture(c, anisotropy, true);
}

function buildFuncGenPanel(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 224);
  const g = ctx.createLinearGradient(0, 0, 0, 224);
  g.addColorStop(0, '#afb7c0');
  g.addColorStop(1, '#8c949e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 224);

  ctx.fillStyle = '#c42323';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('〰', 18, 28);
  ctx.fillStyle = '#14191f';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('KEYSIGHT', 40, 28);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#2c343e';
  ctx.fillText('33500B  Trueform Generator', 118, 28);

  ctx.fillStyle = '#161b22';
  drawRoundedRect(ctx, 16, 40, 280, 144, 6);
  ctx.fill();

  return finishTexture(c, anisotropy, true);
}

function buildDmmScreen(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 148);
  const g = ctx.createLinearGradient(0, 0, 256, 148);
  g.addColorStop(0, '#9ba889');
  g.addColorStop(1, '#798569');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 148);
  ctx.fillStyle = '#11160e';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('AUTO   DC', 14, 24);
  ctx.font = 'bold 78px monospace';
  ctx.fillText('0.000', 10, 108);
  ctx.font = 'bold 24px monospace';
  ctx.fillText('V', 228, 108);
  return finishTexture(c, anisotropy, true);
}

function buildDmmFaceplate(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 480);
  ctx.fillStyle = '#14171c';
  ctx.fillRect(0, 0, 256, 480);
  ctx.fillStyle = '#c8231e';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('UNI-T', 24, 34);
  ctx.fillStyle = '#bcc4ce';
  ctx.font = '12px monospace';
  ctx.fillText('UT33D+', 174, 34);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 286, 74, 0, Math.PI * 2);
  ctx.stroke();

  const labels: Array<[number, string, string]> = [
    [-145, 'OFF', '#dfe4ea'],
    [-108, 'V~', '#f2c938'],
    [-70, 'V⎓', '#f2c938'],
    [-32, 'mV', '#f2c938'],
    [10, 'Ω', '#ffffff'],
    [52, '·)))', '#f2c938'],
    [96, 'mA', '#ff6b57'],
    [136, '10A', '#ff6b57'],
  ];
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (const [deg, text, color] of labels) {
    const a = (deg * Math.PI) / 180;
    ctx.fillStyle = color;
    ctx.fillText(text, 128 + Math.sin(a) * 92, 291 - Math.cos(a) * 92);
  }
  return finishTexture(c, anisotropy, true);
}

function buildPcbMaps(anisotropy: number): {
  top: THREE.CanvasTexture;
  smallBlue: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  rough: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(1024, 768);
  const [bc, bctx] = makeCanvas(1024, 768);
  const [rc, rctx] = makeCanvas(1024, 768);
  const rng = seededRand(777);

  // Rich deep forest solder mask
  const g = ctx.createLinearGradient(0, 0, 1024, 768);
  g.addColorStop(0, '#0a3a1e');
  g.addColorStop(0.5, '#072a15');
  g.addColorStop(1, '#041c0d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 768);

  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, 1024, 768);
  // Matte mask vs glossy copper trace glints
  rctx.fillStyle = '#7c7c7c';
  rctx.fillRect(0, 0, 1024, 768);

  // Subtle FR-4 fiberglass weave
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 1024; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 768);
    ctx.stroke();
  }
  for (let j = 0; j < 768; j += 10) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(1024, j);
    ctx.stroke();
  }

  const trace = (pts: Array<[number, number]>, w: number) => {
    ctx.strokeStyle = '#186b38';
    ctx.lineWidth = w;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    bctx.strokeStyle = '#d4d4d4';
    bctx.lineWidth = w;
    bctx.stroke();

    rctx.strokeStyle = '#404040';
    rctx.lineWidth = w;
    rctx.stroke();
  };

  for (let i = -9; i <= 9; i++) {
    const o = i * 9;
    trace([[512 + o, 290], [512 + o, 195], [512 + o * 2.1, 120]], 3.6);
    trace([[512 + o, 478], [512 + o, 570], [512 + o * 2.2, 650]], 3.6);
    trace([[418, 384 + o], [280, 384 + o], [160, 384 + o * 1.8]], 3.6);
    trace([[606, 384 + o], [750, 384 + o], [875, 384 + o * 1.7]], 3.6);
  }
  trace([[120, 660], [340, 660], [410, 590], [690, 590], [770, 650], [920, 650]], 11);

  for (let i = 0; i < 96; i++) {
    const x = 64 + rng() * 896;
    const y = 64 + rng() * 640;
    ctx.fillStyle = '#dcb042';
    ctx.beginPath();
    ctx.arc(x, y, 5.2, 0, Math.PI * 2);
    ctx.fill();
    rctx.fillStyle = '#222222';
    rctx.beginPath();
    rctx.arc(x, y, 5.2, 0, Math.PI * 2);
    rctx.fill();
    ctx.fillStyle = '#04140a';
    ctx.beginPath();
    ctx.arc(x, y, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(242,248,242,0.88)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 18, 18, 988, 732, 16);
  ctx.stroke();
  ctx.strokeRect(410, 282, 204, 204);
  ctx.fillStyle = '#f2f7f2';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('STM32H7 CARRIER', 92, 92);
  ctx.font = 'bold 17px monospace';
  ctx.fillText('CAN-FD · IMU · PWM', 92, 118);

  const [sc, sctx] = makeCanvas(256, 256);
  sctx.fillStyle = '#0d3669';
  sctx.fillRect(0, 0, 256, 256);
  sctx.strokeStyle = '#2466ba';
  sctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    sctx.beginPath();
    sctx.moveTo(128, 128);
    sctx.lineTo(24 + i * 30, 28);
    sctx.moveTo(128, 128);
    sctx.lineTo(24 + i * 30, 228);
    sctx.stroke();
  }
  sctx.strokeStyle = 'rgba(240,248,255,0.86)';
  sctx.lineWidth = 3;
  sctx.strokeRect(10, 10, 236, 236);
  for (let i = 0; i < 7; i++) {
    sctx.fillStyle = '#dfb24a';
    sctx.beginPath();
    sctx.arc(36 + i * 30, 28, 7, 0, Math.PI * 2);
    sctx.arc(36 + i * 30, 228, 7, 0, Math.PI * 2);
    sctx.fill();
  }

  return {
    top: finishTexture(c, anisotropy, true),
    smallBlue: finishTexture(sc, anisotropy, true),
    bump: finishTexture(bc, anisotropy, false),
    rough: finishTexture(rc, anisotropy, false),
  };
}

function buildRulerTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 140);
  const g = ctx.createLinearGradient(0, 0, 1024, 140);
  g.addColorStop(0, '#9ba2a8');
  g.addColorStop(0.28, '#cfd5db');
  g.addColorStop(0.65, '#8e959c');
  g.addColorStop(1, '#bcc2c9');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 140);

  const rng = seededRand(888);
  for (let y = 0; y < 140; y++) {
    ctx.fillStyle = rng() > 0.5
      ? `rgba(255,255,255,${(rng() * 0.1).toFixed(3)})`
      : `rgba(0,0,0,${(rng() * 0.08).toFixed(3)})`;
    ctx.fillRect(0, y, 1024, 1);
  }

  ctx.fillStyle = '#111418';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  const startX = 32;
  const endX = 992;
  const span = endX - startX;
  for (let mm = 0; mm <= 300; mm++) {
    const x = startX + (mm / 300) * span;
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0;
    const h = isCm ? 38 : isHalf ? 26 : 16;
    ctx.fillRect(x - 0.8, 0, isCm ? 1.9 : 1.0, h);
    ctx.fillRect(x - 0.8, 140 - h, isCm ? 1.9 : 1.0, h);
    if (isCm && mm % 20 === 0) {
      ctx.fillText(String(mm / 10), x, 78);
    }
  }
  return finishTexture(c, anisotropy, true);
}

function buildBrassSpongeTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const rng = seededRand(909);
  ctx.fillStyle = '#291a06';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 520; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 5 + rng() * 11;
    ctx.strokeStyle = rng() > 0.35 ? '#c4922d' : '#ebb84d';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(x, y, r, rng() * Math.PI, rng() * Math.PI + Math.PI * 1.35);
    ctx.stroke();
  }
  return finishTexture(c, anisotropy, true);
}

function buildResistorTexture(bands: string[], bodyHex: string, anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = bodyHex;
  ctx.fillRect(0, 0, 256, 128);
  const positions = [0.22, 0.36, 0.50, 0.74];
  bands.forEach((col, i) => {
    const cy = positions[i] * 128;
    ctx.fillStyle = col;
    ctx.fillRect(0, cy - 6, 256, i === 3 ? 11 : 12);
  });
  return finishTexture(c, anisotropy, true);
}

function buildCapTexture(
  label: string,
  bodyHex: string,
  stripeHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = bodyHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = stripeHex;
  ctx.fillRect(28, 0, 42, 256);
  ctx.fillStyle = bodyHex;
  ctx.font = 'bold 26px sans-serif';
  for (let y = 34; y < 250; y += 54) ctx.fillText('−', 41, y);
  ctx.fillStyle = 'rgba(235, 244, 255, 0.9)';
  ctx.save();
  ctx.translate(152, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(label, 0, -2);
  ctx.restore();
  return finishTexture(c, anisotropy, true);
}

export function createWorkbenchTextures(maxAnisotropy: number): WorkbenchTextures {
  const oak = buildOakWood(maxAnisotropy);
  const mat = buildCuttingMatMaps(maxAnisotropy);
  const metal = buildBrushedMetal(maxAnisotropy);
  const plastic = buildPlasticMaps(maxAnisotropy);
  const scopeScreen = buildScopeScreen(maxAnisotropy);
  const scopePanel = buildScopePanel(maxAnisotropy);
  const funcGenScreen = buildFuncGenScreen(maxAnisotropy);
  const funcGenPanel = buildFuncGenPanel(maxAnisotropy);
  const dmmScreen = buildDmmScreen(maxAnisotropy);
  const dmmFaceplate = buildDmmFaceplate(maxAnisotropy);
  const pcb = buildPcbMaps(maxAnisotropy);
  const rulerMetal = buildRulerTexture(maxAnisotropy);
  const brassSponge = buildBrassSpongeTexture(maxAnisotropy);
  const contactShadow = buildContactShadow(maxAnisotropy);

  const resistorMaps = new Map<string, THREE.CanvasTexture>();
  const resistorDefs: Array<[string, string[], string]> = [
    ['10k', ['#5a2e0e', '#111111', '#d45d0e', '#bd9531'], '#276aab'],
    ['220', ['#b51b1b', '#b51b1b', '#5a2e0e', '#bd9531'], '#276aab'],
    ['4k7', ['#dbb618', '#6b22a3', '#b51b1b', '#bd9531'], '#bd9f68'],
    ['1k', ['#5a2e0e', '#111111', '#b51b1b', '#bd9531'], '#276aab'],
    ['330', ['#d45d0e', '#d45d0e', '#5a2e0e', '#bd9531'], '#bd9f68'],
  ];
  for (const [key, bands, body] of resistorDefs) {
    resistorMaps.set(key, buildResistorTexture(bands, body, maxAnisotropy));
  }

  const capMaps = new Map<string, THREE.CanvasTexture>();
  capMaps.set('1000uF', buildCapTexture('1000µF 16V', '#0f1f38', '#c0cad6', maxAnisotropy));
  capMaps.set('470uF', buildCapTexture('470µF 25V', '#0f274a', '#c4d0dc', maxAnisotropy));
  capMaps.set('220uF', buildCapTexture('220µF 35V', '#12171c', '#bcc6d0', maxAnisotropy));
  capMaps.set('100uF', buildCapTexture('100µF 50V', '#122f54', '#cad4e0', maxAnisotropy));

  const all: THREE.Texture[] = [
    oak.albedo,
    oak.bump,
    oak.rough,
    mat.albedo,
    mat.bump,
    mat.rough,
    metal.albedo,
    metal.rough,
    plastic.bump,
    plastic.rough,
    scopeScreen,
    scopePanel,
    funcGenScreen,
    funcGenPanel,
    dmmScreen,
    dmmFaceplate,
    pcb.top,
    pcb.smallBlue,
    pcb.bump,
    pcb.rough,
    rulerMetal,
    brassSponge,
    contactShadow,
    ...resistorMaps.values(),
    ...capMaps.values(),
  ];

  return {
    oakWood: oak.albedo,
    oakBump: oak.bump,
    oakRoughness: oak.rough,
    cuttingMat: mat.albedo,
    cuttingMatBump: mat.bump,
    cuttingMatRoughness: mat.rough,
    brushedMetal: metal.albedo,
    metalRoughness: metal.rough,
    plasticBump: plastic.bump,
    plasticRoughness: plastic.rough,
    scopeScreen,
    scopePanel,
    funcGenScreen,
    funcGenPanel,
    dmmScreen,
    dmmFaceplate,
    pcbTop: pcb.top,
    pcbSmallBlue: pcb.smallBlue,
    pcbBump: pcb.bump,
    pcbRoughness: pcb.rough,
    rulerMetal,
    brassSponge,
    contactShadow,
    resistorMaps,
    capMaps,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
