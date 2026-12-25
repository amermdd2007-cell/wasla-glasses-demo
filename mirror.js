// Built by tools/build.py from js/. Edit the files there.
(() => {
'use strict';
const BUILD = window.BUILD = 'b30a364181';
if (document.documentElement.dataset.build !== BUILD && location.protocol.startsWith('http') && sessionStorage.getItem(`fresh:${location.pathname}`) !== BUILD) {
  sessionStorage.setItem(`fresh:${location.pathname}`, BUILD);
  fetch(location.href, { cache: 'reload' }).finally(() => location.reload());
  return;
}
const $m = {};
// ---- js/catalog.js ----
$m.catalog = (() => {
// Demo stock, face shapes and the styling rules that match one to the other.

const SHAPES = {
  oval: { name: 'بيضاوي', advice: 'وجهك متوازن، فأغلب الأشكال بتلبقله. ركّز على العرض وعلى اللي بيعجبك.' },
  round: { name: 'دائري', advice: 'النظارات اللي فيها زوايا بتعطي وجهك تحديد وبتخليه يبين أطول.' },
  square: { name: 'مربع', advice: 'النظارات الدائرية والناعمة بتخفف من زوايا الفك والجبين.' },
  heart: { name: 'قلب', advice: 'النظارات الخفيفة والناعمة من تحت بتوازن الجبين العريض مع الذقن.' },
  long: { name: 'طويل', advice: 'النظارات العالية والعريضة بتقصّر طول الوجه وبتوازنه.' },
};

const FAMILIES = {
  rect: 'مستطيلة',
  square: 'مربعة',
  wayfarer: 'كلاسيكية عريضة',
  round: 'دائرية',
  panto: 'دائرية ناعمة',
  oval: 'بيضاوية',
  cat: 'عين القطة',
  aviator: 'أفياتور',
  brow: 'إطار من فوق',
  hex: 'سداسية',
  rimless: 'بدون إطار',
  butterfly: 'كبيرة',
  shield: 'عدسة وحدة',
};

// How well each family balances each face shape, 0 to 1.
const AFFINITY = {
  oval: { rect: .80, square: .86, wayfarer: .95, round: .76, panto: .88, oval: .60, cat: .85, aviator: .90, brow: .84, hex: .80, rimless: .70, butterfly: .74, shield: .72 },
  round: { rect: 1, square: .90, wayfarer: .93, round: .18, panto: .40, oval: .28, cat: .86, aviator: .56, brow: .84, hex: .80, rimless: .50, butterfly: .48, shield: .62 },
  square: { rect: .34, square: .18, wayfarer: .48, round: 1, panto: .96, oval: .90, cat: .68, aviator: .85, brow: .52, hex: .54, rimless: .75, butterfly: .58, shield: .50 },
  heart: { rect: .60, square: .54, wayfarer: .64, round: .84, panto: 1, oval: .86, cat: .38, aviator: .90, brow: .34, hex: .70, rimless: .94, butterfly: .48, shield: .46 },
  long: { rect: .34, square: 1, wayfarer: .90, round: .74, panto: .80, oval: .34, cat: .60, aviator: .80, brow: .92, hex: .75, rimless: .40, butterfly: .99, shield: .86 },
};

const GROUP = {
  rect: 'flat', square: 'angular', wayfarer: 'angular', hex: 'angular', brow: 'brow',
  round: 'curved', panto: 'curved', oval: 'small', cat: 'cat', aviator: 'aviator', rimless: 'rimless', butterfly: 'big', shield: 'shield',
};

const REASONS = {
  oval: {
    flat: 'خطوطها المستقيمة بتعطي وجهك تحديد بدون ما تغيّر توازنه.',
    angular: 'زواياها بتبرز على وجهك المتوازن.',
    brow: 'خطها الغامق من فوق بيبرز العيون والحواجب.',
    curved: 'ناعمة وبتمشي مع خطوط وجهك.',
    small: 'هادية وقريبة من شكل وجهك، فما بتبرز كثير.',
    cat: 'طرفها المرفوع بيرفع النظر لفوق وبيبرز الخدود.',
    aviator: 'نزلتها بتمشي مع خط الخد عندك.',
    rimless: 'خفيفة وبتخلي ملامحك هي اللي تبين.',
    big: 'كبيرة وبتغطي جزء من الوجه، ستايل واضح.',
    shield: 'عدسة وحدة عريضة، ستايل رياضي جريء على وجه متوازن.',
  },
  round: {
    flat: 'خطوطها المستقيمة بتعطي وجهك تحديد وبتطوّله شوي.',
    angular: 'زواياها بتكسر استدارة الوجه وبتعطيه تحديد.',
    brow: 'خطها الغامق من فوق بيرفع النظر وبيطوّل الوجه.',
    curved: 'دائرية مثل وجهك، فبتزيد الاستدارة.',
    small: 'ناعمة وصغيرة، فبتخلي الوجه يبين أعرض.',
    cat: 'طرفها المرفوع بيشد النظر لفوق وبيطوّل الوجه.',
    aviator: 'نازلة لتحت، فبتبرز الخدود أكثر.',
    rimless: 'خفيفة، بس ما بتعطي تحديد للوجه.',
    big: 'كبيرة وبتغطي الخدود، فالوجه بيبين أقصر.',
    shield: 'خطها المستقيم من فوق بيعطي وجهك تحديد.',
  },
  square: {
    flat: 'خطوطها مستقيمة مثل الفك، فبتزيد الزوايا.',
    angular: 'زواياها بتشبه زوايا وجهك، فبتبرزها أكثر.',
    brow: 'خطها الثقيل من فوق بيبرز عرض الجبين.',
    curved: 'استدارتها بتنعّم خط الفك والجبين.',
    small: 'خطها الناعم بيخفف من زوايا الوجه.',
    cat: 'طرفها المرفوع بياخد النظر بعيد عن الفك.',
    aviator: 'نزلتها الناعمة بتخفف من عرض الفك.',
    rimless: 'خفيفة وما بتزيد على زوايا الوجه.',
    big: 'عريضة من فوق، فبتوازن عرض الفك.',
    shield: 'عريضة ومستقيمة، فبتبرز زوايا الوجه.',
  },
  heart: {
    flat: 'خطها المستقيم مقبول، والأحسن يكون لونها فاتح.',
    angular: 'زواياها من فوق بتبرز عرض الجبين.',
    brow: 'ثقيلة من فوق، فبتعرّض الجبين أكثر.',
    curved: 'ناعمة من تحت، فبتوازن الجبين مع الذقن.',
    small: 'صغيرة وهادية، فما بتزيد على عرض الجبين.',
    cat: 'طرفها المرفوع بيزيد عرض الوجه من فوق.',
    aviator: 'أعرض من تحت، فبتوازن الذقن الناعم.',
    rimless: 'خفيفة من فوق وما بتثقّل على الجبين.',
    big: 'كبيرة وثقيلة على وجه ذقنه ناعم.',
    shield: 'عريضة من فوق، فبتبرز الجبين.',
  },
  long: {
    flat: 'قليلة الارتفاع، فبتخلي الوجه يبين أطول.',
    angular: 'عالية وعريضة، فبتقصّر طول الوجه.',
    brow: 'خطها العريض بيقطع طول الوجه.',
    curved: 'عدستها عالية، فبتعبّي نص الوجه.',
    small: 'صغيرة على طول الوجه.',
    cat: 'بترفع النظر لفوق، فممكن تطوّل الوجه.',
    aviator: 'عدستها النازلة بتغطي جزء من طول الوجه.',
    rimless: 'خفيفة، فما بتقصّر طول الوجه.',
    big: 'كبيرة وعالية، فبتوازن طول الوجه.',
    shield: 'بتقطع طول الوجه بخط عريض واحد.',
  },
};

const reason = (shape, family) => REASONS[shape]?.[GROUP[family]] ?? '';

/** Frame width against the measured face, in words. */
function sizeFit(frameMm, faceMm) {
  if (!faceMm) return null;
  const d = frameMm - faceMm;
  if (d < -7) return { key: 'narrow', text: 'أضيق من وجهك' };
  if (d > 8) return { key: 'wide', text: 'أعرض من وجهك' };
  return { key: 'good', text: 'عرضها على قد وجهك' };
}

/**
 * The mirror's decision for one face: the frame it chooses, two different
 * ones to fall back on, and everything else it has, best first.
 */
function choose(frames, shape, faceMm) {
  const list = frames.map((frame, i) => {
    const suits = AFFINITY[shape]?.[frame.family] ?? .6;
    const width = faceMm ? Math.exp(-(((frame.meta.w - faceMm) / 11) ** 2)) : 1;
    return { frame, i, score: suits * (.72 + .28 * width) };
  }).sort((x, y) => y.score - x.score || x.i - y.i).map((x) => x.frame);
  const picks = [];
  for (const f of list) if (picks.length < 3 && !picks.some((p) => p.family === f.family)) picks.push(f);
  for (const f of list) if (picks.length < 3 && !picks.includes(f)) picks.push(f);
  return { pick: picks[0] ?? null, others: picks.slice(1), rest: list.filter((f) => !picks.includes(f)) };
}

// Demo stock: names, prices and shelves are made up for the trial.
const STOCK = [
  { id: 'n301', name: 'نوفا', model: 'N-301', family: 'square', type: 'optical', color: 'أسود لامع', price: 65, shelf: 'رف 1' },
  { id: 'n302', name: 'كراميل', model: 'N-302', family: 'panto', type: 'optical', color: 'كراميل شفاف', price: 62, shelf: 'رف 1' },
  { id: 'n303', name: 'فيغا', model: 'N-303', family: 'rect', type: 'optical', color: 'خمري', price: 58, shelf: 'رف 1' },
  { id: 'n304', name: 'لينو', model: 'N-304', family: 'oval', type: 'optical', color: 'فضي', price: 52, shelf: 'رف 1' },
  { id: 'n305', name: 'أوكتا', model: 'N-305', family: 'hex', type: 'optical', color: 'ذهبي', price: 60, shelf: 'رف 2' },
  { id: 'n306', name: 'ضباب', model: 'N-306', family: 'wayfarer', type: 'optical', color: 'رمادي شفاف', price: 64, shelf: 'رف 2' },
  { id: 'n307', name: 'هافانا', model: 'N-307', family: 'square', type: 'optical', color: 'بني مرقّط', price: 68, shelf: 'رف 2' },
  { id: 'n308', name: 'ليلك', model: 'N-308', family: 'cat', type: 'optical', color: 'ليلكي شفاف', price: 62, shelf: 'رف 2' },
  { id: 'n309', name: 'أير', model: 'N-309', family: 'rimless', type: 'optical', color: 'ذهبي بدون إطار', price: 75, shelf: 'رف 3' },
  { id: 'n310', name: 'تيتان', model: 'N-310', family: 'aviator', type: 'optical', color: 'رصاصي غامق', price: 70, shelf: 'رف 3' },
  { id: 'n311', name: 'ميرا', model: 'N-311', family: 'round', type: 'optical', color: 'أخضر شفاف', price: 60, shelf: 'رف 3' },
  { id: 'n312', name: 'سيغما', model: 'N-312', family: 'brow', type: 'optical', color: 'كحلي وفضي', price: 66, shelf: 'رف 3' },
  { id: 's401', name: 'موناكو', model: 'S-401', family: 'rect', type: 'sun', color: 'أسود وعدسة رمادي', price: 72, shelf: 'رف 4' },
  { id: 's402', name: 'رمال', model: 'S-402', family: 'oval', type: 'sun', color: 'رملي وعدسة زرقا', price: 68, shelf: 'رف 4' },
  { id: 's403', name: 'نيترو', model: 'S-403', family: 'shield', type: 'sun', color: 'أسود وعدسة خمري', price: 85, shelf: 'رف 4' },
  { id: 's404', name: 'أركتيك', model: 'S-404', family: 'shield', type: 'sun', color: 'أبيض وعدسة مراية زرقا', price: 89, shelf: 'رف 4' },
  { id: 's405', name: 'كهرمان', model: 'S-405', family: 'aviator', type: 'sun', color: 'برتقالي شفاف وعدسة عسلي', price: 78, shelf: 'رف 5' },
  { id: 's406', name: 'كاتيا', model: 'S-406', family: 'cat', type: 'sun', color: 'بني مرقّط وعدسة خضرا', price: 74, shelf: 'رف 5' },
  { id: 's407', name: 'روزا', model: 'S-407', family: 'hex', type: 'sun', color: 'ذهبي وردي وعدسة وردي', price: 70, shelf: 'رف 5' },
  { id: 's408', name: 'ديفا', model: 'S-408', family: 'butterfly', type: 'sun', color: 'أسود متدرّج', price: 76, shelf: 'رف 5' },
];

return { SHAPES, FAMILIES, reason, sizeFit, choose, STOCK };
})();

// ---- js/store.js ----
$m.store = (() => {
// The shop's stock on this device: edits to the demo frames in localStorage,
// frames the shop adds (with their pictures) in IndexedDB.
const { STOCK } = $m.catalog;

const KEY = 'wasla-mirror';
const EMPTY = { shop: '', edits: {}, removed: [], backup: 0, changed: 0 };

function settings() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...EMPTY };
  }
}

function write(next) {
  localStorage.setItem(KEY, JSON.stringify(next));
}
/** Remembers that there is something the last backup does not have. */
const touch = () => write({ ...settings(), changed: Date.now() });

const shopName = () => settings().shop || 'مراية النظارات';
const setShopName = (shop) => write({ ...settings(), shop: shop.trim().slice(0, 40), changed: Date.now() });

// ---- IndexedDB, one store ----
let dbp;
function db() {
  dbp ??= new Promise((ok, no) => {
    const r = indexedDB.open(KEY, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('frames', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  return dbp;
}
async function tx(mode, run) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('frames', mode);
    const q = run(t.objectStore('frames'));
    t.oncomplete = () => ok(q?.result);
    t.onerror = () => no(t.error);
    t.onabort = () => no(t.error);
  });
}

// The demo frames come as one script, pictures included, so the page also works
// when it is opened straight from a folder, where browsers block everything else.
let pack;
function demoPack() {
  pack ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `frames/pack.js${window.BUILD ? `?v=${window.BUILD}` : ''}`;
    s.onload = () => ok(window.DEMO_FRAMES);
    s.onerror = () => no(new Error('frames/pack.js'));
    document.head.append(s);
  });
  pack.catch(() => { pack = undefined; });
  return pack;
}
const urls = new Map();
function url(f, part, blob) {
  const k = `${f.id}:${f.rev ?? 0}:${part}`;   // a new picture gets a new rev
  if (!urls.has(k)) urls.set(k, URL.createObjectURL(blob));
  return urls.get(k);
}

