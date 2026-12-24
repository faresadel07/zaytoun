/**
 * The Skills Academy is a curated curriculum of cooking techniques. Every
 * entry is a short, focused video tutorial from a credible YouTube channel
 * (Epicurious, Bon Appétit, NYT-style chefs, J. Kenji López-Alt, Jacques
 * Pépin, King Arthur Baking, Food Wishes, Gordon Ramsay, etc.) that teaches
 * one technique properly. Grouped by category and skill level so a beginner
 * can build a foundation and an experienced cook can drill weak spots.
 */

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export type SkillCategory =
  | 'knife'
  | 'meat'
  | 'fish'
  | 'dough'
  | 'sauce'
  | 'egg'
  | 'vegetable'
  | 'stock'
  | 'heat'
  | 'rice';

export interface CookingSkill {
  id: string;
  name: string;
  channel: string;
  videoId: string;
  category: SkillCategory;
  level: SkillLevel;
  runtime?: string;
  description: string;
  whenToUse: string;
  commonMistake?: string;
  featured?: boolean;
  nameAr?: string;
  descriptionAr?: string;
  whenToUseAr?: string;
  commonMistakeAr?: string;
}

export const SKILL_CATEGORIES: { id: SkillCategory; name: string; tagline: string }[] = [
  { id: 'knife', name: 'Knife skills', tagline: 'The first thing every kitchen rewards.' },
  { id: 'egg', name: 'Eggs', tagline: 'The fastest way to spot a real cook.' },
  { id: 'vegetable', name: 'Vegetables', tagline: 'Heat, salt, time, repeat.' },
  { id: 'meat', name: 'Meat and poultry', tagline: 'Butchery and brining at home.' },
  { id: 'fish', name: 'Fish and seafood', tagline: 'A clean fillet is a quiet kind of mastery.' },
  { id: 'dough', name: 'Dough and bread', tagline: 'Flour and water under your hands.' },
  { id: 'sauce', name: 'Sauces and emulsions', tagline: 'The glue that holds dinner together.' },
  { id: 'stock', name: 'Stocks and bases', tagline: 'Build flavor before you start cooking.' },
  { id: 'rice', name: 'Rice', tagline: 'The grain that feeds half the planet.' },
  { id: 'heat', name: 'Heat and sear', tagline: 'Crust, color, char, and the science behind them.' },
];

export const LEVEL_META: Record<SkillLevel, { name: string; bg: string; text: string }> = {
  beginner: { name: 'Beginner', bg: 'bg-sage-50', text: 'text-sage-700' },
  intermediate: { name: 'Intermediate', bg: 'bg-gold-500/15', text: 'text-gold-700' },
  advanced: { name: 'Advanced', bg: 'bg-terracotta-50', text: 'text-terracotta-600' },
};

