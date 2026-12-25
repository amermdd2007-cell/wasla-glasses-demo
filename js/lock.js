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

export const hasCode = () => !!read().pin;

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
export const changeCode = () => show('make');

/** Calls `then` every time the page may be seen. */
export function guard(then) {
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
