// Reads the face on this device: landmarks, head pose, real-world scale, shape.
// Coordinates: canvas pixels (x right, y down, z away from the camera) for the
// landmarks; head-local millimetres (x right, y up, z towards the camera),
// zero between the eyes, for everything the glasses use.

const VERSION = '1.5.0';
const LIB = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const IRIS_MM = 11.7;      // the iris is close to this size in almost every adult
const EYES_MM = 90;        // usual distance between the outer eye corners
const VIEW_MM = 560;       // usual distance from the camera

let engine;
let triangles;

export function loadEngine() {
  engine ??= (async () => {
    const v = await import(`${LIB}/vision_bundle.mjs`);
    const files = await v.FilesetResolver.forVisionTasks(`${LIB}/wasm`);
    const make = (delegate) => v.FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: 'VIDEO',
      numFaces: 1,
      outputFacialTransformationMatrixes: true,
    });
    let lm;
    try {
      lm = await make('GPU');
    } catch {
      lm = await make('CPU');
    }
    const e = v.FaceLandmarker.FACE_LANDMARKS_TESSELATION;
    triangles = new Uint16Array(e.length);
    for (let i = 0; i < e.length; i++) triangles[i] = e[i].start;
    return lm;
  })();
  engine.catch(() => { engine = undefined; });
  return engine;
}

export const faceTriangles = () => triangles;

let clock = 0;
/** One look at a canvas. Returns null when no face is there. */
export async function look(canvas) {
  const lm = await loadEngine();
  return lookNow(lm, canvas);
}
export function lookNow(lm, canvas) {
  clock = Math.max(clock + 1, performance.now());
  const r = lm.detectForVideo(canvas, clock);
  const f = r.faceLandmarks?.[0];
  const m = r.facialTransformationMatrixes?.[0]?.data;
  if (!f || !m) return null;
  const W = canvas.width;
  const H = canvas.height;
  const n = f.length;
  const P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    P[i * 3] = f[i].x * W;
    P[i * 3 + 1] = f[i].y * H;
    P[i * 3 + 2] = f[i].z * W;
  }
  const s = Math.hypot(m[0], m[1], m[2]) || 1;
  // rows of R: camera axis = R * head axis
  const R = [m[0] / s, m[4] / s, m[8] / s, m[1] / s, m[5] / s, m[9] / s, m[2] / s, m[6] / s, m[10] / s];
  return { P, R, W, H };
}

const at = (P, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
const dist = (P, a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s[s.length >> 1];
};
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** Head-local millimetres of landmark i, with the camera's perspective taken out. */
function local(raw, k, i) {
  const { P, R } = raw;
  const a = at(P, 168);
  const p = at(P, i);
  const Z = -(p[2] - a[2]) / k;
  const f = (VIEW_MM - Z) / VIEW_MM;
  const X = ((p[0] - a[0]) / k) * f;
  const Y = (-(p[1] - a[1]) / k) * f;
  return [R[0] * X + R[3] * Y + R[6] * Z, R[1] * X + R[4] * Y + R[7] * Z, R[2] * X + R[5] * Y + R[8] * Z];
}

export function angles(R) {
  const deg = 180 / Math.PI;
  return {
    yaw: Math.atan2(R[2], R[8]) * deg,
    pitch: Math.asin(clamp(-R[5], -1, 1)) * deg,
    roll: Math.atan2(R[3], R[0]) * deg,
  };
}

/** What stops this frame from being a fair measurement, if anything. */
export function framing(raw) {
  if (!raw) return { face: false, near: false, straight: false, hint: 'وقّف قدام الكاميرا' };
  const { P, W, H } = raw;
  const w = dist(P, 234, 454);
  const cx = (P[234 * 3] + P[454 * 3]) / 2;
  const cy = (P[10 * 3 + 1] + P[152 * 3 + 1]) / 2;
  const a = angles(raw.R);
  const small = w < Math.min(W, H) * .24;
  const big = P[10 * 3 + 1] < H * .01 || P[152 * 3 + 1] > H * .99 || w > W * .85;
  const off = Math.abs(cx - W / 2) > W * .24 || Math.abs(cy - H / 2) > H * .26;
  const turned = Math.abs(a.yaw) > 11 || Math.abs(a.pitch) > 17 || Math.abs(a.roll) > 10;
  let hint = '';
  if (small) hint = 'قرّب شوي على الكاميرا';
  else if (big) hint = 'بعّد شوي عن الكاميرا';
  else if (off) hint = 'خلي وجهك بنص الدائرة';
  else if (Math.abs(a.roll) > 10) hint = 'عدّل راسك، لا تميله';
  else if (turned) hint = 'اتطلّع على الكاميرا مباشرة';
  return { face: true, near: !small && !big && !off, straight: !turned, hint };
}

// Width ratios of an average head, and how much people differ from it.
const NORMS = {
  length: [1.17, .075],
  brow: [.82, .034],
  jaw: [.775, .040],
  chin: [.531, .045],
};
// Where each shape sits, in "how far from average" units.
const TYPES = {
  oval: { length: .35, brow: .1, jaw: -.35, chin: -.35 },
  round: { length: -1.15, brow: -.1, jaw: .25, chin: .25 },
  square: { length: -.35, brow: .4, jaw: 1.25, chin: 1.2 },
  heart: { length: .1, brow: .95, jaw: -1.15, chin: -1.15 },
  long: { length: 1.65, brow: -.1, jaw: .1, chin: .1 },
};
const WEIGHT = { length: 1.25, brow: .8, jaw: 1, chin: .8 };

export function shapeOf(ratios) {
  const z = {};
  for (const k in NORMS) z[k] = clamp((ratios[k] - NORMS[k][0]) / NORMS[k][1], -2.4, 2.4);
  const order = Object.entries(TYPES).map(([id, t]) => {
    let d = 0;
    for (const k in t) d += WEIGHT[k] * (z[k] - t[k]) ** 2;
    return { id, d: Math.sqrt(d) };
  }).sort((a, b) => a.d - b.d);
  return { shape: order[0].id, second: order[1].d - order[0].d < .22 ? order[1].id : null, z, order };
}

/** Collects good frames and turns them into one steady measurement. */
export class Measure {
  constructor(need = 24) {
    this.need = need;
    this.rows = [];
  }

  add(raw) {
    const { P } = raw;
    const corners = dist(P, 33, 263);
    const iris = (dist(P, 469, 471) + dist(P, 474, 476)) / 2;
    const k = corners / EYES_MM;
    const L = (i) => local(raw, k, i);
    const span = (a, b) => Math.abs(L(b)[0] - L(a)[0]);
    const cheek = span(234, 454);
    this.rows.push({
      eyes: (corners / iris) * IRIS_MM,
      cheek,
      length: Math.abs(L(10)[1] - L(152)[1]) / cheek,
      brow: span(54, 284) / cheek,
      jaw: span(172, 397) / cheek,
      chin: span(150, 379) / cheek,
    });
    return this.rows.length / this.need;
  }

  get progress() {
    return Math.min(1, this.rows.length / this.need);
  }

  result() {
    const m = {};
    for (const k of Object.keys(this.rows[0])) m[k] = median(this.rows.map((r) => r[k]));
    // The iris gives the real size; it is noisy, so it is averaged with the usual one.
    const eyesMm = (clamp(m.eyes, 80, 102) + EYES_MM) / 2;
    const cheekMm = m.cheek * (eyesMm / EYES_MM);
    return { ...shapeOf(m), ratios: m, eyesMm, fitMm: cheekMm * .92 };
  }
}

// ---- smoothing ----
const TAU = Math.PI * 2;
const alphaOf = (cut, dt) => 1 / (1 + 1 / (TAU * cut * dt));

function quat(R) {
  const [a, b, c, d, e, f, g, h, i] = R;
  const t = a + e + i;
  let q;
  if (t > 0) {
    const s = .5 / Math.sqrt(t + 1);
    q = [(h - f) * s, (c - g) * s, (d - b) * s, .25 / s];
  } else if (a > e && a > i) {
    const s = 2 * Math.sqrt(1 + a - e - i);
    q = [.25 * s, (b + d) / s, (c + g) / s, (h - f) / s];
  } else if (e > i) {
    const s = 2 * Math.sqrt(1 + e - a - i);
    q = [(b + d) / s, .25 * s, (f + h) / s, (c - g) / s];
  } else {
    const s = 2 * Math.sqrt(1 + i - a - e);
    q = [(c + g) / s, (f + h) / s, .25 * s, (d - b) / s];
  }
  return q;
}
function matrix([x, y, z, w]) {
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
    2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
    2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y),
  ];
}

