/** The Arab kitchen beyond its dishes. Every pair is [English, Arabic]. */
export type Pair = [en: string, ar: string];

export const ARAB_REGIONS: { name: Pair; text: Pair; dishes: Pair }[] = [
  { name: ['Levant', 'بلاد الشام'], text: ['Lebanon, Syria, Palestine and Jordan: olive oil, lemon, thyme and sumac. Small plates first, then the main dish.', 'لبنان وسوريا وفلسطين والأردن: زيت زيتون وليمون وزعتر وسماق. المقبلات أولاً، ثم الطبق الرئيسي.'], dishes: ['Mansaf, maqluba, musakhan, kibbeh, tabbouleh, manakish', 'منسف، مقلوبة، مسخن، كبة، تبولة، مناقيش'] },
  { name: ['Egypt', 'مصر'], text: ['The kitchen of the Nile valley: beans, lentils, rice and greens, cheap and filling.', 'مطبخ وادي النيل: فول وعدس وأرز وخضار ورقية، طعام رخيص ومشبع.'], dishes: ['Koshari, ful medames, molokhia, mahshi, hawawshi', 'كشري، فول مدمس، ملوخية، محشي، حواوشي'] },
  { name: ['Maghreb', 'المغرب العربي'], text: ['Morocco, Algeria, Tunisia and Libya: slow tagines, hot harissa, and couscous on Friday.', 'المغرب والجزائر وتونس وليبيا: طواجن على نار هادئة، وهريسة حارة، وكسكس يوم الجمعة.'], dishes: ['Couscous, tagine, harira, brik, pastilla, shakshuka', 'كسكس، طاجين، حريرة، بريك، بسطيلة، شكشوكة'] },
  { name: ['Gulf', 'الخليج'], text: ['Rice cooked in spiced stock with lamb, chicken or fish, and dried lime for sourness.', 'أرز يُطبخ في مرق متبّل مع اللحم أو الدجاج أو السمك، واللومي لنكهة الحموضة.'], dishes: ['Kabsa, machboos, harees, madrouba, luqaimat', 'كبسة، مجبوس، هريس، مضروبة، لقيمات'] },
  { name: ['Iraq', 'العراق'], text: ['Slow lamb, stuffed vegetables, and river fish grilled beside a wood fire.', 'لحم على نار هادئة، وخضار محشية، وسمك نهري يُشوى إلى جانب نار الحطب.'], dishes: ['Masgouf, tashreeb, quzi, dolma, kubba', 'مسكوف، تشريب، قوزي، دولمة، كبة'] },
  { name: ['Yemen', 'اليمن'], text: ['Meat cooked in a tandoor pit, stews topped with whipped fenugreek, and hawaij spice.', 'لحم يُطبخ في التنور، ومرق تعلوه الحلبة المخفوقة، وبهار الحوائج.'], dishes: ['Mandi, saltah, zurbian, bint al-sahn', 'مندي، سلتة، زربيان، بنت الصحن'] },
  { name: ['Sudan', 'السودان'], text: ['Thin sorghum bread, peanut and okra stews, and cold hibiscus.', 'خبز رقيق من الذرة الرفيعة، ومرق بالفول السوداني والبامية، وكركديه بارد.'], dishes: ['Kisra, asida, mullah, gurasa', 'كسرة، عصيدة، ملاح، قراصة'] },
];

