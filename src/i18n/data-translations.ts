/**
 * Arabic overlays for the static data files. Each map is keyed by the same
 * id/slug used in the source data. Pages pick the Arabic value when language
 * is `ar`, otherwise the original English from the data file is shown.
 *
 * Recipe content from the live APIs (TheMealDB, Forkify) stays in its original
 * language by design — translating thousands of recipes server-side is out of
 * scope for this app.
 */

// ---------- World cuisines (HomePage) ----------
export const CUISINE_AR: Record<string, { label: string; region: string }> = {
  italian: { label: 'الإيطالي', region: 'أوروبا' },
  french: { label: 'الفرنسي', region: 'أوروبا' },
  spanish: { label: 'الإسباني', region: 'أوروبا' },
  greek: { label: 'اليوناني', region: 'البحر المتوسط' },
  turkish: { label: 'التركي', region: 'الأناضول' },
  moroccan: { label: 'المغربي', region: 'شمال أفريقيا' },
  egyptian: { label: 'المصري', region: 'شمال أفريقيا' },
  tunisian: { label: 'التونسي', region: 'شمال أفريقيا' },
  kenyan: { label: 'الكيني', region: 'شرق أفريقيا' },
  indian: { label: 'الهندي', region: 'جنوب آسيا' },
  thai: { label: 'التايلندي', region: 'جنوب شرق آسيا' },
  vietnamese: { label: 'الفيتنامي', region: 'جنوب شرق آسيا' },
  malaysian: { label: 'الماليزي', region: 'جنوب شرق آسيا' },
  filipino: { label: 'الفلبيني', region: 'جنوب شرق آسيا' },
  chinese: { label: 'الصيني', region: 'شرق آسيا' },
  japanese: { label: 'الياباني', region: 'شرق آسيا' },
  mexican: { label: 'المكسيكي', region: 'أمريكا اللاتينية' },
  jamaican: { label: 'الجامايكي', region: 'الكاريبي' },
  uruguayan: { label: 'الأوروغواي', region: 'أمريكا اللاتينية' },
  american: { label: 'الأمريكي', region: 'الأمريكتان' },
  canadian: { label: 'الكندي', region: 'الأمريكتان' },
  british: { label: 'البريطاني', region: 'الجزر البريطانية' },
  irish: { label: 'الأيرلندي', region: 'الجزر البريطانية' },
  dutch: { label: 'الهولندي', region: 'شمال أوروبا' },
};

// ---------- Cooking channels (VideosPage) ----------
export const CHANNEL_AR: Record<string, string> = {
  'bonappetit': 'مطبخ تجارب المجلة الشهيرة، ووصفات من كل المطابخ.',
  'americas-test-kitchen': 'وصفات تُجرَّب عشرات المرات، مع شرح سبب كل خطوة.',
  'babish': 'أطباق ظهرت في الأفلام يعيد طبخها، مع سلسلة ممتازة للأساسيات.',
  'adam-ragusea': 'أستاذ صحافة يطبخ ويشرح لماذا تنجح الطريقة.',
  'joshua-weissman': 'طبخ منزلي بمعايير عالية، ونسخ بيتية من الوجبات السريعة.',
  'food-wishes': 'آلاف الوصفات مع الشيف جون بصوته المرح.',
  'nyt-cooking': 'دروس يقدمها كتّاب الوصفات أنفسهم.',
  'king-arthur': 'دروس الخبز من العجين المخمر إلى المعجنات المورقة.',
  'helen-rennie': 'مدربة طبخ تشرح التقنية بهدوء كأنها حصة خاصة.',
  'brian-lagerstrom': 'طاهي مطاعم سابق يعد عشاءً يناسب أيام العمل.',
  'internet-shaquille': 'نصائح عملية في فيديوهات قصيرة جدًا.',
  'sorted-food': 'أصدقاء بريطانيون يطبخون معًا بمرح ومعلومة مفيدة.',
};