/** The same measurements for another real width, or moved up or down the face. */
function sized(meta, width = meta.w, lift = meta.lift ?? 0) {
  const k = width / meta.w;
  const m = { ...meta, lift };
  for (const p of ['w', 'imgW', 'imgH', 'pivotY', 'hingeY', 'lensH']) m[p] = meta[p] * k;
  return m;
}

/** Every frame the shop has, demo ones first, newest additions on top. */
async function allFrames() {
  const m = await demoPack();
  const s = settings();
  const demo = STOCK.filter((f) => !s.removed.includes(f.id)).map((f) => ({
    stock: true, ...f, ...s.edits[f.id],
    ...m[f.id],
  })).map((f) => ({ ...f, meta: sized(f.meta, f.width, f.lift) }));
  let own = [];
  try {
    own = (await tx('readonly', (o) => o.getAll())) ?? [];
  } catch (e) {
    console.warn('own frames unavailable', e);
  }
  own.sort((a, b) => b.added - a.added);
  return [
    ...own.map((f) => ({
      ...f, own: true,
      front: url(f, 'f', f.frontBlob), mask: url(f, 'm', f.maskBlob), thumb: url(f, 't', f.thumbBlob),
    })),
    ...demo,
  ];
}

async function editFrame(frame, change) {
  if (frame.own) {
    const cur = await tx('readonly', (o) => o.get(frame.id));
    await tx('readwrite', (o) => o.put({ ...cur, ...change }));
  } else {
    const s = settings();
    s.edits[frame.id] = { ...s.edits[frame.id], ...change };
    write(s);
  }
  touch();
}

