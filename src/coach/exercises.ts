/**
 * Curated exercises. Ids and photos come from free-exercise-db (public domain);
 * names, cues and tags are ours. `avoid` lists the limits it does not suit.
 */
import type { Limit, Place } from './types';

export type Muscle = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'core';
export type Pattern = 'squat' | 'hinge' | 'lunge' | 'hpush' | 'vpush' | 'hpull' | 'vpull' | 'chest' | 'side' | 'rear' | 'curl' | 'tri' | 'quad' | 'ham' | 'glute' | 'calf' | 'core';

export interface Exercise {
  id: string; en: string; ar: string; pattern: Pattern;
  main: Muscle[]; also: Muscle[]; places: Place[];
  /** 1 beginner, 2 intermediate, 3 advanced. */
  level: 1 | 2 | 3;
  avoid: Limit[]; compound: boolean;
  /** Weight added when every set reaches the top of the range. 0 for bodyweight. */
  jump: number;
  timed?: boolean;
  cueEn: string; cueAr: string;
}

const PLACES: Record<string, Place[]> = { g: ['gym'], d: ['gym', 'dumbbells'], b: ['gym', 'dumbbells', 'home'], h: ['dumbbells', 'home'] };
const M: Record<string, Muscle> = { ch: 'chest', ba: 'back', sh: 'shoulders', bi: 'biceps', tr: 'triceps', qu: 'quads', ha: 'hamstrings', gl: 'glutes', ca: 'calves', co: 'core' };
const L: Record<string, Limit> = { k: 'knee', b: 'back', s: 'shoulder' };
const list = <T,>(s: string, map: Record<string, T>) => s.split(' ').filter(Boolean).map((x) => map[x]);

const x = (
  id: string, en: string, ar: string, pattern: Pattern, main: string, also: string, place: string, level: 1 | 2 | 3,
  avoid: string, jump: number, cueEn: string, cueAr: string, timed = false,
): Exercise => ({
  id, en, ar, pattern, main: list(main, M), also: list(also, M), places: PLACES[place], level, avoid: list(avoid, L), jump, timed, cueEn, cueAr,
  compound: ['squat', 'hinge', 'lunge', 'hpush', 'vpush', 'hpull', 'vpull'].includes(pattern),
});

