// A drawn head, in millimetres, for trying frames without a camera and for the
// shop page's preview. Five face shapes and three heads of hair.

// half widths: f brow, c cheek, j jaw, w chin. t top of the skull, b chin, both from the eye line.
const HEADS = {
  oval: { f: 65, c: 71, j: 55, w: 25, t: 104, b: 105 },
  round: { f: 65, c: 78, j: 60, w: 29, t: 97, b: 90 },
  square: { f: 71, c: 74, j: 70, w: 43, t: 100, b: 99 },
  heart: { f: 74, c: 73, j: 48, w: 15, t: 102, b: 103 },
  long: { f: 64, c: 67, j: 57, w: 29, t: 114, b: 122 },
};
export const STYLES = [
  { id: 'short', name: 'شعر قصير' },
  { id: 'long', name: 'شعر طويل' },
  { id: 'hijab', name: 'حجاب' },
];

export const headOf = (shape) => ({ ...HEADS[shape] });
export const mixHead = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));

/** Closed outline of the head as [x, y] millimetres, y up from the eye line. */
export function headLine(h, step = 10) {
  const right = [
    [0, h.t], [h.f * .60, h.t * .93], [h.f * .97, h.t * .60], [h.c * .995, h.t * .18],
    [h.c * .985, -h.b * .16], [h.c * .5 + h.j * .5, -h.b * .40], [h.j * .97, -h.b * .62],
    [h.w * .55 + h.j * .42, -h.b * .83], [h.w * .72, -h.b * .965], [0, -h.b],
  ];
  const pts = [...right, ...right.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let s = 0; s < step; s++) {
      const t = s / step;
      const q = [0, 1].map((d) => .5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t * t + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t * t * t));
      out.push(q);
    }
  }
  return out;
}

/** The same outline as an SVG path, for the shape buttons. */
export function headPath(shape, size = 48) {
  const h = HEADS[shape];
  const k = (size * .92) / 240;
  const cy = size / 2 + ((h.t - h.b) / 2) * k;
  return `${headLine(h, 6).map(([x, y], i) => `${i ? 'L' : 'M'}${(size / 2 + x * k).toFixed(1)} ${(cy - y * k).toFixed(1)}`).join('')}Z`;
}

const SKIN = '#dca681';
const SHADE = '#c98c68';
const DEEP = '#b0714f';
const HAIR = '#2b1d18';
const HAIR2 = '#3d2a22';