async function addFrame(record) {
  const id = `own-${Date.now().toString(36)}`;
  await tx('readwrite', (o) => o.put({ id, added: Date.now(), stock: true, ...record }));
  navigator.storage?.persist?.().catch(() => {});   // ask the browser not to clear the shop's frames
  touch();
  return id;
}

async function removeFrame(frame) {
  if (frame.own) {
    await tx('readwrite', (o) => o.delete(frame.id));
  } else {
    const s = settings();
    write({ ...s, removed: [...new Set([...s.removed, frame.id])] });
  }
  touch();
}

/** Puts the demo frames back as they came; frames the shop added stay. */
function restoreDemo() {
  write({ ...settings(), edits: {}, removed: [], changed: Date.now() });
}

// ---- backup file ----
const BLOBS = ['frontBlob', 'maskBlob', 'thumbBlob'];
const toText = (blob) => new Promise((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => no(r.error);
  r.readAsDataURL(blob);
});
function toBlob(text) {
  const m = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(text);
  if (!m) throw new Error('backup');
  const raw = atob(m[2]);
  const b = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
  return new Blob([b], { type: m[1] });
}

/** Everything the shop entered, pictures included, as one file. The staff code stays out. */
async function makeBackup() {
  const { shop, edits, removed } = settings();
  const own = (await tx('readonly', (o) => o.getAll())) ?? [];
  const frames = await Promise.all(own.map(async (f) => {
    const out = { ...f };
    for (const b of BLOBS) out[b] = await toText(f[b]);
    return out;
  }));
  return new Blob([JSON.stringify({ kind: KEY, version: 1, at: Date.now(), shop, edits, removed, frames })], { type: 'application/json' });
}
const backupDone = () => write({ ...settings(), backup: Date.now() });

/** Reads and checks a backup file without changing anything. */
async function readBackup(file) {
  const d = JSON.parse(await file.text());
  const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
  if (d?.kind !== KEY || d.version !== 1 || !Array.isArray(d.frames) || !plain(d.edits) || !Array.isArray(d.removed)) throw new Error('backup');
  const frames = d.frames.map((f) => {
    if (typeof f.id !== 'string' || typeof f.name !== 'string' || !Number.isFinite(f.price) || !Number.isFinite(f.meta?.w)) throw new Error('backup');
    const out = { ...f };
    for (const b of BLOBS) out[b] = toBlob(f[b]);
    return out;
  });
  return { shop: String(d.shop ?? '').slice(0, 40), edits: d.edits, removed: d.removed.map(String), frames, at: d.at };
}

/** Puts a backup in: its frames replace the ones with the same id, others stay. */
async function useBackup(b) {
  await tx('readwrite', (o) => {
    for (const f of b.frames) o.put({ ...f, rev: Date.now() });
  });
  write({ ...settings(), shop: b.shop, edits: b.edits, removed: b.removed, changed: Date.now() });
}

return { settings, shopName, setShopName, sized, allFrames, editFrame, addFrame, removeFrame, restoreDemo, makeBackup, backupDone, readBackup, useBackup };
})();

