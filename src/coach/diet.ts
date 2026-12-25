/**
 * Reads an ingredient list and says what it contains. Whole words only, and
 * false friends are removed first, so "fryer" is not rye, "eggplant" is not
 * egg, and "peanut butter" is not dairy.
 */
import type { FitnessRecipe } from '../data/fitness-recipes';
import type { Allergen, Profile, Unwanted } from './types';

export type ProteinSource = 'chicken' | 'beef' | 'fish' | 'egg' | 'plant' | 'dairy' | 'mixed';
export interface DietInfo {
  halal: boolean;
  vegetarian: boolean;
  vegan: boolean;
  contains: Set<Allergen>;
  source: ProteinSource;
  /** Title and ingredients in lower case, for single foods. */
  text: string;
}

const FALSE_FRIENDS = /\b(?:butter ?beans?|butternut|butter lettuce|cream of tartar|egg ?plants?|nutmeg|coconut (?:milk|cream|yogh?urt|flour|oil)|(?:almond|soy|oat|rice|cashew) milk|(?:peanut|almond|cashew|nut) butter|(?:rice|corn|almond|chickpea) flour|rice noodles?|corn tortillas?|rice (?:paper|cakes?|vinegar)|gluten[- ]free [a-z]+|(?:vegan|dairy[- ]free) [a-z]+|(?:turkey|beef|chicken) (?:bacon|ham|sausages?|pepperoni|chorizo)|(?:red|white|rice)? ?wine vinegar|mirin substitute|non[- ]?dairy|cocoa butter|oyster mushrooms?|water chestnuts?)\b/g;
const NUT_HINT = /\b(?:almonds?|cashews?|walnuts?|pecans?|hazelnuts?|pistachios?|macadamias?|peanuts?|pine nuts?|nuts?|nut butter|praline)\b/;
const HAS = {
  pork: /\b(?:pork|bacon|ham|prosciutto|pancetta|guanciale|chorizo|salami|pepperoni|lard|lardons?|gammon|chashu)\b/,
  alcohol: /\b(?:wine|beer|vodka|rum|brandy|sherry|whiske?y|bourbon|mirin|sake|cognac|marsala|vermouth|stout|lager|ale|liqueur|champagne|prosecco|tequila|gin|amaretto|kirsch|port)\b/,
  poultry: /\b(?:chicken|turkey|poultry|duck|hen|quail)\b/,
  red: /\b(?:beef|steak|lamb|mutton|veal|goat meat|venison|bison|ribeye|sirloin|brisket|oxtail|liver|meatballs?|kofta|mince|minced meat|sausages?|hot dogs?|pastrami)\b/,
  fish: /\b(?:fish|salmon|tuna|cod|tilapia|mackerel|sardines?|anchov(?:y|ies)|trout|halibut|sea bass|haddock|catfish|snapper|shrimps?|prawns?|crab|lobster|oysters?|clams?|mussels?|squid|calamari|octopus|scallops?|seafood)\b/,
  animalExtra: /\b(?:gelatine?|bone broth|worcestershire)\b/,
  dairy: /\b(?:milk|buttermilk|chees[ey]\w*|cheddar|feta|paneer|mozzarella|parmesan|parmigiano|pecorino|gruyere|ricotta|halloumi|yogh?urt|skyr|labneh|labaneh|kefir|cream|butter|ghee|whey|casein|creme|quark|protein powder)\b/,
  egg: /\b(?:eggs?|omelett?es?|mayonnaise|mayo|meringue|frittata)\b/,
  gluten: /\b(?:flour|wheat|bread|breadcrumbs|panko|pasta|spaghetti|macaroni|penne|fettuccine|linguine|lasagn[ae]|orzo|noodles?|ramen|udon|soba|tortillas?|wraps?|pitas?|naan|bagels?|buns?|rolls?|croutons?|crackers?|cereal|granola|oats?|oatmeal|barley|rye|couscous|bulgur|freekeh|farro|semolina|pretzels?|soy sauce|teriyaki|seitan|muffins?|toast|baguette|phyllo|filo|burger|worcestershire)\b/,
  honey: /\bhoney\b/,
  plant: /\b(?:tofu|tempeh|seitan|lentils?|chickpeas?|garbanzo|edamame|beans?|pea protein|quinoa|hummus|falafel|soy)\b/,
};

