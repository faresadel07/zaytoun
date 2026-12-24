/**
 * Writes a kitchen measure in Arabic: "2 tbsp chopped" becomes "2 ملعقة كبيرة"
 * with "مفروم" placed after the ingredient, where Arabic expects it.
 */
type Unit = [match: RegExp, one: string, two: string, few: string, many: string];
const u = (m: string, one: string, two = one, few = one, many = one): Unit => [new RegExp(`^(?:${m})(?![a-z])\\.?`, 'i'), one, two, few, many];

const UNITS: Unit[] = [
  u('fluid ounces?|fl\\.? ?oz', 'أونصة سائلة', 'أونصتان سائلتان', 'أونصات سائلة', 'أونصة سائلة'),
  u('tablespoons?|tblsps?|tbsps?|tbls?|tbs|tb', 'ملعقة كبيرة', 'ملعقتان كبيرتان', 'ملاعق كبيرة', 'ملعقة كبيرة'),
  u('teaspoons?|tsps?|ts', 'ملعقة صغيرة', 'ملعقتان صغيرتان', 'ملاعق صغيرة', 'ملعقة صغيرة'),
  u('cups?', 'كوب', 'كوبان', 'أكواب', 'كوباً'),
  u('millilit(?:er|re)s?|ml', 'مل'), u('cl', 'سنتيلتر'), u('dl', 'ديسيلتر'), u('lit(?:er|re)s?|l', 'لتر'),
  u('kilograms?|kgs?', 'كغ'), u('grams?|gr|g', 'غ'), u('ounces?|oz', 'أونصة', 'أونصتان', 'أونصات', 'أونصة'), u('pounds?|lbs?', 'رطل', 'رطلان', 'أرطال', 'رطلاً'),
  u('quarts?|qt', 'كوارت'), u('pints?|pt', 'باينت'), u('gal(?:lon)?s?', 'غالون', 'غالونان', 'غالونات', 'غالوناً'),
  u('cm', 'سم'), u('inch(?:es)?', 'بوصة', 'بوصتان', 'بوصات', 'بوصة'),
  u('cloves?', 'فص', 'فصان', 'فصوص', 'فصاً'), u('pinch(?:es)?', 'رشة', 'رشتان', 'رشات', 'رشة'), u('dash(?:es)?|splash', 'رشة', 'رشتان', 'رشات', 'رشة'),
  u('handfuls?|handfull', 'حفنة', 'حفنتان', 'حفنات', 'حفنة'), u('bunch(?:es)?', 'باقة', 'باقتان', 'باقات', 'باقة'), u('sprigs?', 'عود', 'عودان', 'أعواد', 'عوداً'),
  u('slices?', 'شريحة', 'شريحتان', 'شرائح', 'شريحة'), u('pieces?|chunks?', 'قطعة', 'قطعتان', 'قطع', 'قطعة'), u('knobs?', 'قطعة صغيرة', 'قطعتان صغيرتان', 'قطع صغيرة', 'قطعة صغيرة'),
  u('cans?|tins?', 'علبة', 'علبتان', 'علب', 'علبة'), u('jars?|bottles?', 'مرطبان', 'مرطبانان', 'مرطبانات', 'مرطباناً'), u('packets?|packs?|bags?|tubs?', 'عبوة', 'عبوتان', 'عبوات', 'عبوة'),
  u('heads?|bulbs?', 'رأس', 'رأسان', 'رؤوس', 'رأساً'), u('sticks?|stalks?|pods?', 'عود', 'عودان', 'أعواد', 'عوداً'), u('leaves|leaf', 'ورقة', 'ورقتان', 'أوراق', 'ورقة'),
  u('drops?', 'قطرة', 'قطرتان', 'قطرات', 'قطرة'), u('parts?', 'جزء', 'جزءان', 'أجزاء', 'جزءاً'), u('scoops?', 'مغرفة', 'مغرفتان', 'مغارف', 'مغرفة'), u('strips?', 'شريط', 'شريطان', 'أشرطة', 'شريطاً'),
  u('wedges?', 'إسفين', 'إسفينان', 'أسافين', 'إسفيناً'), u('cubes?', 'مكعب', 'مكعبان', 'مكعبات', 'مكعباً'), u('fillets?', 'فيليه'), u('pot', 'أصيص'),
];

