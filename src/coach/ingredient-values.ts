/**
 * Energy, protein, carbohydrate and fat per 100 g for every item in
 * ingredients.ts, in the state it is usually written in a recipe: meat raw,
 * grains dry, cans drained. USDA FoodData Central, rounded.
 */
type V = [kcal: number, protein: number, carbs: number, fat: number];

export const VALUES: Record<string, V> = {
  brothchicken: [6, 0.6, 0.4, 0.2], tomatopaste: [82, 4.3, 19, 0.5], tomatosauce: [35, 1.3, 7, 0.4], salsa: [29, 1.5, 6.6, 0.2], tomatocan: [24, 1.1, 5, 0.2], sundried: [258, 14, 56, 3],
  cherrytomato: [18, 0.9, 3.9, 0.2], tomato: [18, 0.9, 3.9, 0.2], garlicpowder: [331, 17, 73, 0.7], onionpowder: [341, 10, 79, 1], garlic: [149, 6.4, 33, 0.5], greenonion: [32, 1.8, 7.3, 0.2],
  onion: [40, 1.1, 9.3, 0.1], eggplant: [25, 1, 5.9, 0.2], chilipowder: [282, 13, 50, 14], blackpepper: [251, 10, 64, 3.3], bellpepper: [28, 1, 6, 0.3], chili: [35, 1.6, 7.5, 0.4],
  soysauce: [55, 8, 5, 0.6], hotsauce: [70, 1.5, 14, 0.8], sauces: [230, 1.5, 16, 18], mustard: [66, 4.4, 5, 4], vinegar: [20, 0, 0.5, 0], peanutbutter: [590, 24, 21, 50], applesauce: [42, 0.2, 11, 0.1],
  applejuice: [47, 0.3, 11.5, 0.1], lemon: [25, 0.6, 8, 0.2], sesameoil: [884, 0, 0, 100], oliveoil: [884, 0, 0, 100], oil: [884, 0, 0, 100], coconutmilk: [190, 2, 3.5, 19.5], plantmilk: [17, 0.7, 0.8, 1.2],
  buttermilk: [43, 3.5, 5, 1.1], drymilk: [362, 36, 52, 0.8], milk: [46, 3.4, 5, 1.4], cottage: [82, 11.5, 4.3, 2.3], creamcheese: [230, 7, 7, 18], sourcream: [150, 3.5, 6, 12], cream: [290, 2.3, 4, 30], icecream: [130, 3.5, 22, 3.5],
  parmesan: [420, 38, 5, 28], feta: [265, 14, 4, 21], halloumi: [320, 22, 2.5, 25], labneh: [160, 8, 5, 12], cheese: [350, 25, 3, 27], yogurt: [73, 9, 4, 2.2], eggwhite: [52, 10.9, 0.7, 0.2], noodles: [355, 11, 73, 1.8],
  egg: [147, 12.6, 0.9, 10], whey: [390, 78, 8, 6], butterbeans: [114, 7.5, 21, 0.4], greenbeans: [31, 1.8, 7, 0.2], chickpeas: [139, 7.5, 22.5, 2.4], hummus: [166, 7.9, 14.3, 9.6], edamame: [121, 12, 9, 5],
  fava: [90, 7, 14, 0.5], lentils: [352, 25, 62, 1], beans: [114, 7.5, 21, 0.5], beansprouts: [30, 3, 6, 0.2], coconut: [500, 5, 30, 42], squash: [40, 1, 10, 0.1], zucchini: [17, 1.2, 3.1, 0.3], sweetpotato: [86, 1.6, 20, 0.1],
  gnocchi: [160, 4, 34, 0.6], cornstarch: [381, 0.3, 91, 0.1], potato: [77, 2, 17.5, 0.1], shrimp: [90, 20, 0.5, 0.8], salmon: [195, 20.4, 0, 12.5], tuna: [116, 25.5, 0, 0.8], fish: [92, 19, 0, 1.5], turkey: [140, 21, 0, 6],
  chickensausage: [200, 15, 3, 14], chicken: [130, 22, 0, 4.2], lamb: [200, 19, 0, 13.5], veal: [175, 20.5, 0, 10], tofu: [144, 17.3, 2.8, 8.7], soy: [330, 51, 32, 1.2], popcorn: [380, 12, 75, 4.5], ricecake: [387, 8.2, 81.5, 2.8],
  riceflour: [364, 10, 76, 1], cauliflower: [25, 1.9, 5, 0.3], rice: [360, 7, 79, 0.7], bulgur: [342, 12, 76, 1.3], couscous: [376, 13, 77, 0.6], quinoa: [368, 14, 64, 6], barley: [352, 10, 77, 1.2], granola: [440, 10, 65, 15],
  oats: [379, 13.2, 67.7, 6.5], pasta: [360, 13, 73, 1.6], breadcrumbs: [395, 13, 72, 5.3], tortilla: [300, 8, 50, 7], bread: [255, 10.5, 46, 3.5], butter: [717, 0.9, 0.1, 81], avocado: [160, 2, 8.5, 14.7], cucumber: [15, 0.7, 3.6, 0.1],
  radish: [30, 1, 7, 0.1], spinach: [23, 2.9, 3.6, 0.4], kale: [32, 2.5, 5, 0.6], lettuce: [15, 1.4, 2.9, 0.2], cabbage: [27, 1.5, 6, 0.1], broccoli: [34, 2.8, 6.6, 0.4], carrot: [41, 0.9, 9.6, 0.2], celery: [16, 0.7, 3, 0.2],
  mushroom: [22, 3.1, 3.3, 0.3], asparagus: [20, 2.2, 3.9, 0.1], molokhia: [34, 4.7, 5.8, 0.3], okra: [33, 1.9, 7.5, 0.2], corn: [86, 3.2, 19, 1.2], snowpeas: [70, 5, 13, 0.3], leek: [50, 1.8, 11, 0.2], frozenveg: [55, 2.7, 11, 0.4],
  banana: [89, 1.1, 22.8, 0.3], berries: [50, 0.9, 12, 0.4], applefruit: [52, 0.3, 13.8, 0.2], pear: [57, 0.4, 15, 0.1], pineapplecut: [50, 0.5, 13, 0.1], pineapple: [50, 0.5, 13, 0.1], mango: [60, 0.8, 15, 0.4], orange: [47, 0.9, 12, 0.1], melon: [34, 0.8, 8, 0.2],
  grapes: [69, 0.7, 18, 0.2], stonefruit: [48, 0.9, 11.5, 0.3], pomegranate: [75, 1.2, 18, 0.7], dates: [277, 1.8, 75, 0.2], raisins: [299, 3, 79, 0.5], tahini: [595, 17, 21.2, 53.8], nuts: [600, 20, 20, 52], seeds: [520, 20, 30, 38],
  honey: [304, 0.3, 82, 0], sugar: [387, 0, 100, 0], cocoa: [480, 10, 55, 30], baking: [100, 10, 25, 1], olives: [130, 1, 5, 12], gingerfresh: [80, 1.8, 18, 0.8], freshherbs: [35, 3, 6, 0.7], coffee: [2, 0.2, 0, 0], spices: [0, 0, 0, 0],
};
/** Cooked weights: grains hold water, meat has lost some. */
export const COOKED: Record<string, V> = {
  rice: [130, 2.7, 28.2, 0.3], pasta: [155, 5.8, 31, 0.9], noodles: [138, 4.5, 25, 2], quinoa: [120, 4.4, 21.3, 1.9], bulgur: [83, 3.1, 18.6, 0.2], couscous: [112, 3.8, 23, 0.2], lentils: [116, 9, 20.1, 0.4], barley: [123, 2.3, 28, 0.4],
  chicken: [165, 30, 0, 4.5], veal: [235, 27, 0, 13.5], turkey: [180, 28, 0, 7], shrimp: [99, 24, 0.2, 0.3],
};