export const COOKING_SKILLS: CookingSkill[] = [
  // ===================== KNIFE SKILLS =====================
  {
    id: 'epicurious-9-knife',
    name: 'Nine essential knife skills',
    channel: 'Epicurious',
    nameAr: 'تسع مهارات أساسية بالسكين',
    descriptionAr: 'دليل كامل للمبتدئين يشمل في درس واحد مركّز: مسك السكين، والحركة المتأرجحة، والتشريح، والتقطيع مكعبات، والجوليان، والبرونواز، والشيفوناد، والفرم الناعم، والتقطيع الخشن.',
    whenToUseAr: 'ابدأ من هنا. كل وصفة في العالم تصير أسهل حين تتقن هذه الحركات التسع بشكل تلقائي.',
    commonMistakeAr: 'مسك السكين كالمطرقة. المسكة الصحيحة قرص النصل عند قاعدته بالأصابع، لا قبضة على المقبض.',
    videoId: 'YrHpeEwk_-U',
    category: 'knife',
    level: 'beginner',
    runtime: '20 min',
    description:
      "A complete starter guide that covers the grip, the rocking motion, slicing, dicing, julienne, brunoise, chiffonade, mincing, and chopping in one focused lesson.",
    whenToUse: 'Start here. Every recipe in the world becomes easier once these nine movements are second nature.',
    commonMistake: 'Holding the knife like a hammer. The grip is a pinch at the bolster, not a fist on the handle.',
    featured: true,
  },
  {
    id: 'ramsay-onion',
    name: 'Dicing an onion',
    channel: 'Gordon Ramsay',
    nameAr: 'تقطيع البصل مكعبات',
    descriptionAr: 'طريقة غوردون رامزي لتقطيع البصلة إلى مكعبات مثالية في 60 ثانية. اترك الجذر، ثم قطّع طولياً، ثم أفقياً، ثم بالعرض. مكعبات متساوية بلا دموع.',
    whenToUseAr: 'تبدأ كل وصفة مالحة تقريباً من هنا. تدرّب على بصلة واحدة كل يوم حتى تصير الحركة تلقائية.',
    commonMistakeAr: 'قطع الجذر. اتركه سليماً ليبقي البصلة متماسكة وأنت تقطّعها.',
    videoId: 'dCGS067s0zo',
    category: 'knife',
    level: 'beginner',
    runtime: '3 min',
    description:
      "Gordon Ramsay's 60-second method for a perfectly diced onion. Root left on, vertical cuts, horizontal cuts, then crosswise. Even cubes, no tears.",
    whenToUse: 'Almost every savory recipe starts here. Practice on a single onion every day until it is automatic.',
    commonMistake: 'Cutting through the root. Leave it intact so the onion holds together while you dice.',
  },
  {
    id: 'wired-garlic',
    name: 'Mincing garlic the chef way',
    channel: 'WIRED',
    nameAr: 'فرم الثوم على طريقة الطهاة',
    descriptionAr: 'غوردون رامزي يجيب عن أسئلة مشاهدي مجلة وايرد حول الفرم. حيلة سحق الثوم بجانب النصل، والملح ليمنع انزلاقه على لوح التقطيع، وتأرجح السكين للحصول على معجون.',
    whenToUseAr: 'حين تطلب الوصفة ثوماً مفروماً. الثوم المسحوق ثم المفروم أغنى نكهة من المعصور.',
    videoId: '96BnM63Un7A',
    category: 'knife',
    level: 'beginner',
    runtime: '4 min',
    description:
      "Gordon Ramsay answers WIRED viewer questions on mincing. The smash-with-flat-blade trick, salt to grip the cutting board, and a rocking knife to get a paste.",
    whenToUse: 'When a recipe says minced garlic. Crushed-then-minced gives more flavor than pressed.',
  },
  {
    id: 'brunoise-michelin',
    name: 'Brunoise like a Michelin chef',
    channel: 'Calming Cuisine',
    nameAr: 'البرونواز على طريقة طهاة ميشلان',
    descriptionAr: 'مكعبات مثالية بحجم 2 ملم. تقطيع البرونواز بمستوى ميشلان يمنح الحساء والصلصات والحشوات قواماً كقوام المطاعم.',
    whenToUseAr: 'للمرق والكونسوميه وأساسات الصلصات. حين يُراد للمكوّن المقطّع أن يذوب في الطبق.',
    commonMistakeAr: 'الاستعجال في قطع الشرائح العريضة. تساوي المكعبات يعتمد على أول قطعة طولية.',
    videoId: 'hmQm_a-QFjc',
    category: 'knife',
    level: 'intermediate',
    runtime: '5 min',
    description:
      "Perfect 2 mm dice. The Michelin-grade brunoise that turns soups, sauces, and stuffings into restaurant-level texture.",
    whenToUse: 'Stocks, consommés, sauce bases. When the diced ingredient should disappear into the dish.',
    commonMistake: 'Rushing the slabs. The cut is only as even as the very first lengthwise slice.',
  },
  {
    id: 'julienne-poppy',
    name: 'Julienne in 30 seconds',
    channel: 'Poppy Cooks',
    nameAr: 'الجوليان في 30 ثانية',
    descriptionAr: 'نصيحة سريعة من بوبي أوتول لتقطيع أعواد الكبريت. شرائح عريضة أولاً، ثم ترصّها فوق بعضها، ثم تقطّعها أعواداً. نظيف وسريع.',
    whenToUseAr: 'للقلي السريع وسلطة الملفوف والتزيين، وفي كل مكان تريد فيه قضمة طرية تنضج في ثوانٍ.',
    videoId: 'rNX9x2583GY',
    category: 'knife',
    level: 'beginner',
    runtime: '1 min',
    description:
      "Poppy O'Toole's quick tip on the matchstick cut. Slabs first, stack them, then strips. Clean and fast.",
    whenToUse: 'Stir-fries, slaws, garnishes, anywhere you want a tender bite that cooks in seconds.',
  },
  {
    id: 'chiffonade-basil',
    name: 'Chiffonade for fresh herbs',
    channel: 'Jessica Gavin',
    nameAr: 'شيفوناد الأعشاب الطازجة',
    descriptionAr: 'طريقة لفّ السيجار. رصّ أوراق الريحان ووجهها اللامع إلى الأعلى، ولفّها بإحكام، وقطّعها بالعرض بسكين حادة. خيوط رفيعة في ثوانٍ.',
    whenToUseAr: 'ريحان على المعكرونة، ونعناع على الفاكهة، ومريمية في الزبدة، وأي عشبة طرية تريدها للتزيين.',
    commonMistakeAr: 'النصل الكليل يرضّ الريحان فيسودّ. استخدم أحدّ سكين لديك بلا استثناء.',
    videoId: '4e9RtbX8Bv8',
    category: 'knife',
    level: 'beginner',
    runtime: '3 min',
    description:
      "The cigar roll. Stack the basil leaves shiny side up, roll tight, slice across with a sharp knife. Ribbon-thin shreds in seconds.",
    whenToUse: 'Basil over pasta, mint over fruit, sage in butter, any tender herb you want as a garnish.',
    commonMistake: 'A dull blade bruises basil black. Use the sharpest knife you have, no exceptions.',
  },
  {
    id: 'sharpen-whetstone',
    name: 'Sharpening a knife on a whetstone',
    channel: 'TheRenderQ',
    nameAr: 'سنّ السكين على حجر السنّ',
    descriptionAr: 'خطوة بخطوة على حجر مبلل. نقع الحجر، وزاوية 17 درجة، وتبديل الجهتين، والتشطيب على الحزام الجلدي. حوّل نصلاً كليلاً إلى حاد كالموس في 15 دقيقة.',
    whenToUseAr: 'مرة في الشهر للاستخدام المنزلي العادي، وأكثر إن كنت تطبخ كل يوم.',
    commonMistakeAr: 'الضغط الزائد. الحجر هو من يقوم بالسنّ، ومهمتك أن تحافظ على الزاوية.',
    videoId: 'h6faatE8b9Q',
    category: 'knife',
    level: 'intermediate',
    runtime: '12 min',
    description:
      "Step-by-step on a wet stone. Soaking, the 17-degree angle, alternating sides, finishing on the strop. Turn a dull blade razor-sharp in 15 minutes.",
    whenToUse: 'Once a month for regular kitchen use, more often if you cook every day.',
    commonMistake: 'Pressing too hard. The stone does the cutting, your job is just to hold the angle.',
  },

  // ===================== EGGS =====================
  {
    id: 'pepin-omelet-pbs',
    name: 'Jacques Pépin\'s French omelet',
    channel: 'American Masters PBS',
    nameAr: 'عجّة البيض الفرنسية على طريقة جاك بيبان',
    descriptionAr: 'الأسطورة بنفسه يقدّم أشهر طبق في المطبخ الفرنسي يُحضّر في دقيقتين. وثّق برنامج «أمريكان ماسترز» على شبكة بي بي إس أستاذ المطبخ وهو يعمل: الطريقة الكلاسيكية والريفية في درس واحد.',
    whenToUseAr: 'حين تريد أن تُري أحدهم أنك تعرف الطبخ حقاً.',
    commonMistakeAr: 'النار الضعيفة. تحتاج العجّة إلى نار قوية وحركة مستمرة، لا إلى طهي هادئ.',
    videoId: 'X1XoCQm5JSQ',
    category: 'egg',
    level: 'intermediate',
    runtime: '6 min',
    description:
      "The legend himself, on the most famous two-minute dish in French cooking. PBS American Masters captured the master at work: classic and country styles, both in one lesson.",
    whenToUse: 'When you want to show someone you actually know how to cook.',
    commonMistake: 'Heat too low. The omelet needs aggressive heat and constant motion, not gentle cooking.',
    featured: true,
  },
  {
    id: 'pepin-omelet-wapo',
    name: 'Jacques Pépin demonstrates the omelet',
    channel: 'Washington Post',
    nameAr: 'جاك بيبان يشرح العجّة عملياً',
    descriptionAr: 'درس متقدم ثانٍ عن الطبق نفسه، صوّرته صحيفة واشنطن بوست. زاوية مختلفة وكاميرا مختلفة واليدان نفسهما. شاهدهما جنباً إلى جنب.',
    whenToUseAr: 'بعد الدرس الأول، لتتدرب على نقرة المعصم في النهاية.',
    videoId: 'bQ9ggm8cLII',
    category: 'egg',
    level: 'intermediate',
    runtime: '4 min',
    description:
      "A second masterclass on the same dish, filmed by the Washington Post. Different angle, different camera, same hands. Watch them both side by side.",
    whenToUse: 'After the first lesson, to drill the wrist flick at the finish.',
  },
  {
    id: 'egg-timing-test',
    name: 'Boiled egg timing test, 4 to 10 minutes',
    channel: 'Cooking With Ehsan',
    nameAr: 'اختبار وقت سلق البيض، من 4 إلى 10 دقائق',
    descriptionAr: 'ست بيضات متماثلة سُلقت بفارق دقيقة بين كل منها، ثم قُطعت وصُفّت جنباً إلى جنب. أوضح صورة لأثر الوقت في البيض المسلوق.',
    whenToUseAr: 'احفظ الجدول في هاتفك، وطابق بيضك مع الدقيقة التي تريدها.',
    videoId: '4wdXEUO3h6Q',
    category: 'egg',
    level: 'beginner',
    runtime: '6 min',
    description:
      "Six identical eggs boiled at one-minute intervals, then sliced open side by side. The clearest visual of how time changes a boiled egg.",
    whenToUse: 'Save the chart in your phone. Match your eggs to the minute you want.',
  },

  // ===================== VEGETABLES =====================
  {
    id: 'caramelize-onions-fn',
    name: 'Caramelize onions like a pro',
    channel: 'Food Network',
    nameAr: 'كرملة البصل كالمحترفين',
    descriptionAr: 'تشرح قناة فود نتوورك الطهي البطيء لمدة 45 دقيقة الذي يحوّل البصل النيء إلى أساس بني غامق حلو بقوام المربى للحساء والتغميسات والبرغر.',
    whenToUseAr: 'حساء البصل الفرنسي، وبرغر السماش، والتغميسات. كل طبق يُراد فيه للبصل أن يكون حلواً ولذيذ الملوحة معاً.',
    commonMistakeAr: 'النار العالية. الكرملة الحقيقية تفاعل ميلارد بطيء، لا تحمير سريع محروق.',
    videoId: 'v-bhA0GcoLM',
    category: 'vegetable',
    level: 'beginner',
    runtime: '5 min',
    description:
      "Food Network breaks down the 45-minute slow cook that turns raw onions into a deep brown, jammy, sweet foundation for soups, dips, and burgers.",
    whenToUse: 'French onion soup, smash burgers, dips. Anything where onion should taste like dessert and savory at once.',
    commonMistake: 'Heat too high. Real caramelization is a slow Maillard reaction, not a fast char.',
  },
  {
    id: 'roast-veg-ethan',
    name: 'Perfect roasted vegetables',
    channel: 'Ethan Chlebowski',
    nameAr: 'خضار مشوية مثالية',
    descriptionAr: 'أربع نصائح تعالج أشهر مشكلات الخضار المشوية: الطراوة الزائدة، وغياب اللون، وعدم التساوي، والقوام المائع. الحرارة والدهن والمسافة والتلامس.',
    whenToUseAr: 'لكل ليلة في الأسبوع. أضمن طريقة ليصير طعم أي خضار كأنه من مطعم.',
    videoId: 'TomGub3ir2M',
    category: 'vegetable',
    level: 'beginner',
    runtime: '8 min',
    description:
      "Four tips that fix the most common roasted vegetable problems: too soft, no color, uneven, soggy. Heat, fat, spacing, contact.",
    whenToUse: 'Every weeknight. The most reliable way to make any vegetable taste like a restaurant cooked it.',
    featured: true,
  },
  {
    id: 'blanch-veg',
    name: 'Blanching vegetables',
    channel: "Kelly's Clean Kitchen",
    nameAr: 'سلق الخضار السريع (البلانشينغ)',
    descriptionAr: 'اسلق، ثم اغمر في ماء مثلج، ثم صفِّ. طريقة من خطوتين تثبّت لون الخضار، وتوقف الطهي في اللحظة التي تريدها، وتجهّزها للتجميد أو الإتمام لاحقاً.',
    whenToUseAr: 'الفاصوليا الخضراء والبروكلي والهليون قبل التشويح أو التجميد. ولتقشير البندورة أيضاً.',
    videoId: 'CIzyDDL8zxg',
    category: 'vegetable',
    level: 'beginner',
    runtime: '3 min',
    description:
      "Boil, ice bath, drain. The two-step that sets vegetable color, stops the cooking exactly when you want, and prepares them for freezing or finishing later.",
    whenToUse: 'Green beans, broccoli, asparagus, before you sauté or freeze. Also for peeling tomatoes.',
  },

  // ===================== MEAT =====================
  {
    id: 'break-chicken-jw',
    name: 'Break down a whole chicken',
    channel: 'Joshua Weissman',
    nameAr: 'تقطيع دجاجة كاملة',
    descriptionAr: 'ثماني قطع من دجاجة واحدة: ساقان وفخذان وصدران وجناحان، إضافة إلى الظهر للمرق. المهارة التي توفّر لك أكبر قدر من المال كل عام.',
    whenToUseAr: 'كلما اشتريت دجاجة كاملة (وينبغي أن يكون ذلك كل أسبوع). وجبتان من دجاجة بسعر 10 دولارات.',
    videoId: 'nECKJvv56_w',
    category: 'meat',
    level: 'intermediate',
    runtime: '8 min',
    description:
      "Eight cuts from one bird: two legs, two thighs, two breasts, two wings, plus the back for stock. The single skill that saves the most money per year.",
    whenToUse: 'Every time you buy a whole chicken (which should be every week). Two meals from one $10 bird.',
  },
  {
    id: 'spatchcock-chicken',
    name: 'Spatchcock a chicken',
    channel: 'J. Kenji López-Alt',
    nameAr: 'فتح الدجاجة وتسطيحها',
    descriptionAr: 'يشرح كينجي كيف تزيل العمود الفقري وتسطّح الدجاجة. والنتيجة دجاجة تنضج في الفرن خلال 35 دقيقة بدل 90، بجلد مقرمش من كل الجهات. أكبر تحسين للدجاج المشوي في البيت.',
    whenToUseAr: 'دجاج مشوي في أقل من ساعة، أفضل من دجاج الشواية الدوّارة.',
    videoId: 'bbqZJZOUM6I',
    category: 'meat',
    level: 'intermediate',
    runtime: '12 min',
    description:
      "Kenji on how to remove the backbone and flatten the bird. The result roasts in 35 minutes instead of 90 and gets crisp skin all over. The single biggest upgrade to home-roasted chicken.",
    whenToUse: 'Roast chicken in less than an hour. Better than rotisserie.',
    featured: true,
  },
  {
    id: 'french-lamb-rack',
    name: 'French a rack of lamb',
    channel: 'Blue Flame Kitchen',
    nameAr: 'تنظيف ريش الخروف على الطريقة الفرنسية',
    descriptionAr: 'تنظيف عظام الأضلاع لتقديم أنيق بأسلوب المطاعم. مهارة بالسكين تبدو كالسحر حين ترى كيف تصطف القطعات.',
    whenToUseAr: 'لمشويات الأعياد وولائم العشاء، وحين تريد أن تبدو كمن تدرّب في مطبخ حائز على نجمة ميشلان.',
    videoId: '5n-dao-xF88',
    category: 'meat',
    level: 'advanced',
    runtime: '7 min',
    description:
      "Cleaning rib bones for the elegant, restaurant-style presentation. Knife work that looks like a magic trick once you see how the cuts line up.",
    whenToUse: 'Holiday roasts, dinner parties, the moment you want to look like you trained in a Michelin kitchen.',
  },
  {
    id: 'butchers-knot',
    name: 'The butcher\'s knot',
    channel: 'Andy Cooks',
    nameAr: 'عقدة اللحّام',
    descriptionAr: 'العقدة المنزلقة التي تحفظ شكل قطعة اللحم أثناء الطهي. يعرض آندي كوكس الربط بيد واحدة كما يفعل اللحّامون الحقيقيون في ثوانٍ.',
    whenToUseAr: 'لربط أي قطعة مشوية (بقر أو خروف أو دجاج محشي). نضج متساوٍ وشرائح أجمل.',
    videoId: '6Tbj7mZqF1I',
    category: 'meat',
    level: 'intermediate',
    runtime: '3 min',
    description:
      "The slip-knot that holds a roast in shape during cooking. Andy Cooks demonstrates the single-handed tie that real butchers use to truss in seconds.",
    whenToUse: 'Tying any roast (beef, pork, lamb, stuffed chicken). Even cooking, prettier slice.',
  },
  {
    id: 'dry-brine-turkey',
    name: 'Dry brining a turkey',
    channel: 'Bon Appétit',
    nameAr: 'التمليح الجاف للديك الرومي',
    descriptionAr: 'ملّح الديك، واتركه مكشوفاً في الثلاجة من 24 إلى 48 ساعة. يجف الجلد، ويتغلغل الملح في العمق، وتأتي النتيجة أفضل من أي نقع في محلول ملحي.',
    whenToUseAr: 'ديك العيد الرومي، أو دجاجة كبيرة، أو كتف خروف، وكل ما تريده طرياً ومقرمشاً معاً.',
    videoId: 'us86_srmkow',
    category: 'meat',
    level: 'intermediate',
    runtime: '7 min',
    description:
      "Salt the bird, leave it uncovered in the fridge for 24 to 48 hours. The skin dries out, the seasoning goes deep, and the result outperforms any wet brine.",
    whenToUse: 'Holiday turkey, large chicken, pork shoulder, anything you want to be juicy and crisp at once.',
  },
  {
    id: 'wet-brine-chicken-andy',
    name: 'Wet brining chicken',
    channel: 'Andy Cooks',
    nameAr: 'نقع الدجاج في المحلول الملحي',
    descriptionAr: 'ملح وسكر وماء ووقت. المحلول الملحي التقليدي الذي يحمي اللحم الأبيض قليل الدهن من الجفاف، بنسب يسهل على أي طاهٍ منزلي تذكّرها.',
    whenToUseAr: 'شرائح اللحم وصدر الدجاج، وكل قطعة قليلة الدهن تنوي شواءها أو تحميرها في الفرن.',
    videoId: 'mxEomSn8v-I',
    category: 'meat',
    level: 'beginner',
    runtime: '5 min',
    description:
      "Salt, sugar, water, time. The classic wet brine that keeps lean white meat from drying out, with the ratios any home cook can remember.",
    whenToUse: 'Pork chops, chicken breast, anything lean you plan to grill or roast.',
  },

  // ===================== FISH =====================
  {
    id: 'epicurious-fillet-every-fish',
    name: 'Fillet every fish',
    channel: 'Epicurious',
    nameAr: 'تشفية كل أنواع السمك',
    descriptionAr: 'إتقان الطريقة: طاهٍ واحد يشرح كيف تشفّي السلمون والقاروص والسلمون المرقط والنهاش والماكريل وسمك موسى والهلبوت وغيرها. أشمل فيديو لتقطيع السمك على الإنترنت.',
    whenToUseAr: 'احفظه، وارجع إليه في المرة القادمة التي تشتري فيها سمكة كاملة وتريد أن تعطيها حقها.',
    videoId: 'wcueSXGueJs',
    category: 'fish',
    level: 'advanced',
    runtime: '25 min',
    description:
      "Method Mastery: one chef demonstrates how to fillet salmon, bass, trout, snapper, mackerel, sole, halibut, and more. The most complete fish butchery video on the internet.",
    whenToUse: 'Save it. Pull it up the next time you buy a whole fish and want to do it justice.',
    featured: true,
  },
  {
    id: 'scale-fish-gbc',
    name: 'Scaling a fish',
    channel: 'Great British Chefs',
    nameAr: 'تقشير حراشف السمك',
    descriptionAr: 'من الذيل إلى الرأس، عكس اتجاه الحراشف، وداخل كيس إن أمكن كي لا تتطاير. أول ما تحتاجه أي سمكة كاملة قبل كل شيء.',
    whenToUseAr: 'وصفات السمك الكامل، وخاصة أطباق المتوسط وبلاد الشام مثل المسكوف والصيادية.',
    videoId: '2V1ZJzQtq-Q',
    category: 'fish',
    level: 'beginner',
    runtime: '2 min',
    description:
      "Tail to head, against the grain, in a bag if you can to keep scales from flying. The first thing every whole fish needs before anything else.",
    whenToUse: 'Whole fish recipes, especially Mediterranean and Levantine dishes like masgouf and sayadieh.',
  },
  {
    id: 'shuck-oyster-atk',
    name: 'Shucking oysters',
    channel: "America's Test Kitchen",
    nameAr: 'فتح المحار',
    descriptionAr: 'نصيحة في 60 ثانية من «أمريكاز تيست كيتشن». المفصل، ثم اللفّة، ثم القطع تحت العضلة. طريقة آمنة ونظيفة بلا أصابع نازفة.',
    whenToUseAr: 'للمناسبات الخاصة. أرخص من المطاعم، وأفضل حين يكون طازجاً.',
    commonMistakeAr: 'توجيه السكين نحو كفك. لا تفعل ذلك أبداً. استخدم منشفة، وأبقِ النصل بعيداً عنك.',
    videoId: 'n_YPxcF1ta4',
    category: 'fish',
    level: 'intermediate',
    runtime: '2 min',
    description:
      "America's Test Kitchen 60-second tip. The hinge, the twist, the cut under the muscle. Safe and clean, no bleeding fingers.",
    whenToUse: 'Special occasions. Cheaper than restaurants, better when fresh.',
    commonMistake: 'Aiming the knife at your palm. Never. Use a towel and keep the blade angled away.',
  },
  {
    id: 'devein-shrimp',
    name: 'Devein shrimp four ways',
    channel: 'Souped Up Recipes',
    nameAr: 'تنظيف عرق الروبيان بأربع طرق',
    descriptionAr: 'أربع طرق لإزالة الأمعاء من الروبيان، منها طريقة لا تحتاج إلى شق الظهر. اختر ما يناسب طبقك.',
    whenToUseAr: 'كل وصفات الروبيان. طعم أنظف وتقديم أجمل.',
    videoId: 'G2_NvKLh0o0',
    category: 'fish',
    level: 'beginner',
    runtime: '4 min',
    description:
      "Four methods of removing the digestive tract from shrimp, including one that does not require opening the back. Pick the one that fits your dish.",
    whenToUse: 'Every shrimp recipe. Cleaner taste, better presentation.',
  },

  // ===================== DOUGH AND BREAD =====================
  {
    id: 'knead-by-hand',
    name: 'Knead bread dough by hand',
    channel: 'ChainBaker',
    nameAr: 'عجن الخبز باليد',
    descriptionAr: 'شرح مفصل لطريقة الضرب والطي التي تقوّي الغلوتين باليد. علامات مرئية تعرف بها أن العجين جاهز، مع حلول للمشكلات أثناء العمل.',
    whenToUseAr: 'أي عجين خبز أو بيتزا، دون حاجة إلى عجانة كهربائية.',
    commonMistakeAr: 'إضافة طحين زائد لأن العجين لزج. العجين الرطب يعطي خبزاً هشاً كثير الفراغات، فثق بالطريقة.',
    videoId: 'T8FK5apuL40',
    category: 'dough',
    level: 'beginner',
    runtime: '8 min',
    description:
      "Detailed instructions on the slap and fold technique that develops gluten by hand. Visual cues for when the dough is ready, with troubleshooting along the way.",
    whenToUse: 'Any bread or pizza dough. No stand mixer required.',
    commonMistake: 'Adding too much flour because the dough is sticky. Wet dough makes airy bread; trust the process.',
  },
  {
    id: 'score-sourdough',
    name: 'Score a sourdough loaf',
    channel: 'Keep it Sweet Kitchen',
    nameAr: 'تشطيب رغيف العجين المخمّر',
    descriptionAr: 'الشق الذي يتحكم في طريقة انفتاح الرغيف في الفرن. الزاوية والعمق وأسلوب الشق الواحد. هو الفرق بين خبز يبدو منزلياً وخبز يبدو من المخبز.',
    whenToUseAr: 'قبيل إدخال العجين إلى الفرن مباشرة. نصل بارد في عجين بارد.',
    videoId: '7-zkw1za588',
    category: 'dough',
    level: 'intermediate',
    runtime: '3 min',
    description:
      "The cut that controls how the loaf opens in the oven. Angle, depth, single-slash technique. The difference between bread that looks home-baked and bread that looks bakery-baked.",
    whenToUse: 'Right before the dough goes in the oven. A cold blade through cold dough.',
  },
  {
    id: 'baguette-shape-king-arthur',
    name: 'Shaping a baguette',
    channel: 'King Arthur Baking',
    nameAr: 'تشكيل خبز الباغيت',
    descriptionAr: 'مخبز كينغ آرثر يشرح التشكيل الأولي، ثم الراحة، ثم الترقيق الأخير للطرفين الذي يمنح الباغيت شكله المعروف. تطبيق عملي من مدرسة خبز عاملة.',
    whenToUseAr: 'باغيت منزلي. متى أتقنته، طبّقت المهارة على الشاباتا والباتار وكل رغيف طويل.',
    videoId: 'IRDL3lPQSkc',
    category: 'dough',
    level: 'advanced',
    runtime: '4 min',
    description:
      "King Arthur Baking on the pre-shape, the rest, and the final taper that gives a baguette its iconic shape. Hands-on from a working bread school.",
    whenToUse: 'Homemade baguettes. Once mastered, it transfers to ciabatta, batard, and any long loaf.',
  },
  {
    id: 'pizza-stretch-epicurious',
    name: 'Hand-stretch pizza dough like a pro',
    channel: 'Epicurious',
    nameAr: 'مدّ عجينة البيتزا باليد كالمحترفين',
    descriptionAr: 'خبير بيتزا يعرض طريقة المدّ على سطح مرشوش بالطحين، والمدّ بمفاصل الأصابع، والشد اللطيف. بلا مرقّ العجين أبداً.',
    whenToUseAr: 'بيتزا ليلة الجمعة، بعجينة أفضل من أي عجينة جاهزة.',
    commonMistakeAr: 'استخدام مرقّ العجين. فهو يسحق فقاعات الغاز التي تجعل حافة البيتزا الحقيقية هشة.',
    videoId: 'IHY3X7fY6bY',
    category: 'dough',
    level: 'intermediate',
    runtime: '5 min',
    description:
      "Pizza pro shows the floured table technique, the knuckle stretch, the gentle pull. No rolling pin, ever.",
    whenToUse: 'Friday night pizza. Better crust than anything store-bought.',
    commonMistake: 'Using a rolling pin. It crushes the gas bubbles that make a real pizza crust airy.',
    featured: true,
  },
  {
    id: 'fresh-pasta-queen',
    name: 'Making fresh pasta from scratch',
    channel: 'The Pasta Queen',
    nameAr: 'صنع المعكرونة الطازجة من الصفر',
    descriptionAr: 'على الطريقة الإيطالية: طحين وبيض فقط. طريقة النافورة على الطاولة، ثم العجن باليد، ثم الراحة، ثم الفرد. والشكل كما تحب.',
    whenToUseAr: 'يوم عطلة فارغ. بعد تحضيرها تتحمل المعكرونة التجميد جيداً على شكل أعشاش.',
    videoId: 'kIRY3Ef7xRY',
    category: 'dough',
    level: 'beginner',
    runtime: '8 min',
    description:
      "Italian style: just flour and eggs. The fountain method on the counter, kneading by hand, resting, rolling out. The shape is up to you.",
    whenToUse: 'A free Sunday. Once made, pasta freezes well in nests.',
  },
  {
    id: 'croissant-lamination',
    name: 'Croissant lamination',
    channel: 'Bake Toujours',
    nameAr: 'توريق عجين الكرواسون',
    descriptionAr: 'طريقة الطي التي تصنع الكرواسون ذا 81 طبقة. طية الكتاب، وطية الرسالة، والراحة بين كل طية وأخرى. تحتاج إلى صبر ومطبخ بارد.',
    whenToUseAr: 'حين تريد معجنات بمستوى المخابز في بيتك ولديك عطلة نهاية أسبوع فارغة.',
    videoId: 'oftDm1OVqhM',
    category: 'dough',
    level: 'advanced',
    runtime: '5 min',
    description:
      "The folding process that builds the 81-layer croissant. The book fold, the letter fold, the rest between each turn. Patience and a cold kitchen.",
    whenToUse: 'When you want bakery-level pastries at home and have a free weekend.',
  },

  // ===================== SAUCES =====================
  {
    id: 'beurre-blanc-fw',
    name: 'Beurre blanc, the French butter sauce',
    channel: 'Food Wishes',
    nameAr: 'صلصة البيربلان، صلصة الزبدة الفرنسية',
    descriptionAr: 'الشيف جون يشرح المستحلب الكلاسيكي من الكراث الأندلسي والزبدة. طريقة تجعل أي سمك أبيض يبدو كطبق من مطعم حائز على نجمة ميشلان.',
    whenToUseAr: 'للسمك المحمّر في المقلاة والإسكالوب البحري والهليون، وكل ما يحتاج إلى لمسة فاخرة حريرية.',
    videoId: '84zkT4FIaOk',
    category: 'sauce',
    level: 'intermediate',
    runtime: '6 min',
    description:
      "Chef John on the classic shallot-wine-butter emulsion. The technique that makes any white fish taste like a Michelin-restaurant entrée.",
    whenToUse: 'Pan-seared fish, scallops, asparagus. Anything that wants a luxurious, silky finish.',
  },
  {
    id: 'mayonnaise-epicurious',
    name: 'Mayonnaise from scratch',
    channel: 'Epicurious',
    nameAr: 'المايونيز من الصفر',
    descriptionAr: 'موقع إبيكيوريوس يشرح المستحلب الكلاسيكي من صفار البيض. خيط رفيع من الزيت، وخفق مستمر، ثم اللحظة التي يتحول فيها السائل إلى قوام كريمي. إنها جدة كل الصلصات الأم.',
    whenToUseAr: 'متى صنعته طازجاً، ظهر لك الفرق الكبير عن الجاهز في المرطبان. وهو أساس الأيولي والتارتار والريمولاد.',
    commonMistakeAr: 'صبّ الزيت بسرعة. ينفصل المستحلب فوراً؛ ابدأ بخيط رفيع ثم زد الكمية.',
    videoId: 'MsOtWt66A9s',
    category: 'sauce',
    level: 'beginner',
    runtime: '8 min',
    description:
      "Epicurious on the classic egg-yolk emulsion. Slow drizzle of oil, constant whisking, the moment it transforms from liquid to creamy. The grandmother of all mother sauces.",
    whenToUse: 'Once made fresh, the difference vs jarred is stark. Foundation for aioli, tartar, remoulade.',
    commonMistake: 'Pouring oil too fast. The emulsion breaks instantly; start with a thread, then increase.',
  },
  {
    id: 'vinaigrette-ina',
    name: 'Vinaigrette like a pro',
    channel: 'Ina Garten',
    nameAr: 'صلصة الخل والزيت كالمحترفين',
    descriptionAr: 'إينا غارتن تشرح نسبة 3:1 من الزيت إلى الخل، وخردل ديجون مادةً للاستحلاب، والخفق البطيء. تتبيلة تناسب أي سلطة على وجه الأرض.',
    whenToUseAr: 'لكل سلطة. حضّر منها مرطباناً للأسبوع كله، ورجّه قبل التقديم.',
    videoId: '1Yr0MpBsHmk',
    category: 'sauce',
    level: 'beginner',
    runtime: '4 min',
    description:
      "Ina Garten on the 3:1 oil to vinegar ratio, Dijon as the emulsifier, slow whisk. The dressing that fits any salad on Earth.",
    whenToUse: 'Every salad. Make a jar of it for the week and shake before serving.',
  },
  {
    id: 'aioli-ben',
    name: 'Garlic aioli',
    channel: 'Ben Goshawk',
    nameAr: 'أيولي الثوم',
    descriptionAr: 'مايونيز مع كمية وافرة من الثوم المدقوق. قريب الثومية المتوسطي الذي يحوّل البطاطا المشوية والسمك المقلي واللحم المشوي إلى وجبة.',
    whenToUseAr: 'للخبز والبطاطا المقلية والخضار والشطائر. صلصة تجعل كل شيء ألذ.',
    videoId: 'De9ZBqQfmyY',
    category: 'sauce',
    level: 'beginner',
    runtime: '3 min',
    description:
      "Mayonnaise plus a heavy dose of pounded garlic. The Mediterranean cousin that turns roasted potatoes, fried fish, and grilled meat into a meal.",
    whenToUse: 'Bread, fries, vegetables, sandwiches. The condiment that makes everything better.',
  },

  // ===================== STOCKS AND BASES =====================
  {
    id: 'bone-broth-food52',
    name: 'Bone broth at home',
    channel: 'Food52',
    nameAr: 'مرق العظام في البيت',
    descriptionAr: 'حمّص العظام، واتركها على نار هادئة 12 ساعة، ثم برّد المرق وأزل الدهن. يشرح موقع فود 52 المرق المطبوخ طويلاً الذي يقوم عليه حساء الشتاء واليخنات.',
    whenToUseAr: 'الفو والرامن وحساء النودلز باللحم وحساء البصل الفرنسي، وكل طبق يكون المرق فيه هو البطل.',
    videoId: 'hknfWkgOlUY',
    category: 'stock',
    level: 'beginner',
    runtime: '7 min',
    description:
      "Roast the bones, simmer 12 hours, cool, skim. Food52 walks through the long-simmer broth that powers winter soups and stews.",
    whenToUse: 'Pho, ramen, beef noodle soup, French onion. Any dish where the broth itself is the star.',
  },
  {
    id: 'sofrito-italian',
    name: 'Italian soffritto',
    channel: 'Massimo Capra',
    nameAr: 'السوفريتو الإيطالي',
    descriptionAr: 'بصل وجزر وكرفس تُطهى ببطء في زيت الزيتون حتى تصير ناعمة كالحرير. أساس النكهة للريزوتو والراغو ومعظم الصلصات الإيطالية.',
    whenToUseAr: 'ابنِ الدقائق العشر الأولى من كل وصفة إيطالية تقريباً على هذا الأساس.',
    videoId: 'wOqw9HSdQns',
    category: 'stock',
    level: 'beginner',
    runtime: '4 min',
    description:
      "Onion, carrot, celery, slow-cooked in olive oil until silky. The flavor base under risottos, ragù, and most Italian sauces.",
    whenToUse: 'Build the first ten minutes of nearly every Italian recipe around this.',
    featured: true,
  },
  {
    id: 'fast-caramel-jw',
    name: 'Fast caramelized onions',
    channel: 'Joshua Weissman',
    nameAr: 'بصل مكرمل بسرعة',
    descriptionAr: 'يشرح جوشوا وايسمان الطريقة المختصرة في 20 دقيقة التي توصلك إلى كرملة غامقة دون ساعة من التقليب. بيكربونات الصوديوم، وإضافة الماء بمقدار، ونار عالية.',
    whenToUseAr: 'لبرغر السماش في ليالي الأسبوع، وحساء البصل الفرنسي السريع، ومعكرونة منتصف الأسبوع.',
    videoId: 'bO0bf6aI8CY',
    category: 'stock',
    level: 'beginner',
    runtime: '4 min',
    description:
      "Joshua Weissman on the 20-minute shortcut that gets you to deep caramelization without an hour of stirring. Baking soda, controlled water adds, high heat.",
    whenToUse: 'Weeknight smash burgers, quick French onion soup, mid-week pasta.',
  },

  // ===================== HEAT AND SEAR =====================
  {
    id: 'kenji-reverse-sear',
    name: 'Reverse-sear steak',
    channel: 'J. Kenji López-Alt',
    nameAr: 'الستيك بالتحمير العكسي',
    descriptionAr: 'يرى كينجي أن التحمير العكسي ما يزال أفضل طريقة لطهي الستيك. فرن منخفض الحرارة أولاً، ثم تحمير على نار حامية في النهاية. لون وردي متساوٍ من طرف إلى طرف في كل مرة.',
    whenToUseAr: 'لشرائح الستيك السميكة (أكثر من إنش). كلما زادت السماكة كبرت أفضليتها على المقلاة الحامية.',
    videoId: 'Azarsj8xlBk',
    category: 'heat',
    level: 'intermediate',
    runtime: '15 min',
    description:
      "Kenji argues the reverse sear is still the best way to cook a steak. Low oven first, blazing sear last. Perfectly even pink edge to edge, every time.",
    whenToUse: 'Thick steaks (over an inch). The thicker the steak, the bigger the advantage over a hot pan.',
    featured: true,
  },
  {
    id: 'kenji-salt-steak',
    name: 'Why you wait after salting steak',
    channel: 'J. Kenji López-Alt',
    nameAr: 'لماذا تنتظر بعد تمليح الستيك',
    descriptionAr: 'يشرح كينجي ما يفعله الملح بسطح اللحم خلال أول 60 دقيقة. هناك توقيت هو الأسوأ للتمليح، وأغلب من يطبخون في البيت يقعون فيه بالضبط.',
    whenToUseAr: 'كلما طبخت ستيك أو قطعة لحم بالعظم أو شريحة رقيقة. معرفة التوقيت تغيّر النتيجة كلها.',
    videoId: 'i5qb5gcyw8s',
    category: 'heat',
    level: 'intermediate',
    runtime: '6 min',
    description:
      "Kenji on what salt does on the surface of meat in the 0 to 60 minute window. There is a worst time to salt, and most home cooks land right in it.",
    whenToUse: 'Every time you cook a steak, chop, or cutlet. Knowing the timing changes the whole result.',
  },

  // ===================== RICE =====================
  {
    id: 'perfect-rice-tasty',
    name: 'Perfect rice every time',
    channel: 'Tasty',
    nameAr: 'أرز مثالي في كل مرة',
    descriptionAr: 'يشرح موقع تيستي طريقة الامتصاص التي تعطي أرزاً مفلفلاً دون طنجرة أرز كهربائية. نسبة الماء، والملح، والغطاء، والراحة. أربع خطوات وقدر مثالي.',
    whenToUseAr: 'كل أطباق الأرز، ومنها الأطباق العربية مثل المقلوبة والكبسة والمنسف.',
    commonMistakeAr: 'رفع الغطاء أثناء الطهي. ثق بالمؤقت والرائحة.',
    videoId: 'Xx7sxWI9FNI',
    category: 'rice',
    level: 'beginner',
    runtime: '5 min',
    description:
      "Tasty on the absorption method that delivers fluffy rice without a rice cooker. Water ratio, salt, lid, rest. Four steps, one perfect pot.",
    whenToUse: 'Every rice dish, including Arab dishes like maqluba, kabsa, mansaf.',
    commonMistake: 'Lifting the lid mid-cook. Trust the timer and the smell.',
  },
  {
    id: 'wash-rice-zojirushi',
    name: 'Washing rice the proper way',
    channel: 'Zojirushi America',
    nameAr: 'غسل الأرز بالطريقة الصحيحة',
    descriptionAr: 'تعرض شركة يابانية لطناجر الأرز كيف تشطف الأرز حتى يصير الماء شبه صافٍ. يزيل ذلك النشا الزائد ويمنع تلبّك الحبات.',
    whenToUseAr: 'أرز السوشي والبسمتي والياسمين وقصير الحبة، وكل أرز ينبغي أن تبقى حباته منفصلة.',
    videoId: '_WQt1EUpnt8',
    category: 'rice',
    level: 'beginner',
    runtime: '1 min',
    description:
      "The Japanese rice-cooker company shows how to rinse rice until the water runs nearly clear. Removes excess starch and prevents gluey grains.",
    whenToUse: 'Sushi rice, basmati, jasmine, short-grain. Any rice that should stay separate.',
  },
];