// ---- js/face.js ----
$m.face = (() => {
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

function loadEngine() {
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

const faceTriangles = () => triangles;

let clock = 0;
/** One look at a canvas. Returns null when no face is there. */
async function look(canvas) {
  const lm = await loadEngine();
  return lookNow(lm, canvas);
}
function lookNow(lm, canvas) {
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

function angles(R) {
  const deg = 180 / Math.PI;
  return {
    yaw: Math.atan2(R[2], R[8]) * deg,
    pitch: Math.asin(clamp(-R[5], -1, 1)) * deg,
    roll: Math.atan2(R[3], R[0]) * deg,
  };
}

/** What stops this frame from being a fair measurement, if anything. */
function framing(raw) {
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

function shapeOf(ratios) {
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
class Measure {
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
class Tracker {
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

return { loadEngine, faceTriangles, look, lookNow, angles, framing, shapeOf, Measure, Tracker };
})();

// ---- js/fitter.js ----
$m.fitter = (() => {
// Draws one pair of glasses on a head pose, over a transparent canvas.
// The front is the frame's picture bent on a shallow curve; the arms are solid
// strips running back to the ears; the face itself hides what is behind it.
const { faceTriangles } = $m.face;

const FRONT_VS = `#version 300 es
in vec3 p; in vec2 uv; uniform vec3 size; uniform float bias; out vec2 v;
void main(){ v=uv; gl_Position=vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., clamp((p.z+bias)/size.z,-1.,1.), 1.); }`;
const FRONT_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D front, mask; uniform vec3 top, bottom; uniform vec2 dens, span;
uniform float light, glare, alpha;
void main(){
  vec4 f=texture(front,v); f.rgb*=light;
  float m=texture(mask,v).r;
  float t=clamp((v.y-span.x)/(span.y-span.x),0.,1.);
  float d=mix(dens.x,dens.y,t);
  float u=fract(v.x*2.)+v.y*.30+glare;
  float g=smoothstep(.30,.37,u)*(1.-smoothstep(.50,.60,u))*.13+smoothstep(.64,.67,u)*(1.-smoothstep(.70,.75,u))*.09;
  g*=mix(.55,1.,smoothstep(.2,.8,d));
  vec3 c=mix(top,bottom,t)*mix(1.,light,.7);
  vec4 l=vec4(c*d,d); l=l*(1.-g)+vec4(g);
  l*=m*(1.-f.a);
  o=(f+l)*alpha;
}`;
const SHADOW_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D front; uniform float alpha;
void main(){ float a=texture(front,v).a*alpha; o=vec4(vec3(.13,.05,.03)*a,a); }`;
const SOLID_VS = `#version 300 es
in vec3 p; in vec4 col; uniform vec3 size; uniform float bias; out vec4 c;
void main(){ c=col; gl_Position=vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., clamp((p.z+bias)/size.z,-1.,1.), 1.); }`;
const SOLID_FS = `#version 300 es
precision highp float; in vec4 c; out vec4 o; uniform float alpha;
void main(){ float a=c.a*alpha; o=vec4(c.rgb*a,a); }`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const NX = 32;
const NY = 3;

class Fitter {
  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no-webgl');
    this.gl = gl;
    this.front = this.program(FRONT_VS, FRONT_FS);
    this.shadow = this.program(FRONT_VS, SHADOW_FS);
    this.solid = this.program(SOLID_VS, SOLID_FS);
    this.buf = gl.createBuffer();
    this.idx = gl.createBuffer();
    this.cache = new Map();
    const q = [];
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i;
        q.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1);
      }
    }
    this.grid = new Uint16Array(q);
    this.light = 1;
    this.frame = null;
    this.since = 0;
  }

  program(vs, fs) {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, a: { p: gl.getAttribLocation(p, 'p'), uv: gl.getAttribLocation(p, 'uv'), col: gl.getAttribLocation(p, 'col') } };
  }

  texture(src) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  load(frame) {
    const key = `${frame.id}:${frame.rev ?? 0}`;
    if (!this.cache.has(key)) {
      const get = (src) => new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => no(new Error(`picture ${src}`));
        i.src = src;
      });
      const job = Promise.all([get(frame.front), get(frame.mask), get(frame.thumb)]).then(([f, m, t]) => {
        // soft shadow: the whole pair, shrunk until it blurs
        const c = document.createElement('canvas');
        c.width = 96;
        c.height = Math.max(8, Math.round((96 * t.height) / t.width));
        const x = c.getContext('2d');
        x.drawImage(t, 4, 2, c.width - 8, c.height - 4);
        return { front: this.texture(f), mask: this.texture(m), shadow: this.texture(c) };
      });
      job.catch(() => this.cache.delete(key));
      this.cache.set(key, job);
    }
    return this.cache.get(key);
  }

  /** Shows this frame once its pictures are ready; the last call wins. */
  async wear(frame) {
    this.want = frame.id;
    const tex = await this.load(frame);
    if (this.want !== frame.id) return false;
    this.frame = frame;
    this.tex = tex;
    this.since = performance.now();
    return true;
  }

  take() {
    this.want = null;
    this.frame = null;
  }

  place(pose, x, y, z, out, o) {
    const { R, k, D } = pose;
    const X = R[0] * x + R[1] * y + R[2] * z;
    const Y = R[3] * x + R[4] * y + R[5] * z;
    const Z = R[6] * x + R[7] * y + R[8] * z;
    const f = (D / (D - Z)) * k;
    out[o] = pose.ax + X * f;
    out[o + 1] = pose.ay - Y * f;
    out[o + 2] = pose.az - Z * k;
  }

  /** Point of the front, in head millimetres, from millimetres on the picture. */
  bend(m, x, y) {
    const c = -((x / 70) ** 2) * (m.wrap ?? 5);
    return [x, y * .992, c + y * .125];
  }

  render(W, H, pose, now = performance.now()) {
    const { gl, canvas, frame } = this;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (!frame || !pose) return canvas;
    const m = frame.meta;
    const size = [W, H, W * 1.5];
    const t = this.still ? 1 : Math.min(1, (now - this.since) / 260);
    const e = 1 - (1 - t) ** 3;
    const drop = (1 - e) * 7;
    const oy = pose.eyeY - 2.5 + (m.lift ?? 0) + drop;
    const oz = (pose.front ?? 4.5) + drop;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthFunc(gl.LEQUAL);

    // 1. the face, into depth and stencil only
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.ALWAYS, 1, 255);
    gl.stencilOp(gl.KEEP, gl.REPLACE, gl.REPLACE);
    gl.colorMask(false, false, false, false);
    this.drawFace(pose, size);
    gl.colorMask(true, true, true, true);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);

    // 2. the shadow the pair drops on the skin
    gl.disable(gl.DEPTH_TEST);
    gl.stencilFunc(gl.EQUAL, 1, 255);
    this.drawFront(this.shadow, pose, m, oy - 4.5, oz - 9, size, () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.shadow);
      gl.uniform1i(this.shadow.u.front, 0);
      gl.uniform1f(this.shadow.u.alpha, .34 * e);
    });
    gl.disable(gl.STENCIL_TEST);

    // 3. the arms
    gl.enable(gl.DEPTH_TEST);
    this.drawArms(pose, m, oy, oz, size, e);

    // 4. the front
    this.drawFront(this.front, pose, m, oy, oz, size, () => {
      const { u } = this.front;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.front);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.mask);
      gl.uniform1i(u.front, 0);
      gl.uniform1i(u.mask, 1);
      gl.uniform3fv(u.top, rgb(m.tint.top));
      gl.uniform3fv(u.bottom, rgb(m.tint.bottom));
      gl.uniform2f(u.dens, m.tint.aTop, m.tint.aBottom);
      gl.uniform2f(u.span, (m.pivotY - m.lensH / 2) / m.imgH, (m.pivotY + m.lensH / 2) / m.imgH);
      gl.uniform1f(u.light, this.light);
      gl.uniform1f(u.glare, pose.R[2] * .8 - pose.R[5] * .3);
      gl.uniform1f(u.alpha, e);
    }, -7 * pose.k);
    return canvas;
  }

  drawFace(pose, size) {
    const { gl } = this;
    const pr = this.solid;
    let v;
    let idx;
    if (pose.points) {
      v = pose.points;
      idx = faceTriangles();
    } else if (pose.outline) {
      const o = pose.outline;
      v = new Float32Array(o.length * 3);
      o.forEach((p, i) => this.place(pose, p[0], p[1], p[2], v, i * 3));
      idx = new Uint16Array((o.length - 2) * 3);
      for (let i = 0; i < o.length - 2; i++) idx.set([0, i + 1, i + 2], i * 3);
    }
    if (!idx) return;
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, 1.5 * pose.k);
    gl.uniform1f(pr.u.alpha, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 12, 0);
    gl.disableVertexAttribArray(pr.a.col);
    gl.vertexAttrib4f(pr.a.col, 1, 1, 1, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  drawFront(pr, pose, m, oy, oz, size, setup, bias = 0) {
    const { gl } = this;
    const n = (NX + 1) * (NY + 1);
    const v = new Float32Array(n * 5);
    let o = 0;
    for (let j = 0; j <= NY; j++) {
      for (let i = 0; i <= NX; i++) {
        const u = i / NX;
        const w = j / NY;
        const b = this.bend(m, (u - .5) * m.imgW, m.pivotY - w * m.imgH);
        this.place(pose, b[0], b[1] + oy, b[2] + oz, v, o);
        v[o + 3] = u;
        v[o + 4] = w;
        o += 5;
      }
    }
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, bias);
    setup();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(pr.a.uv);
    gl.vertexAttribPointer(pr.a.uv, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.grid, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, this.grid.length, gl.UNSIGNED_SHORT, 0);
  }

  drawArms(pose, m, oy, oz, size, alpha) {
    const { gl } = this;
    const pr = this.solid;
    const base = rgb(m.temple);
    const h = m.templeH;
    const th = h > 3 ? 3.2 : 1.3;
    const N = 12;
    const tri = [];
    const pt = [0, 0, 0];
    for (const s of [-1, 1]) {
      const ear = pose.ears[s < 0 ? 0 : 1];
      const hinge = this.bend(m, s * (m.w / 2 - th / 2 - .3), m.hingeY);
      const from = [hinge[0], hinge[1] + oy, hinge[2] + oz - .8];
      const out = Math.max(Math.abs(ear[0]) + 3, m.w / 2 - 4);
      const to = [s * out, from[1] - 3.5, Math.min(ear[2] - 4, -45)];
      const ring = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        // leaves the hinge straight back, then follows the head
        const x = from[0] + (to[0] - from[0]) * (t * t * (3 - 2 * t));
        const y = from[1] + (to[1] - from[1]) * t * t;
        const z = from[2] + (to[2] - from[2]) * t;
        const hh = (h * (1 - .18 * Math.sin(t * Math.PI))) / 2;
        const a = m.templeA * (1 - Math.max(0, (t - .72) / .28) ** 1.5);
        ring.push({ x, y, z, hh, a });
      }
      const L = this.light;
      const shade = (f) => base.map((c) => Math.min(1, (c * f + (f > 1 ? (f - 1) * .22 : 0)) * L));
      const face = (dx, rows) => {
        for (let i = 0; i < N; i++) {
          const A = ring[i];
          const B = ring[i + 1];
          for (let r = 0; r < rows.length - 1; r++) {
            const [v0, f0] = rows[r];
            const [v1, f1] = rows[r + 1];
            const quad = [[A, v0, f0], [B, v0, f0], [A, v1, f1], [B, v0, f0], [B, v1, f1], [A, v1, f1]];
            for (const [q, v, f] of quad) {
              this.place(pose, q.x + dx, q.y + v * q.hh, q.z, pt, 0);
              tri.push(pt[0], pt[1], pt[2], ...shade(f), q.a);
            }
          }
        }
      };
      const cap = (v, f) => {
        for (let i = 0; i < N; i++) {
          const A = ring[i];
          const B = ring[i + 1];
          for (const [q, dx] of [[A, -th / 2], [B, -th / 2], [A, th / 2], [B, -th / 2], [B, th / 2], [A, th / 2]]) {
            this.place(pose, q.x + dx, q.y + v * q.hh, q.z, pt, 0);
            tri.push(pt[0], pt[1], pt[2], ...shade(f), q.a);
          }
        }
      };
      face((-s * th) / 2, [[1, .7], [-1, .5]]);
      cap(-1, .5);
      cap(1, 1.3);
      face((s * th) / 2, [[1, 1.35], [.55, 1.7], [.2, 1], [-1, .62]]);
    }
    const v = new Float32Array(tri);
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, 0);
    gl.uniform1f(pr.u.alpha, alpha);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(pr.a.col);
    gl.vertexAttribPointer(pr.a.col, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(gl.TRIANGLES, 0, v.length / 7);
  }
}

