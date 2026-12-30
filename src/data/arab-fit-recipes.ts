/**
 * Everyday Arab dishes, written for the meal planner. Every ingredient is in
 * grams and the macros are computed from the table below, not typed by hand.
 * Photos: Wikimedia Commons, credits in arab-fit-credits.json.
 */
import type { FitnessRecipe, FitnessRecipeCategory } from './fitness-recipes';

/** Per 100 g, uncooked unless noted: protein, carbohydrate, fat (USDA). */
const N: Record<string, [number, number, number]> = {
  fava: [7.6, 19.7, 0.4], chickpea: [8.9, 27.4, 2.6], drychickpea: [20.5, 63, 6], lentil: [24.6, 63.4, 1.1], redlentil: [23.9, 63.1, 2.2],
  whitebean: [9.7, 25.1, 0.4], rice: [7.1, 80, 0.7], pasta: [13, 74.7, 1.5], couscous: [12.8, 77.4, 0.6], bulgur: [12.3, 75.9, 1.3], freekeh: [14.5, 72, 2.7],
  tahini: [17, 21.2, 53.8], oil: [0, 0, 100], onion: [1.1, 9.3, 0.1], tomato: [0.9, 3.9, 0.2], paste: [4.3, 18.9, 0.5], potato: [2, 17.5, 0.1], carrot: [0.9, 9.6, 0.2],
  zucchini: [1.2, 3.1, 0.3], eggplant: [1, 5.9, 0.2], cauliflower: [1.9, 5, 0.3], parsley: [3, 6.3, 0.8], lemon: [0.4, 6.9, 0.2], garlic: [6.4, 33.1, 0.5], cucumber: [0.7, 3.6, 0.1],
  egg: [12.6, 0.7, 9.5], oats: [13.2, 67.7, 6.5], milk: [3.4, 4.9, 1.9], banana: [1.1, 22.8, 0.3],
  coconutmilk: [2, 2.8, 21.3], sugar: [0, 100, 0], dates: [1.8, 75, 0.2], chicken: [22.5, 0, 2.6], thigh: [19.7, 0, 4.1], lamb: [20.3, 0, 7], beef: [20.8, 0, 7],
  fish: [18.6, 0, 2], jameed: [5.3, 7, 3], molokhia: [4.7, 5.8, 0.3], bread: [9.8, 55, 1.7], almonds: [21.2, 21.6, 49.9],
};

type Item = [key: string, grams: number, en: string, ar: string];
type Free = [en: string, ar: string];

function dish(
  id: string, title: string, titleAr: string, category: FitnessRecipeCategory, servings: number, minutes: number,
  items: Item[], extras: Free[], steps: Free[], blurb: Free,
): FitnessRecipe {
  const sum = [0, 0, 0];
  for (const [k, g] of items) N[k].forEach((v, i) => { sum[i] += (v * g) / 100; });
  const [protein, carbs, fat] = sum.map((v) => Math.round((v / servings) * 10) / 10);
  return {
    id: `af-${id}`, title, titleAr, category, image: `/arab-fit/${id}.webp`, servings, minutes,
    calories: Math.round(protein * 4 + carbs * 4 + fat * 9), protein, carbs, fat, blurb: blurb[0], blurbAr: blurb[1],
    ingredients: [...items.map(([, g, en]) => `${g} g ${en}`), ...extras.map((e) => e[0])],
    ingredientsAr: [...items.map(([, g, , ar]) => `${g} غم ${ar}`), ...extras.map((e) => e[1])],
    steps: steps.map((s) => s[0]), stepsAr: steps.map((s) => s[1]),
  };
}

const oil = (g: number): Item => ['oil', g, 'olive oil', 'زيت زيتون'];
const onion = (g: number): Item => ['onion', g, 'onion, chopped', 'بصل مفروم'];
const garlic = (g: number): Item => ['garlic', g, 'garlic, crushed', 'ثوم مهروس'];
const lemon = (g: number): Item => ['lemon', g, 'lemon juice', 'عصير ليمون'];
const tomato = (g: number): Item => ['tomato', g, 'tomatoes, chopped', 'بندورة مقطعة'];
const parsley = (g: number): Item => ['parsley', g, 'parsley, chopped', 'بقدونس مفروم'];
const SALT: Free = ['Salt and black pepper', 'ملح وفلفل أسود'];
const CUMIN: Free = ['1 tsp cumin', 'ملعقة صغيرة كمون'];

