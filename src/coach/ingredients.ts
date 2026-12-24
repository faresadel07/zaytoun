/**
 * Turns an ingredient line such as "1 1/2 cups brown rice, cooked" into a known
 * item and a weight in grams. Used by the shopping list and by the nutrition
 * estimate, so both agree.
 *
 * Table columns: id | English | Arabic | aisle | match | grams per cup | grams per piece
 * The first row that matches wins, so specific names come before general ones.
 */
import { parseQty } from '../lib/scale';

export type Aisle = 'produce' | 'protein' | 'dairy' | 'grains' | 'pantry' | 'spices';
export interface Item { id: string; en: string; ar: string; aisle: Aisle; match: RegExp; cup: number; piece: number }

const TABLE = `
skip|||pantry|^for the |:$|skewer|cooking spray|vegetable spray|toppings|\\bwater\\b(?!melon)(?<!in water)|\\bice\\b(?! cream)|foil|parchment|toothpick||
brothchicken|Chicken broth|مرق دجاج|pantry|(chicken|vegetable|beef|low-sodium|reduced-sodium)?.*\\b(broth|stock|bouillon)|240|10
tomatopaste|Tomato paste|معجون طماطم|pantry|tomato paste|260|170
tomatosauce|Tomato sauce|صلصة طماطم|pantry|tomato sauce|marinara|pasta sauce|spaghetti sauce|passata|tomato soup|pizza sauce|245|400
salsa|Salsa|صلصة سالسا|pantry|salsa|pico de gallo|muhammara|260|400
tomatocan|Canned tomatoes|طماطم معلبة|pantry|(can|canned|crushed|stewed|tin).*tomato|tomato.*(can\\b|canned)|240|400
sundried|Sun dried tomatoes|طماطم مجففة|pantry|sun.?dried|55|5
cherrytomato|Cherry tomatoes|طماطم كرزية|produce|(cherry|grape) tomato|150|15
tomato|Tomatoes|طماطم|produce|tomato|180|120
garlicpowder|Garlic powder|ثوم بودرة|spices|garlic (powder|salt)|granulated garlic|150|1
onionpowder|Onion powder|بصل بودرة|spices|onion (powder|soup)|120|1
garlic|Garlic|ثوم|produce|garlic|136|4
greenonion|Green onions|بصل أخضر|produce|green onion|scallion|spring onion|chive|100|15
onion|Onions|بصل|produce|onion|shallot|160|130
eggplant|Eggplant|باذنجان|produce|eggplant|aubergine|82|450
chilipowder|Chili powder|فلفل حار بودرة|spices|chil[ie]i? powder|chilli powder|red pepper flakes|chil[ie] flakes|cayenne|aleppo|gochugaru|120|1
blackpepper|Black pepper|فلفل أسود|spices|(black|white|ground|cracked|and|&) pepper|lemon pepper|^pepper|(teaspoon|tsp|dash|pinch)s? (of )?pepper|pepper to taste|115|1
bellpepper|Bell peppers|فلفل حلو|produce|bell pepper|sweet pepper|capsicum|(red|green|yellow|roasted) pepper|pepper strips|150|150
chili|Fresh chili|فلفل حار طازج|produce|jalape|chil[ie]|serrano|poblano|chilli|tomatillo|\\bpeppers?\\b|90|15
soysauce|Soy sauce|صلصة صويا|pantry|soy sauce|tamari|255|1
hotsauce|Hot sauce|صلصة حارة|pantry|hot sauce|sriracha|tabasco|harissa|gochujang|chili sauce|taco sauce|240|1
sauces|Other sauces|صلصات أخرى|pantry|(oyster|fish|worcestershire|bbq|barbecue|teriyaki|hoisin|buffalo) sauce|ketchup|mayo|miso|ranch|dressing|pesto|240|1
mustard|Mustard|خردل|pantry|mustard|250|1
vinegar|Vinegar|خل|pantry|vinegar|240|1
tuna|Tuna|تونة|protein|tuna|150|140
peanutbutter|Peanut butter|زبدة الفول السوداني|pantry|peanut butter|(almond|nut) butter|258|1
applesauce|Apple sauce|هريس تفاح|pantry|apple ?sauce|245|1
applejuice|Fruit juice|عصير فواكه|pantry|(apple|orange|pineapple|cranberry) juice|248|1
lemon|Lemons|ليمون|produce|lemon|lime|230|65
sesameoil|Sesame oil|زيت سمسم|pantry|sesame oil|218|1
oliveoil|Olive oil|زيت زيتون|pantry|olive oil|216|1
oil|Cooking oil|زيت طبخ|pantry|\\boil\\b|218|1
coconutmilk|Coconut milk|حليب جوز الهند|pantry|coconut milk|coconut cream|230|400
plantmilk|Plant milk|حليب نباتي|dairy|(almond|soy|oat|unsweetened|plant).*milk|240|1
buttermilk|Buttermilk|لبن رائب|dairy|buttermilk|kefir|245|1
drymilk|Milk powder|حليب بودرة|pantry|(dry|powdered) milk|milk powder|120|1
milk|Milk|حليب|dairy|\\bmilk\\b|half.and.half|245|1
cottage|Cottage cheese|جبنة قريش|dairy|cottage|ricotta|quark|225|1
creamcheese|Cream cheese|جبنة كريمية|dairy|cream cheese|neufch|232|1
sourcream|Sour cream|كريمة حامضة|dairy|sour cream|cr.me fra|230|1
cream|Cream|كريمة|dairy|(heavy|whipping|cooking|light|double) cream|\\bcream\\b(?! of)|240|1
icecream|Frozen yogurt|زبادي مثلج|dairy|ice cream|frozen yogurt|150|1
parmesan|Parmesan|جبنة بارميزان|dairy|parmesan|parmigiano|pecorino|100|1
feta|Feta cheese|جبنة فيتا|dairy|feta|goat cheese|150|1
halloumi|Halloumi|جبنة حلوم|dairy|halloumi|paneer|120|1
labneh|Labneh|لبنة|dairy|labneh|230|1
cheese|Cheese|جبنة|dairy|cheese|cheddar|mozzarella|gruyere|provolone|113|25
yogurt|Greek yogurt|لبن يوناني|dairy|yogh?urt|skyr|245|170
eggwhite|Egg whites|بياض بيض|protein|egg whites?|egg substitute|243|33
noodles|Noodles|نودلز|grains|noodle|ramen|udon|soba|vermicelli|160|80
egg|Eggs|بيض|protein|\\beggs?\\b|243|50
whey|Protein powder|بروتين بودرة|pantry|whey|protein powder|casein|(pea|plant|vegan) protein|collagen|120|30
butterbeans|White beans|فاصوليا بيضاء|pantry|butter bean|white bean|cannellini|navy bean|great northern|177|400
greenbeans|Green beans|فاصوليا خضراء|produce|green bean|125|6
chickpeas|Chickpeas|حمص حب|pantry|chickpea|garbanzo|164|400
hummus|Hummus|حمص متبّل|pantry|hummus|240|1
edamame|Edamame|إدامامي|produce|edamame|155|1
fava|Fava beans|فول مدمس|pantry|fava|\\bful\\b|foul medames|170|400
lentils|Lentils|عدس|pantry|lentil|200|400
beans|Beans|فاصوليا|pantry|\\bbeans?\\b(?!.*sprout)|177|400
beansprouts|Bean sprouts|براعم فاصوليا|produce|sprouts?$|bean sprout|104|1
coconut|Coconut|جوز هند|pantry|coconut|80|1
squash|Pumpkin and squash|يقطين|produce|butternut|pumpkin(?! seed)|acorn squash|winter squash|kabocha|200|900
zucchini|Zucchini|كوسا|produce|zucchini|squash|courgette|125|200
sweetpotato|Sweet potatoes|بطاطا حلوة|produce|sweet potato|yam\\b|133|150
gnocchi|Gnocchi|نيوكي|grains|gnocchi|dumpling wrap|wonton|150|10
cornstarch|Corn starch|نشا|pantry|starch|128|1
potato|Potatoes|بطاطا|produce|potato|hash brown|150|180
shrimp|Shrimp|روبيان|protein|shrimp|prawn|145|12
salmon|Salmon|سلمون|protein|salmon|150|150
fish|White fish|سمك أبيض|protein|\\bcod\\b|tilapia|halibut|white fish|\\bfish\\b|sea bass|seabass|trout|haddock|catfish|mackerel|sardine|snapper|hamour|pollock|crab|scallop|squid|anchov|150|150
turkey|Turkey|ديك رومي|protein|turkey|140|120
chickensausage|Halal sausage|نقانق حلال|protein|sausage|pepperoni|bacon|\\bham\\b|chorizo|bresaola|130|60
chicken|Chicken|دجاج|protein|chicken|140|130
lamb|Lamb|لحم خروف|protein|lamb|mutton|225|150
veal|Beef|لحم بقري|protein|beef|steak|sirloin|rib ?eye|veal|brisket|ground (round|chuck)|\\bmeat\\b|meatball|liver|bison|\\bmince\\b|225|200
tofu|Tofu|توفو|protein|tofu|tempeh|seitan|250|400
soy|Soy chunks|قطع صويا|pantry|soy (chunk|curl|protein)|tvp|60|1
popcorn|Popcorn|بوشار|pantry|popcorn|8|1
ricecake|Rice cakes|كعك الأرز|grains|rice cake|rice paper|10|9
riceflour|Flour|طحين|pantry|flour(?! tortilla)|cornmeal|semolina|baking mix|bisquick|125|1
cauliflower|Cauliflower|قرنبيط|produce|cauliflower|107|600
rice|Rice|أرز|grains|\\brice\\b|risotto|arborio|basmati|185|1
bulgur|Bulgur|برغل|grains|bulgur|freekeh|farro|180|1
couscous|Couscous|كسكس|grains|couscous|maftoul|173|1
quinoa|Quinoa|كينوا|grains|quinoa|170|1
barley|Barley|شعير|grains|barley|millet|grits|polenta|184|1
granola|Granola|جرانولا|grains|granola|muesli|cereal|corn flakes|shredded wheat|60|1
oats|Oats|شوفان|grains|\\boats?\\b|oatmeal|85|1
pasta|Pasta|معكرونة|grains|pasta|spaghetti|macaroni|penne|fettuc|lasagn|orzo|linguine|rotini|shells|ziti|spaetzle|farfalle|100|1
breadcrumbs|Breadcrumbs|فتات خبز|grains|crumbs?\\b|panko|cracker|crouton|100|1
tortilla|Tortillas|خبز تورتيلا|grains|tortilla|taco shell|chapati|naan|\\broti\\b|lavash|\\bwraps?\\b|50|45
bread|Bread|خبز|grains|bread|\\btoasts?\\b|baguette|\\bpita|bagel|\\bbuns?\\b|roll\\b|rolls\\b|muffin|sourdough|biscuit|dough|pie crust|40|40
butter|Butter|زبدة|dairy|\\bbutter\\b|margarine|ghee|227|1
avocado|Avocado|أفوكادو|produce|avocado|guacamole|150|150
cucumber|Cucumbers|خيار|produce|cucumber|pickle|gherkin|120|150
radish|Radishes|فجل|produce|radish|daikon|turnip|beet|kohlrabi|rutabaga|parsnip|120|50
spinach|Spinach|سبانخ|produce|spinach|45|1
kale|Leafy greens|خضار ورقية|produce|kale|chard|collard|bok choy|pak choi|\\bgreens\\b|50|100
lettuce|Lettuce|خس|produce|lettuce|romaine|arugula|rocket|mixed greens|salad (mix|leaves)|45|15
cabbage|Cabbage|ملفوف|produce|cabbage|coleslaw|brussels|sauerkraut|kimchi|endive|jicama|bamboo shoot|90|900
broccoli|Broccoli|بروكلي|produce|broccoli|90|300
carrot|Carrots|جزر|produce|carrot|120|65
celery|Celery|كرفس|produce|celery|100|40
mushroom|Mushrooms|فطر|produce|mushroom|80|18
asparagus|Asparagus|هليون|produce|asparagus|134|16
molokhia|Molokhia|ملوخية|produce|molokhia|60|1
okra|Okra|بامية|produce|okra|100|12
corn|Corn|ذرة|produce|\\bcorn\\b|hominy|kernel|165|100
snowpeas|Peas|بازلاء|produce|\\bpeas?\\b|145|3
leek|Leeks|كراث|produce|leek|fennel|artichoke|89|90
frozenveg|Mixed vegetables|خضار مشكلة|produce|vegetables|veggies|stir.fry (mix|veg)|130|1
banana|Bananas|موز|produce|banana|150|120
berries|Berries|توت|produce|berr(y|ies)|145|12
applefruit|Apples|تفاح|produce|(?<!pine)apple|125|180
pear|Pears|إجاص|produce|\\bpears?\\b|140|170
pineapplecut|Pineapple|أناناس|produce|pineapple (spear|ring|slice|chunk)|165|45
pineapple|Pineapple|أناناس|produce|pineapple|165|900
mango|Mango|مانجو|produce|mango|papaya|165|300
orange|Oranges|برتقال|produce|orange|mandarin|clementine|grapefruit|180|130
melon|Melon|شمام وبطيخ|produce|melon|cantaloupe|160|1000
grapes|Grapes|عنب|produce|grapes?|150|5
stonefruit|Peaches|دراق|produce|peach|nectarine|apricot|plum|cherr|155|130
pomegranate|Pomegranate|رمان|produce|pomegranate(?! molasses)|kiwi|\\bfigs?\\b|174|150
dates|Dates|تمر|produce|\\bdates?\\b|147|20
raisins|Dried fruit|فواكه مجففة|pantry|raisin|cranberr|currant|dried fruit|sultana|145|1
tahini|Tahini|طحينة|pantry|tahini|240|1
nuts|Nuts|مكسرات|pantry|almond|walnut|pecan|cashew|pistachio|peanut|pine nut|hazelnut|\\bnuts\\b|130|1.5
seeds|Seeds|بذور|pantry|seeds?\\b|chia|flax|\\bhemp|150|1
honey|Honey|عسل|pantry|honey|maple|molasses|syrup|agave|\\bjam\\b|jelly|date paste|330|1
sugar|Sugar|سكر|pantry|sugar|sweetener|stevia|splenda|erythritol|200|1
cocoa|Cocoa and dark chocolate|كاكاو وشوكولاتة داكنة|pantry|cocoa|cacao|chocolate|\\bchips\\b|85|1
baking|Baking powder|بيكنج باودر|pantry|baking (powder|soda)|yeast|gelatin|220|1
olives|Olives|زيتون حب|pantry|olives?\\b|caper|135|4
gingerfresh|Fresh ginger|زنجبيل طازج|produce|(fresh|grated|minced|thumb|inch|piece|knob|sliced) ?(of )?.*ginger|96|15
freshherbs|Fresh herbs|أعشاب طازجة|produce|(fresh|bunch|sprig|leaves|chopped|handful|cup|\\bg\\b).*(parsley|cilantro|coriander|mint|dill|basil|thyme|rosemary|sage)|^(parsley|cilantro|mint|basil|dill|coriander)|(parsley|cilantro|mint|basil|dill), (chopped|torn|fresh)|25|5
coffee|Coffee and tea|قهوة وشاي|pantry|coffee|espresso|matcha|\\btea\\b|240|2
spices|Spices and salt|بهارات وملح|spices|salt|cumin|paprika|oregano|cinnamon|turmeric|curry|thyme|rosemary|seasoning|za.?atar|sumac|baharat|garam|cardamom|nutmeg|bay lea|basil|parsley|dill|coriander|cilantro|mint|vanilla|ginger|spice|clove|sage|allspice|extract|saffron|marjoram|lemongrass|nori|dried lim|ras el hanout|star anise|herbs|100|1
`;