export function drawAvatar(ctx, W, H, head, style = 'short') {
  const k = Math.min(W / 300, H / 372);
  const cx = W / 2;
  const cy = H * .475;
  const X = (x) => cx + x * k;
  const Y = (y) => cy - y * k;
  const line = headLine(head);
  const path = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.closePath();
  };
  const blob = (fill, draw) => {
    ctx.beginPath();
    draw();
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const M = (x, y) => ctx.moveTo(X(x), Y(y));
  const C = (a, b, c, d, e, f) => ctx.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(e), Y(f));
  const { c, t, b, f } = head;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#cfe2df');
  bg.addColorStop(1, '#a9c9c5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // hair behind the head
  if (style === 'long') {
    blob(HAIR, () => {
      M(0, t + 15);
      C(c + 14, t + 18, c + 30, t * .4, c + 27, -40);
      C(c + 25, -90, c + 34, -b - 10, c + 12, -b - 52);
      C(40, -b - 66, -40, -b - 66, -c - 12, -b - 52);
      C(-c - 34, -b - 10, -c - 25, -90, -c - 27, -40);
      C(-c - 30, t * .4, -c - 14, t + 18, 0, t + 15);
    });
  }

  // neck and shoulders
  const shirt = style === 'hijab' ? '#22484a' : '#1c5a58';
  blob(SHADE, () => {
    M(-36, -b * .55);
    C(-37, -b - 20, -38, -b - 34, -62, -b - 48);
    C(-20, -b - 90, 20, -b - 90, 62, -b - 48);
    C(38, -b - 34, 37, -b - 20, 36, -b * .55);
  });
  blob(shirt, () => {
    M(-46, -b - 32);
    C(-90, -b - 52, -146, -b - 54, -164, -b - 150);
    C(-60, -b - 190, 60, -b - 190, 164, -b - 150);
    C(146, -b - 54, 90, -b - 52, 46, -b - 32);
    C(30, -b - 72, -30, -b - 72, -46, -b - 32);
  });

  // ears
  if (style !== 'hijab') {
    for (const s of [-1, 1]) {
      blob(SHADE, () => {
        M(s * (c - 4), 10);
        C(s * (c + 18), 22, s * (c + 17), -10, s * (c + 9), -28);
        C(s * (c + 5), -40, s * (c - 5), -36, s * (c - 6), -26);
      });
      blob(DEEP, () => {
        M(s * (c + 1), 4);
        C(s * (c + 11), 8, s * (c + 10), -10, s * (c + 5), -22);
        C(s * (c + 7), -10, s * (c + 5), 0, s * (c + 1), 4);
      });
    }
  }

  // inside of the scarf, behind the face
  if (style === 'hijab') {
    blob('#b3a392', () => {
      M(0, t + 10);
      C(c + 20, t + 12, c + 20, 8, c + 10, -b * .5);
      C(c, -b - 10, 40, -b - 26, 0, -b - 26);
      C(-40, -b - 26, -c, -b - 10, -c - 10, -b * .5);
      C(-c - 20, 8, -c - 20, t + 12, 0, t + 10);
    });
  }

  // face, lit from the upper left
  path(line);
  const g = ctx.createRadialGradient(X(-20), Y(26), 10 * k, X(6), Y(-6), 125 * k);
  g.addColorStop(0, '#ebbd99');
  g.addColorStop(.55, SKIN);
  g.addColorStop(1, SHADE);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  path(line);
  ctx.clip();
  // cheeks and the shade under the brow
  for (const s of [-1, 1]) {
    const r = ctx.createRadialGradient(X(s * 42), Y(-34), 0, X(s * 42), Y(-34), 26 * k);
    r.addColorStop(0, 'rgba(214,112,84,.26)');
    r.addColorStop(1, 'rgba(214,112,84,0)');
    ctx.fillStyle = r;
    ctx.fillRect(0, 0, W, H);
    const e = ctx.createRadialGradient(X(s * 31), Y(5), 0, X(s * 31), Y(5), 24 * k);
    e.addColorStop(0, 'rgba(150,88,60,.30)');
    e.addColorStop(1, 'rgba(150,88,60,0)');
    ctx.fillStyle = e;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();

  // eyes
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    M(s * 17, -1);
    C(s * 23, 8.5, s * 37, 9, s * 45.5, 1.5);
    C(s * 38, -6, s * 25, -6.5, s * 17, -1);
    ctx.closePath();
    ctx.fillStyle = '#fbf6f1';
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#4a2c1c';
    ctx.beginPath();
    ctx.arc(X(s * 31.5), Y(1.2), 6.1 * k, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#120a07';
    ctx.beginPath();
    ctx.arc(X(s * 31.5), Y(1.2), 2.9 * k, 0, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(60,30,20,.22)';
    ctx.fillRect(X(-60), Y(9), 120 * k, 4.4 * k);
    ctx.restore();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(X(s * 31.5 - 2), Y(3.4), 1.35 * k, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#2a1712';
    ctx.lineCap = 'round';
    ctx.lineWidth = (style === 'short' ? 1.9 : 2.7) * k;
    ctx.beginPath();
    M(s * 17, -1);
    C(s * 23, 8.5, s * 37, 9, s * (style === 'short' ? 45.5 : 48), style === 'short' ? 1.5 : 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,66,44,.55)';
    ctx.lineWidth = 1.1 * k;
    ctx.beginPath();
    M(s * 18, 5);
    C(s * 25, 13, s * 38, 13, s * 46, 6);
    ctx.stroke();
    // brow
    const thick = style === 'short' ? 1 : .62;
    blob(HAIR, () => {
      M(s * 13.5, 17);
      C(s * 24, 23 + thick, s * 38, 25 + thick, s * 51, 15.5);
      C(s * 38, 20 - thick, s * 25, 17.5 - 2.4 * thick, s * 14, 11.5 + 2 * (1 - thick));
    });
  }

  // nose
  const ny = -b * .40;
  ctx.strokeStyle = 'rgba(150,86,58,.60)';
  ctx.lineWidth = 1.7 * k;
  ctx.beginPath();
  M(9.5, 4);
  C(6.5, -10, 9, -24, 12.5, ny + 5);
  ctx.stroke();
  blob('rgba(255,226,203,.42)', () => {
    M(-1.5, 2);
    C(1.6, -14, 3, -26, 4, ny + 4);
    C(-1, ny + 1, -5, ny + 2, -5, ny + 7);
    C(-3, -20, -3, -10, -1.5, 2);
  });
  ctx.strokeStyle = DEEP;
  ctx.lineWidth = 2 * k;
  ctx.beginPath();
  M(-13.5, ny + 1);
  C(-11, ny - 5, -6, ny - 3.5, 0, ny - 5.5);
  C(6, ny - 3.5, 11, ny - 5, 13.5, ny + 1);
  ctx.stroke();

  // mouth
  const my = -b * .665;
  const lip = style === 'short' ? '#b8664f' : '#b9483f';
  blob(lip, () => {
    M(-23, my + .8);
    C(-13, my + 6.6, -5, my + 7.6, 0, my + 5);
    C(5, my + 7.6, 13, my + 6.6, 23, my + .8);
    C(12, my + .4, -12, my + .4, -23, my + .8);
  });
  blob(style === 'short' ? '#c97a61' : '#cb5c50', () => {
    M(-23, my + .8);
    C(-12, my - .8, 12, my - .8, 23, my + .8);
    C(13, my - 10.5, -13, my - 10.5, -23, my + .8);
  });
  ctx.strokeStyle = 'rgba(96,34,26,.75)';
  ctx.lineWidth = 1.3 * k;
  ctx.beginPath();
  M(-23.5, my + 1.2);
  C(-12, my - .9, 12, my - .9, 23.5, my + 1.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(176,113,79,.55)';
  ctx.lineWidth = 1.8 * k;
  ctx.beginPath();
  M(-9, my - 14.5);
  C(-4, my - 16.5, 4, my - 16.5, 9, my - 14.5);
  ctx.stroke();

  // hair in front, or the scarf
  if (style === 'short') {
    blob(HAIR, () => {
      M(-c - 3, 14);
      C(-c - 9, t * .55, -c - 2, t + 16, -8, t + 19);
      C(c * .72, t + 24, c + 12, t * .66, c + 3, 14);
      C(c - 2, 24, c - 3, t * .44, f * .80, t * .56);
      C(f * .4, t * .72, -f * .1, t * .52, -f * .62, t * .66);
      C(-f * .95, t * .60, -c + 2, 34, -c - 3, 14);
    });
    blob(HAIR2, () => {
      M(-f * .6, t * .70);
      C(-f * .2, t * 1.02, f * .4, t * 1.08, f * .82, t * .74);
      C(f * .36, t * .94, -f * .1, t * .86, -f * .6, t * .70);
    });
  } else if (style === 'long') {
    blob(HAIR, () => {
      M(-6, t + 14);
      C(c * .9, t + 20, c + 20, t * .5, c + 14, -44);
      C(c + 6, -8, c - 2, t * .34, f * .62, t * .60);
      C(f * .28, t * .78, 0, t * .82, -6, t * .84);
      C(-f * .34, t * .78, -f * .74, t * .58, -c + 3, t * .16);
      C(-c - 4, 0, -c - 8, -24, -c - 14, -44);
      C(-c - 20, t * .5, -c * .9, t + 20, -6, t + 14);
    });
    ctx.strokeStyle = HAIR2;
    ctx.lineWidth = 2.4 * k;
    ctx.beginPath();
    M(-4, t + 8);
    C(f * .5, t * .98, c * .94, t * .6, c + 6, 6);
    ctx.stroke();
  } else {
    const cloth = ctx.createLinearGradient(X(-90), 0, X(90), 0);
    cloth.addColorStop(0, '#f2ebe2');
    cloth.addColorStop(1, '#d6c9ba');
    ctx.beginPath();
    M(0, t + 17);
    C(c + 26, t + 20, c + 26, 8, c + 15, -b * .5);
    C(c + 8, -b - 14, 74, -b - 40, 96, -b - 74);
    C(40, -b - 118, -46, -b - 118, -100, -b - 78);
    C(-72, -b - 40, -c - 8, -b - 14, -c - 15, -b * .5);
    C(-c - 26, 8, -c - 26, t + 20, 0, t + 17);
    // the opening round the face
    M(0, t * .60);
    C(-f * .72, t * .58, -c + 5, t * .30, -c + 5, -4);
    C(-c + 5, -b * .52, -head.j + 4, -b * .86, 0, -b - 1);
    C(head.j - 4, -b * .86, c - 5, -b * .52, c - 5, -4);
    C(c - 5, t * .30, f * .72, t * .58, 0, t * .60);
    ctx.fillStyle = cloth;
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(130,108,88,.38)';
    ctx.lineWidth = 1.8 * k;
    for (const q of [[[-c + 1, -b * .5], [-58, -b - 4, 6, -b - 22, 82, -b - 62]], [[-c - 8, -b * .3], [-84, -b - 10, -40, -b - 50, 34, -b - 92]], [[-c - 4, 20], [-c - 8, t * .7, -40, t + 6, 6, t + 5]]]) {
      ctx.beginPath();
      M(...q[0]);
      C(...q[1]);
      ctx.stroke();
    }
  }

  const ear = style === 'hijab' ? c - 9 : c + 2;
  return {
    ax: cx, ay: cy, az: 0, k, D: 600, front: 6, eyeY: 1,
    R: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    ears: [[-ear, -6, -70], [ear, -6, -70]],
    outline: (style === 'hijab' ? line.map(([x, y]) => [x * 1.16, y, -7]) : line.map(([x, y]) => [x, y, -7])),
    box: { cx, cy: Y((t - b) / 2), w: 2 * c * k },
  };
}