export const EXERCISES: Exercise[] = [
  x('Barbell_Squat', 'Back squat', 'سكوات بالبار', 'squat', 'qu gl', 'co', 'g', 2, 'k b', 5, 'Brace, then sit down between your hips.', 'شدّ بطنك ثم انزل بين وركيك.'),
  x('Leg_Press', 'Leg press', 'ضغط الأرجل بالجهاز', 'squat', 'qu gl', '', 'g', 1, 'k', 5, 'Lower until your hips are about to lift.', 'انزل حتى قبل أن يرتفع حوضك.'),
  x('Goblet_Squat', 'Goblet squat', 'سكوات مع دمبل أمام الصدر', 'squat', 'qu gl', 'co', 'd', 1, 'k', 2, 'Hold the weight at your chest, elbows inside the knees.', 'الدمبل عند صدرك والكوعان داخل الركبتين.'),
  x('Bodyweight_Squat', 'Bodyweight squat', 'سكوات بوزن الجسم', 'squat', 'qu gl', '', 'h', 1, 'k', 0, 'Three seconds down, one second up.', 'ثلاث ثوانٍ نزولًا وثانية صعودًا.'),
  x('Hack_Squat', 'Hack squat', 'هاك سكوات بالجهاز', 'squat', 'qu', 'gl', 'g', 2, 'k', 5, 'Keep your back flat on the pad.', 'أبقِ ظهرك ملتصقًا بالمسند.'),
  x('Romanian_Deadlift', 'Romanian deadlift', 'رفعة رومانية بالبار', 'hinge', 'ha gl', 'ba', 'g', 2, 'b', 5, 'Push your hips back, keep the bar on your legs.', 'ادفع حوضك للخلف والبار ملاصق لساقيك.'),
  x('Stiff-Legged_Dumbbell_Deadlift', 'Dumbbell Romanian deadlift', 'رفعة رومانية بالدمبل', 'hinge', 'ha gl', 'ba', 'd', 1, 'b', 2, 'Stop when you feel the stretch behind your thighs.', 'توقف عند الشعور بشد خلف الفخذ.'),
  x('Barbell_Deadlift', 'Deadlift', 'الرفعة الميتة', 'hinge', 'ha gl ba', 'co', 'g', 3, 'b', 5, 'Push the floor away and keep your back flat.', 'ادفع الأرض بقدميك وظهرك مستقيم.'),
  x('Barbell_Hip_Thrust', 'Barbell hip thrust', 'دفع الحوض بالبار', 'glute', 'gl', 'ha', 'g', 1, '', 5, 'Chin down, squeeze for one second at the top.', 'ذقنك للأسفل واعصر ثانية في الأعلى.'),
  x('Butt_Lift_Bridge', 'Glute bridge', 'جسر الأرداف', 'glute', 'gl', 'ha', 'h', 1, '', 0, 'Push through your heels and pause at the top.', 'ادفع بالكعبين وتوقف لحظة في الأعلى.'),
  x('Single_Leg_Glute_Bridge', 'Single leg glute bridge', 'جسر الأرداف برجل واحدة', 'hinge', 'gl ha', '', 'b', 1, '', 0, 'Keep your hips level the whole time.', 'أبقِ حوضك مستويًا طوال الحركة.'),
  x('Dumbbell_Lunges', 'Dumbbell lunge', 'طعن بالدمبل', 'lunge', 'qu gl', 'ha', 'd', 1, 'k', 2, 'Long step, front heel stays down.', 'خطوة طويلة وكعبك الأمامي ثابت.'),
  x('Split_Squat_with_Dumbbells', 'Split squat', 'سكوات منفصل بالدمبل', 'lunge', 'qu gl', 'ha', 'd', 2, 'k', 2, 'Drop straight down, not forward.', 'انزل عموديًا وليس للأمام.'),
  x('Dumbbell_Step_Ups', 'Step up', 'صعود على صندوق', 'lunge', 'qu gl', '', 'd', 1, 'k', 2, 'Use the top leg only. Do not push off the floor.', 'اعتمد على الرجل العليا فقط.'),
  x('Dumbbell_Rear_Lunge', 'Reverse lunge', 'طعن خلفي', 'lunge', 'gl qu', 'ha', 'd', 1, '', 2, 'Step back softly. Kinder to the knees.', 'ارجع بخطوة ناعمة، وهي ألطف على الركبة.'),
  x('Bodyweight_Walking_Lunge', 'Walking lunge', 'طعن مشيًا', 'lunge', 'qu gl', 'ha', 'h', 1, 'k', 0, 'Keep your torso tall.', 'أبقِ جذعك مستقيمًا.'),
  x('Barbell_Bench_Press_-_Medium_Grip', 'Bench press', 'ضغط الصدر بالبار', 'hpush', 'ch', 'tr sh', 'g', 2, 's', 2.5, 'Shoulder blades back, bar to mid chest.', 'لوحا كتفيك للخلف والبار إلى منتصف الصدر.'),
  x('Dumbbell_Bench_Press', 'Dumbbell bench press', 'ضغط الصدر بالدمبل', 'hpush', 'ch', 'tr sh', 'd', 1, '', 2, 'Elbows about 45 degrees from your body.', 'الكوعان بزاوية 45 درجة من الجسم.'),
  x('Machine_Bench_Press', 'Chest press machine', 'ضغط الصدر بالجهاز', 'hpush', 'ch', 'tr sh', 'g', 1, '', 2.5, 'Set the handles level with mid chest.', 'اضبط المقابض عند منتصف الصدر.'),
  x('Barbell_Incline_Bench_Press_-_Medium_Grip', 'Incline bench press', 'ضغط مائل بالبار', 'hpush', 'ch sh', 'tr', 'g', 2, 's', 2.5, 'Bench at 30 degrees.', 'المقعد بزاوية 30 درجة.'),
  x('Pushups', 'Push up', 'تمرين الضغط', 'hpush', 'ch', 'tr sh co', 'h', 1, '', 0, 'One straight line from head to heels.', 'خط واحد مستقيم من الرأس للكعب.'),
  x('Push-Ups_With_Feet_Elevated', 'Feet elevated push up', 'ضغط والقدمان مرفوعتان', 'hpush', 'ch sh', 'tr co', 'h', 2, 's', 0, 'Feet on a chair, lower slowly.', 'قدماك على كرسي وانزل ببطء.'),
  x('Incline_Push-Up', 'Incline push up', 'ضغط على سطح مرتفع', 'hpush', 'ch', 'tr sh', 'h', 1, '', 0, 'Hands on a table. Lower the surface as you improve.', 'يداك على طاولة، واخفض السطح مع تقدمك.'),
  x('Standing_Military_Press', 'Overhead press', 'ضغط الأكتاف واقفًا', 'vpush', 'sh', 'tr co', 'g', 2, 's b', 2.5, 'Squeeze your glutes. Move your head through at the top.', 'شد أردافك وأدخل رأسك في الأعلى.'),
  x('Dumbbell_Shoulder_Press', 'Dumbbell shoulder press', 'ضغط الأكتاف بالدمبل', 'vpush', 'sh', 'tr', 'd', 1, 's', 2, 'Stop just before your elbows lock.', 'توقف قبل قفل الكوع.'),
  x('Machine_Shoulder_Military_Press', 'Shoulder press machine', 'ضغط الأكتاف بالجهاز', 'vpush', 'sh', 'tr', 'g', 1, 's', 2.5, 'Handles start level with your ears.', 'تبدأ المقابض عند مستوى الأذن.'),
  x('Push-Ups_-_Close_Triceps_Position', 'Close grip push up', 'ضغط بقبضة ضيقة', 'tri', 'tr', 'ch', 'h', 1, '', 0, 'Elbows brush your sides.', 'الكوعان يلامسان جانبيك.'),
  x('Seated_Cable_Rows', 'Seated cable row', 'سحب كيبل جالسًا', 'hpull', 'ba', 'bi', 'g', 1, '', 2.5, 'Pull to your navel and squeeze your shoulder blades.', 'اسحب نحو السرة واعصر لوحي الكتف.'),
  x('Bent_Over_Barbell_Row', 'Barbell row', 'سحب البار منحنيًا', 'hpull', 'ba', 'bi', 'g', 2, 'b', 2.5, 'Keep your back at one angle for every rep.', 'ثبّت زاوية ظهرك في كل عدة.'),
  x('One-Arm_Dumbbell_Row', 'One arm dumbbell row', 'سحب الدمبل بذراع واحدة', 'hpull', 'ba', 'bi', 'd', 1, '', 2, 'Pull your elbow to your hip.', 'اسحب كوعك باتجاه الورك.'),
  x('Dumbbell_Incline_Row', 'Chest supported row', 'سحب والصدر على المقعد', 'hpull', 'ba', 'bi sh', 'd', 1, '', 2, 'Chest stays on the bench.', 'الصدر ثابت على المقعد.'),
  x('Inverted_Row', 'Inverted row', 'سحب مقلوب تحت بار أو طاولة ثابتة', 'hpull', 'ba', 'bi', 'h', 1, '', 0, 'Use a fixed bar or a very sturdy table. Bend your knees to make it easier.', 'استخدم بارًا أو طاولة متينة جدًا، واثنِ ركبتيك لتسهيلها.'),
  x('Wide-Grip_Lat_Pulldown', 'Lat pulldown', 'سحب علوي بالجهاز', 'vpull', 'ba', 'bi', 'g', 1, '', 2.5, 'Pull to your upper chest without leaning back.', 'اسحب إلى أعلى الصدر دون ميلان.'),
  x('V-Bar_Pulldown', 'Close grip pulldown', 'سحب علوي بقبضة ضيقة', 'vpull', 'ba', 'bi', 'g', 1, '', 2.5, 'Drive your elbows down.', 'ادفع كوعيك للأسفل.'),
  x('Pullups', 'Pull up', 'عقلة', 'vpull', 'ba', 'bi co', 'g', 3, 's', 0, 'Start each rep from a full hang.', 'ابدأ كل عدة من تعلق كامل.'),
  x('Bent-Arm_Dumbbell_Pullover', 'Dumbbell pullover', 'بول أوفر بالدمبل', 'vpull', 'ba', 'ch', 'd', 1, 's', 2, 'Keep the same small bend in your elbows.', 'حافظ على ثنية بسيطة ثابتة في الكوع.'),
  x('Dumbbell_Flyes', 'Dumbbell fly', 'تفتيح الصدر بالدمبل', 'chest', 'ch', '', 'd', 1, 's', 1, 'Open wide like a hug.', 'افتح ذراعيك كأنك تعانق.'),
  x('Cable_Crossover', 'Cable fly', 'تفتيح الصدر بالكيبل', 'chest', 'ch', '', 'g', 1, '', 2.5, 'Squeeze for one second in the middle.', 'اعصر ثانية في المنتصف.'),
  x('Push-Up_Wide', 'Wide push up', 'ضغط بقبضة واسعة', 'chest', 'ch', 'tr', 'h', 1, 's', 0, 'Lower for three seconds.', 'انزل في ثلاث ثوانٍ.'),
  x('Side_Lateral_Raise', 'Lateral raise', 'رفرفة جانبية', 'side', 'sh', '', 'd', 1, '', 1, 'Lead with your elbows, stop at shoulder height.', 'ارفع بالكوعين وتوقف عند مستوى الكتف.'),
  x('Reverse_Flyes', 'Reverse fly', 'رفرفة خلفية', 'rear', 'sh', 'ba', 'd', 1, '', 1, 'Light weight, no swinging.', 'وزن خفيف دون تأرجح.'),
  x('Face_Pull', 'Face pull', 'سحب الكيبل للوجه', 'rear', 'sh', 'ba', 'g', 1, '', 2.5, 'Pull towards your eyes with elbows high.', 'اسحب نحو عينيك والكوعان مرتفعان.'),
  x('Band_Pull_Apart', 'Band pull apart', 'فتح الشريط المطاطي', 'rear', 'sh ba', '', 'h', 1, '', 0, 'Arms straight, band to your chest.', 'الذراعان مستقيمتان والشريط إلى صدرك.'),
  x('Lateral_Raise_-_With_Bands', 'Band lateral raise', 'رفرفة جانبية بالشريط', 'side', 'sh', '', 'h', 1, '', 0, 'Stand on the band, stop at shoulder height.', 'قف على الشريط وتوقف عند مستوى الكتف.'),
  x('Shoulder_Press_-_With_Bands', 'Band shoulder press', 'ضغط الأكتاف بالشريط', 'vpush', 'sh', 'tr', 'h', 1, 's', 0, 'Stand on the band and press straight up.', 'قف على الشريط وادفع للأعلى مباشرة.'),
  x('Dumbbell_Bicep_Curl', 'Dumbbell curl', 'بايسبس بالدمبل', 'curl', 'bi', '', 'd', 1, '', 1, 'Elbows still beside your body.', 'الكوعان ثابتان بجانب الجسم.'),
  x('Hammer_Curls', 'Hammer curl', 'بايسبس مطرقة', 'curl', 'bi', '', 'd', 1, '', 1, 'Palms face each other.', 'الكفان متقابلان.'),
  x('EZ-Bar_Curl', 'EZ bar curl', 'بايسبس بالبار المتعرج', 'curl', 'bi', '', 'g', 1, '', 2.5, 'Lower all the way.', 'انزل حتى النهاية.'),
  x('Triceps_Pushdown', 'Triceps pushdown', 'ترايسبس بالكيبل للأسفل', 'tri', 'tr', '', 'g', 1, '', 2.5, 'Only your forearms move.', 'الساعدان فقط يتحركان.'),
  x('Standing_Dumbbell_Triceps_Extension', 'Overhead triceps extension', 'ترايسبس فوق الرأس بالدمبل', 'tri', 'tr', '', 'd', 1, 's', 1, 'Point your elbows at the ceiling.', 'وجّه كوعيك نحو السقف.'),
  x('Tricep_Dumbbell_Kickback', 'Triceps kickback', 'ترايسبس للخلف بالدمبل', 'tri', 'tr', '', 'd', 1, '', 1, 'Upper arm parallel to the floor.', 'العضد موازٍ للأرض.'),
  x('Leg_Extensions', 'Leg extension', 'مد الأرجل بالجهاز', 'quad', 'qu', '', 'g', 1, 'k', 2.5, 'Pause for one second at the top.', 'توقف ثانية في الأعلى.'),
  x('Lying_Leg_Curls', 'Lying leg curl', 'ثني الأرجل مستلقيًا', 'ham', 'ha', '', 'g', 1, '', 2.5, 'Hips stay on the pad.', 'الحوض ثابت على المسند.'),
  x('Seated_Leg_Curl', 'Seated leg curl', 'ثني الأرجل جالسًا', 'ham', 'ha', '', 'g', 1, '', 2.5, 'Return slowly in three seconds.', 'ارجع ببطء في ثلاث ثوانٍ.'),
  x('Standing_Calf_Raises', 'Standing calf raise', 'رفع السمانة واقفًا', 'calf', 'ca', '', 'g', 1, '', 5, 'Full stretch at the bottom, pause at the top.', 'تمدد كامل في الأسفل وتوقف في الأعلى.'),
  x('Standing_Dumbbell_Calf_Raise', 'Dumbbell calf raise', 'رفع السمانة بالدمبل', 'calf', 'ca', '', 'd', 1, '', 2, 'Use a step for a longer range.', 'استخدم درجة لمدى حركة أطول.'),
  x('Rocking_Standing_Calf_Raise', 'Calf raise on a step', 'رفع السمانة على درجة', 'calf', 'ca', '', 'h', 1, '', 0, 'One leg at a time when it gets easy.', 'رجل واحدة عندما تصبح سهلة.'),
  x('Plank', 'Plank', 'بلانك', 'core', 'co', '', 'b', 1, '', 0, 'Squeeze your glutes and breathe.', 'شد أردافك وتنفس.', true),
  x('Dead_Bug', 'Dead bug', 'تمرين الحشرة الميتة', 'core', 'co', '', 'b', 1, '', 0, 'Lower back stays glued to the floor.', 'أسفل ظهرك ملتصق بالأرض.'),
  x('Side_Bridge', 'Side plank', 'بلانك جانبي', 'core', 'co', '', 'b', 1, 's', 0, 'Straight line from shoulder to ankle.', 'خط مستقيم من الكتف للكاحل.', true),
  x('Cable_Crunch', 'Cable crunch', 'طحن البطن بالكيبل', 'core', 'co', '', 'g', 2, 'b', 2.5, 'Curl your ribs towards your hips.', 'قرّب أضلاعك من حوضك.'),
  x('Reverse_Crunch', 'Reverse crunch', 'طحن عكسي', 'core', 'co', '', 'b', 1, 'b', 0, 'Lift your hips, do not swing your legs.', 'ارفع حوضك دون تأرجح الساقين.'),
];

export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
export const exercisePhoto = (id: string, frame: 0 | 1 = 0) =>
  `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/${id}/${frame}.jpg`;

export const MUSCLES: Record<Muscle, [en: string, ar: string]> = {
  chest: ['Chest', 'الصدر'], back: ['Back', 'الظهر'], shoulders: ['Shoulders', 'الأكتاف'], biceps: ['Biceps', 'البايسبس'], triceps: ['Triceps', 'الترايسبس'],
  quads: ['Quads', 'الفخذ الأمامي'], hamstrings: ['Hamstrings', 'الفخذ الخلفي'], glutes: ['Glutes', 'الأرداف'], calves: ['Calves', 'السمانة'], core: ['Core', 'البطن والجذع'],
};
