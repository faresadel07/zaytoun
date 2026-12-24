import Library, { LibraryDetail, type LibraryItem } from '../components/Library';
import { COOKING_SKILLS, LEARNING_PATHS } from '../data/skills-academy';
import { useTranslation } from '../i18n';
import { videoImage } from '../lib/video-image';

const PATHS_AR: Record<string, string> = {
  foundations: 'الأساسيات في 5 دروس', 'sunday-roast': 'الدجاج المشوي', 'bread-week': 'أسبوع الخبز', 'sauce-master': 'إتقان الصلصات', 'knife-sharp': 'إتقان السكين', 'mediterranean-basics': 'أساسيات المطبخ المتوسطي',
};
const GROUPS: [id: string, en: string, ar: string][] = [
  ['knife', 'Knife', 'السكين'], ['egg', 'Eggs', 'البيض'], ['vegetable', 'Vegetables', 'الخضار'], ['meat', 'Meat and poultry', 'اللحم والدجاج'], ['fish', 'Fish', 'السمك'], ['dough', 'Dough and bread', 'العجين والخبز'], ['sauce', 'Sauces', 'الصلصات'], ['stock', 'Stocks', 'المرق'], ['rice', 'Rice', 'الأرز'], ['heat', 'Searing', 'التحمير'],
];
const LEVELS_AR = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
const LEVELS_EN = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

export default function SkillsAcademyPage() {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const minutes = (runtime?: string) => runtime && l(runtime, runtime.replace(' min', ' دقيقة').replace(' sec', ' ثانية'));
  const level = ar ? LEVELS_AR : LEVELS_EN;
  const items: LibraryItem[] = COOKING_SKILLS.map((s) => ({
    id: `skill-${s.id}`,
    title: l(s.name, s.nameAr ?? s.name),
    sub: [level[s.level], minutes(s.runtime)].filter(Boolean).join(ar ? '، ' : ', '),
    image: videoImage(s.videoId),
    groups: [s.category],
    words: [s.name, s.nameAr, s.channel, s.description, s.descriptionAr].join(' '),
  }));
  const detail = (id: string) => {
    const s = COOKING_SKILLS.find((x) => `skill-${x.id}` === id);
    return s && (
      <LibraryDetail
        title={l(s.name, s.nameAr ?? s.name)}
        videoId={s.videoId}
        text={[l(s.description, s.descriptionAr ?? s.description)]}
        facts={[[l('Level', 'المستوى'), level[s.level]], [l('Length', 'المدة'), minutes(s.runtime)], [l('Channel', 'القناة'), s.channel]]}
        lists={[
          { title: l('When you need it', 'متى تحتاجها'), items: [l(s.whenToUse, s.whenToUseAr ?? s.whenToUse)] },
          { title: l('The common mistake', 'الخطأ الشائع'), items: s.commonMistake ? [l(s.commonMistake, s.commonMistakeAr ?? s.commonMistake)] : [] },
        ]}
      />
    );
  };
  return (
    <Library
      title={l('Cooking school', 'مدرسة الطبخ')}
      intro={l('Short lessons, one skill each. New to cooking? Start with the foundations.', 'دروس قصيرة، في كل درس مهارة واحدة. إن كنت مبتدئاً فابدأ بالأساسيات.')}
      searchLabel={l('Search the lessons', 'ابحث في الدروس')}
      items={items}
      groups={[
        ...LEARNING_PATHS.slice(0, 1).map((p) => ({ id: `path-${p.id}`, label: l(p.name, PATHS_AR[p.id] ?? p.name), items: p.skillIds.map((s) => `skill-${s}`) })),
        ...GROUPS.map(([id, en, arText]) => ({ id, label: l(en, arText) })),
        ...LEARNING_PATHS.slice(1).map((p) => ({ id: `path-${p.id}`, label: l(p.name, PATHS_AR[p.id] ?? p.name), items: p.skillIds.map((s) => `skill-${s}`) })),
      ]}
      detail={detail}
    />
  );
}
