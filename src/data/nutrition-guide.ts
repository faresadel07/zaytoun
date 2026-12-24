/** Text and tables of the nutrition guide. Every claim that comes from research carries its source. */
export type Pair = [en: string, ar: string];

export type ProteinKind = 'meat' | 'fish' | 'dairy' | 'plant';
export const PROTEIN_KINDS: [ProteinKind, Pair][] = [
  ['meat', ['Meat and poultry', 'لحوم ودواجن']], ['fish', ['Fish', 'أسماك']], ['dairy', ['Eggs and dairy', 'بيض وألبان']], ['plant', ['Plants', 'نباتي']],
];

/** Per 100 g as eaten (USDA FoodData Central, rounded). */
export const PROTEIN_FOODS: { name: Pair; kind: ProteinKind; protein: number; kcal: number }[] = [
  { name: ['Chicken breast, grilled', 'صدر دجاج مشوي'], kind: 'meat', protein: 31, kcal: 165 },
  { name: ['Turkey breast, roasted', 'صدر حبش مشوي'], kind: 'meat', protein: 29, kcal: 135 },
  { name: ['Sirloin steak, grilled', 'ستيك بقري مشوي'], kind: 'meat', protein: 29, kcal: 206 },
  { name: ['Chicken thigh, roasted', 'فخذ دجاج مشوي'], kind: 'meat', protein: 26, kcal: 209 },
  { name: ['Tuna in water, drained', 'تونة بالماء مصفّاة'], kind: 'fish', protein: 25.5, kcal: 116 },
  { name: ['Tilapia, baked', 'سمك بلطي مشوي'], kind: 'fish', protein: 26, kcal: 128 },
  { name: ['Shrimp, boiled', 'روبيان مسلوق'], kind: 'fish', protein: 24, kcal: 99 },
  { name: ['Sardines, canned', 'سردين معلب'], kind: 'fish', protein: 25, kcal: 208 },
  { name: ['Salmon, baked', 'سلمون مشوي'], kind: 'fish', protein: 22, kcal: 206 },
  { name: ['Greek yogurt, fat free', 'لبن يوناني خالي الدسم'], kind: 'dairy', protein: 10, kcal: 59 },
  { name: ['Cottage cheese, low fat', 'جبنة قريش قليلة الدسم'], kind: 'dairy', protein: 11, kcal: 72 },
  { name: ['Egg whites', 'بياض البيض'], kind: 'dairy', protein: 10.9, kcal: 52 },
  { name: ['Boiled eggs', 'بيض مسلوق'], kind: 'dairy', protein: 12.6, kcal: 155 },
  { name: ['Milk, fat free', 'حليب خالي الدسم'], kind: 'dairy', protein: 3.4, kcal: 34 },
  { name: ['Tofu, firm', 'توفو متماسك'], kind: 'plant', protein: 17.3, kcal: 144 },
  { name: ['Lentils, cooked', 'عدس مطبوخ'], kind: 'plant', protein: 9, kcal: 116 },
  { name: ['White beans, cooked', 'فاصوليا بيضاء مطبوخة'], kind: 'plant', protein: 9.7, kcal: 139 },
  { name: ['Chickpeas, cooked', 'حمص مسلوق'], kind: 'plant', protein: 8.9, kcal: 164 },
  { name: ['Fava beans, cooked', 'فول مطبوخ'], kind: 'plant', protein: 7.6, kcal: 110 },
  { name: ['Peanut butter', 'زبدة الفول السوداني'], kind: 'plant', protein: 25, kcal: 588 },
  { name: ['Almonds', 'لوز'], kind: 'plant', protein: 21.2, kcal: 579 },
];

export const AROUND_TRAINING: { when: Pair; what: Pair; example: Pair }[] = [
  { when: ['2 to 3 hours before', 'قبله بساعتين إلى ثلاث'], what: ['A full meal with carbohydrate and protein', 'وجبة كاملة فيها كربوهيدرات وبروتين'], example: ['Rice with grilled chicken, or lentils with bread', 'أرز مع دجاج مشوي، أو عدس مع خبز'] },
  { when: ['30 to 60 minutes before', 'قبله بنصف ساعة إلى ساعة'], what: ['Something small and easy to digest', 'شيء خفيف سهل الهضم'], example: ['A banana, or two dates with yogurt', 'موزة، أو حبتا تمر مع لبن'] },
  { when: ['Within two hours after', 'خلال ساعتين بعده'], what: ['20 to 40 g of protein, with carbohydrate if you train again soon', 'من 20 إلى 40 غ بروتين، ومعها كربوهيدرات إن كنت ستتمرن قريبًا'], example: ['Tuna with potatoes, or eggs with foul', 'تونة مع بطاطا، أو بيض مع فول'] },
];

