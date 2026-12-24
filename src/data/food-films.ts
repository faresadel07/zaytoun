/**
 * The Film Library is a curated catalog of professional food documentaries,
 * chef profiles, and travel-food films. Every entry has been verified to exist
 * on YouTube via oEmbed; the host channel and length are noted so we can
 * present a real "watch the masters" experience without scraping or hosting
 * video ourselves.
 *
 * Sources are organized by category. Where the official source is a streaming
 * service (Netflix, PBS, National Geographic, CNN, DW, BBC, Al Jazeera),
 * we link to the channel's own YouTube upload of the trailer or full episode.
 */

export type FilmCategory =
  | 'chef-profile'
  | 'travel'
  | 'history'
  | 'science'
  | 'culture';

export interface FoodFilm {
  id: string;
  title: string;
  series?: string;       // e.g. "Chef's Table", "Parts Unknown", "Tasting History"
  channel: string;       // Official YouTube channel that hosts it
  year?: number;
  runtime?: string;      // approximate, human-readable
  category: FilmCategory;
  region?: string;       // where the food/chef is rooted
  blurb: string;
  videoId: string;
  featured?: boolean;    // pin to top of category
  titleAr?: string;
  blurbAr?: string;
}

export const FILM_CATEGORIES: { id: FilmCategory; name: string; tagline: string }[] = [
  {
    id: 'chef-profile',
    name: 'Chef profiles',
    tagline: 'The men and women rewriting the rules of the table.',
  },
  {
    id: 'travel',
    name: 'Travel and food',
    tagline: 'Following a plate around the world.',
  },
  {
    id: 'history',
    name: 'Food history',
    tagline: 'A thousand years of recipes, cooked again.',
  },
  {
    id: 'science',
    name: 'Food science',
    tagline: 'The why behind every technique.',
  },
  {
    id: 'culture',
    name: 'Cultural heritage',
    tagline: 'A single dish as the lens on a whole people.',
  },
];

