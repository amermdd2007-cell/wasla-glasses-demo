// The start screen's plate: a field of dots, like the colour plates in an
// optician's room, where the warm dots draw a pair of glasses. The pair changes
// every few seconds, the new one spreading out from the bridge.

const COOL = ['#1f6d69', '#2f8f86', '#58aa9d', '#8cc7b9', '#b9ddd2', '#3f7f86'];
const WARM = ['#d8431a', '#ee6a35', '#f58a4b', '#c23410', '#f7a469'];
const N = 520;

function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// one lens, drawn round (0,0), about 150 wide
const LENS = {
  round: (c) => c.arc(0, 0, 72, 0, 7),
  square: (c) => c.roundRect(-76, -58, 152, 116, 26),
  aviator: (c) => {
    c.moveTo(-72, -52);
    c.bezierCurveTo(-30, -66, 40, -66, 78, -48);
    c.bezierCurveTo(88, 0, 62, 66, 14, 72);
    c.bezierCurveTo(-34, 74, -70, 14, -72, -52);
  },
  cat: (c) => {
    c.moveTo(-72, -26);
    c.bezierCurveTo(-30, -52, 40, -54, 98, -80);
    c.bezierCurveTo(98, -12, 70, 56, 6, 58);
    c.bezierCurveTo(-46, 60, -72, 20, -72, -26);
  },
  hex: (c) => {
    [[-40, -66], [40, -66], [80, 4], [42, 66], [-42, 66], [-80, 4]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  },
};
const ORDER = ['round', 'cat', 'square', 'aviator', 'hex'];

function glasses(kind) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.lineWidth = 34;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.save();
    c.translate(N / 2 + s * 108, N / 2 + 6);
    c.scale(s, 1);
    c.beginPath();
    LENS[kind](c);
    c.closePath();
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.moveTo(N / 2 - 34, N / 2 - 12);
  c.quadraticCurveTo(N / 2, N / 2 - 34, N / 2 + 34, N / 2 - 12);
  c.stroke();
  return c.getImageData(0, 0, N, N).data;
}

function pack() {
  const r = rng(41);
  const dots = [];
  const cell = 34;
  const map = new Map();
  const key = (x, y) => `${(x / cell) | 0},${(y / cell) | 0}`;
  for (const [size, tries] of [[12.5, 260], [10, 900], [7.6, 2600], [5.4, 5200], [3.6, 8000]]) {
    for (let i = 0; i < tries; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * (N / 2 - size - 3);
      const x = N / 2 + Math.cos(a) * d;
      const y = N / 2 + Math.sin(a) * d;
      const s = size * (.86 + r() * .2);
      let ok = true;
      const gx = (x / cell) | 0;
      const gy = (y / cell) | 0;
      for (let u = -1; u <= 1 && ok; u++) {
        for (let v = -1; v <= 1 && ok; v++) {
          for (const q of map.get(`${gx + u},${gy + v}`) ?? []) {
            if (Math.hypot(q.x - x, q.y - y) < q.s + s + 1.3) {
              ok = false;
              break;
            }
          }
        }
      }
      if (!ok) continue;
      const q = { x, y, s, cool: COOL[(r() * COOL.length) | 0], warm: WARM[(r() * WARM.length) | 0], far: Math.hypot(x - N / 2, y - N / 2) / (N / 2), j: r() };
      dots.push(q);
      const k = key(x, y);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(q);
    }
  }
  return dots;
}

export function plate(canvas) {
  const c = canvas.getContext('2d');
  const k = canvas.width / N;
  const dots = pack();
  const masks = ORDER.map((o) => {
    const d = glasses(o);
    return dots.map((q) => d[((q.y | 0) * N + (q.x | 0)) * 4 + 3] > 128);
  });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let from = null;
  let to = 0;
  let t0 = performance.now() + 250;
  let raf = 0;
  let timer = 0;
  const DUR = 900;

  function draw(now) {
    const t = calm.matches ? DUR * 3 : now - t0;
    c.clearRect(0, 0, canvas.width, canvas.height);
    let busy = false;
    dots.forEach((q, i) => {
      const delay = q.far * 620 + q.j * 140;
      const p = Math.min(1, Math.max(0, (t - delay) / 420));
      if (p < 1) busy = true;
      const was = from === null ? null : masks[from][i];
      const is = masks[to][i];
      let s = q.s;
      let col;
      if (was === null) {
        // first showing: every dot opens in place
        const e = 1 - (1 - p) ** 3;
        s *= .55 + .45 * e;
        c.globalAlpha = e;
        col = is ? q.warm : q.cool;
      } else {
        c.globalAlpha = 1;
        col = p < .5 === was ? q.warm : q.cool;
        if (was === is) col = is ? q.warm : q.cool;
        else s *= 1 - .45 * Math.sin(p * Math.PI);
      }
      c.fillStyle = col;
      c.beginPath();
      c.arc(q.x * k, q.y * k, s * k, 0, 7);
      c.fill();
    });
    c.globalAlpha = 1;
    raf = busy ? requestAnimationFrame(draw) : 0;
  }

  function turn() {
    from = to;
    to = (to + 1) % ORDER.length;
    t0 = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }

  return {
    start() {
      this.stop();
      raf = requestAnimationFrame(draw);
      timer = setInterval(() => document.hidden || turn(), 3600);
    },
    stop() {
      clearInterval(timer);
      cancelAnimationFrame(raf);
    },
  };
}