return { Fitter };
})();

// ---- js/avatar.js ----
$m.avatar = (() => {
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
const STYLES = [
  { id: 'short', name: 'شعر قصير' },
  { id: 'long', name: 'شعر طويل' },
  { id: 'hijab', name: 'حجاب' },
];

const headOf = (shape) => ({ ...HEADS[shape] });
const mixHead = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + (b[k] - a[k]) * t]));

/** Closed outline of the head as [x, y] millimetres, y up from the eye line. */
function headLine(h, step = 10) {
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
function headPath(shape, size = 48) {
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

function drawAvatar(ctx, W, H, head, style = 'short') {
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

return { STYLES, headOf, mixHead, headLine, headPath, drawAvatar };
})();

// ---- js/plate.js ----
$m.plate = (() => {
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

function plate(canvas) {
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

return { plate };
})();

// ---- js/offline.js ----
$m.offline = (() => {
// Keeps the site and the face reader on this device, so the mirror also works
// when the shop's internet is down. The work itself is in tools/sw.js.
const FAR = /^https:\/\/(cdn\.jsdelivr\.net|storage\.googleapis\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

function register() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('offline copy unavailable', e));
}

/** Hands over what this page has loaded from other hosts, for the next visit without internet. */
async function keepLoaded() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  const { active } = await navigator.serviceWorker.ready;
  const urls = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => FAR.test(u));
  active?.postMessage({ keep: [...new Set(urls)] });
}

return { register, keepLoaded };
})();

// ---- js/app.js ----
$m.app = (() => {
const { SHAPES, choose, reason, sizeFit } = $m.catalog;
const { allFrames, shopName } = $m.store;
const { loadEngine, lookNow, framing, Measure, Tracker } = $m.face;
const { Fitter } = $m.fitter;
const { STYLES, drawAvatar, headOf, headPath, mixHead } = $m.avatar;
const { plate } = $m.plate;
const { keepLoaded, register } = $m.offline;

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MAX_SHOTS = 4;

const mirror = $('mirror');
const stage = $('stage');
const view = $('view');
const ctx = view.getContext('2d');
const video = $('video');
const hint = $('hint');

const S = {
  mode: null,        // camera | photo | drawn
  phase: null,       // wait | measure | try | trouble
  shape: 'oval',
  second: null,
  faceMm: null,
  style: 'short',
  type: 'optical',
  frames: [],
  pick: null,        // what the mirror chose
  order: [],         // what the arrows walk through
  all: false,        // the rest of the shop's frames are open
  frame: null,
  shots: [],
};

let fitter;
let engine = null;
let stream = null;
let raf = 0;
let run = 0;             // goes up on every new session, so late work can tell it is stale
let measure = null;
let tracker = new Tracker();
let pose = null;
let still = null;        // photo mode: { canvas, pose }
let head = null;         // drawn mode: the head on screen
let morph = null;
let dirty = true;
let lastFrame = -1;
let lastFace = 0;
let ticks = 0;
let painted = false;     // the canvas holds a finished picture

register();

// ---------- start screen ----------
const dots = plate($('plate'));
dots.start();
const paintShop = () => document.querySelectorAll('[data-shop]').forEach((n) => { n.textContent = shopName(); });
paintShop();
if (document.fullscreenEnabled) {
  $('full').hidden = false;
  $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
}
// The frames are needed the moment the measuring ends, so they load right away.
allFrames().catch((e) => console.warn('frames not ready yet', e));
// The face reader is the heavy part; fetch it while the customer reads.
// One look at a drawn face warms it up, so the first real one is quick.
const warm = setTimeout(async () => {
  try {
    const e = await loadEngine();
    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 720;
    drawAvatar(c.getContext('2d'), 960, 720, headOf('oval'));
    if (mirror.hidden) lookNow(e, c);
    engine = e;
    keepLoaded();
  } catch (e) {
    console.warn('face reader not ready yet', e);
  }
}, 700);
addEventListener('pagehide', () => clearTimeout(warm));

$('goCamera').onclick = () => openCamera();
$('goDrawn').onclick = () => openDrawn();
$('byHand').onclick = () => openDrawn();
$('troubleDrawn').onclick = () => openDrawn();
$('retry').onclick = () => openCamera();
$('photo').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) openPhoto(f);
};

function setPhase(p) {
  S.phase = p;
  mirror.dataset.phase = p;
}

const say = (t) => { if (hint.textContent !== t) hint.textContent = t; };