export const ARAB_FIT_RECIPES: FitnessRecipe[] = [
  // The plain, cheap plates a budget plan is made of.
  dish('eggs-bread', 'Boiled eggs with bread', 'بيض مسلوق مع خبز', 'breakfast', 1, 12,
    [['egg', 150, 'eggs, boiled (3)', 'بيض مسلوق (3 حبات)'], ['bread', 60, 'whole wheat pita bread', 'خبز قمح كامل'], tomato(100), ['cucumber', 100, 'cucumber, sliced', 'خيار مقطع']], [SALT],
    [['Lower the eggs into boiling water and cook for 9 minutes.', 'أنزل البيض في ماء يغلي واسلقه 9 دقائق.'], ['Cool them in cold water, then peel.', 'برّده في ماء بارد ثم قشّره.'], ['Serve with the bread, tomato and cucumber.', 'قدّمه مع الخبز والبندورة والخيار.']],
    ['Three eggs, bread and vegetables: cheap and filling.', 'ثلاث بيضات وخبز وخضار: فطور رخيص ومشبع.']),
  dish('oats-banana', 'Oats with milk and banana', 'شوفان بالحليب والموز', 'breakfast', 1, 8,
    [['oats', 60, 'oats', 'شوفان'], ['milk', 250, 'low fat milk', 'حليب قليل الدسم'], ['banana', 100, 'banana, sliced', 'موز مقطع']], [['A pinch of cinnamon', 'رشة قرفة']],
    [['Simmer the oats in the milk for 5 minutes, stirring.', 'اطبخ الشوفان بالحليب على نار هادئة 5 دقائق مع التحريك.'], ['Top with the banana and cinnamon.', 'زيّنه بالموز والقرفة.']],
    ['Three ingredients and eight minutes.', 'ثلاثة مكونات وثماني دقائق.']),
  dish('chicken-rice', 'Grilled chicken with rice', 'دجاج مشوي مع أرز', 'mealprep', 4, 35,
    [['chicken', 720, 'chicken breast', 'صدر دجاج'], ['rice', 280, 'rice, dry', 'أرز غير مطبوخ'], lemon(30), garlic(10), oil(20)], [['2 tsp paprika and 1 tsp cumin', 'ملعقتان صغيرتان بابريكا وملعقة كمون'], SALT],
    [['Rub the chicken with lemon, garlic, spices and half the oil.', 'تبّل الدجاج بالليمون والثوم والبهارات ونصف الزيت.'], ['Grill it for 6 to 7 minutes on each side, until 74 C inside.', 'اشوه 6 إلى 7 دقائق لكل جهة حتى تصل حرارته من الداخل 74 مئوية.'], ['Cook the rice with the rest of the oil and serve together. The other servings keep 3 days in the fridge.', 'اطبخ الأرز بباقي الزيت وقدّمهما معًا. تُحفظ باقي الحصص 3 أيام في الثلاجة.']],
    ['The gym classic. Cook once for four meals.', 'وجبة النادي الكلاسيكية. اطبخها مرة لأربع وجبات.']),
  dish('banana-milk', 'Banana with milk', 'موز بالحليب', 'snack', 1, 3,
    [['milk', 300, 'low fat milk', 'حليب قليل الدسم'], ['banana', 120, 'banana', 'موز']], [],
    [['Blend the milk and banana until smooth. Drink it cold.', 'اخلط الحليب مع الموز حتى ينعم، واشربه باردًا.']],
    ['Energy and protein without a powder.', 'طاقة وبروتين بدون أي بودرة.']),
  dish('ful-tahini', 'Ful medames with tahini', 'فول مدمس بالطحينة', 'breakfast', 2, 15,
    [['fava', 500, 'cooked fava beans', 'فول مطبوخ'], ['tahini', 40, 'tahini', 'طحينة'], tomato(150), lemon(40), garlic(8), oil(14), parsley(15)], [CUMIN, SALT],
    [['Warm the beans with a little of their water, then mash half of them.', 'سخّن الفول مع قليل من مائه، ثم اهرس نصفه.'], ['Stir in the tahini, lemon, garlic, cumin and salt.', 'أضف الطحينة والليمون والثوم والكمون والملح وحرّك.'], ['Top with tomato, parsley and olive oil. Serve warm.', 'زيّنه بالبندورة والبقدونس وزيت الزيتون وقدّمه دافئًا.']],
    ['The classic breakfast: plant protein and fibre that keep you full.', 'الفطور الكلاسيكي: بروتين نباتي وألياف تشبع طويلًا.']),
  dish('msabbaha', 'Msabbaha, warm chickpeas in tahini', 'مسبّحة', 'breakfast', 2, 15,
    [['chickpea', 450, 'cooked chickpeas', 'حمص حب مسلوق'], ['tahini', 45, 'tahini', 'طحينة'], lemon(45), garlic(6), oil(10), parsley(15)], [CUMIN, SALT],
    [['Warm the chickpeas in a little water until very soft.', 'سخّن الحمص مع قليل من الماء حتى يطرى تمامًا.'], ['Whisk tahini, lemon, garlic and salt with warm water until smooth.', 'اخفق الطحينة والليمون والثوم والملح مع ماء دافئ حتى تنعم.'], ['Fold the chickpeas into the sauce. Finish with parsley and oil.', 'اخلط الحمص بالصلصة وزيّنه بالبقدونس والزيت.']],
    ['Hummus before it is blended. Ready in fifteen minutes.', 'الحمص قبل هرسه، جاهز في ربع ساعة.']),
  dish('falafel', 'Oven falafel', 'فلافل بالفرن', 'breakfast', 4, 40,
    [['drychickpea', 300, 'dried chickpeas, soaked overnight', 'حمص حب يابس منقوع ليلة'], onion(120), parsley(60), garlic(15), oil(30)], [['2 tsp cumin and 2 tsp ground coriander', 'ملعقتان صغيرتان كمون وملعقتان كزبرة ناشفة'], ['1 tsp baking powder', 'ملعقة صغيرة بيكنج باودر'], SALT],
    [['Drain the chickpeas well. Do not cook them.', 'صفِّ الحمص جيدًا ولا تسلقه.'], ['Grind everything except the oil to a coarse paste. Rest it for 15 minutes.', 'اطحن كل المكونات ما عدا الزيت طحنًا خشنًا واتركها 15 دقيقة.'], ['Shape 20 patties, brush with the oil and bake at 200 C for 22 minutes, turning once.', 'شكّل 20 قرصًا وادهنها بالزيت واخبزها على 200 مئوية 22 دقيقة مع قلبها مرة.']],
    ['Crisp outside and green inside, with a fraction of the oil.', 'مقرمشة من الخارج وخضراء من الداخل بجزء بسيط من الزيت.']),
  dish('adas', 'Red lentil soup', 'شوربة عدس', 'breakfast', 4, 30,
    [['redlentil', 300, 'red lentils', 'عدس مجروش'], onion(150), ['carrot', 150, 'carrot, diced', 'جزر مقطع'], garlic(8), lemon(40), oil(20)], [CUMIN, ['1.4 litres water', 'لتر و400 مل ماء'], SALT],
    [['Soften the onion and carrot in the oil.', 'ذبّل البصل والجزر بالزيت.'], ['Add lentils, garlic, cumin and water. Simmer for 20 minutes.', 'أضف العدس والثوم والكمون والماء واتركه يغلي بهدوء 20 دقيقة.'], ['Blend, season, and add the lemon off the heat.', 'اخلطه بالخلاط وتبّله وأضف الليمون بعد إطفاء النار.']],
    ['Cheap, quick and one of the best plant proteins there is.', 'رخيصة وسريعة ومن أفضل مصادر البروتين النباتي.']),
  dish('galayet', 'Galayet bandora', 'قلاية بندورة', 'breakfast', 2, 25,
    [tomato(700), garlic(12), oil(28), onion(80)], [['1 green chilli, sliced', 'حبة فلفل أخضر حار مقطعة'], SALT],
    [['Fry the garlic, onion and chilli gently in the oil.', 'اقلِ الثوم والبصل والفلفل بالزيت على نار هادئة.'], ['Add the tomatoes and salt. Cook uncovered for 18 minutes until thick.', 'أضف البندورة والملح واتركها مكشوفة 18 دقيقة حتى تثقل.'], ['Serve hot with bread.', 'قدّمها ساخنة مع الخبز.']],
    ['The Jordanian pan of tomatoes, garlic and olive oil.', 'المقلاة الأردنية الأصيلة: بندورة وثوم وزيت زيتون.']),
  dish('rice-pudding', 'Coconut rice pudding with dates', 'رز بحليب جوز الهند والتمر', 'breakfast', 4, 35,
    [['rice', 160, 'short grain rice', 'أرز قصير الحبة'], ['coconutmilk', 200, 'coconut milk', 'حليب جوز الهند'], ['dates', 120, 'dates, chopped', 'تمر مقطع']], [['700 ml water', '700 مل ماء'], ['1 tsp cinnamon', 'ملعقة صغيرة قرفة']],
    [['Simmer the rice in the water for 15 minutes, stirring often.', 'اسلق الأرز بالماء 15 دقيقة مع التحريك.'], ['Add coconut milk and dates. Cook for 12 minutes until creamy.', 'أضف حليب جوز الهند والتمر واطبخه 12 دقيقة حتى يصير كريميًا.'], ['Dust with cinnamon. Eat warm or cold.', 'رشّ القرفة وقدّمه دافئًا أو باردًا.']],
    ['Sweet without added sugar, and free of dairy, egg and gluten.', 'حلاوته من التمر، بلا سكر مضاف ولا ألبان ولا بيض ولا غلوتين.']),
  dish('mujaddara', 'Mujaddara', 'مجدرة', 'mealprep', 4, 50,
    [['lentil', 250, 'brown lentils', 'عدس بني'], ['rice', 200, 'rice', 'أرز'], onion(400), oil(45)], [CUMIN, SALT],
    [['Boil the lentils for 15 minutes until half cooked.', 'اسلق العدس 15 دقيقة حتى نصف استواء.'], ['Fry the onions slowly in the oil until deep brown.', 'اقلِ البصل بالزيت على مهل حتى يصير بنيًا غامقًا.'], ['Add rice, cumin, salt and half the onions to the lentils. Cover and cook for 20 minutes.', 'أضف الأرز والكمون والملح ونصف البصل إلى العدس وغطّه واطبخه 20 دقيقة.'], ['Top with the remaining onions.', 'زيّن الوجه بباقي البصل.']],
    ['Rice and lentils complete each other into a full protein.', 'الأرز والعدس يكمّل كل منهما بروتين الآخر.']),
  dish('koshari', 'Koshari', 'كشري', 'bulk', 5, 60,
    [['rice', 200, 'rice', 'أرز'], ['pasta', 150, 'small pasta', 'معكرونة صغيرة'], ['lentil', 200, 'brown lentils', 'عدس بني'], ['chickpea', 250, 'cooked chickpeas', 'حمص حب مسلوق'], ['tomato', 500, 'tomatoes, blended', 'بندورة مطحونة'], onion(250), garlic(15), oil(45)], [['2 tbsp vinegar', 'ملعقتان كبيرتان خل'], CUMIN, SALT],
    [['Cook the lentils, rice and pasta separately.', 'اسلق العدس والأرز والمعكرونة كلًا على حدة.'], ['Fry the onions in the oil until crisp. Lift them out.', 'اقلِ البصل بالزيت حتى يتحمص وارفعه.'], ['Cook garlic, tomato, vinegar and cumin in the same oil for 15 minutes.', 'اطبخ الثوم والبندورة والخل والكمون بالزيت نفسه 15 دقيقة.'], ['Layer rice, lentils, pasta and chickpeas. Finish with sauce and onions.', 'رتّب الأرز والعدس والمعكرونة والحمص ثم الصلصة والبصل.']],
    ['The Egyptian street classic. A great training day dinner.', 'طبق الشارع المصري الأشهر، ممتاز ليوم التمرين.']),
  dish('fasolia', 'White bean stew', 'فاصوليا بيضاء بالبندورة', 'mealprep', 4, 40,
    [['whitebean', 800, 'cooked white beans', 'فاصوليا بيضاء مسلوقة'], tomato(500), ['paste', 40, 'tomato paste', 'معجون بندورة'], onion(150), garlic(15), oil(35)], [['1 tsp ground coriander', 'ملعقة صغيرة كزبرة ناشفة'], SALT],
    [['Soften onion and garlic in the oil. Stir in the tomato paste.', 'ذبّل البصل والثوم بالزيت ثم أضف معجون البندورة.'], ['Add tomatoes and simmer for 10 minutes.', 'أضف البندورة واتركها 10 دقائق.'], ['Add beans and a cup of water. Simmer for 20 minutes.', 'أضف الفاصوليا وكوب ماء واتركها 20 دقيقة.']],
    ['Better on the second day, so cook the full pot.', 'أطيب في اليوم الثاني، فاطبخ القدر كاملًا.']),
  dish('couscous', 'Couscous with chickpeas and seven vegetables', 'كسكس بالحمص والخضار', 'bulk', 4, 45,
    [['couscous', 300, 'couscous', 'كسكس'], ['chickpea', 400, 'cooked chickpeas', 'حمص حب مسلوق'], ['carrot', 200, 'carrots', 'جزر'], ['zucchini', 300, 'zucchini', 'كوسا'], tomato(250), onion(150), oil(35)], [['1 tsp turmeric and 1 tsp ginger', 'ملعقة صغيرة كركم وملعقة صغيرة زنجبيل'], SALT],
    [['Soften the onion in the oil with the spices.', 'ذبّل البصل بالزيت مع البهارات.'], ['Add vegetables, chickpeas and a litre of water. Simmer for 25 minutes.', 'أضف الخضار والحمص ولتر ماء واتركها 25 دقيقة.'], ['Steep the couscous in hot broth for 5 minutes, then fluff it.', 'انقع الكسكس بالمرق الساخن 5 دقائق ثم فككه بالشوكة.'], ['Serve the vegetables over the couscous.', 'قدّم الخضار فوق الكسكس.']],
    ['A whole tray of vegetables in one comforting bowl.', 'صينية خضار كاملة في صحن واحد مريح.']),
  dish('freekeh', 'Freekeh with lentils', 'فريكة بالعدس', 'mealprep', 4, 45,
    [['freekeh', 280, 'cracked freekeh', 'فريكة مجروشة'], ['lentil', 160, 'brown lentils', 'عدس بني'], onion(200), oil(35)], [['1 tsp allspice', 'ملعقة صغيرة بهار حلو'], SALT],
    [['Soften the onion in the oil, then toast the freekeh for 3 minutes.', 'ذبّل البصل بالزيت ثم حمّص الفريكة 3 دقائق.'], ['Add lentils, allspice, salt and 1.2 litres of water.', 'أضف العدس والبهار والملح ولترًا و200 مل ماء.'], ['Cover and cook gently for 30 minutes until dry and tender.', 'غطّها واطبخها على نار هادئة 30 دقيقة حتى تنضج وتنشف.']],
    ['Smoky green wheat with more protein and fibre than rice.', 'قمح أخضر مدخّن، بروتينه وأليافه أعلى من الأرز.']),
  dish('tabbouleh', 'Tabbouleh with chickpeas', 'تبولة بالحمص', 'lean', 3, 25,
    [['bulgur', 90, 'fine bulgur', 'برغل ناعم'], ['chickpea', 350, 'cooked chickpeas', 'حمص حب مسلوق'], parsley(150), tomato(350), lemon(80), oil(35), onion(40)], [['A handful of mint', 'حفنة نعناع'], SALT],
    [['Soak the bulgur in the lemon juice for 15 minutes.', 'انقع البرغل بعصير الليمون 15 دقيقة.'], ['Chop the herbs, tomato and onion very finely.', 'افرم الأعشاب والبندورة والبصل ناعمًا جدًا.'], ['Mix everything with the chickpeas, oil and salt.', 'اخلط الكل مع الحمص والزيت والملح.']],
    ['A salad turned into a full lunch.', 'سلطة صارت وجبة غداء كاملة.']),
  dish('batata', 'Batata harra with chickpeas', 'بطاطا حرّة بالحمص', 'lean', 3, 45,
    [['potato', 700, 'potatoes, cubed', 'بطاطا مكعبات'], ['chickpea', 400, 'cooked chickpeas', 'حمص حب مسلوق'], oil(30), garlic(15), lemon(40)], [['Coriander and chilli flakes', 'كزبرة خضراء وفلفل حار مجروش'], SALT],
    [['Toss potatoes and chickpeas with the oil and salt.', 'قلّب البطاطا والحمص بالزيت والملح.'], ['Roast at 210 C for 35 minutes, turning once.', 'اشوها على 210 مئوية 35 دقيقة مع التقليب مرة.'], ['Mix with garlic, coriander, chilli and lemon while hot.', 'اخلطها وهي ساخنة بالثوم والكزبرة والفلفل والليمون.']],
    ['Oven roasted, bright and spicy.', 'مشوية بالفرن، منعشة وحارة.']),
  dish('mansaf', 'Mansaf, home portion', 'منسف بحصة منزلية', 'bulk', 5, 120,
    [['lamb', 900, 'lean lamb leg, cubed', 'فخذ خروف قليل الدهن مكعبات'], ['jameed', 900, 'jameed yogurt sauce', 'لبن جميد سائل'], ['rice', 400, 'rice', 'أرز'], ['bread', 100, 'shrak bread', 'خبز شراك'], ['almonds', 30, 'almonds, toasted', 'لوز محمص']], [['Cardamom and bay leaves', 'هيل وورق غار'], SALT],
    [['Boil the lamb with cardamom and bay for 60 minutes. Skim the foam.', 'اسلق اللحم مع الهيل والغار 60 دقيقة وأزل الزفرة.'], ['Heat the jameed while stirring in one direction, thin it with broth, add the lamb and simmer for 30 minutes.', 'سخّن الجميد مع التحريك باتجاه واحد وخففه بالمرق وأضف اللحم واتركه 30 دقيقة.'], ['Cook the rice. Layer bread, rice and lamb, then almonds and sauce.', 'اطبخ الأرز، ثم رتّب الخبز والأرز واللحم واللوز واسكب اللبن.']],
    ['The national dish, measured so it fits your day.', 'الطبق الوطني، بكميات محسوبة تناسب يومك.']),
  dish('maqluba', 'Chicken maqluba, oven roasted vegetables', 'مقلوبة دجاج بخضار مشوية', 'bulk', 5, 80,
    [['thigh', 900, 'skinless chicken thighs', 'أفخاذ دجاج بلا جلد'], ['rice', 400, 'rice', 'أرز'], ['eggplant', 500, 'eggplant, sliced', 'باذنجان شرائح'], ['cauliflower', 400, 'cauliflower', 'زهرة'], oil(45)], [['2 tsp maqluba spice', 'ملعقتان صغيرتان بهارات مقلوبة'], SALT],
    [['Brush the vegetables with oil and roast at 220 C for 25 minutes.', 'ادهن الخضار بالزيت واشوها على 220 مئوية 25 دقيقة.'], ['Simmer the chicken with the spices for 25 minutes. Keep the broth.', 'اسلق الدجاج مع البهارات 25 دقيقة واحتفظ بالمرق.'], ['Layer chicken, vegetables and rice. Add 750 ml of broth, cover and cook for 25 minutes.', 'رتّب الدجاج والخضار والأرز وأضف 750 مل مرق وغطّها واطبخها 25 دقيقة.'], ['Rest for 10 minutes, then flip.', 'اتركها 10 دقائق ثم اقلبها.']],
    ['Roasting instead of frying saves hundreds of calories.', 'الشوي بدل القلي يوفر مئات السعرات.']),
  dish('musakhan', 'Musakhan', 'مسخّن', 'bulk', 4, 70,
    [['thigh', 800, 'skinless chicken thighs', 'أفخاذ دجاج بلا جلد'], onion(700), ['bread', 320, 'taboon bread', 'خبز طابون'], oil(60), ['almonds', 20, 'almonds, toasted', 'لوز محمص']], [['3 tbsp sumac', '3 ملاعق كبيرة سماق'], SALT],
    [['Rub the chicken with sumac and salt. Roast at 200 C for 40 minutes.', 'تبّل الدجاج بالسماق والملح واشوه على 200 مئوية 40 دقيقة.'], ['Cook the onions slowly in the oil for 25 minutes. Add sumac.', 'ذبّل البصل بالزيت على مهل 25 دقيقة وأضف السماق.'], ['Spread onions on the bread, add chicken and bake for 8 minutes.', 'افرد البصل على الخبز وضع الدجاج واخبزه 8 دقائق.']],
    ['Sumac, onions and olive oil over taboon bread.', 'سماق وبصل وزيت زيتون على خبز الطابون.']),
  dish('sayadieh', 'Sayadieh', 'صيادية سمك', 'bulk', 4, 60,
    [['fish', 800, 'white fish fillet', 'فيليه سمك أبيض'], ['rice', 320, 'rice', 'أرز'], onion(400), oil(45), lemon(40)], [['2 tsp cumin and 1 tsp cinnamon', 'ملعقتان صغيرتان كمون وملعقة صغيرة قرفة'], SALT],
    [['Fry the onions in the oil until very dark. Blend them with 700 ml of water.', 'اقلِ البصل بالزيت حتى يغمق جدًا واخلطه مع 700 مل ماء.'], ['Cook the rice in this broth with the spices.', 'اطبخ الأرز بهذا المرق مع البهارات.'], ['Season the fish and bake at 200 C for 14 minutes. Serve over the rice with lemon.', 'تبّل السمك واشوه على 200 مئوية 14 دقيقة وقدّمه فوق الأرز مع الليمون.']],
    ['The coastal rice dish, with fish for lean protein.', 'طبق الساحل، وبروتينه من السمك قليل الدهن.']),
  dish('molokhia', 'Molokhia with chicken', 'ملوخية بالدجاج', 'lean', 4, 50,
    [['chicken', 700, 'chicken breast', 'صدر دجاج'], ['molokhia', 800, 'chopped molokhia', 'ملوخية مفرومة'], garlic(25), oil(28), lemon(50)], [['2 tsp ground coriander', 'ملعقتان صغيرتان كزبرة ناشفة'], SALT],
    [['Simmer the chicken in 1.2 litres of water for 25 minutes, then shred it.', 'اسلق الدجاج بلتر و200 مل ماء 25 دقيقة ثم فتفته.'], ['Add the molokhia to the broth for 8 minutes. Do not let it boil hard.', 'أضف الملوخية إلى المرق 8 دقائق دون غليان قوي.'], ['Fry garlic and coriander in the oil and pour over. Finish with chicken and lemon.', 'اقلِ الثوم والكزبرة بالزيت واسكبها فوقها ثم أضف الدجاج والليمون.']],
    ['High protein, low calorie, and it takes rice beautifully.', 'بروتين عالٍ وسعرات قليلة، ومثالية مع الأرز.']),
  dish('kofta', 'Kofta in tomato sauce', 'كفتة بصلصة البندورة', 'lean', 4, 45,
    [['beef', 650, 'lean beef mince', 'لحم مفروم قليل الدهن'], onion(150), parsley(40), ['tomato', 600, 'tomatoes, blended', 'بندورة مطحونة'], garlic(10), oil(15)], [['2 tsp seven spice', 'ملعقتان صغيرتان سبع بهارات'], SALT],
    [['Mix beef, half the onion, parsley and spices. Shape into balls.', 'اخلط اللحم مع نصف البصل والبقدونس والبهارات وشكّلها كرات.'], ['Brown them in the oil, then lift them out.', 'حمّرها بالزيت ثم ارفعها.'], ['Cook the remaining onion, garlic and tomato for 10 minutes. Return the kofta for 15 minutes.', 'اطبخ باقي البصل والثوم والبندورة 10 دقائق ثم أعد الكفتة 15 دقيقة.']],
    ['Tender, saucy and easy to portion.', 'طرية وغنية بالصلصة وسهلة التقسيم.']),
  dish('mutabbal', 'Mutabbal with vegetables', 'متبّل باذنجان مع خضار', 'snack', 3, 40,
    [['eggplant', 700, 'eggplant', 'باذنجان'], ['tahini', 45, 'tahini', 'طحينة'], lemon(40), garlic(5), oil(10), ['cucumber', 300, 'cucumber sticks', 'أصابع خيار']], [SALT],
    [['Roast the whole eggplants at 220 C for 30 minutes, then peel.', 'اشوِ الباذنجان كاملًا على 220 مئوية 30 دقيقة ثم قشّره.'], ['Mash with tahini, lemon, garlic and salt.', 'اهرسه مع الطحينة والليمون والثوم والملح.'], ['Top with the oil and dip the cucumber in it.', 'زيّنه بالزيت وغمّس به الخيار.']],
    ['Smoky, creamy and light.', 'مدخّن وكريمي وخفيف.']),
];
