import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from '../account/state';
import { useTranslation } from '../i18n';

/** Everything the site writes on the device. Keep in step with the code. */
const STORED: [key: string, en: string, ar: string][] = [
  ['zaytoun:coach:v1', 'Your plan: measurements, goals, week, training log and weights', 'خطتك: قياساتك وأهدافك وأسبوعك وسجل تمارينك وأوزانك'],
  ['savora:favorites:v2', 'Recipes you saved', 'الوصفات التي حفظتها'],
  ['zaytoun:search:recent', 'Your last searches', 'آخر ما بحثت عنه'],
  ['zaytoun:plates:v1', 'The last plates you counted: foods and amounts, without the photo', 'آخر أطباق حسبتها: الأصناف والكميات، بلا الصورة'],
  ['savora:language:v1', 'Language', 'اللغة'],
  ['savora:theme:v1', 'Light or dark', 'المظهر الفاتح أو الداكن'],
  ['zaytoun:shorts:v1', 'Short videos you saved or watched, to order the next ones', 'الفيديوهات القصيرة التي حفظتها أو شاهدتها، لترتيب التالي منها'],
  ['zaytoun:account:v1', 'If you signed in: which account, and what was already saved to it', 'إن سجّلت الدخول: أي حساب، وما الذي حُفظ فيه'],
  ['zaytoun:shorts:audio-unlocked:v1', 'Whether short videos start with sound', 'هل تبدأ الفيديوهات القصيرة بالصوت'],
];
/** Every cookie on the site: server/handler.ts, and one from Google's suggestion (src/account/suggest.ts). */
const COOKIES: [name: string, en: string, ar: string][] = [
  ['__Host-zaytoun', 'Keeps you signed in. Up to 400 days, or until you sign out', 'يبقيك داخل حسابك. حتى 400 يوم، أو إلى أن تسجّل الخروج'],
  ['zaytoun-account', 'Tells the page that there is an account to load. It holds nothing about you, and lasts as long as the first', 'يخبر الصفحة أن هناك حساباً لتحميله. لا يحمل أي شيء عنك، ومدته كمدة الأول'],
  ['__Host-zaytoun-in', 'Protects the sign-in while you are at Google. Ten minutes at most', 'يحمي تسجيل الدخول وأنت في صفحة Google. عشر دقائق على الأكثر'],
  ['g_state', 'Set by the Google box, so that it knows when not to show itself again', 'يضعه صندوق Google ليعرف متى لا يظهر لك من جديد'],
];
const ACCOUNT: [en: string, ar: string][] = [
  ['Your name and email from Google. We never see your password', 'اسمك وبريدك من Google. ولا نرى كلمة مرورك أبداً'],
  ['Your plan and your answers: age, height, weight, goal, foods you avoid and joints you protect', 'خطتك وإجاباتك: العمر والطول والوزن والهدف والأطعمة التي تتجنبها والمفاصل التي تحميها'],
  ['Your log: weights, meals, water and workouts', 'سجلك: الأوزان والوجبات والماء والتمارين'],
  ['Your saved recipes and short videos', 'وصفاتك والفيديوهات القصيرة المحفوظة'],
];
const OTHERS: [name: string, en: string, ar: string][] = [
  ['YouTube', 'Pictures of videos, and the player once you press play', 'صور الفيديوهات، والمشغّل عندما تضغط تشغيل'],
  ['TheMealDB, TheCocktailDB, Unsplash, Wikimedia', 'Recipe photos and some recipe texts. While your plan is built we also ask TheMealDB for recipes, without sending anything about you', 'صور الوصفات وبعض نصوصها. وأثناء بناء خطتك نطلب من TheMealDB وصفات، دون أن نرسل أي شيء عنك'],
  ['Internet Archive', 'The old cookbooks, once you open one', 'كتب الطبخ القديمة، عندما تفتح كتاباً'],
  ['Cloudflare', 'If you photograph a plate or describe it, your words and a small copy of the photo without its location go through our server to Cloudflare, where an open model reads the food in it. We keep neither, and Cloudflare does not use them to train models', 'إن صوّرت طبقك أو وصفته، يمر كلامك ونسخة صغيرة من الصورة بلا موقعها عبر خادمنا إلى Cloudflare، حيث يقرأ نموذج مفتوح ما فيها من أكل. لا نحتفظ بأي منهما، ولا تستعملهما Cloudflare في تدريب النماذج'],
  ['Vercel', 'Hosts the site', 'يستضيف الموقع'],
  ['Google', 'While you are signed out, its small box offers your Google account, so Google can see that Zaytoun was opened. We see nothing from it unless you press it. If you sign in, Google confirms who you are, and its Firestore database in Germany keeps your account', 'ما دمت خارج حسابك، يعرض صندوقه الصغير حسابك في Google، فيعرف Google أن زيتون فُتح. ولا نرى منه شيئاً إلا إن ضغطت عليه. وإن سجّلت الدخول فإن Google يؤكد هويتك، وقاعدة بياناته Firestore في ألمانيا تحفظ حسابك'],
];