export const SWAPS: { instead: Pair; use: Pair; why: Pair }[] = [
  { instead: ['Mayonnaise', 'المايونيز'], use: ['Greek yogurt with lemon and garlic', 'لبن يوناني مع ليمون وثوم'], why: ['Far fewer calories, and some protein', 'سعرات أقل بكثير، ومعها بروتين'] },
  { instead: ['Deep frying', 'القلي العميق'], use: ['The oven with a tablespoon of oil', 'الفرن مع ملعقة زيت كبيرة'], why: ['Works for falafel, potatoes, eggplant and cauliflower', 'يصلح للفلافل والبطاطا والباذنجان والزهرة'] },
  { instead: ['Pouring oil from the bottle', 'سكب الزيت من الزجاجة'], use: ['Measuring it with a spoon', 'قياسه بالملعقة'], why: ['One tablespoon has about 120 kcal', 'في الملعقة الكبيرة نحو 120 سعرة'] },
  { instead: ['Half of the rice', 'نصف كمية الأرز'], use: ['Lentils or chickpeas cooked with it', 'عدس أو حمص يطبخ معه'], why: ['More protein and fibre for similar calories', 'بروتين وألياف أكثر بسعرات قريبة'] },
  { instead: ['Fatty minced meat', 'لحم مفروم دهني'], use: ['Lean mince, or half mince and half lentils', 'مفروم قليل الدهن، أو نصفه لحم ونصفه عدس'], why: ['Same dish, less saturated fat', 'الطبق نفسه ودهون مشبعة أقل'] },
  { instead: ['Juice and fizzy drinks', 'العصير والمشروبات الغازية'], use: ['Whole fruit, water or unsweetened hibiscus', 'الفاكهة الكاملة أو الماء أو الكركديه بلا سكر'], why: ['Fruit keeps its fibre, so it fills you up', 'الفاكهة تحتفظ بأليافها فتشبعك'] },
];

