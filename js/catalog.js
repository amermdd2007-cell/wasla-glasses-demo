// Demo stock, face shapes and the styling rules that match one to the other.

export const SHAPES = {
  oval: { name: 'بيضاوي', advice: 'وجهك متوازن، فأغلب الأشكال بتلبقله. ركّز على العرض وعلى اللي بيعجبك.' },
  round: { name: 'دائري', advice: 'النظارات اللي فيها زوايا بتعطي وجهك تحديد وبتخليه يبين أطول.' },
  square: { name: 'مربع', advice: 'النظارات الدائرية والناعمة بتخفف من زوايا الفك والجبين.' },
  heart: { name: 'قلب', advice: 'النظارات الخفيفة والناعمة من تحت بتوازن الجبين العريض مع الذقن.' },
  long: { name: 'طويل', advice: 'النظارات العالية والعريضة بتقصّر طول الوجه وبتوازنه.' },
};

export const FAMILIES = {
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
};

// How well each family balances each face shape, 0 to 1.
const AFFINITY = {
  oval: { rect: .80, square: .86, wayfarer: .95, round: .76, panto: .88, oval: .60, cat: .85, aviator: .90, brow: .84, hex: .80, rimless: .70, butterfly: .74 },
  round: { rect: 1, square: .90, wayfarer: .93, round: .18, panto: .40, oval: .28, cat: .86, aviator: .56, brow: .84, hex: .80, rimless: .50, butterfly: .48 },
  square: { rect: .34, square: .18, wayfarer: .48, round: 1, panto: .96, oval: .90, cat: .68, aviator: .85, brow: .52, hex: .54, rimless: .75, butterfly: .58 },
  heart: { rect: .60, square: .54, wayfarer: .64, round: .84, panto: 1, oval: .86, cat: .38, aviator: .90, brow: .34, hex: .70, rimless: .94, butterfly: .48 },
  long: { rect: .34, square: 1, wayfarer: .90, round: .74, panto: .80, oval: .34, cat: .60, aviator: .80, brow: .92, hex: .75, rimless: .40, butterfly: .99 },
};

const GROUP = {
  rect: 'flat', square: 'angular', wayfarer: 'angular', hex: 'angular', brow: 'brow',
  round: 'curved', panto: 'curved', oval: 'small', cat: 'cat', aviator: 'aviator', rimless: 'rimless', butterfly: 'big',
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
  },
};

export const reason = (shape, family) => REASONS[shape]?.[GROUP[family]] ?? '';

/** Frame width against the measured face, in words. */
export function sizeFit(frameMm, faceMm) {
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
export function choose(frames, shape, faceMm) {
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
export const STOCK = [
  { id: 'w101', name: 'عمّان', model: 'W-101', family: 'wayfarer', type: 'optical', color: 'أسود', price: 45, shelf: 'رف 1' },
  { id: 'w102', name: 'يافا', model: 'W-102', family: 'panto', type: 'optical', color: 'بني مرقّط', price: 48, shelf: 'رف 1' },
  { id: 'w103', name: 'مادبا', model: 'W-103', family: 'round', type: 'optical', color: 'ذهبي', price: 42, shelf: 'رف 1' },
  { id: 'w104', name: 'الكرك', model: 'W-104', family: 'rect', type: 'optical', color: 'رصاصي معدني', price: 38, shelf: 'رف 1' },
  { id: 'w105', name: 'رم', model: 'W-105', family: 'square', type: 'optical', color: 'شفاف', price: 46, shelf: 'رف 2' },
  { id: 'w106', name: 'عكا', model: 'W-106', family: 'cat', type: 'optical', color: 'خمري', price: 50, shelf: 'رف 2' },
  { id: 'w107', name: 'السلط', model: 'W-107', family: 'brow', type: 'optical', color: 'أسود وذهبي', price: 52, shelf: 'رف 2' },
  { id: 'w108', name: 'البترا', model: 'W-108', family: 'hex', type: 'optical', color: 'ذهبي وردي', price: 44, shelf: 'رف 2' },
  { id: 'w109', name: 'ضانا', model: 'W-109', family: 'rimless', type: 'optical', color: 'فضي', price: 60, shelf: 'رف 3' },
  { id: 'w110', name: 'عجلون', model: 'W-110', family: 'oval', type: 'optical', color: 'كحلي', price: 40, shelf: 'رف 3' },
  { id: 'w111', name: 'إربد', model: 'W-111', family: 'rect', type: 'optical', color: 'أخضر غامق', price: 39, shelf: 'رف 3' },
  { id: 's201', name: 'العقبة', model: 'S-201', family: 'aviator', type: 'sun', color: 'ذهبي وعدسة خضرا', price: 55, shelf: 'رف 4' },
  { id: 's202', name: 'حيفا', model: 'S-202', family: 'wayfarer', type: 'sun', color: 'بني مرقّط', price: 58, shelf: 'رف 4' },
  { id: 's203', name: 'نابلس', model: 'S-203', family: 'butterfly', type: 'sun', color: 'أسود متدرّج', price: 62, shelf: 'رف 4' },
  { id: 's204', name: 'جرش', model: 'S-204', family: 'round', type: 'sun', color: 'أسود وعدسة زرقا', price: 49, shelf: 'رف 5' },
  { id: 's205', name: 'الأزرق', model: 'S-205', family: 'square', type: 'sun', color: 'زيتي', price: 57, shelf: 'رف 5' },
];