/** Said on their own, or after the amount. */
const PHRASES: [RegExp, string][] = [
  [/^(?:grated |finely grated )?zest and juice of/i, 'برش وعصير'], [/^juice\/zest of/i, 'عصير وبرش'], [/^(?:finely )?(?:grated )?zest of/i, 'برش'], [/^juice of/i, 'عصير'],
  [/^(?:for )?(?:sprinkling|sprinking|spinkling|dusting)/i, 'للرش'], [/^(?:for )?frying/i, 'للقلي'], [/^(?:for )?brushing|^to glaze/i, 'للدهن'], [/^(?:for )?greasing/i, 'لدهن الصينية'],
  [/^(?:for |to )?garnish(?:ing)?|^topping|^for topping|^to decorate/i, 'للتزيين'], [/^to taste/i, 'حسب الرغبة'], [/^to serve|^for serving/i, 'للتقديم'], [/^as required/i, 'حسب الحاجة'],
  [/^drizzle/i, 'خيط رفيع'], [/^top up with|^to top/i, 'لملء الكأس'], [/^fill$/i, 'لملء الكأس'], [/^thumb sized(?: piece)?/i, 'قطعة بحجم الإبهام'],
];

/** How it is prepared: written after the ingredient, feminine when it needs to be. */
const PREP: [RegExp, string][] = [
  [/\b(?:very )?(?:finely|fine) (?:chopped|diced|cut)\b|\bminced\b/gi, 'مفروم'], [/\b(?:very )?finely sliced\b|\bthinly sliced\b|\bsliced thinly\b|\bthin(?:ly)?\b/gi, 'مقطع شرائح رفيعة'], [/\b(?:very )?(?:finely|coarsely|freshly) grated\b|\bgrated\b|\bgrating\b/gi, 'مبشور'],
  [/\bchopped\b|\bdiced\b|\bcut\b|\bcubed\b|\bquartered\b/gi, 'مقطع'], [/\bsliced\b/gi, 'مقطع شرائح'], [/\bcrushed\b|\bbashed\b/gi, 'مهروس'], [/\bmashed\b/gi, 'مهروس'], [/\bpeeled\b|\bskinned\b|\bskinn?less\b/gi, 'مقشر'],
  [/\bbeaten\b/gi, 'مخفوق'], [/\bground\b/gi, 'مطحون'], [/\bshredded\b|\bshaved\b/gi, 'مبشور'], [/\bboiled\b/gi, 'مسلوق'], [/\bsteamed\b/gi, 'مطهو على البخار'], [/\bmelted\b/gi, 'مذاب'], [/\bdried\b/gi, 'مجفف'],
  [/\bhalved\b/gi, 'مقسوم نصفين'], [/\bfresh(?:ly)?\b/gi, 'طازج'], [/\b(?:deseeded|seeded)\b/gi, 'منزوع البذور'], [/\bfrozen\b/gi, 'مجمد'], [/\bsep[ae]rated\b/gi, 'مفصول البياض عن الصفار'], [/\broasted\b/gi, 'محمص'], [/\bboneless\b/gi, 'منزوع العظم'],
];
const SIZE: [RegExp, string][] = [[/\blarge\b/gi, 'كبير'], [/\bmedium\b/gi, 'متوسط'], [/\bsmall\b/gi, 'صغير'], [/\bheaped\b/gi, 'ممتلئ'], [/\bwhole\b/gi, 'كامل'], [/\bthick\b/gi, 'سميك'], [/\bwarm\b/gi, 'دافئ'], [/\bcold|iced\b/gi, 'بارد'], [/\bhot\b/gi, 'ساخن'], [/\bboiling\b/gi, 'مغلي'], [/\braw\b/gi, 'نيء'], [/\bsoft\b/gi, 'طري'], [/\bhalf\b/gi, 'نصف'], [/\bone\b/gi, 'واحدة']];