/** Regex alternation uses the pipe too, so only the outer columns are split on it. */
function parseRow(row: string): Item {
  const cols = row.split('|');
  const [id, en, ar, aisle] = cols;
  const cup = Number(cols[cols.length - 2]) || 0;
  const piece = Number(cols[cols.length - 1]) || 0;
  return { id, en, ar, aisle: aisle as Aisle, match: new RegExp(cols.slice(4, -2).join('|'), 'i'), cup, piece };
}
export const ITEMS: Item[] = TABLE.trim().split('\n').map(parseRow);
export const ITEM_BY_ID = new Map(ITEMS.map((i) => [i.id, i]));

const VOLUME: [RegExp, number][] = [
  [/^cups?\b/i, 1], [/^(tablespoons?|tbsps?|tbs)\b\.?/i, 1 / 16], [/^(teaspoons?|tsps?)\b\.?/i, 1 / 48],
  [/^(ml|millilit(er|re)s?)\b/i, 1 / 240], [/^(l|lit(er|re)s?)\b/i, 1000 / 240], [/^(quarts?|qt)\b/i, 4], [/^pints?\b/i, 2], [/^(dash|pinch)(es)?\b/i, 1 / 384],
];
const MASS: [RegExp, number][] = [
  [/^(g|gr|grams?|gm)\b/i, 1], [/^(kg|kilos?|kilograms?)\b/i, 1000], [/^(oz|ounces?)\b\.?/i, 28.35], [/^(lbs?|pounds?)\b\.?/i, 453.6],
];
const COOKED = /\b(cooked|leftover|pouch)\b/i;
/** Cooked weight to the dry weight you buy. */
const DRY: Record<string, number> = { rice: 0.36, pasta: 0.42, quinoa: 0.35, bulgur: 0.35, couscous: 0.4, lentils: 0.42, barley: 0.33, noodles: 0.42 };