// ---------- Archive magazines (MagazinesPage) ----------
export const ARCHIVE_AR: Record<string, { title?: string; issue: string; blurb: string; eraLabel: string }> = {
  'boston-cooking-school-1896': {
    issue: 'الطبعة الأولى',
    blurb: 'الكتاب الذي أعطى الأمريكيين ملاعق القياس. أسلوب فاني فارمر الدقيق غيّر الطبخ البيتي للأبد.',
    eraLabel: 'فيكتوري',
  },
  'mrs-beeton-1861': {
    title: 'كتاب إدارة الأسرة',
    issue: 'إيزابيلا بيتون، الطبعة الأولى',
    blurb: 'ألف وصفة وألف رأي عن إدارة البيت. عالم الطبخ الفيكتوري في مجلد واحد.',
    eraLabel: 'فيكتوري',
  },
  'white-house-1887': {
    title: 'كتاب طبخ البيت الأبيض',
    issue: 'طبعة زيمان وجيليت',
    blurb: 'وصفات من طاهي رئاسي مع فصول عن خدمة الطاولة وماذا تفعل لو شب حريق.',
    eraLabel: 'فيكتوري',
  },
  'inglenook-1911': {
    title: 'كتاب طبخ إنجلنوك',
    issue: 'طبعة جمعية إخوة',
    blurb: 'طبخ بيتي بسيط من مجتمع البريثرن، مرسل من قراء مجلة دينية. مخللات، فطائر، وحفلات.',
    eraLabel: 'إدواردي',
  },
  'settlement-1903': {
    title: 'كتاب طبخ المستوطنة',
    issue: 'الطبعة الأولى',
    blurb: 'كتاب طبخ من دار خدمات اجتماعية في ميلواكي صار من أحب الكتب المجتمعية. طبخ يهودي بيتي في جوهره.',
    eraLabel: 'إدواردي',
  },
  'rumford-1908': {
    title: 'كتاب طبخ رامفورد الكامل',
    issue: 'طبعة والاس',
    blurb: 'كلاسيكي من بداية القرن للخبيز البيتي البسيط. بسكويت، خبز سريع، وصعود الخميرة الكيميائية.',
    eraLabel: 'إدواردي',
  },
  'american-cookery-1796': {
    title: 'الطبخ الأمريكي',
    issue: 'أميليا سيمونز، أول كتاب طبخ أمريكي',
    blurb: 'أول كتاب طبخ تكتبه أمريكية لأمريكيين. فيه أول وصفات مطبوعة لبودينغ الذرة، شراب التنوب، وفطيرة القرع.',
    eraLabel: 'فيكتوري',
  },
  'choice-cookery-1889': {
    title: 'طبخ مختار',
    issue: 'طبعة أوين',
    blurb: 'دليل كاثرين أوين الواضح والصريح للعائلات الصغيرة ذات الموارد المحدودة. ساحر، حازم، مفيد.',
    eraLabel: 'فيكتوري',
  },
};

// ---------- Modern sites (MagazinesPage) ----------
export const MODERN_SITE_AR: Record<string, { blurb: string; region: string; free: string; category: string }> = {
  'bbc-good-food': {
    blurb: 'أكبر موقع وصفات مجاني في بريطانيا. جودة مطبخ اختباري، كتابة بأسلوب مجلة.',
    region: 'المملكة المتحدة',
    free: 'مجاني كلياً',
    category: 'عام',
  },
  eatingwell: {
    blurb: 'مجلة وموقع موجهان نحو التغذية. وصفات تنتبه لما فيها.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'صحي',
  },
  'serious-eats': {
    blurb: 'مدرسة كنجي لوبيز-آلت في الطبخ. مُجرّبة بعمق، مبنية على العلم.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'علمي',
  },
  food52: {
    blurb: 'موقع طعام مجتمعي. وصفات من القراء بالإضافة لمطبخه الاختباري التحريري.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'مجتمعي',
  },
  'king-arthur': {
    blurb: 'أقدم شركة طحين بأمريكا تدير مدرسة خبيز مجانية. من العجين المخمر حتى السكون.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'خبيز',
  },
  'nyt-cooking': {
    blurb: 'مكتبة الجريدة للوصفات. جزء منها مجاني بدون اشتراك.',
    region: 'الولايات المتحدة',
    free: 'بعضه مجاني',
    category: 'عام',
  },
  'smitten-kitchen': {
    blurb: 'كلاسيكيات ديب بيريلمان المُجرّبة بيتياً. كتابة بمستوى كتاب طبخ على مدونة مجانية.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'عام',
  },
  'half-baked-harvest': {
    blurb: 'طبخ تيغان جيرارد الموسمي. تصوير غني، وصفات ذات نكهات قوية.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'عام',
  },
  'the-kitchn': {
    blurb: 'كتابة يومية عن الطبخ كأسلوب حياة. وصفات + المهارات الصغيرة اللي ما يعلّمها أحد.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'عام',
  },
  'cookie-and-kate': {
    blurb: 'طبخ كيت تايلور النباتي. طعام نباتي جذاب للجميع.',
    region: 'الولايات المتحدة',
    free: 'مجاني كلياً',
    category: 'صحي',
  },
  'olive-magazine': {
    blurb: 'مجلة بريطانية للطعام والسفر مع أرشيف مجاني واسع.',
    region: 'المملكة المتحدة',
    free: 'أغلبه مجاني',
    category: 'عالمي',
  },
  taste: {
    blurb: 'الموقع الأكثر قراءة للوصفات في أستراليا. طبخ عائلي، إيقاع أيام الأسبوع.',
    region: 'أستراليا',
    free: 'مجاني كلياً',
    category: 'عام',
  },
};