/** One of a kind in the data: quicker to say than to parse. */
const WHOLE: Record<string, string> = {
  '½ tsp dissolved in ½ cup warm milk': '½ ملعقة صغيرة مذابة في ½ كوب حليب دافئ', '1 tbsp palm or soft light': 'ملعقة كبيرة', '3rd': 'ثلث', '1/3rd': 'ثلث', '1 tail': 'ذيل واحد', '1/2 piece textural': '1/2 حبة', top: 'للتزيين', white: 'بياض', '1 yolk': '1 صفار',
  '6 bashed to break shells': '6 مهروسة قليلاً', '4 pounded to 1cm thickness': '4 مدقوقة بسماكة 1 سم', '2 juice of 1, the other halved': '2 (عصير واحدة والأخرى نصفين)', ', orange': 'بالبرتقال', '3 yolkes': '3 صفار', mini: 'صغير', 'grated, to taste': 'مبشور حسب الرغبة', '2 juice': 'عصير 2', '2 fresh kaffir leaves': 'ورقتان', '12 florets': '12 زهرة', '1 red deseeded and finely sliced, to serve': '1 مقطع شرائح للتقديم',
};
/** The same amount given twice, "175g/6oz" or "1 cup (240 ml)": the first is enough. */
const TWICE = /\s*\/\s*\d[\d½¼¾⅓⅔.]*\s?(?:g|oz|fl|lb|ml)\b(?:\s*\d*\s?oz)?|\s*\(\d[^)]*\)/gi;
const LEAD_ADJ = /^((?:thin|thick|chopped|fresh|sliced|peeled|crushed)\s+)(?=[a-z])/i;
const PURPOSE = /^(?:لل|حسب|لدهن|لملء)/;

const feminine = (word: string) => /[ةاى]$/.test(word) || /^(?:طماطم|بطاطس|أوراق|صدور|أفخاذ|بذور|شرائح|براعم)/.test(word);
const FILLER = /\b(?:of|and|into|to|for|the|a|in|with|or|chunks|sized|very|coarsely|roughly|plus|extra|piece|about|cubes|strips|wedges|free-range|waxy|stewing|new|fine|square|mild|neutral|kaffir|palm|light|black|instant|plain|fruit|dark|bittersweet|semi-sweet|seltzer|water|milk|marble|sweetened|unsweetened|thai|green|other|x|cooking|frying)\b/gi;

