import { Link, useSearchParams } from 'react-router-dom';
import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { FAMOUS_RESTAURANTS } from '../data/famous-restaurants';
import { FOOD_CITIES } from '../data/food-cities';
import { MARKET_NAMES_AR } from '../data/library-names';
import { WORLD_MARKETS } from '../data/world-markets';
import { useTranslation } from '../i18n';
import { videoImage } from '../lib/video-image';

const REGIONS: [id: string, en: string, ar: string][] = [['middle-east', 'Middle East', 'الشرق الأوسط'], ['africa', 'Africa', 'أفريقيا'], ['europe', 'Europe', 'أوروبا'], ['asia', 'Asia', 'آسيا'], ['americas', 'Americas', 'الأمريكتان']];
const TYPES: [id: string, en: string, ar: string][] = [['arab', 'Arab world', 'العالم العربي'], ['street', 'Street food', 'أكل الشارع'], ['institution', 'Classics', 'مطاعم عريقة'], ['fine-dining', 'Fine dining', 'مطاعم راقية']];
const TABS: [id: string, en: string, ar: string][] = [['cities', 'Cities', 'مدن'], ['markets', 'Markets', 'أسواق'], ['restaurants', 'Restaurants', 'مطاعم']];

/** Three small guides in one page: /markets, ?view=markets and ?view=restaurants. */
export default function WorldMarketsPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [params] = useSearchParams();
  const view = TABS.find(([id]) => id === params.get('view'))?.[0] ?? 'cities';
  const groups = (list: typeof REGIONS) => list.map(([id, en, arText]) => ({ id, label: l(en, arText) }));
  const known = l('Known for', 'تشتهر بـ');

  const cities: LibraryItem[] = FOOD_CITIES.map((c) => ({
    id: `city-${c.id}`, title: l(c.name, c.nameAr), sub: l(c.country, c.countryAr), image: c.image, groups: [c.region],
    words: [c.name, c.nameAr, c.country, c.countryAr, ...c.signatureDishes, ...(c.signatureDishesAr ?? [])].join(' '),
  }));
  const markets: LibraryItem[] = WORLD_MARKETS.map((m) => ({
    id: `market-${m.id}`, title: l(m.name, MARKET_NAMES_AR[m.id]?.[0] ?? m.name), sub: l(`${m.city}, ${m.country}`, MARKET_NAMES_AR[m.id]?.[1] ?? m.city), image: videoImage(m.videoId), groups: [m.region],
    words: [m.name, m.city, m.country, ...(MARKET_NAMES_AR[m.id] ?? []), ...m.signatureFoods, ...(m.signatureFoodsAr ?? [])].join(' '),
  }));
  const restaurants: LibraryItem[] = [...FAMOUS_RESTAURANTS].sort((a, b) => TYPES.findIndex(([id]) => id === a.type) - TYPES.findIndex(([id]) => id === b.type)).map((r) => ({
    id: `r-${r.id}`, title: l(r.name, r.nameAr), sub: l(`${r.city}, ${r.cuisine}`, `${r.cityAr}، ${r.cuisineAr}`), groups: [r.type],
    words: [r.name, r.nameAr, r.city, r.cityAr, r.country, r.countryAr, r.cuisine, r.cuisineAr, ...r.signatureDishes, ...(r.signatureDishesAr ?? [])].join(' '),
  }));

  const detail = (id: string) => {
    const c = FOOD_CITIES.find((x) => `city-${x.id}` === id);
    if (c) return <LibraryDetail title={l(c.name, c.nameAr)} image={c.image} text={[l(c.blurb, c.blurbAr ?? c.blurb)]} lists={[{ title: known, items: ar ? c.signatureDishesAr : c.signatureDishes }]} place={`${c.name}, ${c.country}`} />;
    const m = WORLD_MARKETS.find((x) => `market-${x.id}` === id);
    if (m) return <LibraryDetail title={l(m.name, MARKET_NAMES_AR[m.id]?.[0] ?? m.name)} videoId={m.videoId} text={[l(m.blurb, m.blurbAr ?? m.blurb), l(m.history, m.historyAr ?? m.history)]} facts={[[l('Kind', 'النوع'), l(m.marketType, m.marketTypeAr ?? m.marketType)], [l('Since', 'منذ'), m.yearFounded]]} lists={[{ title: l('What to eat', 'ماذا تأكل'), items: ar ? m.signatureFoodsAr : m.signatureFoods }]} place={`${m.name}, ${m.city}`} />;
    const r = FAMOUS_RESTAURANTS.find((x) => `r-${x.id}` === id);
    return r && <LibraryDetail title={l(r.name, r.nameAr)} text={[l(r.story, r.storyAr ?? r.story)]} facts={[[l('City', 'المدينة'), l(`${r.city}, ${r.country}`, `${r.cityAr}، ${r.countryAr}`)], [l('Cooking', 'المطبخ'), l(r.cuisine, r.cuisineAr)], [l('Since', 'منذ'), r.yearFounded]]} lists={[{ title: l('What to order', 'ماذا تطلب'), items: ar ? r.signatureDishesAr : r.signatureDishes }]} place={`${r.name}, ${r.city}`} />;
  };

  return (
    <>
      <nav className="container-wide flex gap-6 border-b border-ink-100" aria-label={l('Guides', 'الأدلة')}>
        {TABS.map(([id, en, arText]) => <Link key={id} to={id === 'cities' ? '/markets' : `/markets?view=${id}`} replace aria-current={view === id ? 'page' : undefined} className={`flex h-14 items-center border-b-2 text-[16px] ${view === id ? 'border-sage-600 font-semibold text-ink-900' : 'border-transparent text-ink-500 hover:text-ink-900'}`}>{l(en, arText)}</Link>)}
      </nav>
      {view === 'cities' && <Library key={view} title={l('Cities worth eating in', 'مدن تستحق أن تأكل فيها')} intro={l('What each city is known for, before you travel.', 'بماذا تشتهر كل مدينة، قبل أن تسافر.')} searchLabel={l('A city or a dish', 'مدينة أو طبق')} items={cities} groups={groups(REGIONS)} detail={detail} />}
      {view === 'markets' && <Library key={view} title={l('Food markets', 'أسواق الطعام')} intro={l('The great markets of the world, with a walk through each.', 'أشهر أسواق العالم، مع جولة مصورة في كل سوق.')} searchLabel={l('A market or a city', 'سوق أو مدينة')} items={markets} groups={groups(REGIONS)} detail={detail} />}
      {view === 'restaurants' && <Library key={view} rows title={l('Famous restaurants', 'مطاعم مشهورة')} intro={l('From Hashem in Amman to the names every cook knows. Opening hours change, so check before you go.', 'من هاشم في عمّان إلى الأسماء التي يعرفها كل طباخ. المواعيد تتغير، فتأكد منها قبل الذهاب.')} searchLabel={l('A restaurant or a city', 'مطعم أو مدينة')} items={restaurants} groups={groups(TYPES)} detail={detail} />}
    </>
  );
}