export interface Parsed { item: Item; grams: number; cooked: boolean }

export function findItem(text: string): Item | null {
  return ITEMS.find((i) => i.match.test(text)) ?? null;
}
/** Water, skewers, spray and section titles. */
export const isNotFood = (line: string) => findItem(line)?.id === 'skip';
/** Drops notes and alternatives: "1 onion (or 1 tsp onion powder)" is an onion. */
const mainPart = (s: string) => s.replace(/\([^)]*\)?/g, ' ').replace(/,? or .*/i, ' ').trim();

/** Null when the line is not something you buy, or is not recognised. */
export function parseIngredient(line: string): Parsed | null {
  const text = line.trim().replace(/^(about|approx\.?|~)\s*/i, '');
  // A quantity written inside brackets is the exact one: "1 can (15 ounces) beans".
  const q = parseQty(text);
  const rest = (q?.rest ?? text).replace(/^(-|to)\s*\d+(\.\d+)?\s*/i, '').replace(/^(large|medium|small|heaped|level|heaping|packed|of)\s+/i, '').trim();
  const item = findItem(mainPart(rest)) ?? findItem(rest) ?? findItem(text);
  if (!item || item.id === 'skip') return null;
  const cooked = COOKED.test(text) && !/uncooked/i.test(text);
  const qty = q?.value ?? 0;
  const inside = text.match(/\((?:about )?(\d+(?:\.\d+)?)[ -]?(ounces?|oz|g|grams?|pounds?|lbs?)\b/i);
  const each = /^(cans?|jars?|packages?|pkg|bags?|box(es)?|tins?|containers?|blocks?|packets?|fillets?|breasts?)\b/i.test(rest);
  if (inside && each) {
    const unit = MASS.find(([r]) => r.test(inside[2]));
    return { item, grams: (qty || 1) * Number(inside[1]) * (unit?.[1] ?? 1), cooked };
  }
  const total = text.match(/\((\d+) g total\)/i);
  if (total) return { item, grams: Number(total[1]), cooked };
  if (/\bslices?\b/i.test(rest) && item.aisle === 'produce') return { item, grams: qty * 12, cooked };
  // "4 6-ounce chicken thighs": count times the size of each.
  const sized = rest.match(/^\(?(\d+(?:\.\d+)?)[ -](ounces?|oz)\b/i);
  if (sized && qty) return { item, grams: qty * Number(sized[1]) * 28.35, cooked };
  for (const [r, k] of MASS) if (r.test(rest)) return { item, grams: qty * k, cooked };
  for (const [r, k] of VOLUME) if (r.test(rest)) return { item, grams: qty * k * item.cup, cooked };
  const size = /\blarge\b/i.test(text) && item.id !== 'egg' ? 1.3 : /\bsmall\b/i.test(text) ? 0.7 : 1;
  return { item, grams: qty * item.piece * size, cooked };
}

/** Grams to put in the trolley for a parsed line. */
export const gramsToBuy = (p: Parsed) => (p.cooked && DRY[p.item.id] ? p.grams * DRY[p.item.id] : p.grams);
