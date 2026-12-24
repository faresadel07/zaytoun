import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { CHEF_ARTICLES } from '../data/chef-articles';
import { CHEFS } from '../data/chef-hall';
import { CHEF_NAMES_AR } from '../data/library-names';
import { useTranslation } from '../i18n';
import { videoImage } from '../lib/video-image';

const GROUPS: [id: string, en: string, ar: string][] = [['middle-east', 'Middle East', 'الشرق الأوسط'], ['mediterranean', 'Mediterranean', 'المتوسط'], ['british', 'Britain', 'بريطانيا'], ['americas', 'Americas', 'الأمريكتان'], ['asia', 'Asia', 'آسيا'], ['nordic', 'Nordic', 'الشمال الأوروبي']];

export default function ChefHallPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const items: LibraryItem[] = CHEFS.map((c) => ({
    id: `chef-${c.id}`,
    title: l(c.name, CHEF_NAMES_AR[c.id] ?? c.name),
    sub: l(c.cuisine, c.cuisineAr ?? c.cuisine),
    image: videoImage(c.videoId),
    groups: [c.region],
    words: [c.name, CHEF_NAMES_AR[c.id], c.cuisine, c.cuisineAr, c.nationality, c.nationalityAr, ...(c.restaurants ?? []), ...(c.books ?? [])].join(' '),
  }));
  const detail = (id: string) => {
    const c = CHEFS.find((x) => `chef-${x.id}` === id);
    if (!c) return null;
    const article = CHEF_ARTICLES[c.id];
    return (
      <LibraryDetail
        title={l(c.name, CHEF_NAMES_AR[c.id] ?? c.name)}
        videoId={c.videoId}
        facts={[[l('Nationality', 'الجنسية'), l(c.nationality, c.nationalityAr ?? c.nationality)], [l('Cooking', 'المطبخ'), l(c.cuisine, c.cuisineAr ?? c.cuisine)]]}
        text={article ? l(article.bodyEn, article.bodyAr).split('\n\n') : [l(c.bio, c.bioAr ?? c.bio)]}
        lists={[{ title: l('Books', 'الكتب'), items: c.books }, { title: l('Restaurants', 'المطاعم'), items: c.restaurants }]}
      />
    );
  };
  return <Library title={l('Chefs', 'طهاة مؤثرون')} intro={l('Who they are, what they cook, and a video of each.', 'من هم، وماذا يطبخون، وفيديو لكل واحد منهم.')} searchLabel={l('A chef or a cuisine', 'اسم طاهٍ أو مطبخ')} items={items} groups={GROUPS.map(([id, en, arText]) => ({ id, label: l(en, arText) }))} detail={detail} />;
}
