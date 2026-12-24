import { useEffect, useState } from 'react';
import { useTranslation } from '../i18n';

const KOFI = 'https://ko-fi.com/zaytoun';

export default function DonatePage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [copied, setCopied] = useState(false);
  useEffect(() => { document.title = l('Support Zaytoun | Zaytoun', 'ادعم زيتون | زيتون'); });

  const share = async () => {
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ title: l('Zaytoun', 'زيتون'), url });
      else { await navigator.clipboard.writeText(url); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    } catch { /* the visitor closed the share window */ }
  };

  return (
    <div className="container-narrow pb-20 pt-8 md:pt-14">
      <h1 className="text-3xl font-semibold leading-tight md:text-5xl">{l('Zaytoun is free, and stays free', 'زيتون مجاني، ويبقى مجانياً')}</h1>
      <p className="mt-5 text-[17px] leading-relaxed text-ink-600">{l('One student makes it. There are no ads and nothing for sale. If it helped you, there are two ways to give back.', 'يصنعه طالب واحد، بلا إعلانات ولا شيء للبيع. إن أفادك، فهناك طريقتان لترد الجميل.')}</p>
      <section className="mt-10 border-t border-ink-100 py-7">
        <h2 className="text-xl font-semibold">{l('Tell a friend', 'أخبر صديقاً')}</h2>
        <p className="mt-2 text-[16px] text-ink-600">{l('It costs nothing and helps the most.', 'لا يكلفك شيئاً، وهو أكثر ما يفيد.')}</p>
        <button type="button" onClick={share} className="btn-primary mt-5">{copied ? l('Link copied', 'نُسخ الرابط') : l('Share the site', 'شارك الموقع')}</button>
      </section>
      <section className="border-t border-ink-100 py-7">
        <h2 className="text-xl font-semibold">{l('Buy a coffee', 'ادفع ثمن قهوة')}</h2>
        <p className="mt-2 text-[16px] text-ink-600">{l('You choose the amount on Ko-fi. The site never sees your card.', 'تختار المبلغ على موقع كوفي، ولا يرى زيتون بيانات بطاقتك.')}</p>
        <a href={KOFI} target="_blank" rel="noopener noreferrer" className="btn-outline mt-5">{l('Open Ko-fi', 'افتح كوفي')}</a>
      </section>
    </div>
  );
}
