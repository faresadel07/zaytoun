import { useEffect, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Check, Copy, Printer, Square, Volume2 } from 'lucide-react';
import type { ArabDish } from '../data/arab-cuisine';
import { useTranslation } from '../i18n';
import { createVoiceController, isVoiceSupported } from '../lib/voice';

/** Print, copy, or listen to one dish. */
export default function DishActions({ dish: d }: { dish: ArabDish }) {
  const { language } = useTranslation();
  const ar = language === 'ar';
  const l = (en: string, arText: string) => (ar ? arText : en);
  const [copied, setCopied] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voice] = useState(createVoiceController);

  useEffect(() => {
    voice.onState((state) => setSpeaking(state === 'speaking'));
    return () => voice.stop();
  }, [voice]);

  const title = l(d.name, d.nameAr);
  const story = l(d.story, d.storyAr ?? d.story);
  const ingredients = (ar && d.ingredientsAr) || d.ingredients;
  const steps = (ar && d.stepsAr) || d.steps;
  const headings = [l('Ingredients', 'المكونات'), l('Method', 'الطريقة')];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText([title, '', headings[0], ...ingredients.map((x) => `- ${x}`), '', headings[1], ...steps.map((x, i) => `${i + 1}. ${x}`), '', 'zaytoun.online'].join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* the browser refused: nothing was copied, so the label stays */ }
  };
  const print = () => {
    flushSync(() => setPrinting(true));
    window.print();
    setPrinting(false);
  };

  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={print} className="btn-outline"><Printer className="h-4 w-4" />{l('Print or save PDF', 'اطبع أو احفظ PDF')}</button>
      <button type="button" onClick={copy} className="btn-outline">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? l('Copied', 'نُسخت') : l('Copy', 'انسخ')}</button>
      {isVoiceSupported() && <button type="button" onClick={() => (speaking ? voice.stop() : voice.speak([title, story, headings[0], ...ingredients, headings[1], ...steps].join('. ')))} className="btn-outline">{speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}{speaking ? l('Stop', 'أوقف') : l('Listen', 'استمع')}</button>}
      {printing && createPortal(
        <div className="coach-print dish-print hidden">
          <h1>{title}</h1>
          <p>{story}</p>
          <h2>{headings[0]}</h2>
          <ul>{ingredients.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2>{headings[1]}</h2>
          <ol>{steps.map((x, i) => <li key={x}>{i + 1}. {x}</li>)}</ol>
          <p>zaytoun.online</p>
        </div>, document.body)}
    </div>
  );
}