function enter() {
  run++;
  stopCamera();
  $('trouble').hidden = true;
  $('dial').classList.remove('done');
  measure = null;
  pose = null;
  still = null;
  tracker = new Tracker();
  S.second = null;
  S.faceMm = null;
  lastFrame = -1;
  dirty = true;
  if (mirror.hidden) {
    mirror.hidden = false;
    dots.stop();
    const r = $('plate').getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    if (!calm.matches) {
      mirror.animate(
        [{ clipPath: `circle(${r.width / 2}px at ${at})` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})` }],
        { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)' },
      );
    }
    $('start').inert = true;
  }
  if (!fitter) {
    try {
      fitter = new Fitter();
    } catch {
      trouble('هالجهاز ما بيقدر يعرض المراية', 'المتصفح ما بيدعم الرسم المطلوب. جرّب متصفح Chrome محدّث أو جهاز ثاني.');
      return false;
    }
  }
  fitter.take();
  size();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  return true;
}

function trouble(title, text) {
  stopCamera();
  say('');
  setPhase('trouble');
  $('troubleTitle').textContent = title;
  $('troubleText').textContent = text;
  $('trouble').hidden = false;
}

function size() {
  const r = stage.getBoundingClientRect();
  const d = Math.min(devicePixelRatio || 1, 2);
  const k = Math.min(1, 1440 / (Math.max(r.width, r.height) * d));
  const w = Math.max(2, Math.round(r.width * d * k));
  const h = Math.max(2, Math.round(r.height * d * k));
  if (view.width !== w || view.height !== h) {
    view.width = w;
    view.height = h;
    painted = false;
    tracker.reset();
    dirty = true;
    if (still) framePhoto();
  }
}
new ResizeObserver(() => mirror.hidden || size()).observe(stage);

// ---------- camera ----------
async function openCamera() {
  if (!enter()) return;
  const me = run;
  S.mode = 'camera';
  setPhase('wait');
  setChecks(null);
  if (!navigator.mediaDevices?.getUserMedia) {
    trouble('المتصفح ما بيقدر يفتح الكاميرا', 'افتح الموقع من رابط آمن بيبدأ بـ https، أو ارفع صورة من الجهاز.');
    return;
  }
  say('اسمح للكاميرا من الرسالة اللي طلعت فوق');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (me !== run) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    video.srcObject = s;
    await video.play();
  } catch (e) {
    if (me !== run) return;
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') trouble('الكاميرا مش مسموحة', 'اسمح للموقع يستخدم الكاميرا من الإشارة اللي جنب عنوان الصفحة، وبعدها جرّب كمان مرة.');
    else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') trouble('ما لقينا كاميرا على هالجهاز', 'وصّل كاميرا وجرّب كمان مرة، أو ارفع صورة.');
    else trouble('الكاميرا ما فتحت', 'يمكن في برنامج ثاني بيستخدمها. سكّره وجرّب كمان مرة.');
    return;
  }
  if (!await ready(me)) return;
  measure = new Measure(24);
  setPhase('measure');
}

/** Waits for the face reader; explains itself when that takes long or fails. */
async function ready(me) {
  if (engine) return true;
  say('بنجهّز المراية، أول مرة بتاخد شوي');
  try {
    engine = await loadEngine();
  } catch (e) {
    console.error(e);
    if (me === run) trouble('المراية ما تجهّزت', 'قارئ الوجه بيتحمّل من الإنترنت أول مرة. تأكد من الاتصال وجرّب كمان مرة.');
    return false;
  }
  if (me !== run) return false;
  say('');
  return true;
}

function stopCamera() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}

function setChecks(f) {
  $('cFace').classList.toggle('ok', !!f?.face);
  $('cNear').classList.toggle('ok', !!f?.near);
  $('cStraight').classList.toggle('ok', !!f?.straight);
}

const TICKS = 72;
for (let i = 0; i < TICKS; i++) {
  const a = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
  const n = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  const long = i % 6 === 0;
  for (const [k, r] of [['1', long ? 176 : 181], ['2', 194]]) {
    n.setAttribute(`x${k}`, 200 + Math.cos(a) * r);
    n.setAttribute(`y${k}`, 200 + Math.sin(a) * r);
  }
  $('ticks').append(n);
}
function setDial(p) {
  [...$('ticks').children].forEach((n, i) => n.classList.toggle('on', i < p * TICKS));
}

function drawCamera(now) {
  const W = view.width;
  const H = view.height;
  const k = Math.max(W / video.videoWidth, H / video.videoHeight);
  const w = video.videoWidth * k;
  const h = video.videoHeight * k;
  ctx.setTransform(-1, 0, 0, 1, W, 0);
  ctx.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!engine || S.phase === 'wait') return;
  const raw = lookNow(engine, view);
  if (raw) lastFace = now;
  if (S.phase === 'measure') {
    const f = framing(raw);
    setChecks(f);
    if (f.near && f.straight) {
      setDial(measure.add(raw));
      say('ضل ثابت');
      if (measure.progress >= 1) finish(measure.result());
    } else {
      say(f.hint);
    }
    return;
  }
  if (raw) pose = tracker.update(raw, now);
  else if (now - lastFace > 350) pose = null;
  if (now - lastFace > 1500) say('وقّف قدام الكاميرا');
  else say('');
  if (!pose) return;
  if (ticks++ % 12 === 0) feelLight();
  ctx.drawImage(fitter.render(W, H, pose, now), 0, 0);
  painted = true;
}

// Glasses in a dim shop should look dim too.
const lamp = document.createElement('canvas');
lamp.width = lamp.height = 8;
const lampCtx = lamp.getContext('2d', { willReadFrequently: true });
function feelLight(snap) {
  const { cx, cy, w } = pose.box;
  lampCtx.drawImage(view, cx - w * .35, cy - w * .3, w * .7, w * .7, 0, 0, 8, 8);
  const d = lampCtx.getImageData(0, 0, 8, 8).data;
  let s = 0;
  for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
  const goal = Math.min(1.08, Math.max(.6, .62 + (s / 64 / 255) * .78));
  fitter.light = snap ? goal : fitter.light + (goal - fitter.light) * .35;
}

// ---------- photo ----------
async function openPhoto(file) {
  if (!enter()) return;
  const me = run;
  S.mode = 'photo';
  setPhase('wait');
  setChecks(null);
  ctx.clearRect(0, 0, view.width, view.height);
  let img;
  try {
    img = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    if (me === run) trouble('الصورة ما فتحت', 'جرّب صورة ثانية بصيغة JPG أو PNG.');
    return;
  }
  if (me !== run || !await ready(me)) return;
  const k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let raw = null;
  for (let i = 0; i < 4; i++) raw = lookNow(engine, c);
  if (!raw) {
    trouble('ما لقينا وجه واضح بالصورة', 'جرّب صورة من قدّام، الوجه فيها كبير والإضاءة منيحة.');
    return;
  }
  const m = new Measure(3);
  for (let i = 0; i < 3; i++) {
    raw = lookNow(engine, c) ?? raw;
    m.add(raw);
  }
  const t = new Tracker();
  still = { canvas: c, box: t.update(raw, performance.now()).box, straight: framing(raw).straight };
  finish(m.result());
}

/** Crops the photo round the face to fill the stage, then reads it again there. */
function framePhoto() {
  const { canvas: c, box } = still;
  const W = view.width;
  const H = view.height;
  let w = Math.max(box.w * 2.5, (box.w * 2.3 * W) / H);
  const most = Math.min(c.width, (c.height * W) / H);
  w = Math.min(w, most);
  const h = (w * H) / W;
  const x = Math.min(c.width - w, Math.max(0, box.cx - w / 2));
  const y = Math.min(c.height - h, Math.max(0, box.cy - h * .47));
  const base = document.createElement('canvas');
  base.width = W;
  base.height = H;
  base.getContext('2d').drawImage(c, x, y, w, h, 0, 0, W, H);
  const t = new Tracker();
  t.eyesMm = tracker.eyesMm;
  let p = null;
  for (let i = 0; i < 5; i++) {
    const raw = lookNow(engine, base);
    if (raw) {
      t.reset();
      p = t.update(raw, performance.now());
    }
  }
  still.base = base;
  still.pose = p;
  dirty = true;
}

// ---------- drawn face ----------
function openDrawn() {
  if (!enter()) return;
  S.mode = 'drawn';
  head = headOf(S.shape);
  fitter.light = 1;
  beginTry();
  openShapes(true);
}

function drawStill(now) {
  const W = view.width;
  const H = view.height;
  if (S.mode === 'photo') {
    if (!still?.base) return;
    ctx.drawImage(still.base, 0, 0);
    pose = still.pose;
    if (pose) feelLight(true);
  } else {
    if (morph) {
      const t = Math.min(1, (now - morph.t0) / 380);
      head = mixHead(morph.from, morph.to, 1 - (1 - t) ** 3);
      if (t >= 1) morph = null;
    }
    pose = drawAvatar(ctx, W, H, head, S.style);
  }
  if (pose) ctx.drawImage(fitter.render(W, H, pose, now), 0, 0);
  painted = !!pose;
}

// ---------- the loop ----------
function loop(now) {
  raf = requestAnimationFrame(loop);
  if ($('compare').open) return;
  try {
    if (S.mode === 'camera') {
      if (!stream || video.readyState < 2 || !video.videoWidth || video.currentTime === lastFrame) return;
      lastFrame = video.currentTime;
      drawCamera(now);
    } else if (S.phase === 'try') {
      if (!dirty && !morph && now - fitter.since > 400) return;
      dirty = false;
      drawStill(now);
    }
  } catch (e) {
    cancelAnimationFrame(raf);
    console.error(e);
    trouble('المراية وقفت', 'صار خطأ وإحنا بنرسم النظارة. جرّب كمان مرة.');
  }
}

// ---------- results ----------
function finish(r) {
  S.shape = r.shape;
  S.second = r.second;
  S.faceMm = r.fitMm;
  tracker.eyesMm = r.eyesMm;
  tracker.reset();
  setDial(1);
  const dial = $('dial');
  if (S.mode === 'camera') {
    dial.classList.add('done');
    dial.addEventListener('animationend', () => {
      dial.classList.remove('done');
      setDial(0);
    }, { once: true });
  } else {
    setDial(0);
  }
  beginTry();
}

async function beginTry() {
  setPhase('try');
  mirror.dataset.mode = S.mode;
  mirror.scrollTop = 0;
  say('');
  size();
  if (S.mode === 'photo') framePhoto();
  $('shootText').textContent = S.mode === 'camera' ? 'صوّرني' : 'احفظها للمقارنة';
  $('styles').hidden = S.mode !== 'drawn';
  openShapes(false);
  paintFace();
  const me = run;
  S.frames = await allFrames();
  if (me !== run) return;
  S.frame = null;
  S.all = false;
  decide();
}

/** The mirror chooses for this face and puts its choice on. */
function decide() {
  paintRack();
  $('rack').scrollTo({ top: 0, left: 0 });
  if (S.pick) wear(S.pick);
}

function paintFace() {
  const s = SHAPES[S.shape];
  $('faceName').textContent = `وجهك ${s.name}`;
  let note = s.advice;
  if (S.second && S.mode !== 'drawn') note += ` وقريب كمان من ${SHAPES[S.second].name}.`;
  if (still && !still.straight) note = `الصورة مش من قدّام تماماً، فالنتيجة تقريبية. ${note}`;
  $('faceNote').textContent = note;
  $('faceIcon').setAttribute('d', headPath(S.shape, 56));
  for (const b of $('shapes').children) b.setAttribute('aria-pressed', b.dataset.s === S.shape);
  for (const b of $('styles').children) b.setAttribute('aria-pressed', b.dataset.s === S.style);
}

function openShapes(on) {
  $('shapes').hidden = !on;
  $('change').setAttribute('aria-expanded', on);
}
$('change').onclick = () => openShapes($('shapes').hidden);

for (const [id, s] of Object.entries(SHAPES)) {
  const b = el('button', { type: 'button', innerHTML: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${headPath(id, 48)}"/></svg>${s.name}` });
  b.dataset.s = id;
  b.onclick = () => {
    if (S.shape === id) return;
    S.shape = id;
    S.second = null;
    if (S.mode === 'drawn') morph = { from: { ...head }, to: headOf(id), t0: performance.now() };
    paintFace();
    decide();
  };
  $('shapes').append(b);
}
for (const s of STYLES) {
  const b = el('button', { type: 'button', textContent: s.name });
  b.dataset.s = s.id;
  b.onclick = () => {
    S.style = s.id;
    dirty = true;
    paintFace();
  };
  $('styles').append(b);
}

$('filter').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.f === S.type) return;
  S.type = b.dataset.f;
  paintType();
  decide();
};
function paintType() {
  for (const x of $('filter').children) x.setAttribute('aria-pressed', x.dataset.f === S.type);
}

