/**
 * Universal search: one Fuse.js query against every library on the site at
 * once. The index is built lazily on first use (dynamic imports for each
 * data file so the homepage does not pay the cost) and cached forever.
 */
import Fuse, { type IFuseOptions } from 'fuse.js';
import { matchRecipes, type Entry } from '../api/match';

export type SearchResultType = 'recipe' | 'film' | 'chef' | 'skill' | 'market' | 'drink';

export interface UniversalResult {
  id: string;
  type: SearchResultType;
  title: string;
  titleAr?: string;
  subtitle?: string;
  subtitleAr?: string;
  image?: string;
  href: string;
  searchText: string;
}

const FUSE_OPTS: IFuseOptions<UniversalResult> = {
  keys: [
    { name: 'title', weight: 0.4 },
    { name: 'titleAr', weight: 0.4 },
    { name: 'searchText', weight: 0.2 },
  ],
  threshold: 0.25,
  minMatchCharLength: 2,
  ignoreLocation: true,
};

interface IndexBundle {
  entries: Entry[];
  byId: Map<string, UniversalResult>;
  recipes: Fuse<UniversalResult>;
  film: Fuse<UniversalResult>;
  chef: Fuse<UniversalResult>;
  skill: Fuse<UniversalResult>;
  market: Fuse<UniversalResult>;
  drink: Fuse<UniversalResult>;
  // Source arrays kept around for the "Did you mean?" fuzzy fallback so we
  // do not have to peek at Fuse internals.
  allItems: UniversalResult[];
}

let cached: IndexBundle | null = null;
let buildPromise: Promise<IndexBundle> | null = null;

export function loadUniversalIndex(): Promise<IndexBundle> {
  if (cached) return Promise.resolve(cached);
  if (buildPromise) return buildPromise;

  buildPromise = (async () => {
    const [entries, filmsMod, chefsMod, skillsMod, marketsMod, drinksMod, names] = await Promise.all([
      import('../api/catalogue').then((m) => m.catalogue()),
      import('../data/food-films'),
      import('../data/chef-hall'),
      import('../data/skills-academy'),
      import('../data/world-markets'),
      import('../data/drinks-library'),
      import('../data/library-names'),
    ]);

    const recipes: UniversalResult[] = entries.map(({ item: r, words }) => ({
      id: r.id,
      type: 'recipe',
      title: r.title,
      titleAr: r.titleAr,
      subtitle: [r.area, r.category].filter(Boolean).join(', '),
      subtitleAr: [r.areaAr, r.categoryAr].filter(Boolean).join('، '),
      image: r.image,
      href: r.href ?? `/recipe/${r.id}`,
      searchText: words,
    }));

    const films: UniversalResult[] = filmsMod.FOOD_FILMS.map((f) => ({
      id: f.id,
      type: 'film',
      title: f.title,
      titleAr: f.titleAr,
      subtitle: [f.series, f.channel].filter(Boolean).join(', '),
      image: `https://img.youtube.com/vi/${f.videoId}/hqdefault.jpg`,
      href: `/films#film-${f.id}`,
      searchText: [f.title, f.series ?? '', f.channel, f.region ?? '', f.blurb].join(' '),
    }));

    const chefs: UniversalResult[] = chefsMod.CHEFS.map((c) => ({
      id: c.id,
      type: 'chef',
      title: c.name,
      titleAr: names.CHEF_NAMES_AR[c.id],
      subtitle: c.cuisine,
      subtitleAr: c.cuisineAr,
      image: `https://img.youtube.com/vi/${c.videoId}/hqdefault.jpg`,
      href: `/chefs#chef-${c.id}`,
      searchText: [
        c.name,
        c.nationality,
        c.cuisine,
        c.bio,
        ...(c.restaurants ?? []),
        ...(c.books ?? []),
      ].join(' '),
    }));

    const skills: UniversalResult[] = skillsMod.COOKING_SKILLS.map((s) => ({
      id: s.id,
      type: 'skill',
      title: s.name,
      titleAr: s.nameAr,
      subtitle: s.channel,
      image: `https://img.youtube.com/vi/${s.videoId}/hqdefault.jpg`,
      href: `/academy#skill-${s.id}`,
      searchText: [s.name, s.channel, s.description, s.whenToUse, s.commonMistake ?? ''].join(' '),
    }));

    const markets: UniversalResult[] = marketsMod.WORLD_MARKETS.map((m) => ({
      id: m.id,
      type: 'market',
      title: m.name,
      titleAr: names.MARKET_NAMES_AR[m.id]?.[0],
      subtitle: `${m.city}, ${m.country}`,
      subtitleAr: names.MARKET_NAMES_AR[m.id]?.[1],
      image: `https://img.youtube.com/vi/${m.videoId}/hqdefault.jpg`,
      href: `/markets?view=markets#market-${m.id}`,
      searchText: [
        m.name,
        m.nameLocal ?? '',
        m.city,
        m.country,
        m.blurb,
        m.history,
        ...m.signatureFoods,
      ].join(' '),
    }));

    const drinks: UniversalResult[] = drinksMod.DRINKS.map((d) => ({
      id: d.id,
      type: 'drink',
      title: d.name,
      titleAr: d.nameAr,
      subtitle: d.origin.split('.')[0],
      subtitleAr: d.originAr?.split('.')[0],
      image: `https://img.youtube.com/vi/${d.videoId}/hqdefault.jpg`,
      href: `/drinks#drink-${d.id}`,
      searchText: [d.name, d.nameAr ?? '', d.origin, d.story, ...d.ingredients].join(' '),
    }));

    cached = {
      entries,
      byId: new Map(recipes.map((r) => [r.id, r])),
      recipes: new Fuse(recipes, FUSE_OPTS),
      film: new Fuse(films, FUSE_OPTS),
      chef: new Fuse(chefs, FUSE_OPTS),
      skill: new Fuse(skills, FUSE_OPTS),
      market: new Fuse(markets, FUSE_OPTS),
      drink: new Fuse(drinks, FUSE_OPTS),
      allItems: [...recipes, ...films, ...chefs, ...skills, ...markets, ...drinks],
    };
    return cached;
  })();

  return buildPromise;
}

