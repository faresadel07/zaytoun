/** The running log beside a plan being built: what is done, on what, and what came out. All of it from the plan. */
import { EXERCISE_BY_ID } from './exercises';
import { dayGroups, dayMacros, eligible, monthPrice, repeats, type ScanRow } from './meals';
import { countAr, dollarsAr, shoppingList } from './shopping';
import { targetsOf, type CoachState } from './store';
import { DAYS, goalName, inOrder, mealTitle } from './ui/helpers';
import type { FoodSlot } from './foods';
import type { Bulk, Goal } from './types';
import type { Outside } from '../api/live';
import { SPLIT_NAME, splitOf } from './splits';

export type Act = 'think' | 'read' | 'sum' | 'search' | 'drop' | 'keep' | 'place' | 'train' | 'check';
export interface LogLine { act: Act; name: string; text: string }

const WHY: Record<Goal, [en: string, ar: string]> = {
  lose: ['To lose fat I go below what you burn, and keep protein high to protect your muscle.', 'لإنقاص الدهون أنزل عن حرقك قليلًا، وأبقي البروتين عاليًا لأحمي عضلك.'],
  recomp: ['A small cut with high protein: fat goes down while muscle has what it needs.', 'نقص بسيط مع بروتين عالٍ: تنزل الدهون ويأخذ العضل حاجته.'],
  maintain: ['I match what you burn, so your weight stays where it is.', 'أساوي ما تأكله بما تحرقه، فيبقى وزنك ثابتًا.'],
  gain: ['To build muscle I go a little above what you burn, not more, so little of it is fat.', 'لبناء العضل أزيد قليلًا فوق حرقك، دون مبالغة، حتى لا يتحول إلى دهون.'],
};

const WHY_BULK: Record<Bulk, [en: string, ar: string]> = {
  lean: WHY.gain,
  clean: ['For a clean bulk I add a moderate surplus, inside the range the studies advise.', 'للتضخيم النظيف أزيد السعرات زيادة متوسطة، ضمن المدى الذي تنصح به الدراسات.'],
  dirty: ['For a dirty bulk I go above the advised surplus and pick richer dishes. Weight comes faster, and more of it is fat.', 'للتضخيم السريع أتجاوز الزيادة المنصوح بها وأختار أطباقًا أدسم. يزيد الوزن أسرع، ومعه دهون أكثر.'],
};

