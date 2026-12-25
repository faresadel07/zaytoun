/** Words the whole site uses for a plan, without loading the planner itself. */
import { useTranslation } from '../../i18n';
import type { Bulk, Goal, Profile } from '../types';

export function useL() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  return { ar, l: (en: string, arText: string) => (ar ? arText : en) };
}

export const GOALS: Record<Profile['goal'], [en: string, ar: string]> = {
  lose: ['Lose fat', 'إنقاص الدهون'], recomp: ['Lose fat and build muscle', 'شد الجسم وبناء العضل'], maintain: ['Stay healthy', 'المحافظة على الصحة'], gain: ['Build muscle', 'زيادة العضل'],
};
export const BULKS: Record<Bulk, [en: string, ar: string]> = {
  lean: ['Lean bulk', 'تضخيم صافٍ (لين بالك)'], clean: ['Clean bulk', 'تضخيم نظيف (كلين بالك)'], dirty: ['Dirty bulk', 'تضخيم سريع (ديرتي بالك)'],
};
/** The goal in words, with the kind of bulk when there is one. */
export const goalName = (g: { goal: Goal; bulk?: Bulk }) => (g.goal === 'gain' && g.bulk ? BULKS[g.bulk] : GOALS[g.goal]);