export interface GroupedResults {
  recipes: UniversalResult[];
  films: UniversalResult[];
  chefs: UniversalResult[];
  skills: UniversalResult[];
  markets: UniversalResult[];
  drinks: UniversalResult[];
  total: number;
}

/** `english` is the query in English: part of the library text is only in English. */
export function searchUniversal(query: string, limitPerType = 3, english = query): GroupedResults | null {
  if (!cached) return null;
  if (!query || query.length < 2) {
    return { recipes: [], films: [], chefs: [], skills: [], markets: [], drinks: [], total: 0 };
  }
  const exact = matchRecipes(cached.entries, query).slice(0, limitPerType + 2);
  const recipes = exact.length
    ? exact.map((r) => cached!.byId.get(r.item.id)!)
    : cached.recipes.search(query, { limit: limitPerType + 1 }).map((h) => h.item);
  // The visitor's own words first, then the English meaning.
  const both = (fuse: Fuse<UniversalResult>) => [...new Set([...fuse.search(query, { limit: limitPerType }), ...(english === query ? [] : fuse.search(english, { limit: limitPerType }))].map((h) => h.item))].slice(0, limitPerType);
  const films = both(cached.film);
  const chefs = both(cached.chef);
  const skills = both(cached.skill);
  const markets = both(cached.market);
  const drinks = both(cached.drink);
  return {
    recipes,
    films,
    chefs,
    skills,
    markets,
    drinks,
    total: recipes.length + films.length + chefs.length + skills.length + markets.length + drinks.length,
  };
}

/**
 * Used when the strict search returned zero hits. Re-runs with a much
 * looser threshold to find the single closest title, used for "Did you
 * mean...?" suggestions.
 */
let looseFuseCache: Fuse<UniversalResult> | null = null;

export function suggestClosest(query: string): UniversalResult | null {
  if (!cached || !query || query.length < 2) return null;
  if (!looseFuseCache) {
    looseFuseCache = new Fuse(cached.allItems, { ...FUSE_OPTS, threshold: 0.5 });
  }
  const hits = looseFuseCache.search(query, { limit: 1 });
  return hits.length > 0 ? hits[0].item : null;
}

// Suggested chips shown when the search box is empty. Hand-picked.
export const SUGGESTED_QUERIES: { en: string; ar: string }[] = [
  { en: 'hummus', ar: 'حمص' },
  { en: 'mansaf', ar: 'منسف' },
  { en: 'pizza', ar: 'بيتزا' },
  { en: 'chicken', ar: 'دجاج' },
  { en: 'pasta', ar: 'باستا' },
  { en: 'falafel', ar: 'فلافل' },
  { en: 'kabsa', ar: 'كبسة' },
  { en: 'dessert', ar: 'حلويات' },
];
