import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';

const EMAIL = 'miggajigga6767@gmail.com';
const TERMS: [title: [string, string], body: [string, string]][] = [
  [['Free to use', 'الاستخدام مجاني'], ['Use the site for yourself, your family or your studies. Nothing here is sold.', 'استخدم الموقع لنفسك أو لعائلتك أو لدراستك. لا شيء هنا للبيع.']],
  [['Not medical advice', 'ليس نصيحة طبية'], ['Plans and calories are estimates for healthy adults. Speak to a doctor first if you are pregnant, under 18, have a condition such as diabetes, heart or kidney disease, or take regular medicine. Stop an exercise that causes pain.', 'الخطط والسعرات تقديرات للبالغين الأصحاء. راجع طبيباً أولاً إن كنتِ حاملاً، أو كان عمرك أقل من 18، أو لديك مرض مثل السكري أو القلب أو الكلى، أو تأخذ دواءً دائماً. أوقف أي تمرين يسبب ألماً.']],
  [['Check for allergens', 'انتبه للحساسية'], ['Filters read the ingredient names. They cannot see traces or what a brand adds, so read the packet if you have an allergy.', 'التصفية تقرأ أسماء المكونات فقط، ولا تعرف الآثار البسيطة أو ما تضيفه الشركات. إن كانت لديك حساسية فاقرأ العبوة.']],
  [['Other people’s work', 'أعمال الآخرين'], ['Videos belong to their creators and play from YouTube. Many recipes and photos come from TheMealDB, TheCocktailDB, public health sites and Unsplash. Exercise photos come from the open Free Exercise DB. If something of yours should not be here, write to us and it will be removed.', 'الفيديوهات ملك لأصحابها وتُعرض من يوتيوب. كثير من الوصفات والصور من TheMealDB وTheCocktailDB ومواقع صحية عامة وUnsplash. صور التمارين من مكتبة Free Exercise DB المفتوحة. إن كان لك عمل لا تريده هنا فراسلنا ونحذفه.']],
  [['No guarantee', 'بلا ضمان'], ['We correct mistakes when we find them, but the site is offered as it is.', 'نصحح الأخطاء عندما نجدها، لكن الموقع يُقدَّم كما هو.']],
];

export default function TermsPage() {
  const { language } = useTranslation();
  const i = language === 'ar' ? 1 : 0;
  useEffect(() => { document.title = ['Terms | Zaytoun', 'الشروط | زيتون'][i]; }, [i]);

  return (
    <div className="container-narrow pb-20 pt-8 text-[17px] leading-relaxed text-ink-600 md:pt-14">
      <h1 className="text-3xl font-semibold leading-tight text-ink-900 md:text-5xl">{['Terms of use', 'شروط الاستخدام'][i]}</h1>
      {TERMS.map(([title, body]) => (
        <section key={title[0]} className="mt-8">
          <h2 className="text-xl font-semibold text-ink-900">{title[i]}</h2>
          <p className="mt-2">{body[i]}</p>
        </section>
      ))}
      <p className="mt-8">{['Questions: ', 'للأسئلة: '][i]}<a href={`mailto:${EMAIL}`} className="font-medium text-ink-900 underline underline-offset-4"><bdi>{EMAIL}</bdi></a></p>
      <p className="mt-10 text-[15px] text-ink-500">{['Last updated 24/12/2026.', 'آخر تحديث 24/12/2026.'][i]} <Link to="/privacy" className="font-medium text-ink-900 underline underline-offset-4">{['Privacy', 'الخصوصية'][i]}</Link></p>
    </div>
  );
}
