// Turns a shop's own photo of a pair of glasses (front view, plain light
// background) into what the mirror needs: the frame alone, its lenses, a card
// picture and a few measurements. Runs on this device.

const MAXW = 1200;
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;

export async function cutout(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, MAXW / img.width, MAXW / img.height);
  const w = Math.round(img.width * k);
  const h = Math.round(img.height * k);
  if (w < 160 || h < 60) throw new Error('small');
  const c = canvasOf(w, h);
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const im = x.getImageData(0, 0, w, h);
  const d = im.data;
  const n = w * h;

  // what the background looks like, from the picture's edge
  const edge = [];
  for (let i = 0; i < w; i += 2) edge.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j += 2) edge.push(j * w, j * w + w - 1);
  const clear = edge.filter((i) => d[i * 4 + 3] < 24).length > edge.length * .6;
  const bg = [0, 1, 2].map((q) => {
    const s = edge.filter((i) => d[i * 4 + 3] > 200).map((i) => d[i * 4 + q]).sort((a, b) => a - b);
    return s.length ? s[s.length >> 1] : 255;
  });

  // 0 = background, 1 = solid, with a soft step between
  const solid = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3] / 255;
    if (clear) {
      solid[i] = a;
      continue;
    }
    const e = Math.hypot(d[i * 4] - bg[0], d[i * 4 + 1] - bg[1], d[i * 4 + 2] - bg[2]);
    solid[i] = Math.min(1, Math.max(0, (e - 26) / 46)) * a;
  }

  // everything see-through that touches the edge is outside; the rest is lens
  const kind = new Uint8Array(n);
  const stack = new Int32Array(n);
  const flood = (seed, mark) => {
    let top = 0;
    let size = 0;
    stack[top++] = seed;
    kind[seed] = mark;
    while (top) {
      const i = stack[--top];
      size++;
      const px = i % w;
      if (px > 0 && !kind[i - 1] && solid[i - 1] < .5) { kind[i - 1] = mark; stack[top++] = i - 1; }
      if (px < w - 1 && !kind[i + 1] && solid[i + 1] < .5) { kind[i + 1] = mark; stack[top++] = i + 1; }
      if (i >= w && !kind[i - w] && solid[i - w] < .5) { kind[i - w] = mark; stack[top++] = i - w; }
      if (i < n - w && !kind[i + w] && solid[i + w] < .5) { kind[i + w] = mark; stack[top++] = i + w; }
    }
    return size;
  };
  for (const i of edge) if (!kind[i] && solid[i] < .5) flood(i, 1);
  const holes = [];
  for (let i = 0; i < n; i++) if (!kind[i] && solid[i] < .5 && holes.length < 250) holes.push({ mark: holes.length + 2, size: flood(i, holes.length + 2) });
  const lens = new Set(holes.filter((q) => q.size > n * .012).map((q) => q.mark));

  // where the frame is, ignoring specks
  const cols = new Uint32Array(w);
  const rows = new Uint32Array(h);
  for (let i = 0; i < n; i++) {
    if (solid[i] > .6) {
      cols[i % w]++;
      rows[(i / w) | 0]++;
    }
  }
  const span = (a, min) => {
    let s = 0;
    let e = a.length - 1;
    while (s < e && a[s] < min) s++;
    while (e > s && a[e] < min) e--;
    return [s, e];
  };
  const [x0, x1] = span(cols, 3);
  const [y0, y1] = span(rows, 3);
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  if (bw < 100 || bh < 24) throw new Error('empty');
  if (!clear && (bw > w * .995 || bh > h * .995)) throw new Error('background');

  const front = canvasOf(bw, bh);
  const mask = canvasOf(bw, bh);
  const fx = front.getContext('2d');
  const mx = mask.getContext('2d');
  const F = fx.createImageData(bw, bh);
  const M = mx.createImageData(bw, bh);
  for (let j = 0; j < bh; j++) {
    for (let i = 0; i < bw; i++) {
      const s = (j + y0) * w + i + x0;
      const o = (j * bw + i) * 4;
      const a = solid[s];
      for (let q = 0; q < 3; q++) {
        // take the background's colour back out of the soft edge
        F.data[o + q] = clear || a <= .02 ? d[s * 4 + q] : Math.max(0, Math.min(255, (d[s * 4 + q] - bg[q] * (1 - a)) / a));
      }
      F.data[o + 3] = a * 255;
      const m = lens.has(kind[s]) ? 255 : 0;
      M.data[o] = M.data[o + 1] = M.data[o + 2] = m;
      M.data[o + 3] = 255;
    }
  }
  fx.putImageData(F, 0, 0);
  mx.putImageData(M, 0, 0);

  // where the arms start: the middle of the material at the two outer ends
  let sy = 0;
  let sw = 0;
  let lo = bh;
  let hi = 0;
  const col = [0, 0, 0];
  const strip = Math.max(3, Math.round(bw * .022));
  for (let j = 0; j < bh; j++) {
    for (let i = 0; i < strip; i++) {
      for (const q of [i, bw - 1 - i]) {
        const o = (j * bw + q) * 4;
        const a = F.data[o + 3] / 255;
        if (a > .6) {
          sy += j * a;
          sw += a;
          lo = Math.min(lo, j);
          hi = Math.max(hi, j);
          for (let z = 0; z < 3; z++) col[z] += F.data[o + z] * a;
        }
      }
    }
  }
  const hinge = sw ? sy / sw : bh * .3;
  const temple = sw ? hex(col.map((v) => v / sw)) : '#222222';
  const thick = sw ? (hi - lo) / bw : .03;

  const thumb = canvasOf(720, Math.round((720 * bh) / bw));
  const tx = thumb.getContext('2d');
  tx.imageSmoothingQuality = 'high';
  tx.drawImage(front, 0, 0, thumb.width, thumb.height);

  return { front, mask, thumb, bw, bh, hinge, temple, thick, lenses: lens.size };
}

/** The mirror's measurements for a cut-out frame of the given real width. */
export function metaOf(cut, widthMm, lift = 0) {
  const mm = widthMm / cut.bw;
  const imgH = cut.bh * mm;
  return {
    w: widthMm, imgW: widthMm, imgH,
    pivotY: imgH * .5, hingeY: imgH * .5 - cut.hinge * mm, lensH: imgH * .86,
    temple: cut.temple, templeH: Math.max(1.7, Math.min(5, cut.thick * widthMm * .8)), templeA: 1,
    tint: { top: '#eaf4f3', bottom: '#eaf4f3', aTop: .1, aBottom: .06 },
    lift,
  };
}

export const blobOf = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/webp', .92));