export function measureAr(measure: string, name: string): { measure: string; name: string } {
  if (!/[a-z]/i.test(measure)) return { measure, name };
  const known = WHOLE[measure.trim().toLowerCase()];
  if (known) return { measure: known, name };
  let rest = measure.replace(TWICE, '').replace(/^(\d+)(?: and |-)(\d+\/\d+|[½¼¾])/, '$1 $2').trim();
  const packs = rest.match(/^(\d+)(?: ?x ?| – | )(\d+)[ -]?(g|ml|ounce|oz)\b\s*(?:cans?|tins?)?$/i);
  if (packs) return { measure: `${packs[1]} × ${packs[2]} ${/^g$/i.test(packs[3]) ? 'غ' : /ml/i.test(packs[3]) ? 'مل' : 'أونصة'}`, name };
  let out: string;
  const amount = rest.match(/^[\d½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞][\d\s./½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞–-]*/);
  let n = 1;
  let written = '';
  if (amount) {
    written = amount[0].trim().replace(/-$/, '');
    rest = rest.slice(amount[0].length).trim();
    n = /[-–]/.test(written) ? 5 : /^\d+$/.test(written) ? Number(written) : /^\d+\.\d+$/.test(written) ? Number(written) : /^\d+ /.test(written) ? parseInt(written, 10) + 0.5 : 0.5;
  }
  const notes: string[] = [];
  const pull = (list: [RegExp, string][]) => { for (const [r, a] of list) { r.lastIndex = 0; if (r.test(rest)) { rest = rest.replace(r, ' ').trim(); if (!notes.includes(a)) notes.push(a); } } };
  // A size before the unit: "1 small bunch".
  const sizeFirst = rest.match(/^(large|medium|small|heaped|whole)\s+(?=[a-z])/i);
  if (sizeFirst) rest = rest.slice(sizeFirst[0].length);
  const lead = rest.match(LEAD_ADJ);
  if (lead && UNITS.some(([m]) => m.test(rest.slice(lead[1].length)))) rest = `${rest.slice(lead[1].length)} ${lead[1]}`;
  const phrase = PHRASES.find(([r]) => r.test(rest));
  const unit = phrase ? undefined : UNITS.find(([r]) => r.test(rest));
  if (phrase && PURPOSE.test(phrase[1])) { notes.push(phrase[1]); out = written; rest = rest.replace(phrase[0], '').trim(); }
  else if (phrase) { out = [phrase[1], written].filter(Boolean).join(' '); rest = rest.replace(phrase[0], '').trim(); const of = rest.match(/^\s*(\d+|half|one)\b/i); if (of) { out += ` ${/half/i.test(of[1]) ? 'نصف' : /one/i.test(of[1]) ? '1' : of[1]}`; rest = rest.slice(of[0].length).trim(); } }
  else if (unit) {
    const [, one, two, few, many] = unit;
    const symbol = one === two;
    out = !written ? (/^(?:leaves|sprigs|slices|cloves|sticks|chunks|pods)/i.test(rest) ? few : one) : symbol ? `${written} ${one}` : n === 1 ? one : n === 2 ? two : n > 2 && n <= 10 && Number.isInteger(n) ? `${written} ${few}` : n > 10 ? `${written} ${many}` : `${written} ${one}`;
    rest = rest.replace(unit[0], '').trim();
    const box = rest.match(/^(can|tin|jar|pack|packet|bag)\b/i);
    if (box) { out = `${/can|tin/i.test(box[1]) ? 'علبة' : /jar/i.test(box[1]) ? 'مرطبان' : 'عبوة'} ${out}`; rest = rest.slice(box[0].length).trim(); }
  } else out = written;
  if (sizeFirst) {
    const [, size] = SIZE.find(([m]) => { m.lastIndex = 0; return m.test(sizeFirst[1]); })!;
    if (unit && n !== 2) out += ` ${feminine(unit[1].split(' ')[0]) || n > 2 ? `${size}ة` : size}`; else notes.push(size);
  }
  const later = PHRASES.find(([r]) => r.test(rest.replace(/^[\s,(]+/, '')));
  if (later && !phrase && !notes.includes(later[1])) { rest = rest.replace(/^[\s,(]+/, '').replace(later[0], ''); notes.push(later[1]); }
  pull(PREP); pull(SIZE);
  // Anything left is rare and is better kept in its own words than dropped.
  const left = rest.replace(FILLER, ' ').replace(/[(),.;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/[a-z]{2,}/i.test(left)) return { measure, name };
  if (left) out = [out, left].filter(Boolean).join(' ');
  const female = feminine(name.split(' ')[0]);
  const agree = (s: string) => (!female || /^(?:نصف|واحدة|لل|حسب|لدهن|لملء|خيط|برش|عصير)/.test(s) ? s : s.replace(/^\S+/, (w) => (w === 'نيء' ? 'نيئة' : w === 'طري' ? 'طرية' : w.endsWith('ة') ? w : `${w}ة`)));
  const tail = notes.map(agree).join('، ');
  // "to taste" and the like describe the amount, not the ingredient.
  if (!out) return { measure: '', name: tail ? `${name}، ${tail}` : name };
  return { measure: out, name: tail ? `${name}، ${tail}` : name };
}