const RED_IN_TURKEY = /\b(?:turkey|chicken) (?:mince|sausages?|meatballs?|bacon|hot dogs?)\b/g;
export const WITHOUT: Record<Unwanted, { en: string; ar: string; re: RegExp }> = {
  sesame: { en: 'Sesame', ar: 'السمسم والطحينة', re: /sesame|tahini|hummus|halva|za'?atar|dukkah/ },
  soy: { en: 'Soy', ar: 'الصويا', re: /\bsoy|soya|tofu|tempeh|edamame|teriyaki|\bmiso\b/ },
  shellfish: { en: 'Shrimp and shellfish', ar: 'الروبيان والمحار', re: /shrimp|prawn|\bcrab|lobster|oyster(?! mushroom)|clam|mussel|squid|calamari|octopus|scallop/ },
  legumes: { en: 'Beans and lentils', ar: 'البقوليات', re: /(?<!green )(?<!vanilla )(?<!coffee )(?<!cocoa )\bbeans?\b|lentil|chickpea|garbanzo|hummus|falafel|\bful\b|edamame|\bpeas?\b|koshari/ },
  spicy: { en: 'Spicy food', ar: 'الحار', re: /chill?i|jalape|cayenne|sriracha|hot sauce|hot pepper|harissa|gochu|shatta|red pepper flakes|habanero|serrano/ },
  mushroom: { en: 'Mushrooms', ar: 'الفطر', re: /mushroom|shiitake|portobello/ },
  eggplant: { en: 'Eggplant', ar: 'الباذنجان', re: /egg ?plant|aubergine|moutabal|baba gh?an/ },
  redmeat: { en: 'Red meat', ar: 'اللحوم الحمراء', re: HAS.red },
  chicken: { en: 'Chicken', ar: 'الدجاج', re: HAS.poultry },
  coconut: { en: 'Coconut', ar: 'جوز الهند', re: /coconut/ },
  avocado: { en: 'Avocado', ar: 'الأفوكادو', re: /avocado|guacamole/ },
};
export const UNWANTED = Object.keys(WITHOUT) as Unwanted[];
export const mentions = (text: string, w: Unwanted) => WITHOUT[w].re.test(w === 'redmeat' ? text.replace(RED_IN_TURKEY, ' ') : text);

export function analyse(title: string, ingredients: string[]): DietInfo {
  const raw = `${title} ; ${ingredients.join(' ; ')}`.toLowerCase();
  const t = raw.replace(FALSE_FRIENDS, ' ');
  const meat = HAS.pork.test(t) || HAS.poultry.test(t) || HAS.red.test(t) || HAS.fish.test(t) || HAS.animalExtra.test(t)
    || /\b(?:turkey|beef|chicken) (?:bacon|ham|sausages?|pepperoni|chorizo)\b/.test(raw);
  const contains = new Set<Allergen>();
  if (HAS.dairy.test(t)) contains.add('dairy');
  if (HAS.egg.test(t)) contains.add('egg');
  if (HAS.gluten.test(t)) contains.add('gluten');
  if (HAS.fish.test(t)) contains.add('fish');
  if (NUT_HINT.test(raw) || /\b(?:almond|cashew) (?:milk|butter|flour)\b/.test(raw)) contains.add('nuts');

  // The title is the best clue to the main protein; ingredients come second.
  const pick = (s: string): ProteinSource | null =>
    HAS.fish.test(s) ? 'fish' : HAS.poultry.test(s) ? 'chicken' : HAS.red.test(s) ? 'beef' : null;
  const noStock = t.replace(/\b(?:chicken|beef|fish) (?:broth|stock|bouillon|sauce)\b/g, ' ');
  const source = pick(title.toLowerCase()) ?? pick(noStock)
    ?? (HAS.egg.test(t) ? 'egg' : HAS.plant.test(t) ? 'plant' : contains.has('dairy') ? 'dairy' : 'mixed');

  return {
    halal: !HAS.pork.test(t) && !HAS.alcohol.test(t),
    vegetarian: !meat,
    vegan: !meat && !contains.has('dairy') && !contains.has('egg') && !HAS.honey.test(t),
    contains,
    source,
    text: raw,
  };
}

const PORK_BY_DEFAULT = /\b(?:sausages?|sausagemeat|black pudding|frankfurters?|hot ?dogs?|mortadella|speck|cider|calvados|guinness|madeira|grand marnier|cointreau|irish cream|kahlua)\b/;
const SAFE_SAUSAGE = /\b(?:beef|chicken|turkey|lamb|vegetarian|vegan|veggie) (?:sausages?|hot ?dogs?|frankfurters?)\b|cider vinegar/g;
/** The rule for TheMealDB, where the steps can name what the ingredient list leaves out. */
export function halalMeal(title: string, names: string[], steps: string, category?: string | null): boolean {
  const words = [title, ...names, steps].join(' ; ').toLowerCase();
  return category !== 'Pork' && analyse(title, [...names, steps]).halal && !PORK_BY_DEFAULT.test(words.replace(SAFE_SAUSAGE, ' '));
}

const cache = new WeakMap<FitnessRecipe, DietInfo>();
export function dietOf(r: FitnessRecipe): DietInfo {
  let d = cache.get(r);
  if (!d) { d = analyse(r.title, r.ingredients); cache.set(r, d); }
  return d;
}

export function allowed(d: DietInfo, p: Pick<Profile, 'diet' | 'avoid' | 'without'>): boolean {
  if (!d.halal) return false;
  if (p.diet === 'vegetarian' && !d.vegetarian) return false;
  if (p.diet === 'vegan' && !d.vegan) return false;
  if (p.without?.some((w) => mentions(d.text, w))) return false;
  return !p.avoid.some((a) => d.contains.has(a));
}
