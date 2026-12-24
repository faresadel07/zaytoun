import type { ReactNode } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import DishActions from '../components/DishActions';
import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { FAMOUS_DISHES, PALESTINIAN_DISHES } from '../data/arab-cuisine';
import { ARAB_CHANNELS, ARAB_COOKBOOKS, ARAB_REGIONS, ARAB_SPICES, HERITAGE_NOTES } from '../data/arab-heritage';
import { useTranslation } from '../i18n';
import { dishImage } from '../lib/dish-image';

const PALESTINE = new Set(PALESTINIAN_DISHES.map((d) => d.id));
const mansaf = FAMOUS_DISHES.filter((d) => d.id === 'mansaf');
const DISHES = [...mansaf, ...PALESTINIAN_DISHES, ...FAMOUS_DISHES.filter((d) => d.id !== 'mansaf')];
const REGIONS: [id: string, en: string, ar: string, test: RegExp][] = [
  ['palestine', 'Palestine', 'فلسطين', /palestin/i],
  ['levant', 'Levant', 'بلاد الشام', /levant|jordan|leban|syria|damasc|palestin|mediterranean/i],
  ['egypt', 'Egypt', 'مصر', /egypt|cairo|alexandria/i],
  ['gulf', 'Gulf and Yemen', 'الخليج واليمن', /gulf|saudi|kuwait|emirat|oman\b|omani|bahrain|qatar|yemen/i],
  ['maghreb', 'Maghreb', 'المغرب العربي', /maghreb|morocc|tunis|alger|libya/i],
  ['iraq', 'Iraq and Sudan', 'العراق والسودان', /iraq|mosul|sudan/i],
];

function More({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-ink-100 last:border-b">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="h-5 w-5 flex-none text-ink-400 transition-transform group-open:rotate-180" /></summary>
      <div className="pb-7">{children}</div>
    </details>
  );
}

export default function ArabCuisinePage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const p = ([en, arText]: [string, string]) => (ar ? arText : en);

  const items: LibraryItem[] = DISHES.map((d) => ({
    id: `dish-${d.id}`,
    title: l(d.name, d.nameAr),
    sub: l(d.origin, d.originAr ?? d.origin),
    image: dishImage(d),
    groups: REGIONS.filter(([id, , , test]) => test.test(d.origin) || (PALESTINE.has(d.id) && (id === 'palestine' || id === 'levant'))).map(([id]) => id),
    words: [d.name, d.nameAr, d.origin, d.originAr, ...d.ingredients, ...(d.ingredientsAr ?? [])].join(' '),
  }));
  const detail = (id: string) => {
    const d = DISHES.find((x) => `dish-${x.id}` === id);
    if (!d) return null;
    return (
      <LibraryDetail
        title={l(d.name, d.nameAr)}
        videoId={d.videoId}
        text={[l(d.story, d.storyAr ?? d.story)]}
        lists={[
          { title: l('Ingredients', 'المكونات'), items: ar ? d.ingredientsAr : d.ingredients },
          { title: l('Method', 'الطريقة'), items: ar ? d.stepsAr : d.steps, ordered: true },
        ]}
      ><DishActions dish={d} image={dishImage(d)} /></LibraryDetail>
    );
  };

  return (
    <Library
      title={l('The Arab kitchen', 'المطبخ العربي')}
      intro={l('Dishes from Jordan to Morocco, each with its story, recipe and a video.', 'أطباق من الأردن إلى المغرب، مع كل طبق قصته ووصفته وفيديو لطريقته.')}
      searchLabel={l('A dish or an ingredient', 'اسم طبق أو مكوّن')}
      items={items}
      groups={REGIONS.map(([id, en, arText]) => ({ id, label: l(en, arText) }))}
      detail={detail}
    >
      <section className="mt-16 md:mt-20">
        <h2 className="mb-4 text-2xl font-semibold md:text-3xl">{l('Know the kitchen', 'تعرّف على المطبخ')}</h2>
        <More title={l('The regions', 'المناطق')}>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">{ARAB_REGIONS.map((r) => <li key={r.name[0]}><h3 className="text-[17px] font-semibold">{p(r.name)}</h3><p className="mt-1 text-[16px] leading-relaxed text-ink-600">{p(r.text)}</p><p className="mt-1 text-[15px] text-ink-500">{p(r.dishes)}</p></li>)}</ul>
        </More>
        <More title={l('The spices', 'البهارات')}>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">{ARAB_SPICES.map((s) => <li key={s.name[0]}><h3 className="text-[17px] font-semibold">{p(s.name)}</h3><p className="mt-1 text-[16px] leading-relaxed text-ink-600">{p(s.text)}</p><p className="mt-1 text-[15px] text-ink-500">{p(s.use)}</p></li>)}</ul>
        </More>
        <More title={l('Heritage', 'التراث')}>
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">{HERITAGE_NOTES.map((h) => <li key={h.title[0]}><h3 className="text-[17px] font-semibold">{p(h.title)}</h3><p className="mt-1 text-[16px] leading-relaxed text-ink-600">{p(h.text)}</p></li>)}</ul>
        </More>
        <More title={l('Books to borrow online', 'كتب للاستعارة على الإنترنت')}>
          <p className="mb-2 text-[15px] text-ink-500">{l('In English, at the Internet Archive. Some need a free account.', 'بالإنجليزية، من أرشيف الإنترنت. بعضها يحتاج حساباً مجانياً.')}</p>
          <ul className="grid gap-x-10 md:grid-cols-2">{ARAB_COOKBOOKS.map((b) => <li key={b.url}><a href={b.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 py-2 hover:text-sage-600"><span><bdi className="block text-[16px] font-medium">{b.title}</bdi><bdi className="block text-[14px] text-ink-500">{b.author}, {b.year}</bdi></span><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></a></li>)}</ul>
        </More>
        <More title={l('Channels to follow', 'قنوات للمتابعة')}>
          <ul className="grid gap-x-10 md:grid-cols-2">{ARAB_CHANNELS.map((c) => <li key={c.url}><a href={c.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-3 py-2 hover:text-sage-600"><span><span className="block text-[16px] font-medium">{p(c.name)}</span><span className="block text-[14px] text-ink-500">{p(c.text)}</span></span><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></a></li>)}</ul>
        </More>
      </section>
    </Library>
  );
}