export const ARAB_SPICES: { name: Pair; text: Pair; use: Pair }[] = [
  { name: ["Za'atar", 'الزعتر'], text: ['Dried thyme with sumac, sesame and salt.', 'زعتر مجفف مع السماق والسمسم والملح.'], use: ['With olive oil on bread, over labneh, on roasted vegetables.', 'مع زيت الزيتون على الخبز، وفوق اللبنة، وعلى الخضار المشوية.'] },
  { name: ['Sumac', 'السماق'], text: ['Ground dried berries. Red and sour, not hot.', 'ثمار مجففة مطحونة. لونها أحمر وطعمها حامض، وليست حارة.'], use: ['Musakhan, fattoush, grilled meat.', 'المسخن والفتوش واللحم المشوي.'] },
  { name: ['Baharat', 'البهارات المشكلة'], text: ['A mix built on black pepper and allspice. Every family has its own.', 'خلطة أساسها الفلفل الأسود والبهار الحلو، ولكل بيت خلطته.'], use: ['Minced meat, kibbeh, spiced rice.', 'اللحم المفروم والكبة والأرز المتبّل.'] },
  { name: ['Ras el hanout', 'رأس الحانوت'], text: ['The best of the spice shop in one Moroccan mix, often more than ten spices.', 'خيرة ما عند العطار في خلطة مغربية واحدة، كثيراً ما تزيد على عشرة بهارات.'], use: ['Tagines, lamb, couscous.', 'الطواجن واللحم والكسكس.'] },
  { name: ['Harissa', 'الهريسة الحارة'], text: ['A paste of dried chilli, garlic, caraway, coriander and olive oil.', 'معجون من الفلفل الحار المجفف والثوم والكراوية والكزبرة وزيت الزيتون.'], use: ['Shakshuka, lablabi, grilled fish.', 'الشكشوكة واللبلابي والسمك المشوي.'] },
  { name: ['Loomi', 'اللومي'], text: ['Whole dried limes, sour with a light smokiness. Pierce them before adding.', 'ليمون مجفف كامل، حامض مع لمسة دخان. اثقبه قبل إضافته.'], use: ['Kabsa, machboos, Iraqi stews.', 'الكبسة والمجبوس والمرق العراقي.'] },
  { name: ['Hawaij', 'الحوائج'], text: ['A Yemeni mix coloured by turmeric, with cumin, black pepper and cardamom.', 'خلطة يمنية يصبغها الكركم، مع الكمون والفلفل الأسود والهيل.'], use: ['Soups and stews. A second mix goes in coffee.', 'الشوربات والمرق، وللقهوة خلطة أخرى خاصة بها.'] },
  { name: ['Dukkah', 'الدقة'], text: ['Toasted nuts, sesame, coriander and cumin, roughly crushed.', 'مكسرات وسمسم وكزبرة وكمون، محمصة ومجروشة.'], use: ['With bread and olive oil, over eggs.', 'مع الخبز وزيت الزيتون، وفوق البيض.'] },
  { name: ['Mahleb', 'المحلب'], text: ['Ground kernels of a wild cherry, with a light almond taste.', 'لب نوى الكرز البري مطحوناً، بطعم خفيف يشبه اللوز.'], use: ["Ma'amoul, kaak and sweet breads.", 'المعمول والكعك والخبز الحلو.'] },
];

export const HERITAGE_NOTES: { title: Pair; text: Pair }[] = [
  { title: ['A cookbook from the tenth century', 'كتاب طبخ من القرن العاشر'], text: ['Ibn Sayyar al-Warraq wrote his Kitab al-Tabikh in Baghdad. It is among the oldest Arabic cookbooks that survive.', 'ألّف ابن سيار الوراق كتاب الطبيخ في بغداد، وهو من أقدم كتب الطبخ العربية التي وصلت إلينا.'] },
  { title: ['Dishes on the UNESCO list', 'أطباق على قائمة اليونسكو'], text: ['Jordanian mansaf, couscous of the Maghreb, Tunisian harissa and Arabic coffee are all recognised as intangible heritage.', 'المنسف الأردني، وكسكس المغرب العربي، والهريسة التونسية، والقهوة العربية، كلها مسجلة ضمن التراث غير المادي.'] },
  { title: ['Coffee began in Yemen', 'القهوة بدأت من اليمن'], text: ['The earliest clear accounts of coffee drinking come from Yemen in the fifteenth century, where it kept worshippers awake at night.', 'أقدم الأخبار الواضحة عن شرب القهوة جاءت من اليمن في القرن الخامس عشر، وكانت تعين المتعبدين على السهر.'] },
  { title: ['Bread is not thrown away', 'الخبز لا يُرمى'], text: ['Yesterday\'s bread becomes fatteh, fattoush or tharid.', 'خبز الأمس يصير فتة أو فتوشاً أو ثريداً.'] },
];