export interface Topic { id: string; q: Pair; a: Pair; source: [url: string, en: string, ar: string] }
export const TOPICS: Topic[] = [
  {
    id: 'protein-amount', q: ['How much protein do I need?', 'كم أحتاج من البروتين؟'],
    a: ['People who train do well on 1.4 to 2 g per kilogram of body weight a day, split into meals of 20 to 40 g every three to four hours. For someone who weighs 70 kg, that is 98 to 140 g a day.', 'يكفي من يتمرن بين 1.4 و2 غ لكل كيلوغرام من وزنه يوميًا، موزعة على وجبات في كل منها 20 إلى 40 غ كل ثلاث إلى أربع ساعات. من يزن 70 كغ يحتاج بين 98 و140 غ في اليوم.'],
    source: ['https://pubmed.ncbi.nlm.nih.gov/28642676/', 'International Society of Sports Nutrition, 2017', 'الجمعية الدولية للتغذية الرياضية، 2017'],
  },
  {
    id: 'timing', q: ['Must I eat right after training?', 'هل يجب أن آكل فور انتهاء التمرين؟'],
    a: ['No need to rush. Protein any time in the two hours after training does the job, and a good meal before it makes the timing matter even less. Your total for the day comes first.', 'لا داعي للعجلة. البروتين في أي وقت خلال الساعتين بعد التمرين يؤدي الغرض، ووجبة جيدة قبله تقلل أهمية التوقيت أكثر. مجموع يومك هو الأهم.'],
    source: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471/', 'International Society of Sports Nutrition, 2017', 'الجمعية الدولية للتغذية الرياضية، 2017'],
  },
  {
    id: 'creatine', q: ['Is creatine useful and safe?', 'هل الكرياتين مفيد وآمن؟'],
    a: ['It is among the best studied supplements for strength work. A daily 3 to 5 g of creatine monohydrate is enough, at any time of day. Studies in healthy people found it well tolerated for years. Ask your doctor first if you have kidney disease.', 'هو من أكثر المكملات دراسة في تمارين القوة. يكفي 3 إلى 5 غ يوميًا من الكرياتين أحادي الهيدرات في أي وقت. وجدت الدراسات على الأصحاء أنه جيد التحمل لسنوات. إن كان لديك مرض في الكلى فاسأل طبيبك أولًا.'],
    source: ['https://pubmed.ncbi.nlm.nih.gov/28615996/', 'International Society of Sports Nutrition, 2017', 'الجمعية الدولية للتغذية الرياضية، 2017'],
  },
  {
    id: 'caffeine', q: ['Does coffee help before training?', 'هل القهوة قبل التمرين تفيد؟'],
    a: ['Yes. Most studies used 3 to 6 mg of caffeine per kilogram about an hour before, and as little as 2 mg may be enough. Very high doses bring side effects without extra benefit. If you train in the evening, your sleep matters more than the coffee.', 'نعم. استخدمت معظم الدراسات 3 إلى 6 ملغ كافيين لكل كيلوغرام قبل التمرين بنحو ساعة، وقد يكفي 2 ملغ. الجرعات العالية جدًا تزيد الأعراض الجانبية بلا فائدة إضافية. وإن كنت تتمرن مساءً فنومك أهم من القهوة.'],
    source: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221/', 'International Society of Sports Nutrition, 2021', 'الجمعية الدولية للتغذية الرياضية، 2021'],
  },
  {
    id: 'ramadan', q: ['Can I train in Ramadan?', 'هل أتمرن في رمضان؟'],
    a: ['Yes. In a 2023 trial on 40 men, resistance training in Ramadan did not harm muscle size or strength, fasting or not, and strength improved more in those who trained after iftar. Your plan here has a Ramadan option that arranges the day as iftar, a late meal and suhoor.', 'نعم. في تجربة على 40 رجلًا عام 2023 لم يضر تمرين المقاومة في رمضان بحجم العضلات أو القوة، صائمين أو مفطرين، وتحسنت القوة أكثر عند من تمرنوا بعد الإفطار. وفي خطتك هنا خيار لرمضان يرتب يومك على الإفطار ووجبة متأخرة والسحور.'],
    source: ['https://pubmed.ncbi.nlm.nih.gov/37068775/', 'Randomised trial on training time in Ramadan, 2023', 'تجربة عشوائية عن وقت التمرين في رمضان، 2023'],
  },
  {
    id: 'sugar-salt', q: ['How much sugar and salt is too much?', 'ما الحد الأعلى للسكر والملح؟'],
    a: ['Keep added sugars and honey under a tenth of your calories, which is 50 g on 2,000 kcal, and less is better. Keep salt under 5 g a day, about one teaspoon. Pickles, stock cubes and salty cheeses add up quickly.', 'اجعل السكر المضاف والعسل أقل من عُشر سعراتك، أي 50 غ لمن يأكل 2000 سعرة، والأقل أفضل. واجعل الملح أقل من 5 غ يوميًا، نحو ملعقة صغيرة. المخللات ومكعبات المرق والأجبان المالحة ترفعه بسرعة.'],
    source: ['https://www.who.int/news-room/fact-sheets/detail/healthy-diet', 'World Health Organization', 'منظمة الصحة العالمية'],
  },
  {
    id: 'leftovers', q: ['How long do cooked meals keep?', 'كم يبقى الطعام المطبوخ صالحًا؟'],
    a: ['Three to four days in the fridge, and three to four months in the freezer. Put food in shallow containers so it cools fast, and reheat it until it is steaming hot all through, 74 degrees in the middle.', 'ثلاثة إلى أربعة أيام في الثلاجة، وثلاثة إلى أربعة أشهر في المجمد. ضع الطعام في علب قليلة العمق ليبرد بسرعة، وسخّنه حتى يصبح ساخنًا جدًا من الداخل، 74 درجة في وسطه.'],
    source: ['https://www.canr.msu.edu/news/food_safety_tips_for_storing_and_using_leftover_food', 'Michigan State University, based on USDA guidance', 'جامعة ولاية ميشيغان نقلًا عن وزارة الزراعة الأمريكية'],
  },
];
