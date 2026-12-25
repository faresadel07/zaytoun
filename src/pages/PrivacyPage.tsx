import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';

/** Everything the site writes on the device. Keep in step with the code. */
const STORED: [key: string, en: string, ar: string][] = [
  ['zaytoun:coach:v1', 'Your plan: measurements, goals, week, training log and weights', 'خطتك: قياساتك وأهدافك وأسبوعك وسجل تمارينك وأوزانك'],
  ['savora:favorites:v2', 'Recipes you saved', 'الوصفات التي حفظتها'],
  ['zaytoun:search:recent', 'Your last searches', 'آخر ما بحثت عنه'],
  ['savora:language:v1', 'Language', 'اللغة'],
  ['savora:theme:v1', 'Light or dark', 'المظهر الفاتح أو الداكن'],
  ['zaytoun:shorts:v1', 'Short videos you saved or watched, to order the next ones', 'الفيديوهات القصيرة التي حفظتها أو شاهدتها، لترتيب التالي منها'],
  ['zaytoun:shorts:audio-unlocked:v1', 'Whether short videos start with sound', 'هل تبدأ الفيديوهات القصيرة بالصوت'],
];
const OTHERS: [name: string, en: string, ar: string][] = [
  ['YouTube', 'Pictures of videos, and the player once you press play', 'صور الفيديوهات، والمشغّل عندما تضغط تشغيل'],
  ['TheMealDB, TheCocktailDB, Unsplash, Wikimedia', 'Recipe photos and some recipe texts. While your plan is built we also ask TheMealDB for recipes, without sending anything about you', 'صور الوصفات وبعض نصوصها. وأثناء بناء خطتك نطلب من TheMealDB وصفات، دون أن نرسل أي شيء عنك'],
  ['Internet Archive', 'The old cookbooks, once you open one', 'كتب الطبخ القديمة، عندما تفتح كتاباً'],
  ['Vercel', 'Hosts the site', 'يستضيف الموقع'],
];

export default function PrivacyPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [asking, setAsking] = useState(false);
  useEffect(() => { document.title = l('Privacy | Zaytoun', 'الخصوصية | زيتون'); });

  const erase = () => {
    for (const [key] of STORED) localStorage.removeItem(key);
    window.location.assign('/');
  };

  return (
    <div className="container-narrow pb-20 pt-8 text-[17px] leading-relaxed text-ink-600 md:pt-14">
      <h1 className="text-3xl font-semibold leading-tight text-ink-900 md:text-5xl">{l('Your information stays with you', 'معلوماتك تبقى عندك')}</h1>
      <p className="mt-5">{l('Zaytoun has no accounts, no ads and no tracking. What you enter, weight included, is saved in this browser and is never sent to us.', 'زيتون بلا حسابات ولا إعلانات ولا تتبع. ما تدخله، حتى وزنك، يُحفظ في هذا المتصفح ولا يصل إلينا أبداً.')}</p>

      <h2 className="mt-10 text-xl font-semibold text-ink-900">{l('What is saved on your device', 'ما يُحفظ على جهازك')}</h2>
      <ul className="mt-3">{STORED.map(([key, en, arText]) => <li key={key} className="border-t border-ink-100 py-3">{l(en, arText)}</li>)}</ul>
      {asking ? (
        <div className="mt-4 border border-ink-200 p-5" role="alert">
          <p className="text-ink-900">{l('This removes your plan, logs and saved recipes for good. Continue?', 'سيحذف هذا خطتك وسجلاتك ووصفاتك المحفوظة نهائياً. هل تتابع؟')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={erase} className="btn-primary !bg-terracotta-600">{l('Yes, erase everything', 'نعم، امسح كل شيء')}</button>
            <button type="button" onClick={() => setAsking(false)} className="btn-outline">{l('Keep it', 'لا، أبقِها')}</button>
          </div>
        </div>
      ) : <button type="button" onClick={() => setAsking(true)} className="btn-outline mt-4">{l('Erase my data', 'امسح بياناتي')}</button>}

      <h2 className="mt-12 text-xl font-semibold text-ink-900">{l('Who else your browser talks to', 'بمن يتصل متصفحك غيرنا')}</h2>
      <p className="mt-2">{l('Some pictures and videos come straight from other sites. Those sites see your internet address, as with any page you open.', 'بعض الصور والفيديوهات تأتي مباشرة من مواقع أخرى. تلك المواقع ترى عنوان اتصالك، كما في أي صفحة تفتحها.')}</p>
      <ul className="mt-3">{OTHERS.map(([name, en, arText]) => <li key={name} className="border-t border-ink-100 py-3"><bdi className="block font-medium text-ink-900">{name}</bdi>{l(en, arText)}</li>)}</ul>

      <p className="mt-10 text-[15px] text-ink-500">{l('Last updated 25/12/2026.', 'آخر تحديث 25/12/2026.')} <Link to="/terms" className="font-medium text-ink-900 underline underline-offset-4">{l('Terms of use', 'شروط الاستخدام')}</Link></p>
    </div>
  );
}
