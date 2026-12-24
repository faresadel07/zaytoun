import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { FOOD_FILMS } from '../data/food-films';
import { useTranslation } from '../i18n';
import { videoImage } from '../lib/video-image';

const GROUPS: [id: string, en: string, ar: string][] = [['chef-profile', 'Chefs', 'طهاة'], ['travel', 'Travel', 'سفر'], ['history', 'History', 'تاريخ'], ['science', 'Science', 'علم الطبخ'], ['culture', 'Heritage', 'تراث']];

export default function FilmLibraryPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const minutes = (runtime?: string) => runtime && l(runtime, runtime.replace(' min', ' دقيقة'));
  const items: LibraryItem[] = FOOD_FILMS.map((f) => ({
    id: `film-${f.id}`,
    title: l(f.title, f.titleAr ?? f.title),
    sub: [`\u2068${f.channel}\u2069`, minutes(f.runtime)].filter(Boolean).join(ar ? '، ' : ', '),
    image: videoImage(f.videoId),
    groups: [f.category],
    words: [f.title, f.titleAr, f.series, f.channel, f.region, f.blurb, f.blurbAr].join(' '),
  }));
  const detail = (id: string) => {
    const f = FOOD_FILMS.find((x) => `film-${x.id}` === id);
    return f && <LibraryDetail title={l(f.title, f.titleAr ?? f.title)} videoId={f.videoId} text={[l(f.blurb, f.blurbAr ?? f.blurb)]} facts={[[l('Channel', 'القناة'), f.channel], [l('Series', 'السلسلة'), f.series], [l('Length', 'المدة'), minutes(f.runtime)]]} />;
  };
  return <Library title={l('Food films', 'أفلام عن الطعام')} intro={l('Documentaries and short films, free on YouTube.', 'وثائقيات وأفلام قصيرة، مجانية على يوتيوب.')} searchLabel={l('A film, a chef or a city', 'فيلم أو طاهٍ أو مدينة')} items={items} groups={GROUPS.map(([id, en, arText]) => ({ id, label: l(en, arText) }))} detail={detail} />;
}
