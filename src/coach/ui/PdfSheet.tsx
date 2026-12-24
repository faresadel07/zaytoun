import { useState } from 'react';
import { Check } from 'lucide-react';
import FileSheet from '../../components/FileSheet';
import type { Part } from '../pdf/document';
import type { CoachState } from '../store';
import { useL } from './helpers';

export default function PdfSheet({ s, onClose }: { s: CoachState; onClose: () => void }) {
  const { l } = useL();
  const [parts, setParts] = useState<Part[]>(['meals', 'training', 'shopping']);
  const options: [Part, string][] = [
    ['meals', l('Meals by day', 'الوجبات يومًا بيوم')], ...(s.training.sessions.length ? [['training', l('Training', 'التمرين')] as [Part, string]] : []),
    ['shopping', l('Shopping list', 'قائمة التسوق')], ['recipes', l('How to cook', 'طريقة التحضير')],
  ];
  return (
    <FileSheet title={l('Your plan as a file', 'خطتك في ملف')} onClose={onClose} version={parts.join()} make={async (lang, show) => {
      const { makePlan, addPictures } = await import('../pdf/make');
      const text = await makePlan(s, { ar: lang === 'ar', parts });
      show(text);
      return addPictures(text);
    }}>
      <fieldset>
        <legend className="mb-1 text-[15px] font-semibold">{l('What goes in it', 'محتوى الملف')}</legend>
        {options.map(([id, name]) => {
          const on = parts.includes(id);
          return (
            <button key={id} type="button" role="checkbox" aria-checked={on} onClick={() => setParts(on ? parts.filter((x) => x !== id) : [...parts, id])} className="flex h-12 w-full items-center justify-between border-b border-ink-100 text-start text-[16px]">
              {name}<span aria-hidden className={`grid h-6 w-6 place-items-center border ${on ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300'}`}>{on && <Check className="pop h-4 w-4" strokeWidth={3} />}</span>
            </button>
          );
        })}
      </fieldset>
    </FileSheet>
  );
}
