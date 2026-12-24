/**
 * World Markets Atlas. A curated tour of 26 of the world's most famous food
 * markets. Each entry has a verified YouTube video tour from a travel-food
 * channel, the market's founding year, its signature foods, and a short
 * history. Photos come from the YouTube tour thumbnail; the video itself
 * acts as the cinematic walkthrough.
 */

export type MarketRegion = 'middle-east' | 'europe' | 'asia' | 'americas' | 'africa';

export interface FoodMarket {
  id: string;
  name: string;
  nameLocal?: string;
  city: string;
  country: string;
  region: MarketRegion;
  yearFounded?: number;
  marketType: string;
  signatureFoods: string[];
  history: string;
  blurb: string;
  videoId: string;
  channel: string;
  featured?: boolean;
  marketTypeAr?: string;
  signatureFoodsAr?: string[];
  historyAr?: string;
  blurbAr?: string;
}

export const MARKET_REGIONS: { id: MarketRegion; name: string; tagline: string }[] = [
  { id: 'middle-east', name: 'Middle East', tagline: 'Spice routes and old caravan stops.' },
  { id: 'europe', name: 'Europe', tagline: 'Iron-and-glass cathedrals to food.' },
  { id: 'asia', name: 'Asia', tagline: 'Fish before dawn, noodles at midnight.' },
  { id: 'africa', name: 'Africa', tagline: 'Open-air kitchens at the edge of the desert.' },
  { id: 'americas', name: 'Americas', tagline: 'Mountains of corn, tomato, and ice.' },
];

