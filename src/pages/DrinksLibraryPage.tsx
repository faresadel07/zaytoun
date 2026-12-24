import DishActions from '../components/DishActions';
import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { DRINKS } from '../data/drinks-library';
import { useTranslation } from '../i18n';
import { videoImage } from '../lib/video-image';

const GROUPS: [id: string, en: string, ar: string][] = [
  ['hot', 'Hot', 'ساخن'], ['cold', 'Cold', 'بارد'], ['coffee', 'Coffee', 'قهوة'], ['tea', 'Tea', 'شاي'], ['traditional', 'Traditional', 'تراثي'], ['smoothie', 'Smoothies', 'سموثي'], ['lemonade', 'Lemonade', 'ليموناضة'], ['specialty', 'Special', 'مميّز'],
];

export default function DrinksLibraryPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const items: LibraryItem[] = DRINKS.map((d) => ({
    id: `drink-${d.id}`,
    title: l(d.name, d.nameAr ?? d.name),
    sub: l(d.origin, d.originAr ?? d.origin),
    image: videoImage(d.videoId),
    groups: [d.temp, d.category],
    words: [d.name, d.nameAr, d.origin, d.originAr, ...d.ingredients, ...(d.ingredientsAr ?? [])].join(' '),
  }));
  const detail = (id: string) => {
    const d = DRINKS.find((x) => `drink-${x.id}` === id);
    return d && (
      <LibraryDetail
        title={l(d.name, d.nameAr ?? d.name)}
        videoId={d.videoId}
        text={[l(d.story, d.storyAr ?? d.story)]}
        lists={[
          { title: l('Ingredients', 'المكونات'), items: ar ? d.ingredientsAr : d.ingredients },
          { title: l('Method', 'الطريقة'), items: ar ? d.stepsAr : d.steps, ordered: true },
        ]}
      ><DishActions dish={d} image={videoImage(d.videoId)} /></LibraryDetail>
    );
  };
  return <Library title={l('Drinks', 'المشروبات')} intro={l('Coffee, tea and cold drinks, all without alcohol.', 'قهوة وشاي وعصائر ومشروبات رمضان، كلها دون كحول.')} searchLabel={l('A drink or an ingredient', 'اسم مشروب أو مكوّن')} items={items} groups={GROUPS.map(([id, en, arText]) => ({ id, label: l(en, arText) }))} detail={detail} />;
}