export default function PrivacyPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const { signed } = useAccount();
  const [asking, setAsking] = useState(false);
  useEffect(() => { document.title = l('Privacy | Zaytoun', 'الخصوصية | زيتون'); });

  const erase = () => {
    for (const [key] of STORED) localStorage.removeItem(key);
    window.location.assign('/');
  };

  return (
    <div className="container-narrow pb-20 pt-8 text-[17px] leading-relaxed text-ink-600 md:pt-14">
      <h1 className="text-3xl font-semibold leading-tight text-ink-900 md:text-5xl">{l('Your information is yours', 'معلوماتك ملكك')}</h1>
      <p className="mt-5">{l('Zaytoun has no ads and no tracking. Without an account, what you enter, weight included, stays in this browser and is never sent to us. Only a food photo, or words about your meal, that you choose to send leaves it. If you choose to sign in, a copy is kept in your account.', 'زيتون بلا إعلانات ولا تتبع. بلا حساب، يبقى ما تدخله، حتى وزنك، في هذا المتصفح ولا يصل إلينا أبداً. ولا يخرج منه إلا صورة أكلك أو وصفه، إن اخترت أنت إرسالهما. وإن اخترت تسجيل الدخول حُفظت نسخة في حسابك.')}</p>

      <h2 className="mt-10 text-xl font-semibold text-ink-900">{l('What is saved on your device', 'ما يُحفظ على جهازك')}</h2>
      <ul className="mt-3">{STORED.map(([key, en, arText]) => <li key={key} className="border-t border-ink-100 py-3">{l(en, arText)}</li>)}</ul>
      {signed ? <Link to="/account" className="btn-outline mt-4">{l('Sign out or delete the account', 'الخروج أو حذف الحساب')}</Link> : asking ? (
        <div className="mt-4 border border-ink-200 p-5" role="alert">
          <p className="text-ink-900">{l('This removes your plan, logs and saved recipes for good. Continue?', 'سيحذف هذا خطتك وسجلاتك ووصفاتك المحفوظة نهائياً. هل تتابع؟')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={erase} className="btn-primary !bg-terracotta-600">{l('Yes, erase everything', 'نعم، امسح كل شيء')}</button>
            <button type="button" onClick={() => setAsking(false)} className="btn-outline">{l('Keep it', 'لا، أبقِها')}</button>
          </div>
        </div>
      ) : <button type="button" onClick={() => setAsking(true)} className="btn-outline mt-4">{l('Erase my data', 'امسح بياناتي')}</button>}

      <h2 className="mt-12 text-xl font-semibold text-ink-900">{l('What an account keeps, only if you sign in', 'ما يُحفظ في الحساب، فقط إن سجّلت الدخول')}</h2>
      <ul className="mt-3">{ACCOUNT.map(([en, arText]) => <li key={en} className="border-t border-ink-100 py-3">{l(en, arText)}</li>)}</ul>
      <p className="mt-3">{l('We use it only to show it to you on your devices. We do not sell it, share it or advertise with it. Deleting the account from the account page removes all of it at once.', 'نستعمله فقط لنعرضه لك على أجهزتك. لا نبيعه ولا نشاركه ولا نستعمله في الإعلانات. وحذف الحساب من صفحة حسابي يزيله كله فوراً.')} <Link to="/account" className="font-medium text-ink-900 underline underline-offset-4">{l('My account', 'حسابي')}</Link></p>

      <h2 id="cookies" className="mt-12 text-xl font-semibold text-ink-900">{l('Cookies', 'ملفات الكوكيز')}</h2>
      <p className="mt-2">{l('The site uses only these: three when you sign in, and one from the Google box. None are for ads or tracking, so there is nothing to accept or refuse. Signing out removes the ones that keep you signed in.', 'يستعمل الموقع هذه فقط: ثلاثة عندما تسجّل الدخول، وواحد من صندوق Google. لا شيء منها للإعلانات أو التتبع، فلا يوجد ما تقبله أو ترفضه. وتسجيل الخروج يزيل ما يبقيك داخل حسابك.')}</p>
      <ul className="mt-3">{COOKIES.map(([name, en, arText]) => <li key={name} className="border-t border-ink-100 py-3"><bdi className="block font-medium text-ink-900">{name}</bdi>{l(en, arText)}</li>)}</ul>

      <h2 className="mt-12 text-xl font-semibold text-ink-900">{l('Who else your browser talks to', 'بمن يتصل متصفحك غيرنا')}</h2>
      <p className="mt-2">{l('Some pictures and videos come straight from other sites. Those sites see your internet address, as with any page you open.', 'بعض الصور والفيديوهات تأتي مباشرة من مواقع أخرى. تلك المواقع ترى عنوان اتصالك، كما في أي صفحة تفتحها.')}</p>
      <ul className="mt-3">{OTHERS.map(([name, en, arText]) => <li key={name} className="border-t border-ink-100 py-3"><bdi className="block font-medium text-ink-900">{name}</bdi>{l(en, arText)}</li>)}</ul>

      <p className="mt-10 text-[15px] text-ink-500">{l('Last updated 30/12/2026.', 'آخر تحديث 30/12/2026.')} <Link to="/terms" className="font-medium text-ink-900 underline underline-offset-4">{l('Terms of use', 'شروط الاستخدام')}</Link></p>
    </div>
  );
}
