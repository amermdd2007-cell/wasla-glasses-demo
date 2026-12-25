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

// ---- js/cutout.js ----
$m.cutout = (() => {
// Turns a shop's own photo of a pair of glasses (front view, plain light
// background) into what the mirror needs: the frame alone, its lenses, a card
// picture and a few measurements. Runs on this device.

const MAXW = 1200;
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;

async function cutout(file) {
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
function metaOf(cut, widthMm, lift = 0) {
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

const blobOf = (canvas) => new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), 'image/webp', .92));

return { cutout, metaOf, blobOf };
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

// ---- js/lock.js ----
$m.lock = (() => {
// The staff code in front of the shop page. It keeps customers at the same
// screen out of the prices; it is not protection from someone with dev tools.
const KEY = 'wasla-lock';
const IDLE = 5 * 60e3;
const TRIES = 5;
const WAIT = 30e3;

const $ = (id) => document.getElementById(id);
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};
const write = (o) => localStorage.setItem(KEY, JSON.stringify(o));
const digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
async function hash(salt, code) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${code}`));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const random = (n) => [...crypto.getRandomValues(new Uint32Array(n))].map((x) => x % 10).join('');

const hasCode = () => !!read().pin;

let mode = 'enter';     // enter | recover | make | keep
let open = false;       // the shop page may be seen
let onOpen = () => {};

const TEXT = {
  enter: { t: 'رمز الموظفين', p: 'صفحة المحل للموظفين بس.', go: 'ادخل', alt: 'نسيت الرمز؟' },
  recover: { t: 'نسيت الرمز؟', p: 'اكتب رقم الاسترجاع (8 أرقام) اللي طلعلك لما عملت الرمز.', go: 'كمّل', alt: 'رجوع' },
  make: { t: 'اعمل رمز للموظفين', p: '4 أرقام بتحمي الأسعار والنظارات من أي زبون واقف قدام الشاشة.', go: 'احفظ الرمز', alt: 'كمّل بدون رمز' },
  keep: { t: 'اكتب هالرقم عندك', p: 'إذا نسيت الرمز، هاد الرقم الوحيد اللي بيرجّعك. ما رح يطلع مرة ثانية.', go: 'كتبته', alt: '' },
};

function show(next) {
  mode = next;
  const t = TEXT[mode];
  $('lockT').textContent = t.t;
  $('lockP').textContent = t.p;
  $('lockGo').textContent = t.go;
  $('lockAlt').textContent = mode === 'make' && open ? 'إلغاء' : t.alt;
  $('lockAlt').hidden = !t.alt;
  $('lockErr').textContent = '';
  $('lockBox').hidden = mode === 'keep';
  $('lockRec').hidden = mode !== 'keep';
  const i = $('lockIn');
  i.value = '';
  i.maxLength = mode === 'recover' ? 8 : 4;
  i.setAttribute('aria-label', mode === 'recover' ? 'رقم الاسترجاع' : 'الرمز');
  i.type = mode === 'make' || mode === 'recover' ? 'text' : 'password';
  if (!$('lock').open) $('lock').showModal();
  if (mode !== 'keep') i.focus();
}

function enter() {
  open = true;
  $('lock').close();
  onOpen();
}

function lockNow() {
  if (!hasCode()) return;
  open = false;
  show('enter');
}

async function submit() {
  const code = digits($('lockIn').value);
  const s = read();
  if (mode === 'keep') {
    $('lockRec').textContent = '';
    enter();
    return;
  }
  if (mode === 'make') {
    if (code.length !== 4) {
      $('lockErr').textContent = 'الرمز لازم يكون 4 أرقام';
      return;
    }
    const salt = random(12);
    const rec = random(8);
    write({ salt, pin: await hash(salt, code), rec: await hash(salt, rec) });
    show('keep');
    $('lockRec').textContent = `${rec.slice(0, 4)} ${rec.slice(4)}`;
    return;
  }
  const left = (s.until ?? 0) - Date.now();
  if (left > 0) {
    $('lockErr').textContent = `استنى ${Math.ceil(left / 1000)} ثانية وجرّب كمان مرة`;
    return;
  }
  const good = await hash(s.salt, code) === (mode === 'recover' ? s.rec : s.pin);
  if (good) {
    write({ ...s, bad: 0, until: 0 });
    if (mode === 'recover') show('make');
    else enter();
    return;
  }
  const bad = (s.bad ?? 0) + 1;
  write({ ...s, bad: bad % TRIES, until: bad >= TRIES ? Date.now() + WAIT : 0 });
  $('lockErr').textContent = bad >= TRIES ? 'غلط 5 مرات. استنى نص دقيقة وجرّب كمان مرة' : 'الرمز غلط، جرّب كمان مرة';
  $('lockIn').value = '';
  $('lockIn').focus();
}

function other() {
  if (mode === 'enter') show('recover');
  else if (mode === 'recover') show('enter');
  else if (open) $('lock').close();
  else if (hasCode()) show('enter');
  else {
    write({ ...read(), skip: true });
    enter();
  }
}

/** Asks for a new code; called from inside the page. */
const changeCode = () => show('make');

/** Calls `then` every time the page may be seen. */
function guard(then) {
  onOpen = then;
  $('lockForm').onsubmit = (e) => {
    e.preventDefault();
    submit();
  };
  $('lockAlt').onclick = other;
  $('lock').addEventListener('cancel', (e) => { if (!open) e.preventDefault(); });
  // a second Esc closes a dialog whatever the page says, so put it back
  $('lock').addEventListener('close', () => { if (!open) show(hasCode() ? 'enter' : 'make'); });
  if (hasCode()) show('enter');
  else if (read().skip) enter();
  else show('make');
  let touched = Date.now();
  for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, () => { touched = Date.now(); }, { passive: true });
  setInterval(() => { if (open && Date.now() - touched > IDLE) lockNow(); }, 5000);
  addEventListener('pageshow', (e) => { if (e.persisted) lockNow(); });
}

return { hasCode, changeCode, guard };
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

// ---- js/shop.js ----
$m.shop = (() => {
const { FAMILIES } = $m.catalog;
const { addFrame, allFrames, backupDone, editFrame, makeBackup, readBackup, removeFrame, restoreDemo, setShopName, settings, sized, useBackup } = $m.store;
const { cutout, metaOf, blobOf } = $m.cutout;
const { drawAvatar, headOf } = $m.avatar;
const { Fitter } = $m.fitter;
const { changeCode, guard, hasCode } = $m.lock;
const { register } = $m.offline;

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};
let timer;
function toast(t) {
  $('toast').textContent = t;
  $('toast').classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => $('toast').classList.remove('on'), 2600);
}
const digits = (s) => s.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.').trim();
const readPrice = (s) => {
  const n = Number(digits(s));
  return digits(s) !== '' && Number.isFinite(n) && n >= 0 && n < 100000 ? Math.round(n * 100) / 100 : null;
};
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => b.closest('dialog').close(); });

$('shop').value = settings().shop;
$('shop').onchange = (e) => {
  setShopName(e.target.value);
  paintCare();
  toast('انحفظ اسم المحل');
};

// ---------- the stock ----------
async function paint() {
  const frames = await allFrames();
  const live = frames.filter((f) => f.stock).length;
  $('count').textContent = frames.length ? `${live} متوفرة من أصل ${frames.length}` : '';
  $('list').replaceChildren(...frames.map(row));
  if (!frames.length) $('list').append(el('li', { className: 'empty', textContent: 'ما في نظارات بعد. ضيف أول نظارة بصورتها وسعرها، والمراية بتبلش تختار منها.' }));
  const s = settings();
  $('restore').hidden = !Object.keys(s.edits).length && !s.removed.length;
  paintCare();
}

function row(f) {
  const price = el('input', { value: f.price, inputMode: 'decimal', dir: 'ltr' });
  price.onchange = async () => {
    const n = readPrice(price.value);
    if (n === null) {
      price.value = f.price;
      toast('السعر لازم يكون رقم');
      return;
    }
    f.price = price.value = n;
    await editFrame(f, { price: n });
    $('restore').hidden = f.own && $('restore').hidden;
    paintCare();
    toast(`انحفظ سعر ${f.name}`);
  };
  const shelf = el('input', { value: f.shelf ?? '', maxLength: 30 });
  shelf.onchange = async () => {
    await editFrame(f, { shelf: shelf.value.trim() });
    $('restore').hidden = f.own && $('restore').hidden;
    f.shelf = shelf.value.trim();
    paintCare();
    toast(`انحفظ مكان ${f.name}`);
  };
  const word = el('span', { textContent: f.stock ? 'متوفرة' : 'خلصت' });
  const sw = el('button', { type: 'button', className: 'switch' }, el('i'), word);
  sw.setAttribute('role', 'switch');
  sw.setAttribute('aria-checked', f.stock);
  sw.setAttribute('aria-label', `${f.name} متوفرة بالمحل`);
  const kill = el('button', { type: 'button', className: 'btn round quiet kill', innerHTML: '<svg class="ic" viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2m-7 0 .8 12h8.400L17 7m-7 4v5m4-5v5"/></svg>'.replace('8.400', '8.4') });
  kill.setAttribute('aria-label', `احذف ${f.name}`);
  const edit = el('button', { type: 'button', className: 'btn small line edit', textContent: 'عدّل' });
  edit.setAttribute('aria-label', `عدّل ${f.name}`);
  edit.onclick = () => openForm(f);
  const li = el('li', { className: `line-item${f.stock ? '' : ' out'}` },
    el('img', { src: f.thumb, alt: '', loading: 'lazy' }),
    el('div', { className: 'who' }, el('h2', { textContent: f.name }), el('p', {}, el('bdi', { textContent: f.model }), `، ${FAMILIES[f.family] ?? ''}، ${f.type === 'sun' ? 'شمسية' : 'نظر'}`)),
    el('div', { className: 'cells' },
      el('label', { className: 'cell' }, 'السعر بالدينار', price),
      el('label', { className: 'cell' }, 'المكان', shelf),
      sw),
    edit, kill);
  sw.onclick = async () => {
    f.stock = !f.stock;
    sw.setAttribute('aria-checked', f.stock);
    word.textContent = f.stock ? 'متوفرة' : 'خلصت';
    li.classList.toggle('out', !f.stock);
    await editFrame(f, { stock: f.stock });
    const all = await allFrames();
    $('count').textContent = `${all.filter((x) => x.stock).length} متوفرة من أصل ${all.length}`;
    if (!f.own) $('restore').hidden = false;
    paintCare();
  };
  kill.onclick = () => {
    $('askT').textContent = `نحذف ${f.name}؟`;
    $('askP').textContent = f.own ? 'بتنحذف صورتها وبياناتها من هالجهاز وما بترجع. إذا بس خلصت، سكّرها بدل ما تحذفها.' : 'هاي نظارة تجريبية، وبتقدر ترجّعها من آخر الصفحة.';
    $('askYes').textContent = 'احذفها';
    $('askYes').onclick = async () => {
      await removeFrame(f);
      $('ask').close();
      await paint();
      toast(`انحذفت ${f.name}`);
    };
    $('ask').showModal();
  };
  return li;
}
$('restore').onclick = async () => {
  restoreDemo();
  await paint();
  toast('رجعت النظارات التجريبية');
};

// ---------- adding or changing one ----------
let cut = null;         // the new picture, once it is cut out
let editing = null;     // the frame being changed, or null for a new one
let fitter = null;
const tryCtx = $('try').getContext('2d');
for (const [id, name] of Object.entries(FAMILIES)) $('n-family').append(el('option', { value: id, textContent: name }));

const width = () => {
  const n = Number(digits($('n-width').value));
  return n >= 100 && n <= 170 ? n : null;
};

let looks = 0;
async function look() {
  const { width: W, height: H } = $('try');
  const pose = drawAvatar(tryCtx, W, H, headOf('oval'), 'short');
  if (!cut && !editing) return;
  const me = ++looks;
  try {
    fitter ??= new Fitter();
  } catch {
    $('picErr').textContent = 'المتصفح ما بيقدر يعرض النظارة على الوجه، بس بتقدر تحفظها.';
    return;
  }
  fitter.still = true;
  const frame = !cut ? { ...editing, meta: sized(editing.meta, width() ?? editing.meta.w, Number($('lift').value)) } : { id: cut.id, meta: metaOf(cut, width() ?? 140, Number($('lift').value)), front: cut.urls[0], mask: cut.urls[1], thumb: cut.urls[2] };
  await fitter.wear(frame);
  if (me !== looks) return;
  drawAvatar(tryCtx, W, H, headOf('oval'), 'short');
  tryCtx.drawImage(fitter.render(W, H, pose), 0, 0);
}

function dropCut() {
  cut?.urls.forEach((u) => URL.revokeObjectURL(u));
  cut = null;
}

function openForm(f) {
  dropCut();
  looks++;
  editing = f;
  $('form').querySelector('form').reset();
  $('form').querySelectorAll('.err').forEach((e) => { e.textContent = ''; });
  $('formT').textContent = f ? `عدّل ${f.name}` : 'ضيف نظارة';
  $('save').textContent = f ? 'احفظ التعديل' : 'احفظ النظارة';
  $('liftBox').hidden = !f;
  $('picTip').hidden = !!f;
  $('picText').textContent = f ? 'غيّر الصورة' : 'اختار صورة النظارة';
  if (f) {
    for (const [id, v] of Object.entries({ name: f.name, model: f.model, price: f.price, shelf: f.shelf ?? '', color: f.color ?? '', width: Math.round(f.meta.w), family: f.family, type: f.type })) $(`n-${id}`).value = v;
    $('lift').value = f.meta.lift ?? 0;
  }
  look();
  $('form').showModal();
}
$('add').onclick = () => openForm(null);
$('form').onclose = dropCut;

const PIC_ERRORS = {
  small: 'الصورة صغيرة كثير. اختار صورة أوضح.',
  empty: 'ما قدرنا نميّز النظارة عن الخلفية. صوّرها على ورقة بيضا وجرّب كمان مرة.',
  background: 'الخلفية مش سادة أو النظارة طالعة من طرف الصورة. اترك مسافة حواليها وجرّب كمان مرة.',
};
$('pic').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  $('picErr').textContent = '';
  $('picText').textContent = 'بنشيل الخلفية';
  try {
    const c = await cutout(file);
    const blobs = await Promise.all([c.front, c.mask, c.thumb].map(blobOf));
    dropCut();
    cut = { ...c, id: `new-${Date.now()}`, blobs, urls: blobs.map((b) => URL.createObjectURL(b)) };
    $('liftBox').hidden = false;
    $('picTip').hidden = true;
    $('picText').textContent = 'غيّر الصورة';
    await look();
  } catch (err) {
    console.warn(err);
    $('picErr').textContent = PIC_ERRORS[err.message] ?? 'الصورة ما فتحت. جرّب صورة JPG أو PNG.';
    $('picText').textContent = cut || editing ? 'غيّر الصورة' : 'اختار صورة النظارة';
  }
};
$('form').addEventListener('input', (e) => {
  const err = e.target.closest('.field')?.querySelector('.err');
  if (err) err.textContent = '';
});
$('lift').oninput = look;
$('n-width').oninput = () => width() && look();

$('form').querySelector('form').onsubmit = async (e) => {
  e.preventDefault();
  const wrong = [];
  const need = (id, ok, text) => {
    const i = $(id);
    i.parentElement.querySelector('.err').textContent = ok ? '' : text;
    if (!ok) wrong.push(i);
  };
  const name = $('n-name').value.trim();
  const model = $('n-model').value.trim();
  const price = readPrice($('n-price').value);
  need('n-name', name, 'اكتب اسم للنظارة');
  need('n-model', model, 'اكتب رقم الموديل');
  need('n-price', price !== null, 'اكتب السعر رقم');
  need('n-width', width(), 'العرض بين 100 و170 ملم');
  $('picErr').textContent = cut || editing ? '' : 'اختار صورة النظارة أول';
  if (!cut && !editing) wrong.unshift($('pic'));
  if (wrong.length) {
    wrong[0].focus();
    return;
  }
  $('save').disabled = true;
  try {
    const f = editing;
    const lift = Number($('lift').value);
    const words = {
      name, model, price, shelf: $('n-shelf').value.trim(), color: $('n-color').value.trim(),
      family: $('n-family').value, type: $('n-type').value,
    };
    const picture = cut && {
      meta: metaOf(cut, width(), lift),
      frontBlob: cut.blobs[0], maskBlob: cut.blobs[1], thumbBlob: cut.blobs[2],
    };
    if (!f) {
      await addFrame({ ...words, ...picture });
    } else if (f.own) {
      await editFrame(f, picture ? { ...words, ...picture, rev: Date.now() } : { ...words, meta: sized(f.meta, width(), lift) });
    } else if (picture) {
      // a demo frame with the shop's own picture becomes the shop's own frame
      await addFrame({ ...words, ...picture, stock: f.stock });
      await removeFrame(f);
    } else {
      await editFrame(f, { ...words, width: width(), lift });
    }
    $('form').close();
    await paint();
    toast(f ? `انحفظت ${name}` : `انضافت ${name}، وصارت المراية تختار منها`);
  } catch (err) {
    console.error(err);
    $('picErr').textContent = 'ما انحفظت النظارة. ممكن ذاكرة المتصفح مليانة أو مفتوح بوضع خاص.';
  } finally {
    $('save').disabled = false;
  }
};

// ---------- backup and staff code ----------
function paintCare() {
  const { backup, changed } = settings();
  const day = new Date(backup).toLocaleDateString('ar-JO-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  $('backupState').textContent = !backup ? 'ما نزّلت ولا نسخة لسا.' : changed > backup ? `آخر نسخة: ${day}. في تعديلات بعدها.` : `آخر نسخة: ${day}. كل شي محفوظ فيها.`;
  $('backupState').classList.toggle('due', changed > backup);
  $('codeP').textContent = hasCode() ? 'الصفحة بتنقفل لحالها بعد 5 دقايق بدون استعمال.' : 'الصفحة مفتوحة لأي حدا. اعمل رمز عشان ما يفتحها الزبون.';
  $('code').textContent = hasCode() ? 'غيّر الرمز' : 'اعمل رمز';
}
$('code').onclick = changeCode;

$('backup').onclick = async () => {
  try {
    const u = URL.createObjectURL(await makeBackup());
    el('a', { href: u, download: `nazarat-${new Date().toLocaleDateString('en-CA')}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(u), 60e3);
    backupDone();
    paintCare();
    toast('نزلت النسخة على الجهاز');
  } catch (e) {
    console.error(e);
    toast('ما قدرنا نعمل النسخة، جرّب كمان مرة');
  }
};

$('bring').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  let b;
  try {
    b = await readBackup(file);
  } catch (err) {
    console.warn(err);
    toast('هالملف مش نسخة من المراية');
    return;
  }
  $('askT').textContent = 'نرجّع هالنسخة؟';
  $('askP').textContent = `فيها ${b.frames.length} من نظاراتك المضافة، مع الأسعار والأماكن وقتها. الأسعار الحالية بتتغيّر للي بالنسخة، والنظارات اللي ضفتها بعدها بتضل.`;
  $('askYes').textContent = 'رجّعها';
  $('askYes').onclick = async () => {
    $('ask').close();
    try {
      await useBackup(b);
      $('shop').value = settings().shop;
      await paint();
      toast('رجعت النسخة');
    } catch (err) {
      console.error(err);
      toast('ما رجعت النسخة. ممكن ذاكرة المتصفح مليانة');
    }
  };
  $('ask').showModal();
};

register();
guard(() => {
  $('page').hidden = false;
  paint();
});

return {  };
})();
})();