export function planLog(s: CoachState, scan: ScanRow[], ar: boolean, outside: Outside | null = null): Record<string, LogLine[]> {
  const l = (en: string, arText: string) => (ar ? arText : en);
  const k = ar ? 1 : 0;
  const { profile: p, week, training } = s;
  const t = targetsOf(s);
  const join = (list: string[]) => list.join(ar ? '، ' : ', ');
  const N = {
    think: l('Thinking', 'أفكر'), read: l('Reading', 'أقرأ'), sum: l('Calculating', 'أحسب'), search: l('Searching', 'أبحث'), drop: l('Leaving out', 'أستبعد'),
    keep: l('Found', 'وجدت'), place: l('Placing', 'أرتّب'), train: l('Building', 'أبني'), check: l('Checking', 'أراجع'),
  };
  const line = (act: Act, text: string): LogLine => ({ act, name: N[act], text });
  const name = (r: ScanRow) => (ar ? r.recipe.titleAr : r.recipe.title);
  const found = (n: number) => l(`${n} recipes`, countAr(n, 'وصفة واحدة', 'وصفتين', 'وصفات', 'وصفة'));
  const disliked = new Set(s.disliked);
  const inPlan = new Set(week.flatMap((d) => d.meals.map((m) => m.recipeId)));
  const look = (kind: FoodSlot, en: string, arText: string) => [line('search', l(en, arText)), line('keep', found(eligible(p, kind, disliked).length))];
  const drops = scan.filter((r) => r.why).slice(0, 40).filter((_, i) => i % 9 === 0).slice(0, 3);
  const keeps = scan.filter((r) => inPlan.has(r.recipe.id)).slice(0, 2);
  const list = shoppingList(week, s.people);

  return {
    read: [
      line('read', l(`${p.sex === 'male' ? 'Male' : 'Female'}, ${p.age} years, ${p.heightCm} cm, ${p.weightKg} kg`, `${p.sex === 'male' ? 'ذكر' : 'أنثى'}، العمر ${p.age}، الطول ${p.heightCm} سم، الوزن ${p.weightKg} كغ`)),
      line('read', l(`Goal: ${goalName(p)[0].toLowerCase()}`, `الهدف: ${goalName(p)[1]}`)),
    ],
    energy: [
      line('think', l('First what your body burns at rest, then I add your day and your training.', 'أبدأ بما يحرقه جسمك وهو مرتاح، ثم أضيف حركة يومك وتمرينك.')),
      line('sum', l(`At rest: ${Math.round(t.bmr)} kcal`, `في الراحة: ${Math.round(t.bmr)} سعرة`)),
      line('sum', l(`Whole day: ${Math.round(t.tdee)} kcal`, `في اليوم كله: ${Math.round(t.tdee)} سعرة`)),
    ],
    target: [
      line('think', (t.bulk ? WHY_BULK[t.bulk] : WHY[t.goal])[k]),
      line('sum', l(`${t.average.kcal} kcal and ${t.average.protein} g protein a day`, `${t.average.kcal} سعرة و${t.average.protein} غ بروتين في اليوم`)),
    ],
    recipes: [
      line('think', l(`I go through all ${scan.length} recipes and read what is in each one.`, `أمر على ${found(scan.length)} وأقرأ مكونات كل واحدة.`)),
      ...look('breakfast', 'Breakfasts that suit your goal', 'فطور يناسب هدفك'),
      ...drops.map((r) => line('drop', l(`${name(r)}, has ${r.why![0].toLowerCase()}`, `${name(r)}، فيها ${r.why![1]}`))),
      ...look('main', 'Lunches and dinners with enough protein', 'غداء وعشاء فيهما بروتين كافٍ'),
      ...keeps.map((r) => line('keep', l(`${name(r)}, ${r.recipe.protein} g protein`, `${name(r)}، ${r.recipe.protein} غ بروتين`))),
      ...look('snack', 'Light snacks', 'سناكات خفيفة'),
      ...(outside ? [
        line('search', l('TheMealDB, a recipe source outside Zaytoun', 'مصدر وصفات خارج زيتون: TheMealDB')),
        line('keep', l(`${outside.seen} recipes came back, ${outside.fits.length} suit what you eat`, `وصلت ${found(outside.seen)}، ويناسب أكلك منها ${outside.fits.length}`)),
      ] : []),
    ],
    meals: [
      ...(p.budget ? [line('think', l(`Your budget is about $${p.budget} a month, so I choose from the dishes it can pay for.`, `ميزانيتك نحو ${p.budget} دولار في الشهر، فأختار من الأطباق التي تكفيها.`))] : []),
      line('think', repeats(p) ? l('Your meals repeat as you asked, and I set portions in grams so every day adds up.', 'أكرر وجباتك كما طلبت، وأضبط الكميات بالغرام ليكتمل حساب كل يوم.') : l('I vary the dishes over the week, and set portions in grams so every day adds up.', 'أنوّع الأطباق بين الأيام، وأضبط الكميات بالغرام ليكتمل حساب كل يوم.')),
      ...(repeats(p) ? dayGroups(week).map((g) => line('place', `${g.length === 7 ? l('Every day', 'كل يوم') : join(g.map((d) => DAYS[d.weekday][k]))}: ${join(inOrder(g[0].meals, p.ramadan).map((m) => mealTitle(m, ar)))}`)) : week.map((d) => line('place', `${DAYS[d.weekday][k]}: ${join(inOrder(d.meals, p.ramadan).map((m) => mealTitle(m, ar)))}`))),
      line('sum', l(`About $${monthPrice(week)} of food a month`, `كلفة الأكل نحو ${dollarsAr(monthPrice(week))} في الشهر`)),
    ],
    training: [
      ...(splitOf(p) !== 'auto' ? [line('read', l(`Your system: ${SPLIT_NAME[splitOf(p)][0]}`, `النظام الذي اخترته: ${SPLIT_NAME[splitOf(p)][1]}`))] : []),
      line('think', p.limits.length ? l('I leave out moves that load where it hurts, then spread the muscles over the week.', 'أبتعد عن الحركات التي تضغط على مكان الألم، ثم أوزع العضلات على الأسبوع.') : l('I spread the muscles over the week, so each one gets time to recover.', 'أوزع العضلات على الأسبوع لتأخذ كل عضلة وقتها في الراحة.')),
      ...training.sessions.map((x) => line('train', `${DAYS[x.weekday][k]}، ${x.name[k]}: ${join(x.items.slice(0, 4).map((i) => EXERCISE_BY_ID.get(i.id)?.[ar ? 'ar' : 'en'] ?? ''))}`.replace('، ', ar ? '، ' : ', '))),
    ],
    check: [
      ...week.filter((_, i) => i % 3 === 0).map((d) => line('check', l(`${DAYS[d.weekday][0]}: ${Math.round(dayMacros(d).kcal)} of ${d.target.kcal} kcal`, `${DAYS[d.weekday][1]}: ${Math.round(dayMacros(d).kcal)} من ${d.target.kcal} سعرة`))),
      { act: 'keep', name: l('Ready', 'جاهزة'), text: l(`Shopping list with ${list.aisles.reduce((n, a) => n + a.lines.length, 0)} items`, `قائمة تسوق فيها ${countAr(list.aisles.reduce((n, a) => n + a.lines.length, 0), 'غرض واحد', 'غرضان', 'أغراض', 'غرضًا')}`) },
    ],
  };
}