const money = (n) => `${n} دينار`;

function card(frame, big) {
  const b = el('button', { type: 'button', className: big ? 'item pick' : 'item' },
    el('img', { src: frame.thumb, alt: '', decoding: 'async' }),
    el('b', { textContent: frame.name }),
    el('span', { textContent: money(frame.price) }));
  b.dataset.id = frame.id;
  b.setAttribute('aria-pressed', frame.id === S.frame?.id);
  b.onclick = () => wear(frame);
  return b;
}
const block = (title, ...kids) => el('section', {}, el('h3', { textContent: title }), ...kids);
const cards = (list) => el('ul', {}, ...list.map((f) => el('li', {}, card(f))));

function paintRack() {
  const { pick, others, rest } = choose(S.frames.filter((f) => f.stock && f.type === S.type), S.shape, S.faceMm);
  S.pick = pick;
  S.order = [pick, ...others, ...rest].filter(Boolean);
  const rack = $('rack');
  if (!pick) {
    rack.replaceChildren(el('p', { className: 'none', textContent: 'ما في نظارات متوفرة من هالنوع. ضيفها من صفحة المحل.' }));
    return;
  }
  const parts = [block('اختيار المراية إلك', card(pick, true))];
  if (others.length) parts.push(block('إذا بدك غيرها', cards(others)));
  if (rest.length && S.all) parts.push(block('باقي نظارات المحل', cards(rest)));
  if (rest.length && !S.all) {
    const more = el('button', { type: 'button', className: 'btn line more', textContent: `شوف باقي نظارات المحل (${rest.length})` });
    more.onclick = () => {
      S.all = true;
      paintRack();
    };
    parts.push(more);
  }
  rack.replaceChildren(...parts);
}

/** Scrolls only the rack, never the page behind it. */
function reveal(b) {
  const r = $('rack').getBoundingClientRect();
  const c = b.getBoundingClientRect();
  const by = (a0, a1, b0, b1) => (b0 < a0 ? b0 - a0 - 16 : b1 > a1 ? b1 - a1 + 16 : 0);
  $('rack').scrollBy({ left: by(r.left, r.right, c.left, c.right), top: by(r.top, r.bottom, c.top, c.bottom), behavior: calm.matches ? 'auto' : 'smooth' });
}

async function wear(frame, scroll) {
  S.frame = frame;
  for (const b of $('rack').querySelectorAll('.item')) {
    const on = b.dataset.id === frame.id;
    b.setAttribute('aria-pressed', on);
    if (on && scroll) reveal(b);
  }
  paintTray();
  try {
    fitter.still = calm.matches;
    await fitter.wear(frame);
    dirty = true;
  } catch (e) {
    console.error(e);
    say(`صورة ${frame.name} ما فتحت، جرّب غيرها`);
  }
}

function paintTray() {
  const f = S.frame;
  if (!f) return;
  const mine = f.id === S.pick?.id;
  const spare = S.order.indexOf(f) < 3;
  $('fBy').textContent = mine ? 'المراية اختارتلك' : spare ? 'بديل عن اختيار المراية' : 'من باقي نظارات المحل';
  $('fBy').classList.toggle('mine', mine);
  $('fName').textContent = f.name;
  $('fPrice').textContent = money(f.price);
  $('fModel').textContent = f.model;
  $('fColor').textContent = f.color;
  const fit = sizeFit(f.meta.w, S.faceMm);
  $('fFit').textContent = fit?.text ?? '';
  $('fFit').dataset.fit = fit?.key ?? '';
  $('fWhy').textContent = reason(S.shape, f.family);
}

function step(d) {
  if (S.phase !== 'try' || !S.order.length) return;
  const i = S.order.findIndex((f) => f.id === S.frame?.id);
  const to = (i + d + S.order.length) % S.order.length;
  if (to > 2 && !S.all) {
    // past the mirror's own picks: open the rest of the shop's frames
    S.all = true;
    paintRack();
  }
  wear(S.order[to], true);
}
$('next').onclick = () => step(1);
$('prev').onclick = () => step(-1);
addEventListener('keydown', (e) => {
  if (mirror.hidden || document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowLeft') step(1);
  if (e.key === 'ArrowRight') step(-1);
});
let swipe = null;
stage.addEventListener('pointerdown', (e) => { swipe = e.isPrimary && !e.target.closest('button') ? { x: e.clientX, y: e.clientY } : null; });
stage.addEventListener('pointerup', (e) => {
  if (!swipe || !e.isPrimary) return;
  const dx = e.clientX - swipe.x;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - swipe.y) * 1.5) step(dx > 0 ? 1 : -1);
  swipe = null;
});