export const WORLD_MARKETS: FoodMarket[] = [
  // ===================== MIDDLE EAST =====================
  {
    id: 'khan-el-khalili',
    name: 'Khan El-Khalili',
    nameLocal: 'خان الخليلي',
    city: 'Cairo',
    country: 'Egypt',
    region: 'middle-east',
    yearFounded: 1382,
    marketType: 'Bazaar and spice market',
    signatureFoods: ['Egyptian sweets', 'Turkish coffee', 'Spices and incense', 'Koshari', 'Hawawshi'],
    history:
      "Built in the 14th century by the Mamluk emir Jaharkas al-Khalili, the bazaar has been Cairo's commercial heart for over 600 years. Naguib Mahfouz set his Nobel-winning trilogy in its alleys. El Fishawy café inside the bazaar has poured coffee continuously since 1773.",
    blurb:
      "Cairo's grand bazaar, 640 years old and still trading in spices, brass, gold, and the city's best Turkish coffee. Lose an afternoon in the lanes between Al-Hussein Square and Al-Azhar.",
    marketTypeAr: 'سوق البازار والتوابل',
    signatureFoodsAr: [
      'الحلويات المصرية',
      'القهوة التركية',
      'التوابل والبخور',
      'الكشري',
      'الحواوشي',
    ],
    historyAr: 'بناه الأمير المملوكي جهاركس الخليلي في القرن 14، وظل القلب التجاري للقاهرة أكثر من 600 عام. دارت أحداث ثلاثية نجيب محفوظ، الحائز على نوبل، في أزقته. ومقهى الفيشاوي داخل السوق يقدم القهوة دون انقطاع منذ 1773.',
    blurbAr: 'سوق القاهرة الكبير، عمره 640 عاماً وما يزال يتاجر بالتوابل والنحاس والذهب وأفضل قهوة تركية في المدينة. اقضِ عصراً كاملاً في أزقته بين ميدان الحسين والأزهر.',
    videoId: 'YVYDz_coSfY',
    channel: 'Prowalk Tours',
    featured: true,
  },
  {
    id: 'souk-hamidiya',
    name: 'Souk al-Hamidiya',
    nameLocal: 'سوق الحميدية',
    city: 'Damascus',
    country: 'Syria',
    region: 'middle-east',
    yearFounded: 1780,
    marketType: 'Covered souk and spice market',
    signatureFoods: ['Bakdash ice cream', 'Pistachios', 'Levantine spice blends', 'Rose and orange blossom water', 'Halawat el-jibn'],
    history:
      "Damascus's main covered market runs from the Citadel to the Umayyad Mosque under a corrugated iron roof full of bullet holes from 1925. Bakdash, the ice cream shop at the entrance, has been pounding pistachio mastic ice cream since 1885.",
    blurb:
      "The covered spine of the old city. Walk it once and you cross 12 centuries of trade. The smell of cumin, rose water, and Damascene soap is older than most countries.",
    marketTypeAr: 'سوق مسقوف وسوق للتوابل',
    signatureFoodsAr: [
      'بوظة بكداش',
      'الفستق الحلبي',
      'خلطات البهارات الشامية',
      'ماء الورد وماء الزهر',
      'حلاوة الجبن',
    ],
    historyAr: 'يمتد سوق دمشق المسقوف الرئيسي من القلعة إلى الجامع الأموي تحت سقف من الصاج المموج تملؤه ثقوب رصاص تعود إلى عام 1925. ومحل بوظة بكداش عند المدخل يدق البوظة بالمستكة والفستق منذ 1885.',
    blurbAr: 'العمود الفقري المسقوف للمدينة القديمة. امشِ فيه مرة واحدة فتعبر 12 قرناً من التجارة. رائحة الكمون وماء الورد والصابون الدمشقي أقدم من معظم الدول.',
    videoId: 'Q_Xu_0qMUts',
    channel: 'Arab Diaries',
  },
  {
    id: 'souq-waqif',
    name: 'Souq Waqif',
    nameLocal: 'سوق واقف',
    city: 'Doha',
    country: 'Qatar',
    region: 'middle-east',
    yearFounded: 1800,
    marketType: 'Restored Bedouin market and food hub',
    signatureFoods: ['Gulf machbous', 'Karak chai', 'Saffron desserts', 'Grilled lamb', 'Yemeni mandi'],
    history:
      "Doha's standing market was where Bedouins sold livestock and traders dealt in pearls and gold. Faithfully restored in 2006 using traditional mud and palm-frond techniques, it is now the heart of Qatari night-time culture.",
    blurb:
      "Falconers in robes, Yemeni stews bubbling in copper pots, traditional dhows docked just beyond. Come after sunset when the heat breaks and the souq comes alive.",
    marketTypeAr: 'سوق بدوي مرمّم ومركز للطعام',
    signatureFoodsAr: [
      'المجبوس الخليجي',
      'شاي كرك',
      'حلويات الزعفران',
      'لحم خروف مشوي',
      'المندي اليمني',
    ],
    historyAr: 'كان سوق واقف في الدوحة المكان الذي يبيع فيه البدو مواشيهم ويتاجر فيه التجار باللؤلؤ والذهب. رُمّم بأمانة عام 2006 بأساليب الطين وسعف النخيل التقليدية، وصار اليوم قلب الحياة الليلية القطرية.',
    blurbAr: 'صقّارون بالعباءات، ويخنات يمنية تغلي في قدور النحاس، ومراكب الداو التقليدية راسية على مقربة. تعال بعد الغروب حين تنكسر الحرارة وتدب الحياة في السوق.',
    videoId: 'x_KlO3DQ9VA',
    channel: 'Walking OZ',
  },
  {
    id: 'dubai-spice-souk',
    name: 'Dubai Spice Souk',
    nameLocal: 'سوق التوابل',
    city: 'Dubai',
    country: 'UAE',
    region: 'middle-east',
    yearFounded: 1950,
    marketType: 'Spice market on the Creek',
    signatureFoods: ['Saffron', 'Cardamom', 'Loomi (dried lime)', 'Frankincense', 'Rose petals'],
    history:
      "Tucked into the narrow lanes of Deira beside the Dubai Creek, the spice souk has served abra-ferry shoppers since the 1950s. Step inside and the air is yellow with saffron and turmeric dust.",
    blurb:
      "Walk between burlap sacks of every spice you have ever read about and many you have not. The shopkeepers will brew you cardamom coffee while you bargain.",
    marketTypeAr: 'سوق التوابل على خور دبي',
    signatureFoodsAr: [
      'الزعفران',
      'الهيل',
      'اللومي (الليمون المجفف)',
      'اللبان',
      'بتلات الورد',
    ],
    historyAr: 'في أزقة ديرة الضيقة على ضفاف خور دبي، يستقبل سوق التوابل ركاب العبرة منذ خمسينيات القرن العشرين. ادخله فترى الهواء أصفر بغبار الزعفران والكركم.',
    blurbAr: 'تجوّل بين أكياس الخيش التي تحوي كل توابل قرأت عنها يوماً وكثيراً مما لم تقرأ عنه. وسيحضّر لك أصحاب المحال قهوة بالهيل وأنت تساومهم.',
    videoId: 'FNxxgIHD65U',
    channel: 'WANDERER',
  },
  {
    id: 'souk-al-balad-amman',
    name: 'Souk al-Balad',
    nameLocal: 'سوق البلد',
    city: 'Amman',
    country: 'Jordan',
    region: 'middle-east',
    yearFounded: 1920,
    marketType: 'Downtown vegetable and street food market',
    signatureFoods: ['Hashem falafel', 'Habibah kunafa', 'Foul medames', 'Mansaf', 'Knafeh Arabieh'],
    history:
      "Spread around Roman amphitheater hill in downtown Amman, the Balad market grew with the city in the 1920s. Hashem, the falafel and foul institution that has fed the royal family since 1956, sits at one end of it.",
    blurb:
      "Amman at street level. Heaps of mountain za'atar, pickled wild cucumber, vine leaves rolled by women who have done it for 50 years.",
    marketTypeAr: 'سوق الخضار وطعام الشارع في وسط البلد',
    signatureFoodsAr: [
      'فلافل هاشم',
      'كنافة حبيبة',
      'الفول المدمس',
      'المنسف',
      'كنافة عربية',
    ],
    historyAr: 'يمتد سوق البلد حول جبل المدرج الروماني في وسط عمّان، وقد كبر مع المدينة في عشرينيات القرن العشرين. وعلى أحد طرفيه مطعم هاشم، مؤسسة الفلافل والفول التي تطعم العائلة المالكة منذ 1956.',
    blurbAr: 'عمّان كما تراها من الشارع. أكوام من الزعتر الجبلي والمقتي المخلل، وورق عنب تلفّه نساء يمارسن ذلك منذ 50 عاماً.',
    videoId: 'eQi6WJvAqdc',
    channel: 'QueenPad',
  },
  {
    id: 'istanbul-grand-bazaar',
    name: 'Grand Bazaar',
    nameLocal: 'Kapalıçarşı',
    city: 'Istanbul',
    country: 'Türkiye',
    region: 'middle-east',
    yearFounded: 1461,
    marketType: 'Covered bazaar',
    signatureFoods: ['Turkish delight', 'Baklava', 'Apple tea', 'Köfte', 'Roasted chestnuts'],
    history:
      "Constructed by Mehmed the Conqueror immediately after the fall of Constantinople, the Grand Bazaar is one of the oldest and largest covered markets in the world: 61 streets, 4,000 shops, and 250,000 visitors a day. The structure barely changed in 500 years.",
    blurb:
      "Sixty-one streets of jewelers, carpets, antiques, and food. The kebab joints around the perimeter are some of Istanbul's oldest.",
    marketTypeAr: 'سوق مسقوف',
    signatureFoodsAr: [
      'الحلقوم التركي',
      'البقلاوة',
      'شاي التفاح',
      'الكفتة التركية',
      'الكستناء المشوية',
    ],
    historyAr: 'أنشأه السلطان محمد الفاتح فور فتح القسطنطينية، والبازار الكبير من أقدم الأسواق المسقوفة وأكبرها في العالم: 61 شارعاً، وأربعة آلاف محل، و250 ألف زائر يومياً. ولم يكد بناؤه يتغير منذ 500 عام.',
    blurbAr: 'واحد وستون شارعاً من محال المجوهرات والسجاد والتحف والطعام. ومطاعم الكباب على أطرافه من أقدم ما في إسطنبول.',
    videoId: 'stQCrJUx6-4',
    channel: 'Mark Wiens Abroad',
  },
  {
    id: 'istanbul-spice-bazaar',
    name: 'Spice Bazaar',
    nameLocal: 'Mısır Çarşısı',
    city: 'Istanbul',
    country: 'Türkiye',
    region: 'middle-east',
    yearFounded: 1664,
    marketType: 'Spice bazaar (Egyptian market)',
    signatureFoods: ['Saffron', 'Sumac', 'Pomegranate molasses', 'Turkish coffee', 'Lokum (Turkish delight)'],
    history:
      "Built in 1664 with revenues from Cairo, the Mısır Çarşısı (Egyptian Bazaar) has been Istanbul's spice trading hub for 360 years. The L-shaped covered hall connects the Yeni Cami mosque to the Golden Horn.",
    blurb:
      "Smaller and more focused than the Grand Bazaar. Come here for the spice you've been reading about but couldn't find at home.",
    marketTypeAr: 'سوق التوابل (السوق المصري)',
    signatureFoodsAr: [
      'الزعفران',
      'السماق',
      'دبس الرمان',
      'القهوة التركية',
      'اللوكوم (الحلقوم التركي)',
    ],
    historyAr: 'بُني عام 1664 من عائدات القاهرة، و«مصر تشارشيسي» (السوق المصري) مركز تجارة التوابل في إسطنبول منذ 360 عاماً. قاعته المسقوفة على شكل حرف الزاوية القائمة تصل جامع يني بالقرن الذهبي.',
    blurbAr: 'أصغر من البازار الكبير وأكثر تخصصاً. تعال إليه بحثاً عن التوابل التي قرأت عنها ولم تجدها في بلدك.',
    videoId: 'dF7IHkrt3H0',
    channel: 'Travels With My Friend',
  },
  {
    id: 'isfahan-bazaar',
    name: 'Grand Bazaar of Isfahan',
    nameLocal: 'بازار اصفهان',
    city: 'Isfahan',
    country: 'Iran',
    region: 'middle-east',
    yearFounded: 1611,
    marketType: 'Historic covered bazaar',
    signatureFoods: ['Saffron rice', 'Gaz (Persian nougat)', 'Sohan', 'Faloodeh', 'Beryani'],
    history:
      "Built under Shah Abbas the Great as part of his planned royal capital, the bazaar is a 2 km vaulted brick masterpiece linking the Naqsh-e Jahan square to the Friday mosque. The skylit domes diffuse the desert sun.",
    blurb:
      "One of the oldest and most beautiful covered bazaars on earth. The light through the brick skylights is reason enough to visit.",
    marketTypeAr: 'سوق مسقوف تاريخي',
    signatureFoodsAr: [
      'أرز بالزعفران',
      'الكَز (النوغا الفارسية)',
      'السوهان',
      'الفالوده',
      'البرياني الأصفهاني',
    ],
    historyAr: 'بُني في عهد الشاه عباس الكبير ضمن عاصمته الملكية المخططة، وهو تحفة من الطوب المعقود بطول 2 كم تصل ساحة نقش جهان بالمسجد الجامع. وتنشر قبابه ذات الفتحات ضوء شمس الصحراء برفق.',
    blurbAr: 'من أقدم الأسواق المسقوفة وأجملها على وجه الأرض. يكفي الضوء المنساب من فتحات القباب المبنية بالطوب سبباً لزيارته.',
    videoId: 'h2jiDIePCLI',
    channel: 'to.persis',
  },

  // ===================== EUROPE =====================
  {
    id: 'la-boqueria',
    name: 'Mercat de la Boqueria',
    nameLocal: 'La Boquería',
    city: 'Barcelona',
    country: 'Spain',
    region: 'europe',
    yearFounded: 1840,
    marketType: 'Covered fresh market',
    signatureFoods: [ 'Anchoas', 'Fresh fruit juices', 'Tortilla española', 'Mar i muntanya tapas'],
    history:
      "Officially opened in 1840, the Boquería sits halfway down La Rambla and has been Barcelona's central food market for almost two centuries. The iron canopy roof went up in 1914 and the lantern-lit interior is one of the most photographed market spaces in Europe.",
    blurb:
      "The market that defines a Mediterranean food market. Get there before 10 a.m. for the chef shoppers and the freshest seafood.",
    marketTypeAr: 'سوق طازج مسقوف',
    signatureFoodsAr: [
      'الأنشوفة',
      'عصائر الفاكهة الطازجة',
      'عجّة البطاطا الإسبانية',
      'مقبلات تاباس من البر والبحر',
    ],
    historyAr: 'افتُتح رسمياً عام 1840، ويقع سوق لا بوكيريا في منتصف شارع لا رامبلا، وهو سوق الطعام المركزي في برشلونة منذ قرابة قرنين. ارتفع سقفه الحديدي عام 1914، وداخله المضاء بالفوانيس من أكثر أسواق أوروبا تصويراً.',
    blurbAr: 'السوق الذي يُعرّف معنى سوق الطعام المتوسطي. اذهب قبل الساعة 10 صباحاً لترى الطهاة يتسوقون ولتظفر بأطزج المأكولات البحرية.',
    videoId: 'F9XfTMm2CyM',
    channel: 'Mark Wiens',
    featured: true,
  },
  {
    id: 'mercado-san-miguel',
    name: 'Mercado de San Miguel',
    city: 'Madrid',
    country: 'Spain',
    region: 'europe',
    yearFounded: 1916,
    marketType: 'Gastronomic market',
    signatureFoods: [ 'Manchego cheese', 'Croquetas', 'Galician oysters'],
    history:
      "An iron-and-glass beauty in the old town, San Miguel was the last covered market built in Madrid. Restored in 2009 as a gourmet hall, every counter is a small specialty: one for ham, one for oysters, one for Iberian charcuterie.",
    blurb:
      "Less a market, more an indoor food court of the highest order. Order a vermouth and small plates from three or four counters.",
    marketTypeAr: 'سوق الذوّاقة',
    signatureFoodsAr: [
      'جبن المانشيغو',
      'الكروكيت',
      'المحار الغاليسي',
    ],
    historyAr: 'تحفة من الحديد والزجاج في المدينة القديمة، وسان ميغيل آخر سوق مسقوف بُني في مدريد. رُمّم عام 2009 ليكون قاعة للذوّاقة، وكل كاونتر فيه متخصص بصنف: واحد للحم المقدد، وآخر للمحار، وآخر للحوم الإيبيرية المقددة.',
    blurbAr: 'هو ساحة طعام داخلية من أرقى طراز أكثر منه سوقاً. اطلب أطباقاً صغيرة من ثلاثة أو أربعة أقسام.',
    videoId: 'bQIGoYaFbvM',
    channel: 'Spain Revealed',
  },
  {
    id: 'mercado-central-valencia',
    name: 'Mercado Central',
    city: 'Valencia',
    country: 'Spain',
    region: 'europe',
    yearFounded: 1928,
    marketType: 'Modernist covered fresh market',
    signatureFoods: ['Saffron', 'Bomba rice for paella', 'Tiger nuts (chufa) for horchata', 'Anchoas', 'Naranjas valencianas'],
    history:
      "One of the largest fresh food markets in Europe. The Modernista building has 1,200 stalls under a soaring iron and stained-glass dome, finished in 1928 after 14 years of construction.",
    blurb:
      "The shopping basket of Valencia and the source of every authentic paella in the city. Beautiful enough to be a cathedral.",
    marketTypeAr: 'سوق طازج مسقوف بطراز الحداثة',
    signatureFoodsAr: [
      'الزعفران',
      'أرز بومبا للبايلا',
      'حب العزيز (تشوفا) لشراب الأورتشاتا',
      'الأنشوفة',
      'برتقال بلنسية',
    ],
    historyAr: 'من أكبر أسواق الطعام الطازج في أوروبا. يضم المبنى ذو طراز الحداثة ألفاً ومئتي كشك تحت قبة شاهقة من الحديد والزجاج الملون، واكتمل عام 1928 بعد 14 عاماً من البناء.',
    blurbAr: 'سلة تسوق بلنسية ومصدر كل بايلا أصيلة في المدينة. جماله يليق بكاتدرائية.',
    videoId: '6C-aACB1Gs4',
    channel: 'Simplify Abroad',
  },
  {
    id: 'borough-market',
    name: 'Borough Market',
    city: 'London',
    country: 'UK',
    region: 'europe',
    yearFounded: 1014,
    marketType: 'Wholesale and retail food market',
    signatureFoods: ['Bristol scotch eggs', 'Salt beef bagels', 'Neals Yard cheese', 'Bread Ahead doughnuts'],
    history:
      "One of London's oldest markets, with sales records going back to the 11th century. The current Victorian iron structure dates from 1851. The market sits in the shadow of Southwark Cathedral.",
    blurb:
      "The oldest food market in London, a Saturday institution for serious eaters. Cheese, charcuterie, chocolate, and a sandwich queue every weekend.",
    marketTypeAr: 'سوق طعام بالجملة والتجزئة',
    signatureFoodsAr: [
      'بيض سكوتش من بريستول',
      'خبز البيغل باللحم المملح',
      'جبن نيلز يارد',
      'دونات بريد أهيد',
    ],
    historyAr: 'من أقدم أسواق لندن، وتعود سجلات البيع فيه إلى القرن 11. أما بناؤه الحديدي الفيكتوري الحالي فيرجع إلى عام 1851. ويقع السوق في ظل كاتدرائية ساذرك.',
    blurbAr: 'أقدم سوق طعام في لندن، ومحج عشاق الأكل كل سبت. جبن ولحوم مقددة وشوكولاتة، وطابور على الشطائر في كل عطلة نهاية أسبوع.',
    videoId: 'w3TuFQyaOTA',
    channel: 'Through My Lens',
  },
  {
    id: 'smithfield-market',
    name: 'Smithfield Market',
    city: 'London',
    country: 'UK',
    region: 'europe',
    yearFounded: 1133,
    marketType: 'Historic wholesale meat market',
    signatureFoods: ['Aged British beef', 'Lamb shoulders', 'Pheasant', 'Pies',],
    history:
      "The site has been a meat market since 1133. The current Victorian halls were designed by Sir Horace Jones in 1868. Smithfield is moving to Dagenham in 2028, ending nearly 900 years on the same ground.",
    blurb:
      "Britain's oldest meat market, working the same trade for 900 years. Walk past the carcasses at 5 a.m. before it closes its current site forever.",
    marketTypeAr: 'سوق لحوم تاريخي للبيع بالجملة',
    signatureFoodsAr: [
      'لحم بقر بريطاني معتّق',
      'أكتاف الخروف',
      'طائر التدرج',
      'الفطائر',
    ],
    historyAr: 'كان الموقع سوقاً للحوم منذ 1133. أما قاعاته الفيكتورية الحالية فصممها السير هوراس جونز عام 1868. وسينتقل سميثفيلد إلى داغنهام عام 2028، لينهي قرابة 900 عام في الأرض نفسها.',
    blurbAr: 'أقدم سوق لحوم في بريطانيا، يمارس التجارة نفسها منذ 900 عام. امشِ بين الذبائح المعلقة في الساعة 5 فجراً قبل أن يغلق موقعه الحالي إلى الأبد.',
    videoId: '27wZtC5dmHc',
    channel: 'Footways London',
  },
  {
    id: 'naschmarkt',
    name: 'Naschmarkt',
    city: 'Vienna',
    country: 'Austria',
    region: 'europe',
    yearFounded: 1780,
    marketType: 'Open-air food market',
    signatureFoods: ['Sachertorte', 'Sauerkraut', 'Wiener schnitzel', 'Strudel',],
    history:
      "Vienna's main open-air market for 240 years. The 1.5 km stretch along the Wienzeile started as a milk market and grew into the city's gastronomic spine.",
    blurb:
      "Half traditional Austrian, half international. Eat schnitzel and a bowl of pho at adjacent stalls.",
    marketTypeAr: 'سوق طعام في الهواء الطلق',
    signatureFoodsAr: [
      'كعكة ساخر',
      'مخلل الملفوف',
      'شنيتزل فيينا',
      'الشترودل',
    ],
    historyAr: 'سوق فيينا الرئيسي المكشوف منذ 240 عاماً. يمتد 1.5 كم على طول شارع فينتسايله، بدأ سوقاً للحليب ثم صار العمود الفقري للطعام في المدينة.',
    blurbAr: 'نصفه نمساوي تقليدي ونصفه عالمي. تناول الشنيتزل وطبقاً من الفو في كشكين متجاورين.',
    videoId: '75lFIeLatBU',
    channel: 'Travel Mike',
  },
  {
    id: 'marche-aligre',
    name: "Marché d'Aligre",
    city: 'Paris',
    country: 'France',
    region: 'europe',
    yearFounded: 1779,
    marketType: 'Open-air market and covered hall',
    signatureFoods: ['North African pastries', 'French cheese', 'Olives and tapenade', 'Whole rotisserie chicken',],
    history:
      "Established by royal decree in 1779 in the Bastille quarter. It is the only Paris market with a flea market in the middle, a long Parisian tradition where you bargain for vegetables and 18th-century silver in the same hour.",
    blurb:
      "The most local-feeling market left in central Paris. Skip the tourist hotspots and shop here on a Sunday morning instead.",
    marketTypeAr: 'سوق مكشوف وقاعة مسقوفة',
    signatureFoodsAr: [
      'معجنات شمال أفريقية',
      'الأجبان الفرنسية',
      'الزيتون ومعجون الزيتون',
      'دجاج كامل مشوي على السيخ',
    ],
    historyAr: 'أُنشئ بمرسوم ملكي عام 1779 في حي الباستيل. وهو السوق الوحيد في باريس الذي يتوسطه سوق للأغراض المستعملة، وهو تقليد باريسي عريق تساوم فيه على الخضار وعلى فضيات من القرن 18 في الساعة نفسها.',
    blurbAr: 'أكثر الأسواق الباقية في وسط باريس احتفاظاً بطابع أهل الحي. تجاوز المزارات السياحية وتسوّق هنا صباح الأحد.',
    videoId: 'O5vIpzIQeuE',
    channel: 'Jared Dillingham',
  },

  // ===================== ASIA =====================
  {
    id: 'tsukiji-outer',
    name: 'Tsukiji Outer Market',
    nameLocal: '築地場外市場',
    city: 'Tokyo',
    country: 'Japan',
    region: 'asia',
    yearFounded: 1935,
    marketType: 'Outer market for street food and retail',
    signatureFoods: ['Tamagoyaki', 'Uni', 'Tuna sushi', 'Grilled scallops', 'Daikon mochi'],
    history:
      "While the famous inner fish market moved to Toyosu in 2018, the outer market of Tsukiji stayed put. It is now a 400-stall food street built around the original 1935 location, with breakfast queues that start at 6 a.m.",
    blurb:
      "Tokyo's morning food temple. Come hungry and walk slowly between the tuna grill, the uni shop, and the sake bar at the corner.",
    marketTypeAr: 'السوق الخارجي لطعام الشارع والتجزئة',
    signatureFoodsAr: [
      'عجّة تاماغوياكي اليابانية',
      'قنفذ البحر (أوني)',
      'سوشي التونة',
      'إسكالوب بحري مشوي',
      'موتشي الفجل الأبيض',
    ],
    historyAr: 'انتقل سوق السمك الداخلي الشهير إلى تويوسو عام 2018، أما سوق تسوكيجي الخارجي فبقي مكانه. وهو اليوم شارع طعام يضم 400 كشك حول الموقع الأصلي المقام عام 1935، وتبدأ طوابير الفطور فيه الساعة 6 صباحاً.',
    blurbAr: 'معبد طعام الصباح في طوكيو. تعال جائعاً وامشِ على مهل بين شوّاية التونة ومحل قنفذ البحر.',
    videoId: '8M46ylcieeg',
    channel: 'Nick Gray',
  },
  {
    id: 'toyosu-fish-market',
    name: 'Toyosu Fish Market',
    nameLocal: '豊洲市場',
    city: 'Tokyo',
    country: 'Japan',
    region: 'asia',
    yearFounded: 2018,
    marketType: 'Wholesale fish market',
    signatureFoods: ['Bluefin tuna', 'Live shrimp', 'Sea urchin', 'Sashimi breakfast', 'Auction-grade fish'],
    history:
      "The replacement for Tsukiji's iconic tuna auction, now in a vast, modern facility on Tokyo Bay. The 5 a.m. tuna auction is the most famous fish auction on earth and one of the rare wholesale markets that welcomes the public.",
    blurb:
      "Wake up at 4 a.m. to watch the world's most expensive fish change hands. Sushi breakfast on the upper floor is part of the experience.",
    marketTypeAr: 'سوق السمك بالجملة',
    signatureFoodsAr: [
      'التونة زرقاء الزعانف',
      'الروبيان الحي',
      'قنفذ البحر',
      'فطور الساشيمي',
      'أسماك بجودة المزادات',
    ],
    historyAr: 'البديل عن مزاد التونة الشهير في تسوكيجي، وقد صار في منشأة ضخمة حديثة على خليج طوكيو. ومزاد التونة في الساعة 5 فجراً أشهر مزاد سمك على وجه الأرض، ومن أسواق الجملة النادرة التي ترحب بالزوار.',
    blurbAr: 'استيقظ الساعة 4 فجراً لترى أغلى سمك في العالم وهو ينتقل من يد إلى يد. وفطور السوشي في الطابق العلوي جزء من التجربة.',
    videoId: 'zwywpeMlpnc',
    channel: 'World Traveling Couple',
  },
  {
    id: 'chatuchak',
    name: 'Chatuchak Weekend Market',
    nameLocal: 'ตลาดนัดจตุจักร',
    city: 'Bangkok',
    country: 'Thailand',
    region: 'asia',
    yearFounded: 1942,
    marketType: 'Weekend open-air mega-market',
    signatureFoods: ['Khao soi', 'Coconut ice cream', 'Pad thai', 'Mango sticky rice', 'Grilled river prawns'],
    history:
      "The largest weekend market in the world. 200,000 visitors a weekend explore 15,000 stalls across 35 acres. Started as a flea market in the 1940s under Field Marshal Plaek Phibunsongkhram.",
    blurb:
      "Bangkok in concentrated form. Plan a route or get lost on purpose. Either works.",
    marketTypeAr: 'سوق ضخم مكشوف في عطلة نهاية الأسبوع',
    signatureFoodsAr: [
      'حساء الكاو سوي',
      'بوظة جوز الهند',
      'باد تاي',
      'الأرز اللزج بالمانجو',
      'روبيان النهر المشوي',
    ],
    historyAr: 'أكبر سوق لعطلة نهاية الأسبوع في العالم. يجوب 200 ألف زائر كل عطلة 15 ألف كشك على مساحة 35 فداناً. بدأ سوقاً للأغراض المستعملة في أربعينيات القرن العشرين في عهد المشير بليك فيبونسونغكرام.',
    blurbAr: 'بانكوك في صورة مكثفة. خطط لمسارك أو تعمّد أن تضيع، فكلا الأمرين ممتع.',
    videoId: 'bpd6uGHpoYY',
    channel: 'Mark Wiens',
    featured: true,
  },
  {
    id: 'or-tor-kor',
    name: 'Or Tor Kor Market',
    nameLocal: 'ตลาด อ.ต.ก.',
    city: 'Bangkok',
    country: 'Thailand',
    region: 'asia',
    yearFounded: 1981,
    marketType: 'Premium fresh market',
    signatureFoods: ['Durian', 'Pad thai', 'Massaman curry', 'Tropical fruit', 'Grilled river fish'],
    history:
      "CNN named Or Tor Kor one of the best fresh markets in the world. Run by the Marketing Organization for Farmers, it is the upmarket sister to Chatuchak across the road, prized for the cleanest stalls and the rarest fruit.",
    blurb:
      "Chatuchak for cooks. Higher quality, easier to navigate, and the durian counter has a season-long rotation of every variety Thailand grows.",
    marketTypeAr: 'سوق طازج فاخر',
    signatureFoodsAr: [
      'الدوريان',
      'باد تاي',
      'كاري ماسامان',
      'الفواكه الاستوائية',
      'سمك نهري مشوي',
    ],
    historyAr: 'صنّفت شبكة سي إن إن سوق «أور تور كور» من أفضل الأسواق الطازجة في العالم. تديره منظمة تسويق المزارعين، وهو الشقيق الأرقى لسوق تشاتوتشاك المقابل، ويُعرف بأنظف الأكشاك وأندر الفواكه.',
    blurbAr: 'تشاتوتشاك للطهاة. جودته أعلى والتنقل فيه أسهل، ويتناوب على كاونتر الدوريان طوال الموسم كل صنف تزرعه تايلاند.',
    videoId: '22YXnlB5vUY',
    channel: 'Bangkok69',
  },
  {
    id: 'jagalchi',
    name: 'Jagalchi Fish Market',
    nameLocal: '자갈치 시장',
    city: 'Busan',
    country: 'South Korea',
    region: 'asia',
    yearFounded: 1889,
    marketType: 'Wholesale and retail seafood market',
    signatureFoods: ['Live octopus (san-nakji)', 'Hagfish', 'Hoe (sashimi)', 'Spicy fish stews', 'Eel grilled over coals'],
    history:
      "Korea's largest fish market started after the port of Busan opened in 1876. The current seven-story building went up in 2006, but the market women, the jagalchi ajumma, have been the heart of the place for 130 years.",
    blurb:
      "Bring an empty stomach and an open mind. The live tanks here hold creatures most people have never seen, never mind eaten.",
    marketTypeAr: 'سوق المأكولات البحرية بالجملة والتجزئة',
    signatureFoodsAr: [
      'أخطبوط حي (سان ناكجي)',
      'سمك الجريث',
      'هوي (الساشيمي الكوري)',
      'يخنات السمك الحارة',
      'ثعبان البحر المشوي على الفحم',
    ],
    historyAr: 'بدأ أكبر سوق سمك في كوريا بعد افتتاح ميناء بوسان عام 1876. وارتفع مبناه الحالي ذو الطوابق السبعة عام 2006، لكن نساء السوق، «أجوما جاغالتشي»، هن قلب المكان منذ 130 عاماً.',
    blurbAr: 'تعال بمعدة فارغة وعقل منفتح. في الأحواض الحية هنا مخلوقات لم يرها معظم الناس قط، فضلاً عن أن يأكلوها.',
    videoId: 'aEZC-Af3bRk',
    channel: 'Tiana Shern',
  },
  {
    id: 'wangfujing',
    name: 'Wangfujing Snack Street',
    nameLocal: '王府井小吃街',
    city: 'Beijing',
    country: 'China',
    region: 'asia',
    yearFounded: 1903,
    marketType: 'Pedestrian snack street',
    signatureFoods: ['Scorpion skewers', 'Jian bing', 'Tang hulu (candied haws)', 'Peking duck', 'Mongolian lamb skewers'],
    history:
      "Centered around a Qing dynasty palace, Wangfujing was a hutong area that became Beijing's main shopping street in the early 20th century. The covered snack alley is the place tourists discover when they search for the famous scorpion skewers.",
    blurb:
      "Beijing in its most over-the-top tourist form. Scorpion on a stick, yes, but also some of the city's best jianbing.",
    marketTypeAr: 'شارع المأكولات الخفيفة للمشاة',
    signatureFoodsAr: [
      'أسياخ العقارب',
      'فطيرة جيان بينغ',
      'تانغ هولو (ثمر الزعرور المغلف بالسكر)',
      'بط بكين',
      'أسياخ لحم الخروف المنغولية',
    ],
    historyAr: 'كان وانغفوجينغ حياً من الأزقة التقليدية يتمحور حول قصر من عهد أسرة تشينغ، ثم صار شارع التسوق الرئيسي في بكين في أوائل القرن 20. وزقاق المأكولات المسقوف هو ما يكتشفه السياح حين يبحثون عن أسياخ العقارب الشهيرة.',
    blurbAr: 'بكين بأكثر صورها السياحية مبالغة. نعم، هناك عقرب على عود، لكن هناك أيضاً من أفضل فطائر جيان بينغ في المدينة.',
    videoId: 'KyXo-LGC6z8',
    channel: 'Walk Plus Ride',
  },
  {
    id: 'chorsu-bazaar',
    name: 'Chorsu Bazaar',
    nameLocal: 'Chorsu',
    city: 'Tashkent',
    country: 'Uzbekistan',
    region: 'asia',
    yearFounded: 800,
    marketType: 'Silk Road bazaar under a giant dome',
    signatureFoods: ['Plov', 'Samsa (lamb pastries)', 'Lagman noodles', 'Dried apricots and almonds', 'Non bread'],
    history:
      "Chorsu means four streams. The bazaar marks the crossing of four ancient caravan roads. The current vast turquoise dome went up in the 1980s but the spot has been the meeting place of Silk Road merchants for over a thousand years.",
    blurb:
      "The Silk Road in one building. Heaps of fresh and dried fruit in pyramids, every kind of bread, and the smell of roasting cumin lamb everywhere.",
    marketTypeAr: 'سوق طريق الحرير تحت قبة عملاقة',
    signatureFoodsAr: [
      'البلوف (أرز أوزبكي)',
      'سمسا (معجنات باللحم)',
      'نودلز لاغمان',
      'المشمش المجفف واللوز',
      'خبز النان',
    ],
    historyAr: 'معنى تشورسو «الأنهار الأربعة»، فالسوق يقع عند تقاطع أربعة طرق قوافل قديمة. بُنيت قبته الفيروزية الضخمة الحالية في ثمانينيات القرن العشرين، لكن المكان ملتقى تجار طريق الحرير منذ أكثر من ألف عام.',
    blurbAr: 'طريق الحرير في مبنى واحد. أهرامات من الفاكهة الطازجة والمجففة، وكل أنواع الخبز، ورائحة لحم الخروف المشوي بالكمون في كل مكان.',
    videoId: 'SMkFwNcSr40',
    channel: 'Advantour Silk Road',
  },

  // ===================== AFRICA =====================
  {
    id: 'jemaa-el-fnaa',
    name: 'Jemaa el-Fnaa',
    nameLocal: 'جامع الفنا',
    city: 'Marrakech',
    country: 'Morocco',
    region: 'africa',
    yearFounded: 1062,
    marketType: 'Open square food market',
    signatureFoods: ['Tangia', 'Lamb mechoui', 'Snail soup (babbouche)', 'Harira', 'Fresh orange juice'],
    history:
      "Founded with the city of Marrakech in 1062. UNESCO declared the square's oral and intangible heritage in 2001 (the storytellers, snake charmers, and food vendors). At sundown the square transforms into a massive open-air food court.",
    blurb:
      "The most theatrical food market on earth. By day, snake charmers and herbalists; by night, 100 food stalls open and the square becomes one giant dinner table.",
    marketTypeAr: 'سوق طعام في ساحة مفتوحة',
    signatureFoodsAr: [
      'الطنجية',
      'المشوي المغربي من لحم الخروف',
      'حساء الحلزون (الببوش)',
      'الحريرة',
      'عصير البرتقال الطازج',
    ],
    historyAr: 'نشأت الساحة مع تأسيس مدينة مراكش عام 1062. وفي 2001 أعلنت اليونسكو تراثها الشفهي وغير المادي (الحكواتيون ومروضو الأفاعي وباعة الطعام). وعند الغروب تتحول الساحة إلى ساحة طعام ضخمة في الهواء الطلق.',
    blurbAr: 'أكثر أسواق الطعام على وجه الأرض شبهاً بالمسرح. في النهار مروضو الأفاعي والعشّابون، وفي الليل تفتح 100 بسطة طعام فتصير الساحة مائدة عشاء واحدة هائلة.',
    videoId: 'sjbL8Sp44nA',
    channel: 'Life through my lens',
    featured: true,
  },

  // ===================== AMERICAS =====================
  {
    id: 'pike-place',
    name: 'Pike Place Market',
    city: 'Seattle',
    country: 'USA',
    region: 'americas',
    yearFounded: 1907,
    marketType: 'Public farmer and craft market',
    signatureFoods: ['Pacific salmon', 'Dungeness crab', 'Clam chowder', 'Piroshky (Russian)', 'Penn Cove mussels'],
    history:
      "Founded in 1907 to cut out middlemen between farmers and shoppers. The original Starbucks is across the street. The flying fish at the main fish counter has been a Pike Place ritual since 1986.",
    blurb:
      "America's most famous public market. Fish thrown over counters, fresh Pacific seafood, and chowder served from a bowl made of bread.",
    marketTypeAr: 'سوق عام للمزارعين والحرفيين',
    signatureFoodsAr: [
      'سلمون المحيط الهادئ',
      'سلطعون دنجنس',
      'حساء المحار (تشاودر)',
      'بيروشكي (فطائر روسية)',
      'بلح البحر من بين كوف',
    ],
    historyAr: 'تأسس عام 1907 للاستغناء عن الوسطاء بين المزارعين والمتسوقين. ويقع أول فرع لستاربكس في الجهة المقابلة. وتطاير السمك في محل السمك الرئيسي طقس من طقوس بايك بليس منذ 1986.',
    blurbAr: 'أشهر سوق عام في أمريكا. سمك يتطاير فوق الكاونترات، ومأكولات بحرية طازجة من المحيط الهادئ، وحساء محار يُقدّم في وعاء من الخبز.',
    videoId: 'TvfePq94NUg',
    channel: 'Mark Wiens',
  },
  {
    id: 'la-merced-mexico',
    name: 'Mercado de la Merced',
    city: 'Mexico City',
    country: 'Mexico',
    region: 'americas',
    yearFounded: 1860,
    marketType: 'Wholesale and retail mega-market',
    signatureFoods: ['Tlacoyos', 'Mole', 'Quesadillas with flor de calabaza', 'Tropical fruits'],
    history:
      "Built on the site of a 17th-century convent. La Merced is the largest retail food market in Mexico City and supplies most of the rest. Every chili Mexico grows is here, plus a few that have not been classified yet.",
    blurb:
      "Mexico City at maximum volume. The fruit hall alone is half a city block of tropical color and noise.",
    marketTypeAr: 'سوق ضخم للجملة والتجزئة',
    signatureFoodsAr: [
      'تلاكويو',
      'المولي',
      'كيساديا بزهر القرع',
      'الفواكه الاستوائية',
    ],
    historyAr: 'أقيم على موقع دير يعود إلى القرن 17. ولا ميرسيد أكبر سوق طعام بالتجزئة في مكسيكو سيتي ويزود معظم الأسواق الأخرى. فيه كل فلفل حار تزرعه المكسيك، وأصناف أخرى لم تُصنّف بعد.',
    blurbAr: 'مكسيكو سيتي بأعلى صوتها. قاعة الفاكهة وحدها بحجم نصف مربع سكني من الألوان والضجيج الاستوائي.',
    videoId: '1B_hMrd1dVk',
    channel: 'Chasing a Plate',
  },
];

export const FEATURED_MARKETS: FoodMarket[] = WORLD_MARKETS.filter((m) => m.featured);

export function marketsForRegion(r: MarketRegion): FoodMarket[] {
  return WORLD_MARKETS.filter((m) => m.region === r);
}
