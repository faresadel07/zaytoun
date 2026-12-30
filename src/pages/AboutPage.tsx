import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';
import { ARAB_FIT_RECIPES } from '../data/arab-fit-recipes';
import credits from '../data/arab-fit-credits.json';

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-12 border-t border-ink-100 pt-8 md:grid md:grid-cols-[220px_1fr] md:gap-10">
    <h2 className="text-xl font-semibold">{title}</h2>
    <div className="mt-3 space-y-4 text-[17px] leading-relaxed text-ink-600 md:mt-0">{children}</div>
  </section>
);

const PHOTOS = credits as Record<string, { file: string; license: string; author: string; url?: string }>;
const SOURCES: [name: string, url: string, en: string, ar: string][] = [
  ['TheMealDB', 'https://www.themealdb.com', 'world recipes and their photos', 'وصفات عالمية وصورها'],
  ['TheCocktailDB', 'https://www.thecocktaildb.com', 'drinks, only those without alcohol', 'المشروبات، الخالية من الكحول فقط'],
  ['free-exercise-db', 'https://github.com/yuhonas/free-exercise-db', 'exercise photos and instructions', 'صور التمارين وشرحها'],
  ['MyPlate Kitchen', 'https://www.myplate.gov', 'family recipes from the US Department of Agriculture', 'وصفات عائلية من وزارة الزراعة الأمريكية'],
  ['Skinnytaste', 'https://www.skinnytaste.com', 'some fitness recipes and their nutrition values', 'بعض وصفات الرشاقة وقيمها الغذائية'],
  ['USDA FoodData Central', 'https://fdc.nal.usda.gov', 'nutrition values for photographed food', 'القيم الغذائية للأكل المصوَّر'],
  ['World Food Programme', 'https://data.humdata.org/dataset/wfp-food-prices-for-jordan', 'food prices in Jordan (CC BY-IGO), which we round and complete with our own estimates', 'أسعار الأكل في الأردن (CC BY-IGO)، ونكمّلها بتقديراتنا'],
  ['Unsplash', 'https://unsplash.com', 'some recipe photos', 'بعض صور الوصفات'],
];

export default function AboutPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  useEffect(() => { document.title = l('About | Zaytoun', 'عن زيتون | زيتون'); });

  return (
    <div className="mx-auto max-w-4xl px-5 pb-10 pt-8 md:pt-14">
      <h1 className="max-w-[18ch] text-[2.25rem] font-semibold leading-[1.15] md:text-5xl">{l('A plan you can actually cook', 'خطة تستطيع أن تطبخها فعلًا')}</h1>
      <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-ink-600 md:text-lg">
        {l('Zaytoun joins three things that usually live in three places: recipes, a meal plan measured in grams, and a training schedule. It is free, in Arabic and English, with no ads, and an account is optional.', 'يجمع زيتون ثلاثة أشياء اعتدنا أن نجدها متفرقة: الوصفات، وجدول وجبات محسوب بالغرام، وجدول تمارين. مجاني، بالعربية والإنجليزية، بلا إعلانات، والحساب فيه اختياري.')}
      </p>

      <Block title={l('Who made it', 'من صنعه')}>
        <p>{l('My name is Faris Hamdan. I study Computer Information Systems at the Hashemite University in Jordan, and Zaytoun is my graduation project.', 'اسمي فارس حمدان، أدرس نظم المعلومات الحاسوبية في الجامعة الهاشمية في الأردن، وزيتون مشروع تخرجي.')}</p>
        <p>{l('I kept opening large recipe sites and finding slow pages, many ads, and very little of the food I grew up with. I wanted a calm site where a plate of galayet bandora counts as much as a plate of pasta.', 'كنت أفتح مواقع الوصفات الكبيرة فأجد صفحات بطيئة وإعلانات كثيرة، والقليل من الأكل الذي تربيت عليه. أردت موقعًا هادئًا يُحسب فيه صحن قلاية البندورة كما يُحسب صحن الباستا.')}</p>
      </Block>

      <Block title={l('How the plan is calculated', 'كيف تُحسب الخطة')}>
        <p>{l('Your needs come from published equations and position papers, and the site shows the source next to each one. When you log your weight, the plan corrects itself from your real results instead of trusting the equation.', 'تُحسب احتياجاتك من معادلات وأوراق بحثية منشورة، ويظهر المصدر بجانب كل رقم. وعندما تسجل وزنك تصحح الخطة نفسها من نتائجك الفعلية بدل الاعتماد على المعادلة وحدها.')}</p>
        <p>{l('The numbers are estimates for healthy adults. They do not replace a doctor or a dietitian.', 'الأرقام تقديرية للبالغين الأصحاء، ولا تغني عن الطبيب أو أخصائي التغذية.')}</p>
        <Link to="/fitness" className="inline-flex min-h-11 items-center font-medium text-sage-600 underline underline-offset-4">{l('Read the nutrition guide', 'اقرأ دليل التغذية')}</Link>
      </Block>

      <Block title={l('Where the content comes from', 'مصادر المحتوى')}>
        <ul className="space-y-2">
          {SOURCES.map(([name, url, en, arText]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink-900 underline underline-offset-4" dir="ltr">{name}</a>{l(': ', '، ')}{l(en, arText)}</li>)}
        </ul>
        <details className="border border-ink-100">
          <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[16px] font-medium text-ink-900">{l('Photo credits', 'أصحاب الصور')}</summary>
          <p className="border-t border-ink-100 px-4 py-3 text-[14px]">{l('Photos were cropped, and the light of some was adjusted.', 'قُصّت الصور، وعُدّلت إضاءة بعضها.')}</p>
          <ul className="divide-y divide-ink-100 border-t border-ink-100 text-[14px]">
            {Object.entries(PHOTOS).map(([id, c]) => {
              const dish = ARAB_FIT_RECIPES.find((r) => r.id === `af-${id}`);
              return (
                <li key={id} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2.5">
                  <a href={c.url ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}`} target="_blank" rel="noopener noreferrer" className="break-words text-ink-900 underline underline-offset-4">{dish ? l(dish.title, dish.titleAr) : <bdi dir="ltr">{c.file.replace(/\.\w+$/, '').replace(/_/g, ' ')}</bdi>}</a>
                  <span dir="ltr">{c.author}, {c.license}</span>
                </li>
              );
            })}
          </ul>
        </details>
      </Block>

      <Block title={l('How it is built', 'كيف بُني')}>
        <p>{l('React and TypeScript, built with Vite and Tailwind CSS. The planner runs on your device. If you sign in, a copy is kept in your account, in a Firestore database in Germany.', 'بُني بـ React وTypeScript مع Vite وTailwind CSS. تعمل الخطة على جهازك أنت. وإن سجّلت الدخول حُفظت نسخة في حسابك، في قاعدة بيانات Firestore في ألمانيا.')}</p>
        <a href="https://github.com/faresadel07" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-sage-600 underline underline-offset-4">{l('My work on GitHub', 'أعمالي على GitHub')}</a>
      </Block>
    </div>
  );
}
