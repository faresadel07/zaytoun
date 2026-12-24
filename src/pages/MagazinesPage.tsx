import { ExternalLink } from 'lucide-react';
import ArchiveReader from '../components/ArchiveReader';
import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { ARCHIVE_MAGAZINES, MODERN_SITES } from '../data/magazines';
import { useTranslation } from '../i18n';
import { ARCHIVE_AR, MODERN_SITE_AR } from '../i18n/data-translations';

export default function MagazinesPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const items: LibraryItem[] = ARCHIVE_MAGAZINES.map((m) => ({
    id: `book-${m.id}`, title: l(m.title, ARCHIVE_AR[m.id]?.title ?? m.title), sub: String(m.year), image: m.coverUrl, groups: [], words: '',
  }));
  const detail = (id: string) => {
    const m = ARCHIVE_MAGAZINES.find((x) => `book-${x.id}` === id);
    return m && (
      <LibraryDetail title={m.title} text={[l(m.blurb, ARCHIVE_AR[m.id]?.blurb ?? m.blurb)]} facts={[[l('Edition', 'الطبعة'), l(m.issue, ARCHIVE_AR[m.id]?.issue ?? m.issue)], [l('Year', 'السنة'), m.year], [l('Language', 'اللغة'), l('English', 'الإنجليزية')]]}>
        <ArchiveReader embedUrl={m.embedUrl} detailUrl={m.detailUrl} title={m.title} />
      </LibraryDetail>
    );
  };
  return (
    <Library portrait title={l('Old cookbooks', 'كتب طبخ قديمة')} intro={l('Books from 1796 to 1911, free to read here page by page.', 'كتب من 1796 إلى 1911، تقرؤها هنا صفحة صفحة مجاناً.')} items={items} groups={[]} detail={detail}>
      <h2 className="mt-16 text-2xl font-semibold md:mt-20 md:text-3xl">{l('Recipe sites worth knowing', 'مواقع وصفات تستحق المعرفة')}</h2>
      <ul className="mt-5 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {MODERN_SITES.map((s) => (
          <li key={s.id} className="border-t border-ink-100"><a href={s.url} target="_blank" rel="noopener noreferrer" className="group block py-4"><span className="flex items-center justify-between gap-3 text-[17px] font-semibold group-hover:text-sage-600"><bdi>{s.name}</bdi><ExternalLink className="h-4 w-4 flex-none text-ink-400" /></span><span className="mt-1 block text-[15px] leading-relaxed text-ink-600">{l(s.blurb, MODERN_SITE_AR[s.id]?.blurb ?? s.blurb)}</span></a></li>
        ))}
      </ul>
    </Library>
  );
}