const archive = (id: string) => `https://archive.org/details/${id}`;
/** Titles, authors and years as recorded by the Internet Archive. */
export const ARAB_COOKBOOKS: { title: string; author: string; year: number; url: string }[] = [
  { title: 'Arabian Flavours', author: 'Salah Jamal', year: 2003, url: archive('arabianflavoursr0000jama') },
  { title: 'Damascus: Taste of a City', author: 'Marie Fadel', year: 2005, url: archive('damascustasteofc0000mari') },
  { title: 'Under the Shade of Olive Trees', author: 'Nadia Zerouali', year: 2014, url: archive('undershadeofoliv0000zero') },
  { title: 'A Taste of Arabia', author: 'Jessie Kirkness Parker', year: 2010, url: archive('tasteofarabia0000park') },
  { title: 'The Arabian Nights Cookbook', author: 'Habeeb Salloum', year: 2010, url: archive('arabiannightscoo0000sall') },
  { title: 'Cardamom and Lime: Recipes from the Arabian Gulf', author: 'Sarah Al-Hamad', year: 2008, url: archive('cardamomlimereci0000alha_o0v5') },
  { title: 'Complete Arab Cookery', author: 'Arto der Haroutunian', year: 1982, url: archive('completearabcook0000haro') },
  { title: 'Arabian Delights', author: 'Amy Riolo', year: 2008, url: archive('arabiandelightsr0000riol') },
  { title: 'Modern Flavors of Arabia', author: 'Suzanne Husseini', year: 2012, url: archive('modernflavorsofa0000huss') },
];

export const ARAB_CHANNELS: { name: Pair; text: Pair; url: string }[] = [
  { name: ['Manal Alalem', 'منال العالم'], text: ['One of the best known Arab television cooks.', 'من أشهر طباخات التلفزيون العربي.'], url: 'https://www.youtube.com/@manalalalem' },
  { name: ['Fatafeat', 'فتافيت'], text: ['The Arab food television channel.', 'قناة الطبخ التلفزيونية العربية.'], url: 'https://www.youtube.com/@fatafeat' },
  { name: ['Oum Walid', 'أم وليد'], text: ['Easy recipes with exact amounts, from Algeria.', 'وصفات سهلة بمقادير مضبوطة، من الجزائر.'], url: 'https://www.youtube.com/@OumWalidcuisine' },
  { name: ['Samira TV', 'سميرة تي في'], text: ['Algerian television channel for the home kitchen.', 'قناة تلفزيونية جزائرية لمطبخ البيت.'], url: 'https://www.youtube.com/@SamiraTvPrincipale' },
  { name: ['Sham Alaseel', 'شام الأصيل'], text: ['Syrian home cooking.', 'طبخ بيتي سوري.'], url: 'https://www.youtube.com/@shamelasil' },
  { name: ['Choumicha Chafay', 'شميشة الشافعي'], text: ['The Moroccan kitchen.', 'المطبخ المغربي.'], url: 'https://www.youtube.com/@Choumicha' },
  { name: ['Sayidaty Kitchen', 'مطبخ سيدتي'], text: ['A large archive of tested recipes.', 'أرشيف كبير من الوصفات المتنوعة.'], url: 'https://www.youtube.com/@Sayidatykitchen' },
  { name: ['Middle Eats', 'ميدل إيتس'], text: ['Middle Eastern dishes, explained in English.', 'أطباق المنطقة مشروحة بالإنجليزية.'], url: 'https://www.youtube.com/@MiddleEats' },
  { name: ['The Golden Balance', 'ذا غولدن بالانس'], text: ['Palestinian and Ramadan dishes, in English.', 'أطباق فلسطينية ورمضانية، بالإنجليزية.'], url: 'https://www.youtube.com/@thegoldenbalance' },
];