export const FEATURED_SKILLS: CookingSkill[] = COOKING_SKILLS.filter((s) => s.featured);

export function skillsForCategory(c: SkillCategory): CookingSkill[] {
  return COOKING_SKILLS.filter((s) => s.category === c);
}

/**
 * Curated learning paths. Each path is a hand-picked sequence of lessons that
 * build on each other, like a single-week curriculum. Watch them in order.
 */
export interface LearningPath {
  id: string;
  name: string;
  blurb: string;
  goal: string;
  accent: 'gold' | 'sage' | 'terracotta';
  skillIds: string[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'foundations',
    name: 'Foundations',
    blurb:
      "If you only ever learn five things, learn these. Knife grip, onion, garlic, omelet, egg timing. After these, every recipe becomes easier.",
    goal: 'The five fundamentals every cook needs.',
    accent: 'gold',
    skillIds: ['epicurious-9-knife', 'ramsay-onion', 'wired-garlic', 'pepin-omelet-pbs', 'egg-timing-test'],
  },
  {
    id: 'sunday-roast',
    name: 'The Sunday roast',
    blurb:
      "Buy one whole chicken on Saturday. By Sunday lunch you have a perfectly browned bird with crisp skin everywhere. Four lessons to nail it.",
    goal: 'A perfect Sunday roast chicken.',
    accent: 'terracotta',
    skillIds: ['break-chicken-jw', 'spatchcock-chicken', 'dry-brine-turkey', 'kenji-reverse-sear'],
  },
  {
    id: 'bread-week',
    name: 'Bread week',
    blurb:
      "From a bag of flour to a real baguette in four steps. Start with the hand-kneading lesson; finish with the King Arthur Baking shape.",
    goal: 'Real bread from your own oven.',
    accent: 'gold',
    skillIds: ['knead-by-hand', 'score-sourdough', 'baguette-shape-king-arthur', 'pizza-stretch-epicurious'],
  },
  {
    id: 'sauce-master',
    name: 'Sauce master',
    blurb:
      "Mayonnaise teaches the principle, vinaigrette teaches the proportion, beurre blanc teaches the patience. Aioli puts them together.",
    goal: 'Four mother emulsions, one weekend.',
    accent: 'sage',
    skillIds: ['mayonnaise-epicurious', 'vinaigrette-ina', 'beurre-blanc-fw', 'aioli-ben'],
  },
  {
    id: 'knife-sharp',
    name: 'Knife sharp',
    blurb:
      "A sharper knife saves more time than any other kitchen upgrade. Five lessons that turn a slow chopper into a kitchen athlete.",
    goal: 'Become invisible behind the cutting board.',
    accent: 'terracotta',
    skillIds: ['epicurious-9-knife', 'ramsay-onion', 'julienne-poppy', 'chiffonade-basil', 'sharpen-whetstone'],
  },
  {
    id: 'mediterranean-basics',
    name: 'Mediterranean basics',
    blurb:
      "Build a sofrito, caramelize onions, roast vegetables right, dress them with a real aioli. This is dinner four nights a week.",
    goal: 'Dinner anywhere on the Mediterranean coast.',
    accent: 'sage',
    skillIds: ['sofrito-italian', 'caramelize-onions-fn', 'roast-veg-ethan', 'aioli-ben'],
  },
];

export function pathTotalMinutes(path: LearningPath): number {
  return path.skillIds.reduce((sum, sid) => {
    const s = COOKING_SKILLS.find((x) => x.id === sid);
    if (!s?.runtime) return sum;
    const m = parseInt(s.runtime.match(/\d+/)?.[0] ?? '0', 10);
    return sum + (Number.isFinite(m) ? m : 0);
  }, 0);
}

export function categoryTotalMinutes(c: SkillCategory): number {
  return COOKING_SKILLS.filter((s) => s.category === c).reduce((sum, s) => {
    if (!s.runtime) return sum;
    const m = parseInt(s.runtime.match(/\d+/)?.[0] ?? '0', 10);
    return sum + (Number.isFinite(m) ? m : 0);
  }, 0);
}