/** Turns raw looks into the steady pose the glasses sit on. */
export class Tracker {
  constructor() {
    this.eyesMm = EYES_MM;
    this.reset();
  }

  reset() {
    this.s = null;
  }

  update(raw, now) {
    const { P } = raw;
    const kRaw = dist(P, 33, 263) / this.eyesMm;
    const a = at(P, 168);
    const eyeY = (local(raw, kRaw, 33)[1] + local(raw, kRaw, 263)[1] + local(raw, kRaw, 133)[1] + local(raw, kRaw, 362)[1]) / 4;
    const ears = [local(raw, kRaw, 234), local(raw, kRaw, 454)];
    let q = quat(raw.R);
    if (!this.s || now - this.s.t > 600) {
      this.s = { t: now, a, k: kRaw, q, eyeY, ears, v: 0, w: 0 };
    } else {
      const s = this.s;
      const dt = clamp((now - s.t) / 1000, .004, .2);
      const mm = Math.hypot(a[0] - s.a[0], a[1] - s.a[1]) / kRaw;
      s.v += (mm / dt - s.v) * alphaOf(4, dt);
      const f = alphaOf(1.6 + s.v * .055, dt);
      s.a = s.a.map((x, i) => x + (a[i] - x) * f);
      s.k += (kRaw - s.k) * alphaOf(1.1 + s.v * .02, dt);
      let dot = q[0] * s.q[0] + q[1] * s.q[1] + q[2] * s.q[2] + q[3] * s.q[3];
      if (dot < 0) {
        q = q.map((x) => -x);
        dot = -dot;
      }
      const turn = (2 * Math.acos(Math.min(1, dot)) * 180) / Math.PI;
      s.w += (turn / dt - s.w) * alphaOf(4, dt);
      const g = alphaOf(1.3 + s.w * .06, dt);
      s.q = s.q.map((x, i) => x + (q[i] - x) * g);
      const l = Math.hypot(...s.q);
      s.q = s.q.map((x) => x / l);
      const slow = alphaOf(.8, dt);
      s.eyeY += (eyeY - s.eyeY) * slow;
      s.ears = s.ears.map((e, j) => e.map((x, i) => x + (ears[j][i] - x) * slow));
      s.t = now;
    }
    const s = this.s;
    return {
      ax: s.a[0], ay: s.a[1], az: s.a[2], k: s.k, R: matrix(s.q), D: VIEW_MM,
      eyeY: s.eyeY, ears: s.ears, points: P,
      box: { cx: (P[234 * 3] + P[454 * 3]) / 2, cy: (P[10 * 3 + 1] + P[152 * 3 + 1]) / 2, w: dist(P, 234, 454) },
    };
  }
}