// ---------- photos to compare ----------
/** True once the chosen pair is fully on, not still fading in. */
const settled = () => painted && pose && S.frame && fitter.frame?.id === S.frame.id && performance.now() - fitter.since > 330;
let shooting = false;
$('shoot').onclick = async () => {
  if (shooting) return;
  shooting = true;
  const me = run;
  for (let i = 0; i < 40 && !settled(); i++) await new Promise((r) => { setTimeout(r, 50); });
  shooting = false;
  if (me === run) shoot();
};
function shoot() {
  if (!settled()) {
    say('وقّف قدام الكاميرا');
    return;
  }
  if (S.shots.length >= MAX_SHOTS) {
    openCompare(`صار عندك ${MAX_SHOTS} صور. امسح وحدة عشان تصوّر غيرها.`);
    return;
  }
  const { cx, cy, w } = pose.box;
  const W = Math.min(view.width, w * 1.95);
  const H = Math.min(view.height, W * 1.22);
  const x = Math.min(view.width - W, Math.max(0, cx - W / 2));
  const y = Math.min(view.height - H, Math.max(0, cy - H * .50));
  const c = document.createElement('canvas');
  const k = Math.max(1, 640 / W);
  c.width = Math.round(W * k);
  c.height = Math.round(H * k);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(view, x, y, W, H, 0, 0, c.width, c.height);
  const src = c.toDataURL('image/jpeg', .92);
  S.shots.push({ src, frame: S.frame, fit: sizeFit(S.frame.meta.w, S.faceMm) });
  $('flash').animate([{ opacity: .85 }, { opacity: 0 }], { duration: calm.matches ? 120 : 380, easing: 'ease-out' });
  paintShots();
  if (!calm.matches) {
    const s = stage.getBoundingClientRect();
    const t = $('openCompare').getBoundingClientRect();
    const fw = s.width * (W / view.width);
    const fh = s.height * (H / view.height);
    const im = el('img', { src, alt: '' });
    im.style.cssText = `position:fixed;z-index:9;left:${s.left + s.width * (x / view.width)}px;top:${s.top + s.height * (y / view.height)}px;width:${fw}px;height:${fh}px;object-fit:cover;border-radius:22px;transform-origin:0 0;pointer-events:none`;
    document.body.append(im);
    const r = im.getBoundingClientRect();
    im.animate(
      [{ transform: 'none' }, { transform: 'scale(.96)', offset: .25 }, { transform: `translate(${t.right - 46 - r.left}px,${t.top + 6 - r.top}px) scale(${34 / fw})`, opacity: .9 }],
      { duration: 560, easing: 'cubic-bezier(.77,0,.175,1)' },
    ).finished.finally(() => im.remove());
  }
}

function paintShots() {
  const n = S.shots.length;
  $('openCompare').hidden = !n;
  $('shotPics').replaceChildren(...S.shots.map((s) => el('img', { src: s.src, alt: '' })));
  $('shotText').textContent = n === 1 ? 'شوف الصورة' : `قارن ${n} صور`.replace('2 صور', 'الصورتين');
}

function openCompare(note) {
  paintCompare();
  document.querySelector('.cmp-top p').textContent = typeof note === 'string' ? note : 'البس نظارتك وشوف على رواق. المس أي صورة عشان تكبر.';
  if (!$('compare').open) $('compare').showModal();
}
$('openCompare').onclick = openCompare;

function paintCompare() {
  const grid = $('cmpGrid');
  delete grid.dataset.big;
  grid.dataset.n = S.shots.length;
  grid.replaceChildren(...S.shots.map((s) => {
    const f = s.frame;
    const pic = el('button', { type: 'button', className: 'pic' }, el('img', { src: s.src, alt: `صورتك بنظارة ${f.name}` }));
    const want = el('button', { type: 'button', className: 'btn main small', textContent: 'بدي هاي' });
    const kill = el('button', { type: 'button', className: 'btn round glass kill', innerHTML: '<svg class="ic"><use href="#i-x"/></svg>' });
    kill.setAttribute('aria-label', `امسح صورة ${f.name}`);
    const card = el('article', { className: 'shot' }, pic,
      el('footer', {}, el('div', {}, el('h3', { textContent: f.name }), el('p', { textContent: [money(f.price), s.fit?.text].filter(Boolean).join('، ') })), want), kill);
    pic.onclick = () => {
      const on = card.classList.toggle('big');
      if (on) grid.dataset.big = '';
      else delete grid.dataset.big;
    };
    want.onclick = () => openStaff(f);
    kill.onclick = () => {
      S.shots = S.shots.filter((x) => x !== s);
      paintShots();
      if (S.shots.length) paintCompare();
      else $('compare').close();
    };
    return card;
  }));
}

// ---------- the staff's sheet ----------
function openStaff(f) {
  $('stPic').src = f.thumb;
  $('stModel').textContent = f.model;
  $('stName').textContent = f.name;
  $('stColor').textContent = f.color || 'غير محدد';
  $('stShelf').textContent = f.shelf || 'غير محدد';
  $('stPrice').textContent = money(f.price);
  $('staff').showModal();
}
$('want').onclick = () => S.frame && openStaff(S.frame);
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

// ---------- next customer ----------
function reset() {
  run++;
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  stopCamera();
  cancelAnimationFrame(raf);
  ctx.clearRect(0, 0, view.width, view.height);
  $('cmpGrid').replaceChildren();
  Object.assign(S, { mode: null, shape: 'oval', second: null, faceMm: null, type: 'optical', frame: null, pick: null, all: false, shots: [], order: [] });
  still = null;
  pose = null;
  measure = null;
  morph = null;
  fitter?.take();
  setDial(0);
  paintShots();
  paintType();
  $('start').inert = false;
  dots.start();
  const me = run;
  const done = () => {
    if (me !== run) return;   // the next customer has already started
    mirror.hidden = true;
    $('goCamera').focus({ preventScroll: true, focusVisible: false });
  };
  if (calm.matches) done();
  else mirror.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' }).finished.then(done, done);
}
function askFresh() {
  if (!S.shots.length) {
    reset();
    return;
  }
  $('askP').textContent = S.shots.length === 1 ? 'صورة الزبون الحالي بتنمسح.' : 'صور الزبون الحالي كلها بتنمسح.';
  $('ask').showModal();
}
$('fresh').onclick = askFresh;
$('stFresh').onclick = reset;
$('askYes').onclick = reset;

// Nobody at the screen: wipe the last customer's pictures without being asked.
let touched = performance.now();
for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, () => { touched = performance.now(); }, { passive: true });
setInterval(() => {
  if (mirror.hidden) return;
  const now = performance.now();
  if (now - touched > 180e3 && (S.mode !== 'camera' || now - lastFace > 60e3)) reset();
}, 5000);

// The shop page may have changed the stock in another tab.
async function refresh() {
  paintShop();
  if (S.phase !== 'try' || mirror.hidden) return;
  S.frames = await allFrames();
  paintRack();
  const cur = S.order.find((f) => f.id === S.frame?.id);
  if (cur) {
    wear(cur);
  } else {
    decide();
  }
}
addEventListener('storage', refresh);
document.addEventListener('visibilitychange', () => document.hidden || refresh());

return {  };
})();
})();