export const FOOD_FILMS: FoodFilm[] = [
  // ===================== CHEF PROFILES =====================
  {
    id: 'massimo-bottura',
    title: "Massimo Bottura",
    series: "Chef's Table",
    channel: 'Netflix',
    year: 2015,
    runtime: '50 min',
    category: 'chef-profile',
    region: 'Modena, Italy',
    blurb:
      "The Modenese three-star chef who turned a humble Italian trattoria into Osteria Francescana, voted the world's best restaurant. A meditation on how grief, music, and tortellini can become one art form.",
    titleAr: 'ماسيمو بوتورا',
    blurbAr: 'الشيف ابن مودينا الحائز على ثلاث نجوم ميشلان، الذي حوّل مطعماً إيطالياً متواضعاً إلى «أوستيريا فرانشيسكانا» المصنّف أفضل مطعم في العالم. تأمل في كيف يصير الحزن والموسيقى والتورتيليني فناً واحداً.',
    videoId: '1pY6IvkQm2Q',
    featured: true,
  },
  {
    id: 'noma-redzepi',
    title: 'Inside Noma, the World\'s Best Restaurant',
    channel: '50 Best',
    year: 2021,
    runtime: '12 min',
    category: 'chef-profile',
    region: 'Copenhagen, Denmark',
    blurb:
      "A tour of René Redzepi's Noma in Copenhagen, voted World's Best Restaurant five times. The kitchen that rewrote the rules of Scandinavian fine dining and birthed the modern foraging movement.",
    titleAr: 'داخل نوما، أفضل مطعم في العالم',
    blurbAr: 'جولة في مطعم نوما لرينيه ريدزيبي في كوبنهاغن، المصنّف أفضل مطعم في العالم خمس مرات. المطبخ الذي أعاد كتابة قواعد المطاعم الإسكندنافية الراقية وأطلق حركة جمع النباتات البرية الحديثة.',
    videoId: 'HGKzwgoyVp0',
  },
  {
    id: 'dominique-crenn',
    title: 'Dominique Crenn, the Rebel Chef',
    channel: 'CBS Sunday Morning',
    year: 2021,
    runtime: '8 min',
    category: 'chef-profile',
    region: 'San Francisco, USA',
    blurb:
      "The first female chef in the United States to earn three Michelin stars. A short documentary on the philosophy behind Atelier Crenn and the personal story that shaped it.",
    titleAr: 'دومينيك كرين، الشيف المتمردة',
    blurbAr: 'أول امرأة في الولايات المتحدة تنال ثلاث نجوم ميشلان. فيلم وثائقي قصير عن الفلسفة وراء مطعم «أتولييه كرين» والقصة الشخصية التي صاغتها.',
    videoId: 'cLshKazkzMs',
  },
  {
    id: 'asma-khan',
    title: 'Asma Khan and Darjeeling Express',
    channel: 'TOPJAW',
    year: 2023,
    runtime: '14 min',
    category: 'chef-profile',
    region: 'London, UK',
    blurb:
      "The Indian chef who built a London restaurant powered entirely by an all-female kitchen of home cooks. A profile on the philosophy, the food, and why grandmothers cook differently.",
    titleAr: 'أسماء خان ومطعم دارجيلنغ إكسبريس',
    blurbAr: 'الطاهية الهندية التي أسست في لندن مطعماً يقوم بالكامل على طاقم نسائي من ربات البيوت الماهرات. لقاء عن الفلسفة والطعام، ولماذا تطبخ الجدات بطريقة مختلفة.',
    videoId: 'Cki3E_0TRdY',
  },
  {
    id: 'salt-fat-acid-heat',
    title: 'Salt Fat Acid Heat: Trailer',
    series: 'Salt Fat Acid Heat',
    channel: 'Netflix',
    year: 2018,
    runtime: '3 min',
    category: 'chef-profile',
    region: 'Worldwide',
    blurb:
      "Samin Nosrat travels to Italy, Japan, Mexico, and California to teach the four elements that make every dish work. Based on her landmark cookbook, this is the most influential food show of the past decade.",
    titleAr: 'ملح ودهن وحمض وحرارة: الإعلان الترويجي',
    blurbAr: 'تسافر سامين نصرت إلى إيطاليا واليابان والمكسيك وكاليفورنيا لتعلّم العناصر الأربعة التي تُنجح كل طبق. البرنامج مبني على كتابها الشهير، وهو أكثر برامج الطعام تأثيراً في العقد الأخير.',
    videoId: '2oKbs4jAf7M',
  },
  {
    id: 'jiro-sushi',
    title: 'Jiro Dreams of Sushi',
    channel: 'Netflix',
    year: 2011,
    runtime: '3 min',
    category: 'chef-profile',
    region: 'Tokyo, Japan',
    blurb:
      "A short introduction to the legendary Sukiyabashi Jiro and the 85-year-old man behind it. The full documentary is on Netflix; this is the trailer for the film that changed how the world looks at one chef in one tiny basement restaurant.",
    titleAr: 'جيرو يحلم بالسوشي',
    blurbAr: 'تعريف قصير بمطعم سوكياباشي جيرو الأسطوري وبالرجل البالغ 85 عاماً الذي يقف خلفه. الفيلم الوثائقي كاملاً على نتفليكس، وهذا إعلان الفيلم الذي غيّر نظرة العالم إلى شيف في مطعم صغير تحت الأرض.',
    videoId: '8R02NE050Jk',
  },
  {
    id: 'joshua-weissman-kitchen',
    title: "Inside Joshua Weissman's Minimalist Home",
    channel: 'Architectural Digest',
    year: 2023,
    runtime: '12 min',
    category: 'chef-profile',
    region: 'Austin, Texas',
    blurb:
      "The YouTube chef takes Architectural Digest through the minimalist kitchen he built from the ground up. A look at how a serious home cook designs their workspace.",
    titleAr: 'داخل بيت جوشوا وايسمان البسيط',
    blurbAr: 'طاهي يوتيوب يأخذ مجلة أركيتكتشرال دايجست في جولة داخل المطبخ البسيط الذي بناه من الصفر. نظرة على كيف يصمم طاهٍ منزلي جادّ مكان عمله.',
    videoId: 'VylU-ueLA_g',
  },
  {
    id: 'babish-studio',
    title: "Inside Binging With Babish's Brooklyn Studio",
    channel: 'Architectural Digest',
    year: 2022,
    runtime: '11 min',
    category: 'chef-profile',
    region: 'Brooklyn, USA',
    blurb:
      "Andrew Rea (Babish) tours his Brooklyn home and studio: the kitchen that produces the internet's favorite recreations of fictional foods from movies and TV.",
    titleAr: 'داخل استوديو «بينجينغ وذ بابيش» في بروكلين',
    blurbAr: 'أندرو ريا (بابيش) يعرض بيته واستوديوه في بروكلين: المطبخ الذي يُخرج أشهر محاكاة على الإنترنت لأطعمة خيالية من الأفلام والمسلسلات.',
    videoId: 'ua0-5FZ2Eww',
  },

  // ===================== TRAVEL AND FOOD =====================
  {
    id: 'bourdain-beirut',
    title: 'Anthony Bourdain in Beirut',
    series: 'Parts Unknown',
    channel: 'Banijay Documentaries',
    year: 2015,
    runtime: '42 min',
    category: 'travel',
    region: 'Beirut, Lebanon',
    blurb:
      "A full Parts Unknown episode. Bourdain returns to Beirut, the city he first fell for in 2006, eating kibbeh and lamb, hearing the impossible questions every visitor leaves with. S05 E08.",
    titleAr: 'أنتوني بوردين في بيروت',
    blurbAr: 'حلقة كاملة من برنامج «بارتس أنّون». يعود بوردين إلى بيروت، المدينة التي أحبها أول مرة عام 2006، فيأكل الكبة ولحم الخروف، ويسمع الأسئلة المستحيلة التي يغادر بها كل زائر. الموسم الخامس، الحلقة الثامنة.',
    videoId: '1LptZ9E4ZG4',
    featured: true,
  },
  {
    id: 'bourdain-jerusalem',
    title: 'Anthony Bourdain in Jerusalem',
    series: 'Parts Unknown',
    channel: 'Banijay Documentaries',
    year: 2013,
    runtime: '42 min',
    category: 'travel',
    region: 'Jerusalem',
    blurb:
      "A full-length episode of Parts Unknown. Bourdain eats his way through Jerusalem and the West Bank, asking impossible questions through plates of hummus, lamb, and bread.",
    titleAr: 'أنتوني بوردين في القدس',
    blurbAr: 'حلقة كاملة من برنامج «بارتس أنّون». يجول بوردين في القدس والضفة الغربية متذوقاً طعامها، ويطرح أسئلة مستحيلة على موائد الحمّص ولحم الخروف والخبز.',
    videoId: '95pFZJRmLjw',
  },
  {
    id: 'bourdain-tokyo',
    title: 'Anthony Bourdain in Tokyo',
    series: 'Parts Unknown',
    channel: 'Banijay Documentaries',
    year: 2013,
    runtime: '42 min',
    category: 'travel',
    region: 'Tokyo, Japan',
    blurb:
      "Bourdain's love letter to Tokyo: sushi, ramen, neon, and the kind of devotion to a single craft that the city specializes in. A full Parts Unknown episode.",
    titleAr: 'أنتوني بوردين في طوكيو',
    blurbAr: 'رسالة حب من بوردين إلى طوكيو: السوشي والرامن وأضواء النيون، وذلك الإخلاص للحرفة الواحدة الذي تتميز به المدينة. حلقة كاملة من برنامج «بارتس أنّون».',
    videoId: 'py6ZQ5RczdQ',
  },
  {
    id: 'ramsay-peru',
    title: "Peru's Sacred Valley with Gordon Ramsay",
    series: 'Uncharted',
    channel: 'National Geographic',
    year: 2019,
    runtime: '45 min',
    category: 'travel',
    region: 'Sacred Valley, Peru',
    blurb:
      "A full episode of Uncharted. Ramsay travels the Peruvian Andes to learn Andean cooking from Virgilio Martínez of Central, the world's number-one restaurant. National Geographic's official upload.",
    titleAr: 'الوادي المقدس في بيرو مع غوردون رامزي',
    blurbAr: 'حلقة كاملة من برنامج «أنتشارتد». يجوب رامزي جبال الأنديز في بيرو ليتعلم طبخها من فيرجيليو مارتينيز صاحب مطعم «سنترال» المصنّف الأول عالمياً. النسخة الرسمية من ناشيونال جيوغرافيك.',
    videoId: '4fVjsSiAYZ8',
  },
  {
    id: 'ramsay-oaxaca',
    title: 'Holy Mexico: Oaxaca with Gordon Ramsay',
    series: 'Uncharted',
    channel: 'National Geographic',
    year: 2020,
    runtime: '45 min',
    category: 'travel',
    region: 'Oaxaca, Mexico',
    blurb:
      "A full episode in the home of mole, mezcal, and chapulines. Ramsay sources ingredients from Zapotec markets and cooks against a local chef. National Geographic upload.",
    titleAr: 'المكسيك المدهشة: أواكساكا مع غوردون رامزي',
    blurbAr: 'حلقة كاملة في موطن صلصة المولي والجراد المقلي. يجمع رامزي مكوناته من أسواق الزابوتيك ويطبخ في منافسة طاهٍ محلي. من نشر ناشيونال جيوغرافيك.',
    videoId: 'up8BUFWtRhM',
  },
  {
    id: 'street-food-asia',
    title: 'Street Food: Asia',
    channel: 'Netflix',
    year: 2019,
    runtime: '3 min',
    category: 'travel',
    region: 'Asia',
    blurb:
      "The trailer for Netflix's series on the families who feed cities from carts and stalls. Each episode is a portrait of one vendor in one city: their hands, their pots, their inherited recipes.",
    titleAr: 'طعام الشارع: آسيا',
    blurbAr: 'الإعلان الترويجي لمسلسل نتفليكس عن العائلات التي تُطعم المدن من العربات والأكشاك. كل حلقة صورة لبائع واحد في مدينة واحدة: يديه وقدوره ووصفاته الموروثة.',
    videoId: 'eI_LjETc_Ak',
  },
  {
    id: 'mark-wiens-egypt',
    title: 'Ultimate Egyptian Street Food Tour',
    channel: 'Mark Wiens',
    year: 2022,
    runtime: '25 min',
    category: 'travel',
    region: 'Cairo, Egypt',
    blurb:
      "Mark Wiens spends a full day eating his way through Cairo: koshari, mahshi, foul, kofta, sugar cane juice, and ten kinds of bread. A cinematic introduction to Egyptian street food.",
    titleAr: 'الجولة الكبرى في طعام الشارع المصري',
    blurbAr: 'يقضي مارك وينز يوماً كاملاً متذوقاً طعام القاهرة: الكشري والمحشي والفول والكفتة وعصير القصب وعشرة أنواع من الخبز. مدخل سينمائي إلى طعام الشارع المصري.',
    videoId: 'pIwCc7RuaQU',
  },
  {
    id: 'jay-fai-bangkok',
    title: 'Jay Fai: Michelin Crab Omelet in Bangkok',
    channel: 'Mark Wiens',
    year: 2018,
    runtime: '15 min',
    category: 'travel',
    region: 'Bangkok, Thailand',
    blurb:
      "The 70-year-old grandmother who earned a Michelin star cooking in welder's goggles over a charcoal wok. Mark Wiens watches her work the line and tastes the famous crab omelet.",
    titleAr: 'جاي فاي: عجّة السلطعون الحائزة على نجمة ميشلان في بانكوك',
    blurbAr: 'الجدة البالغة 70 عاماً التي نالت نجمة ميشلان وهي تطبخ بنظارات اللحّامين فوق مقلاة ووك على الفحم. يراقب مارك وينز عملها ويتذوق عجّة السلطعون الشهيرة.',
    videoId: 'vv8LUSqT3JQ',
  },

  // ===================== FOOD HISTORY =====================
  {
    id: 'medieval-breakfast',
    title: 'Breakfast in the Middle Ages',
    series: 'Tasting History',
    channel: 'Tasting History with Max Miller',
    year: 2022,
    runtime: '15 min',
    category: 'history',
    region: 'Medieval Europe',
    blurb:
      "Max Miller cooks a real medieval breakfast from period sources and explains how the meal disappeared for centuries before coming back. History as kitchen science.",
    titleAr: 'الفطور في العصور الوسطى',
    blurbAr: 'يطبخ ماكس ميلر فطوراً حقيقياً من العصور الوسطى اعتماداً على مصادر تلك الحقبة، ويشرح كيف اختفت هذه الوجبة قروناً ثم عادت. التاريخ علماً في المطبخ.',
    videoId: 'R4F7OuFsaMY',
    featured: true,
  },
  {
    id: 'medieval-gingerbread',
    title: 'Medieval Gingerbread',
    series: 'Tasting History',
    channel: 'Tasting History with Max Miller',
    year: 2021,
    runtime: '15 min',
    category: 'history',
    region: 'Medieval Europe',
    blurb:
      "The dense, sticky, spice-bomb cake that fed crusaders and kings. Max recreates a 14th-century recipe and walks through the slow trade route that brought ginger from China to a London kitchen.",
    titleAr: 'خبز الزنجبيل في العصور الوسطى',
    blurbAr: 'الكعكة الكثيفة اللزجة المليئة بالبهارات التي أطعمت الصليبيين والملوك. يعيد ماكس صنع وصفة من القرن 14، ويتتبع طريق التجارة البطيء الذي حمل الزنجبيل من الصين إلى مطبخ في لندن.',
    videoId: 'ZyvcYJYebTQ',
  },
  {
    id: 'medieval-tavern',
    title: 'Eating in a Medieval Tavern',
    series: 'Tasting History',
    channel: 'Tasting History with Max Miller',
    year: 2022,
    runtime: '20 min',
    category: 'history',
    region: 'Medieval Europe',
    blurb:
      "What you would actually eat and drink if you walked into a tavern in 1380. From the bread on the table to the ale in the cup, with a recipe cooked from the originals.",
    titleAr: 'الأكل في حانة من العصور الوسطى',
    blurbAr: 'ماذا كنت ستأكل وتشرب فعلاً لو دخلت حانة عام 1380. من الخبز على المائدة إلى ما في الكأس، مع وصفة مطبوخة من الأصول.',
    videoId: 'jq-D_73TfLI',
  },
  {
    id: 'augustus-cheese',
    title: 'Cheese for Emperor Augustus',
    series: 'Tasting History',
    channel: 'Tasting History with Max Miller',
    year: 2022,
    runtime: '17 min',
    category: 'history',
    region: 'Ancient Rome',
    blurb:
      "A handmade Roman cheese recipe served to Caesar Augustus himself. The earliest documented cheesemaking, recreated step by step.",
    titleAr: 'جبن للإمبراطور أغسطس',
    blurbAr: 'وصفة جبن رومانية مصنوعة باليد قُدّمت للقيصر أغسطس نفسه. أقدم طريقة موثقة لصنع الجبن، يُعاد تنفيذها خطوة بخطوة.',
    videoId: 'U9134Rs_0co',
  },
  {
    id: 'townsends-beef-stew',
    title: 'An 18th Century Beef Stew',
    channel: 'Townsends',
    year: 2017,
    runtime: '12 min',
    category: 'history',
    region: 'Colonial America',
    blurb:
      "The Townsend family cooks an authentic colonial American beef stew over a real wood fire in period clothing. The series that pioneered historical cooking on YouTube.",
    titleAr: 'يخنة لحم البقر من القرن 18',
    blurbAr: 'تطبخ عائلة تاونسند يخنة لحم بقر أمريكية أصيلة من الحقبة الاستعمارية على نار حطب حقيقية وبملابس تلك الحقبة. السلسلة التي كانت رائدة الطبخ التاريخي على يوتيوب.',
    videoId: 'CK9Tcnb8JYA',
  },
  {
    id: 'townsends-bread',
    title: 'How to Bake Bread at Home (18th c.)',
    channel: 'Townsends',
    year: 2014,
    runtime: '10 min',
    category: 'history',
    region: 'Colonial America',
    blurb:
      "A complete colonial-era bread recipe baked in a brick oven heated with hardwood. Practical history for anyone curious about pre-industrial baking.",
    titleAr: 'كيف تخبز الخبز في البيت (القرن 18)',
    blurbAr: 'وصفة خبز كاملة من الحقبة الاستعمارية تُخبز في فرن طوب محمّى بالحطب الصلب. تاريخ عملي لكل من يهمه الخبز قبل عصر الصناعة.',
    videoId: 'Rbk7ypiwNwc',
  },

  // ===================== FOOD SCIENCE =====================
  {
    id: 'kenji-amatriciana',
    title: 'Food Lab Basics: Bucatini Amatriciana (POV)',
    channel: 'J. Kenji López-Alt',
    year: 2020,
    runtime: '12 min',
    category: 'science',
    region: 'Italy',
    blurb:
      "Filmed from the chef's point of view as he cooks one of Rome's classic pastas. Kenji explains every move: why he renders guanciale slowly, why the pasta water matters, why the cheese goes in last.",
    titleAr: 'أساسيات «فود لاب»: بوكاتيني أماتريتشانا (من منظور الطاهي)',
    blurbAr: 'صُوّر من منظور الشيف وهو يطبخ أحد أنواع المعكرونة الكلاسيكية في روما. يشرح كينجي كل خطوة: لماذا يذيب دهن اللحم المقدد ببطء، ولماذا يهم ماء المعكرونة، ولماذا يُضاف الجبن أخيراً.',
    videoId: '0SxlESaak_Q',
    featured: true,
  },
  {
    id: 'kenji-omelet',
    title: 'Food Lab Basics: The French Omelet (POV)',
    channel: 'J. Kenji López-Alt',
    year: 2020,
    runtime: '8 min',
    category: 'science',
    region: 'France',
    blurb:
      "The world's hardest two-minute dish, broken down move by move. Kenji on heat control, butter, the wrist flick, and the texture difference between a French and American omelet.",
    titleAr: 'أساسيات «فود لاب»: العجّة الفرنسية (من منظور الطاهي)',
    blurbAr: 'أصعب طبق في العالم يُحضّر في دقيقتين، مشروحاً حركة بحركة. يتحدث كينجي عن التحكم بالنار، والزبدة، ونقرة المعصم، وفرق القوام بين العجّة الفرنسية والأمريكية.',
    videoId: '0eUedeTH_aI',
  },
  {
    id: 'atk-maillard',
    title: 'Searing with Authority: The Maillard Reaction',
    series: 'Test Kitchen Boot Camp',
    channel: "America's Test Kitchen",
    year: 2021,
    runtime: '14 min',
    category: 'science',
    region: 'Worldwide',
    blurb:
      "America's Test Kitchen explains the most important reaction in cooking. Why food browns, what it tastes like, and how to get the most out of it every time you turn on a pan.",
    titleAr: 'تحمير بثقة: تفاعل ميلارد',
    blurbAr: 'تشرح «أمريكاز تيست كيتشن» أهم تفاعل في الطبخ: لماذا يتحمّر الطعام، وكيف يصير طعمه، وكيف تستفيد منه إلى أقصى حد كلما أشعلت تحت المقلاة.',
    videoId: 'hv06fg5oElI',
  },
  {
    id: 'ragusea-steak',
    title: 'How Adam Really Cooks Steak',
    channel: 'Adam Ragusea',
    year: 2020,
    runtime: '12 min',
    category: 'science',
    region: 'Worldwide',
    blurb:
      "The food scientist explains what he actually does at home, not what makes a tidy demo: dry brine, lower heat, fat rotation, and why resting is sometimes overrated.",
    titleAr: 'كيف يطبخ آدم الستيك فعلاً',
    blurbAr: 'عالم الأغذية يشرح ما يفعله حقاً في بيته، لا ما يبدو مرتباً في العرض: التمليح الجاف، ونار أخف، وتقليب القطعة على دهنها، ولماذا يُبالغ أحياناً في أهمية إراحة اللحم.',
    videoId: 'Wy6kZm-lC4g',
  },
  {
    id: 'ragusea-bread',
    title: 'Why Modern Sandwich Bread Is Different',
    channel: 'Adam Ragusea',
    year: 2020,
    runtime: '15 min',
    category: 'science',
    region: 'USA',
    blurb:
      "A food-history-meets-food-science investigation: why supermarket sandwich bread feels nothing like the bread Europe has eaten for two thousand years, and what that means for taste, nutrition, and the body.",
    titleAr: 'لماذا يختلف خبز التوست الحديث',
    blurbAr: 'تحقيق يجمع تاريخ الطعام وعلمه: لماذا لا يشبه خبز التوست في المتاجر الخبز الذي أكلته أوروبا منذ ألفي عام، وما أثر ذلك على الطعم والتغذية والجسم.',
    videoId: 'i3sP2jwG9jc',
  },

  // ===================== CULTURAL HERITAGE =====================
  {
    id: 'unesco-arabic-coffee',
    title: 'Arabic Coffee: A Symbol of Generosity',
    channel: 'UNESCO',
    year: 2015,
    runtime: '5 min',
    category: 'culture',
    region: 'Arabian Peninsula',
    blurb:
      "UNESCO's own film on the Intangible Cultural Heritage of Arabic coffee. From the green bean to the dallah pot to the protocol of who is served first, all in five minutes.",
    titleAr: 'القهوة العربية: رمز الكرم',
    blurbAr: 'فيلم من إنتاج اليونسكو نفسها عن القهوة العربية بوصفها تراثاً ثقافياً غير مادي. من الحبة الخضراء إلى الدلة إلى أصول تقديمها ومن يُبدأ به، كل ذلك في خمس دقائق.',
    videoId: 'cf4u5UavkKQ',
    featured: true,
  },
  {
    id: 'pbs-mansaf',
    title: 'Mansaf: A Jordanian and Palestinian Dish',
    series: 'The Grocery List Show',
    channel: 'Independent Lens (PBS)',
    year: 2023,
    runtime: '10 min',
    category: 'culture',
    region: 'Jordan and Palestine',
    blurb:
      "PBS examines Mansaf as a Jordanian and Palestinian heritage dish: the jameed, the lamb, the shrak bread, and what eating from a single communal platter has meant for centuries.",
    titleAr: 'المنسف: طبق أردني وفلسطيني',
    blurbAr: 'تتناول شبكة بي بي إس المنسف بوصفه طبقاً تراثياً أردنياً وفلسطينياً: الجميد، ولحم الخروف، وخبز الشراك، وما عناه الأكل من سدر واحد مشترك على مدى قرون.',
    videoId: 'TveRFxYLA5Q',
  },
  {
    id: 'dw-olive-oil',
    title: 'Why Olive Oil Is Being Security Tagged',
    channel: 'DW Documentary',
    year: 2024,
    runtime: '42 min',
    category: 'culture',
    region: 'Mediterranean',
    blurb:
      "A long-form DW Documentary on the global olive oil crisis: drought, fraud, theft, and what it means when bottles of Italian extra virgin start being locked behind security tags in supermarkets.",
    titleAr: 'لماذا توضع أجهزة الحماية من السرقة على زيت الزيتون',
    blurbAr: 'فيلم وثائقي مطوّل من دويتشه فيله عن أزمة زيت الزيتون العالمية: الجفاف والغش والسرقة، وما معنى أن تُقفل عبوات الزيت الإيطالي البكر الممتاز بأجهزة الحماية في المتاجر.',
    videoId: 'ziKDHQxAiLg',
  },
  {
    id: 'pasta-grannies',
    title: '104-Year-Old Nonna Makes Tagliatelle',
    channel: 'Pasta Grannies',
    year: 2019,
    runtime: '6 min',
    category: 'culture',
    region: 'Emilia-Romagna, Italy',
    blurb:
      "Vicki Bennison's series visits Italian grandmothers and films them making pasta exactly as their mothers and grandmothers did. This episode: a 104-year-old nonna rolling tagliatelle by hand.",
    titleAr: 'جدة عمرها 104 أعوام تصنع التالياتيلي',
    blurbAr: 'تزور سلسلة فيكي بينيسون الجدات الإيطاليات وتصورهن وهن يصنعن المعكرونة كما صنعتها أمهاتهن وجداتهن تماماً. في هذه الحلقة: جدة عمرها 104 أعوام تفرد التالياتيلي بيدها.',
    videoId: 'L1KSSc5IU84',
  },
  {
    id: 'dw-baguette',
    title: 'Why The French Eat 30 Million Baguettes A Day',
    series: 'Food Secrets',
    channel: 'DW Food',
    year: 2023,
    runtime: '15 min',
    category: 'culture',
    region: 'France',
    blurb:
      "DW Food unpacks the daily ritual of the French baguette: the 1993 bread decree, the artisan boulangers, the four ingredients, and the protected method that defines a real baguette de tradition.",
    titleAr: 'لماذا يأكل الفرنسيون 30 مليون خبزة باغيت يومياً',
    blurbAr: 'تكشف دي دبليو فود أسرار الطقس اليومي للباغيت الفرنسي: مرسوم الخبز لعام 1993، والخبازون الحرفيون، والمكونات الأربعة، والطريقة المحمية التي تحدد الباغيت التقليدي الحقيقي.',
    videoId: 'KURH-UeAN8A',
  },
  {
    id: 'insider-baguette',
    title: 'How French Baguettes Are Made in Paris',
    series: 'Regional Eats',
    channel: 'Insider Food',
    year: 2022,
    runtime: '14 min',
    category: 'culture',
    region: 'Paris, France',
    blurb:
      "Insider Food spends a night with a Paris boulanger, from the 3 a.m. mix through the proof, the slash, and the bake. The shape, the crackle, and the inside-the-loaf airy lattice explained.",
    titleAr: 'كيف يُصنع الباغيت الفرنسي في باريس',
    blurbAr: 'يقضي برنامج إنسايدر فود ليلة مع خباز باريسي، من العجن في الساعة 3 فجراً إلى التخمير والتشطيب والخبز. مع شرح الشكل والقرمشة والفراغات الهشة داخل الرغيف.',
    videoId: 'ffgZP-ZKKtI',
  },
  {
    id: 'pbs-franklin-brisket',
    title: 'Making The Perfect Brisket with Aaron Franklin',
    series: 'BBQ with Franklin',
    channel: 'PBS Food',
    year: 2014,
    runtime: '25 min',
    category: 'culture',
    region: 'Austin, Texas',
    blurb:
      "A full PBS episode with the most respected pitmaster in America. Aaron Franklin trims, seasons, smokes, and rests a brisket exactly the way his Austin barbecue joint serves four-hour-line customers.",
    titleAr: 'صنع البريسكت المثالي مع آرون فرانكلين',
    blurbAr: 'حلقة كاملة من بي بي إس مع أكثر أساتذة الشواء احتراماً في أمريكا. يشذّب آرون فرانكلين البريسكت ويتبّله ويدخّنه ويريحه تماماً كما يقدمه مطعمه في أوستن لزبائن يصطفون أربع ساعات.',
    videoId: 'nu4p3l6LuyI',
  },
  {
    id: 'metate-mole',
    title: 'Preserving a Cooking Tool Older Than Civilization',
    series: 'Still Standing',
    channel: 'Business Insider',
    year: 2023,
    runtime: '13 min',
    category: 'culture',
    region: 'Oaxaca, Mexico',
    blurb:
      "A Zapotec chef in Oaxaca is fighting to keep the metate alive, the volcanic stone grinder used to make mole. Business Insider profiles the man and the tool that has not changed in 8,000 years.",
    titleAr: 'حفظ أداة طبخ أقدم من الحضارة',
    blurbAr: 'طاهٍ من الزابوتيك في أواكساكا يناضل لإبقاء «الميتاتي» حياً، وهو حجر الرحى البركاني المستخدم في صنع المولي. يقدّم موقع بزنس إنسايدر الرجل وأداته التي لم تتغير منذ 8000 عام.',
    videoId: 'ajwxJrhBzx8',
  },
];

export function filmsForCategory(cat: FilmCategory): FoodFilm[] {
  return FOOD_FILMS.filter((f) => f.category === cat);
}

export const FEATURED_FILMS: FoodFilm[] = FOOD_FILMS.filter((f) => f.featured);
