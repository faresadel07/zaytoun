import { monthPrice } from '../meals';
import { dollarsAr } from '../shopping';
import type { CoachState } from '../store';
import { useL } from './helpers';

/** What the plan costs in a month, and an honest word when it could not reach the budget. */
export default function Cost({ s, people = 1, className = '' }: { s: CoachState; people?: number; className?: string }) {
  const { l } = useL();
  const one = monthPrice(s.week);
  const { budget } = s.profile;
  return (
    <div className={`border-s-2 border-sage-600 ps-4 ${className}`}>
      <p className="text-[17px] font-semibold tabular-nums">{l(`About $${one * people} a month`, `نحو ${dollarsAr(one * people)} في الشهر`)}</p>
      <p className="mt-0.5 max-w-[60ch] text-[14px] leading-relaxed text-ink-500">
        {budget && one > budget * 1.04 ? l(`This is the lowest that still covers the calories and protein you need, a little above your $${budget}. `, `هذا أقل ما يغطي السعرات والبروتين الذي تحتاجه، وهو أعلى قليلًا من ميزانيتك (${budget} دولار). `) : ''}
        {people === 1 ? l('Food for one person. ', 'أكل شخص واحد. ') : ''}{l('Prices are approximate, close to those in Jordan.', 'الأسعار تقريبية وقريبة من أسعار الأردن.')}
      </p>
    </div>
  );
}
