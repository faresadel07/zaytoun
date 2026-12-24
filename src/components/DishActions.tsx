import { lazy, Suspense, useEffect, useState } from 'react';
import { Check, Copy, FileDown, Square, Volume2 } from 'lucide-react';
import type { FileLang } from './FileSheet';
import { useTranslation } from '../i18n';
import { createVoiceController, isVoiceSupported } from '../lib/voice';

const RecipeFile = lazy(() => import('./RecipeFile'));

export interface Dish {
  name: string; nameAr?: string; origin: string; originAr?: string; story: string; storyAr?: string;
  ingredients: string[]; ingredientsAr?: string[]; steps: string[]; stepsAr?: string[];
}

/** Save, copy, or listen to one dish or drink. */
export default function DishActions({ dish: d, image }: { dish: Dish; image?: string }) {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [copied, setCopied] = useState(false);
  const [file, setFile] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voice] = useState(createVoiceController);

  useEffect(() => {
    voice.onState((state) => setSpeaking(state === 'speaking'));
    return () => voice.stop();
  }, [voice]);

  const inLang = (lang: FileLang) => {
    const arabic = lang === 'ar';
    return {
      title: (arabic && d.nameAr) || d.name, about: ((arabic && d.originAr) || d.origin).replace(/[.،]\s*$/, ''), story: (arabic && d.storyAr) || d.story,
      image, facts: [], ingredients: (arabic && d.ingredientsAr) || d.ingredients, steps: (arabic && d.stepsAr) || d.steps,
    };
  };
  const { title, story, ingredients, steps } = inLang(ar ? 'ar' : 'en');
  const headings = [l('Ingredients', 'المكونات'), l('Method', 'الطريقة')];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText([title, '', headings[0], ...ingredients.map((x) => `- ${x}`), '', headings[1], ...steps.map((x, i) => `${i + 1}. ${x}`), '', 'zaytoun.online'].join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* the browser refused: nothing was copied, so the label stays */ }
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={() => setFile(true)} className="btn-outline"><FileDown className="h-4 w-4" />{l('PDF or print', 'ملف PDF أو طباعة')}</button>
      <button type="button" onClick={copy} className="btn-outline">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? l('Copied', 'نُسخت') : l('Copy', 'انسخ')}</button>
      {isVoiceSupported() && <button type="button" onClick={() => (speaking ? voice.stop() : voice.speak([title, story, headings[0], ...ingredients, headings[1], ...steps].join('. ')))} className="btn-outline">{speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}{speaking ? l('Stop', 'أوقف') : l('Listen', 'استمع')}</button>}
      {file && <Suspense fallback={null}><RecipeFile sheet={inLang} langs={d.ingredientsAr && d.stepsAr ? ['ar', 'en'] : ['en']} onClose={() => setFile(false)} /></Suspense>}
    </div>
  );
}