// ---------- MealDB category and area lookup tables ----------
export const MEALDB_CATEGORY_AR: Record<string, string> = {
  Beef: 'لحم بقر',
  Breakfast: 'فطور',
  Chicken: 'دجاج',
  Dessert: 'حلويات',
  Goat: 'لحم ماعز',
  Lamb: 'لحم خروف',
  Miscellaneous: 'متنوّع',
  Pasta: 'باستا',
  Pork: 'لحم خنزير',
  Seafood: 'مأكولات بحرية',
  Side: 'طبق جانبي',
  Starter: 'مقبّلات',
  Vegan: 'نباتي صرف',
  Vegetarian: 'نباتي',
  Salad: 'سلطة',
  Soup: 'حساء',
  'Main course': 'طبق رئيسي',
  Baking: 'مخبوزات',
  Snack: 'وجبة خفيفة',
};

export const MEALDB_AREA_AR: Record<string, string> = {
  Italian: 'إيطالي', French: 'فرنسي', France: 'فرنسي',
  Chinese: 'صيني', Japanese: 'ياباني', Indian: 'هندي', India: 'هندي',
  Mexican: 'مكسيكي', Thai: 'تايلندي', Vietnamese: 'فيتنامي',
  Greek: 'يوناني', Spanish: 'إسباني', Turkish: 'تركي',
  Moroccan: 'مغربي', Egyptian: 'مصري', Egypt: 'مصري',
  Lebanese: 'لبناني', Jordanian: 'أردني', Palestinian: 'فلسطيني', Syrian: 'سوري',
  British: 'بريطاني', 'United Kingdom': 'بريطاني',
  American: 'أمريكي', 'United States': 'أمريكي',
  Australian: 'أسترالي', Australia: 'أسترالي',
  Canadian: 'كندي', Canada: 'كندي',
  Irish: 'أيرلندي', Ireland: 'أيرلندي',
  Polish: 'بولندي', Poland: 'بولندي',
  Portuguese: 'برتغالي', Portugal: 'برتغالي',
  Croatian: 'كرواتي', Croatia: 'كرواتي',
  Russian: 'روسي', Russia: 'روسي',
  Ukrainian: 'أوكراني', Ukraine: 'أوكراني',
  Dutch: 'هولندي', Netherlands: 'هولندي',
  Norwegian: 'نرويجي', Norway: 'نرويجي',
  Swedish: 'سويدي', Sweden: 'سويدي',
  German: 'ألماني', Germany: 'ألماني',
  Austrian: 'نمساوي', Austria: 'نمساوي',
  Hungarian: 'هنغاري', Hungary: 'هنغاري',
  Czech: 'تشيكي',
  Filipino: 'فلبيني', Philippines: 'فلبيني',
  Malaysian: 'ماليزي', Malaysia: 'ماليزي',
  Singaporean: 'سنغافوري',
  Indonesian: 'إندونيسي', Indonesia: 'إندونيسي',
  Cambodian: 'كمبودي', Cambodia: 'كمبودي',
  Korean: 'كوري', 'South Korean': 'كوري جنوبي',
  Kenyan: 'كيني', Kenya: 'كيني',
  Nigerian: 'نيجيري', 'South African': 'جنوب أفريقي',
  Brazilian: 'برازيلي', Brazil: 'برازيلي',
  Argentine: 'أرجنتيني', Argentina: 'أرجنتيني',
  Uruguayan: 'أوروغواي', Uruguay: 'أوروغواي',
  Peruvian: 'بيروفي', Peru: 'بيروفي',
  Venezuelan: 'فنزويلي', Venezuela: 'فنزويلي',
  Colombian: 'كولومبي', Colombia: 'كولومبي',
  Cuban: 'كوبي',
  Jamaican: 'جامايكي', Jamaica: 'جامايكي',
  Bahamian: 'باهامي',
  Salvadoran: 'سلفادوري',
  Algerian: 'جزائري', Algeria: 'جزائري',
  Tunisian: 'تونسي', Tunisia: 'تونسي',
  Libyan: 'ليبي', Sudanese: 'سوداني', Yemeni: 'يمني',
  'Saudi Arabian': 'سعودي',
  Emirati: 'إماراتي', Kuwaiti: 'كويتي', Bahraini: 'بحريني',
  Qatari: 'قطري', Omani: 'عماني',
  Iraqi: 'عراقي', Iranian: 'إيراني', Iran: 'إيراني',
  Afghan: 'أفغاني', Pakistani: 'باكستاني', Bangladeshi: 'بنغالي',
  'Sri Lankan': 'سريلانكي', Nepalese: 'نيبالي',
  Mediterranean: 'متوسطي', Asian: 'آسيوي', African: 'أفريقي', European: 'أوروبي',
};

export function arCategory(category?: string): string | undefined {
  if (!category) return undefined;
  return MEALDB_CATEGORY_AR[category] || category;
}

export function arArea(area?: string): string | undefined {
  if (!area) return undefined;
  return MEALDB_AREA_AR[area] || area;
}
