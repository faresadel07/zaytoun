import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChefHat,
  ClipboardList,
  ExternalLink,
  FileDown,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  Share2,
  Square,
  Timer as TimerIcon,
  Volume2,
} from 'lucide-react';
import { getRecipeById, getSimilarRecipes } from '../api';
import { useFavorites } from '../hooks/useFavorites';
import { useCountdown } from '../hooks/useCountdown';
import { useUnderHeader } from '../hooks/useUnderHeader';
import { useTranslation } from '../i18n';
import { TALL } from '../components/home/day';
import { splitAmount } from '../lib/amount';
import { measureAr } from '../lib/measure-ar';
import { scaleLine, transformMeasure } from '../lib/scale';
import { buildRecipeSchema, injectSchema } from '../lib/schema';
import { createVoiceController, isVoiceSupported, type VoiceState } from '../lib/voice';
import { detectTimers, fmtRemaining, type DetectedTimer } from '../lib/timer';
import type { Recipe } from '../types/recipe';
import RecipeCard from '../components/RecipeCard';
import RecipeImage from '../components/RecipeImage';
import YouTubeEmbed from '../components/YouTubeEmbed';
import NutritionCard from '../components/NutritionCard';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import type { RecipeSheet } from '../coach/pdf/recipe';
import { recipeNutrition } from '../lib/nutrition-calculator';

const RecipeFile = lazy(() => import('../components/RecipeFile'));
const CookMode = lazy(() => import('../components/CookMode'));

type UnitSystem = 'original' | 'us' | 'metric';

export default function RecipeDetailPage() {
  const { id = '' } = useParams<{ id: string }>();

  const { state } = useLocation() as { state: { image?: unknown } | null };
  const known = typeof state?.image === 'string' ? state.image : undefined;

  const recipeQ = useQuery({
    queryKey: ['recipe', id],
    queryFn: () => getRecipeById(id),
    enabled: Boolean(id),
  });

  const similarQ = useQuery({
    queryKey: ['similar', id, recipeQ.data?.category],
    queryFn: () => getSimilarRecipes(recipeQ.data!, 4),
    enabled: Boolean(recipeQ.data),
  });

  if (recipeQ.isLoading) {
    return (
      <>
        {known ? <DishPhoto image={known} alt="" /> : <Skeleton className="h-[55vh] w-full" />}
        <div className="container-wide pt-6"><Skeleton className="h-14 w-full" /><Skeleton className="mt-4 h-5 w-1/2" /></div>
      </>
    );
  }
  if (recipeQ.isError) {
    return (
      <div className="container-wide">
        <ErrorState error={recipeQ.error} onRetry={() => recipeQ.refetch()} />
      </div>
    );
  }
  if (!recipeQ.data) return null;

  return <RecipeView key={id} recipe={recipeQ.data} similar={similarQ.data ?? []} />;
}

function RecipeView({ recipe: r, similar }: { recipe: Recipe; similar: Recipe[] }) {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';

  const displayTitle = isAr
    ? r.titleAr || r.title
    : r.title;
  const displayCategory = isAr
    ? r.categoryAr || r.category
    : r.category;
  const kitchen = r.id.startsWith('fr-af-') ? { en: 'Arab kitchen', ar: 'المطبخ العربي' } : r.area === 'Fitness' ? undefined : { en: r.area, ar: r.areaAr || r.area };
  const displayArea = isAr ? kitchen?.ar : kitchen?.en;
  const displaySteps = isAr
    ? r.stepsAr || r.steps
    : r.steps;
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(r.id);

  const [system, setSystem] = useState<UnitSystem>('original');
  const baseServings = r.servings && r.servings > 0 ? r.servings : 4;
  const [servings, setServings] = useState(baseServings);
  const factor = servings / baseServings;
  // Links from the weekly plan say how much of the dish is yours.
  const [params] = useSearchParams();
  const asked = Number(params.get('portion'));
  const portion = asked >= 0.25 && asked <= 10 ? asked : null;

  // Voice
  const [voice] = useState(createVoiceController);
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  useEffect(() => {
    voice.onState((s) => setVoiceState(s));
    return () => voice.stop();
  }, [voice]);

  // Schema.org JSON-LD
  useEffect(() => {
    const schema = buildRecipeSchema(r, window.location.href);
    return injectSchema(schema, 'recipe-schema');
  }, [r]);

  const [file, setFile] = useState(false);

  // Shopping list copy
  const [copied, setCopied] = useState(false);
  const handleCopyShoppingList = async () => {
    const lines = ingredientLines.map((i) => `- ${[i.measure, i.name].filter(Boolean).join(' ')}`);
    const head = isAr ? `المكونات لعدد الحصص: ${servings}` : `For ${servings} ${servings === 1 ? 'serving' : 'servings'}`;
    const text = `${displayTitle}\n${head}\n\n${lines.join('\n')}\n\n${window.location.href}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Share
  const [linkCopied, setLinkCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: displayTitle, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    }
  };

  const linesIn = (arabic: boolean) => ((arabic && r.ingredientsAr) || r.ingredients || []).map((i, n) =>
    i.measure
      ? arabic ? measureAr(transformMeasure(i.measure, factor, system), i.name) : { measure: transformMeasure(i.measure, factor, system), name: i.name }
      : { measure: '', name: scaleLine(i.name, factor, system, r.ingredients?.[n]?.original) },
  );

  const ingredientLines = linesIn(isAr);
  const sheet = (lang: 'ar' | 'en'): RecipeSheet => {
    const arabic = lang === 'ar';
    const l = (en: string, ar: string) => (arabic ? ar : en);
    return {
      title: (arabic && r.titleAr) || r.title,
      about: [(arabic && r.areaAr) || r.area, (arabic && r.categoryAr) || r.category].filter(Boolean).join(l(', ', '، ')),
      image: r.image || undefined,
      facts: [
        ...(r.servings || servings !== baseServings ? [l(`${servings} ${servings === 1 ? 'serving' : 'servings'}`, `عدد الحصص ${servings}`)] : []),
        ...(r.readyInMinutes ? [l(`${r.readyInMinutes} min`, `${r.readyInMinutes} دقيقة`)] : []),
      ],
      nutrition: r.id.startsWith('cdb-') ? undefined : recipeNutrition(r.ingredients ?? [], baseServings, r.nutrition),
      ingredients: linesIn(arabic).map((i) => [i.measure, i.name].filter(Boolean).join(' ')),
      steps: (arabic && r.stepsAr) || r.steps || [],
    };
  };

  // Voice helpers
  const speakAll = () => {
    if (!displaySteps?.length) return;
    const stepWord = isAr ? 'الخطوة' : 'Step';
    const text = displaySteps.map((s, i) => `${stepWord} ${i + 1}. ${s}`).join(' ');
    voice.speak(text);
  };
  const speakStep = (text: string) => voice.speak(text);
  const pauseVoice = () => voice.pause();
  const resumeVoice = () => voice.resume();
  const stopVoice = () => voice.stop();

  const hasSteps = (displaySteps?.length ?? 0) > 0;
  const [cooking, setCooking] = useState(false);
  const [have, setHave] = useState<Set<number>>(() => new Set());
  const tick = (i: number) => setHave((s) => { const n = new Set(s); if (!n.delete(i)) n.add(i); return n; });
  const values = useMemo(() => (r.id.startsWith('cdb-') ? undefined : recipeNutrition(r.ingredients ?? [], baseServings, r.nutrition)), [r, baseServings]);
  const numbers: [value: string | number, unit: string][] = [
    ...(r.readyInMinutes ? [[r.readyInMinutes, isAr ? 'دقيقة' : 'minutes'] as [number, string]] : []),
    ...(values ? [[values.calories, isAr ? 'سعرة للحصة' : 'kcal a serving'], [Math.round(values.protein), isAr ? 'غ بروتين' : 'g protein']] as [number, string][] : []),
    [ingredientLines.length, isAr ? 'مكونات' : 'ingredients'],
  ];

  return (
    <article>
      {file && <Suspense fallback={null}><RecipeFile sheet={sheet} langs={r.ingredientsAr && r.stepsAr ? ['ar', 'en'] : ['en']} onClose={() => setFile(false)} /></Suspense>}
      {cooking && hasSteps && <Suspense fallback={null}><CookMode title={displayTitle} image={r.image} steps={displaySteps!} ingredients={ingredientLines.map((i) => [i.measure, i.name].filter(Boolean).join(' '))} onClose={() => setCooking(false)} /></Suspense>}
      {/* Print-only styles. Hides everything except the printable section. */}
      <style>{`
        @media print {
          body { background: #fff !important; }
          header, footer, [data-hide-on-print="true"] { display: none !important; }
          .print-area { background: #fff !important; padding: 0 !important; }
          .print-area * { color: #000 !important; }
          .print-area img { max-width: 320px !important; }
        }
      `}</style>

      <header>
        <DishPhoto image={r.image} alt={displayTitle}>
          <Link to="/recipes" className="-ms-2 inline-flex min-h-11 items-center gap-1 px-2 text-[15px] text-white/90 hover:text-white">
            <ArrowLeft className="rtl-flip h-4 w-4" /> {t('recipe.backToRecipes')}
          </Link>
          <h1 className={`mt-1 max-w-[20ch] font-semibold leading-[1.12] ${displayTitle.length > 34 ? 'text-[1.75rem]' : 'text-[2.2rem]'} md:text-6xl`}>{displayTitle}</h1>
          <p className="mt-1.5 text-[16px] text-white/85">{[displayArea, displayCategory, r.publisher].filter(Boolean).join(isAr ? '، ' : ', ')}</p>
        </DishPhoto>

        <div className="container-wide" data-hide-on-print="true">
          <dl className="grid auto-cols-fr grid-flow-col border-b border-ink-100 text-center">
            {numbers.map(([value, unit]) => <div key={unit} className="py-4"><dd className="text-[1.6rem] font-semibold leading-none tabular-nums">{value}</dd><dt className="mt-1.5 text-[13px] text-ink-500">{unit}</dt></div>)}
          </dl>
          <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,360px)_auto] md:items-center md:justify-between">
            {hasSteps && <button type="button" onClick={() => setCooking(true)} className="btn-primary min-h-14 text-[18px]"><ChefHat className="h-5 w-5" />{isAr ? 'ابدأ الطبخ' : 'Start cooking'}</button>}
            <div className="grid grid-cols-4 md:flex md:gap-2">
              <Tool onClick={() => toggleFavorite(r)} pressed={fav} icon={<Heart className={`h-[22px] w-[22px] ${fav ? 'text-terracotta-500' : ''}`} fill={fav ? 'currentColor' : 'none'} strokeWidth={1.7} />} label={fav ? t('common.saved') : t('common.save')} />
              <Tool onClick={share} icon={<Share2 className="h-[22px] w-[22px]" strokeWidth={1.7} />} label={linkCopied ? t('common.copied') : t('common.share')} />
              <Tool onClick={() => setFile(true)} icon={<FileDown className="h-[22px] w-[22px]" strokeWidth={1.7} />} label={isAr ? 'ملف PDF' : 'PDF'} />
              <Tool onClick={handleCopyShoppingList} icon={<ClipboardList className="h-[22px] w-[22px]" strokeWidth={1.7} />} label={copied ? t('common.copied') : isAr ? 'انسخ المكونات' : 'Copy list'} />
            </div>
          </div>
        </div>
      </header>

      {/* PRINTABLE AREA — wraps ingredients + instructions for clean print + PDF */}
      <div className="print-area">
        <h1 className="container-wide hidden text-3xl font-bold print:block">{displayTitle}</h1>
        <div className="container-wide mt-12 grid gap-10 md:grid-cols-12 md:gap-14">
          {/* INGREDIENTS */}
          <aside className="md:col-span-4">
            <div className="md:sticky md:top-24">
              <p className="eyebrow mb-3">{t('recipe.youWillNeed')}</p>
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{t('recipe.ingredients')}</h2>

              {portion && (
                <div className="mt-5 bg-sage-50 p-4 text-[15px] leading-relaxed text-ink-900" data-hide-on-print="true">
                  <p>{isAr ? `نصيبك في خطتك: ${portion} من الحصة الواحدة.` : `Your share in the plan: ${portion} × one serving.`}</p>
                  <button
                    type="button"
                    className="mt-1 min-h-11 font-semibold text-sage-700 underline underline-offset-4"
                    onClick={() => setServings(servings === portion ? baseServings : portion)}
                  >
                    {servings === portion
                      ? isAr ? 'اعرض مقادير الوصفة كاملة' : 'Show the full recipe'
                      : isAr ? 'اعرض مقادير نصيبي فقط' : 'Show amounts for my share only'}
                  </button>
                </div>
              )}

              {/* Servings scaler */}
              <div className="mt-5 flex items-center gap-2 rounded-full border border-ink-100 bg-cream-50 p-1" data-hide-on-print="true">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, Math.ceil(s) - 1))}
                  className="grid h-11 w-11 place-items-center rounded-full text-ink-900 transition-colors hover:bg-ink-900 hover:text-cream-50 disabled:opacity-40"
                  disabled={servings <= 1}
                  aria-label={isAr ? 'حصة أقل' : 'Decrease servings'}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <div className="flex-1 text-center">
                  <span className="text-lg font-semibold tracking-tighter">{servings}</span>
                  <span className="ms-1.5 text-[14px] text-ink-500">
                    {servings === 1 ? t('common.serving') : t('common.servings')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(99, Math.floor(s) + 1))}
                  className="grid h-11 w-11 place-items-center rounded-full text-ink-900 transition-colors hover:bg-ink-900 hover:text-cream-50"
                  aria-label={isAr ? 'حصة أكثر' : 'Increase servings'}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Unit toggle. Arabic keeps the recipe's own spoons, cups and grams. */}
              {!isAr && <div className="mt-3 inline-flex rounded-full border border-ink-100 bg-cream-50 p-1 text-[13px]" data-hide-on-print="true">
                {(['original', 'us', 'metric'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSystem(s)}
                    className={`min-h-10 px-3 font-medium transition-colors ${
                      system === s ? 'bg-sage-600 text-white' : 'text-ink-500 hover:text-ink-900'
                    }`}
                  >
                    {s === 'original' ? t('recipe.original') : s === 'us' ? t('recipe.us') : t('recipe.metric')}
                  </button>
                ))}
              </div>}

              <p className="mt-3 text-[14px] tracking-tight text-ink-500" data-hide-on-print="true">
                {servings !== baseServings || system !== 'original'
                  ? `${t('recipe.scaledFrom', { n: baseServings, servings: baseServings === 1 ? t('common.serving') : t('common.servings') })}${system !== 'original' ? ` · ${t('recipe.scaledFromUnits', { system: system.toUpperCase() })}` : ''}`
                  : t('recipe.asWrittenFor', { n: baseServings, servings: baseServings === 1 ? t('common.serving') : t('common.servings') })}
              </p>

              <ul className="mt-7 divide-y divide-ink-100">
                {ingredientLines.length > 0 ? (
                  ingredientLines.map((line, i) => {
                    const { amount, name } = line.measure ? { amount: line.measure, name: line.name } : splitAmount(line.name);
                    const got = have.has(i);
                    return (
                      <li key={`${line.name}-${i}`}>
                        <button type="button" role="checkbox" aria-checked={got} onClick={() => tick(i)} className="flex min-h-14 w-full items-center gap-3.5 py-2.5 text-start text-[17px] leading-snug">
                          <span aria-hidden className={`grid h-6 w-6 flex-none place-items-center border print:hidden ${got ? 'border-sage-600 bg-sage-600 text-white' : 'border-ink-300'}`}>{got && <Check className="pop h-4 w-4" strokeWidth={3} />}</span>
                          <span className={`min-w-0 flex-1 transition-opacity ${got ? 'line-through opacity-50' : ''}`}>{name}</span>
                          {amount && <span className={`max-w-[45%] flex-none text-end font-semibold tabular-nums transition-opacity ${got ? 'opacity-50' : ''}`}>{amount}</span>}
                        </button>
                      </li>
                    );
                  })
                ) : (
                  <p className="mt-7 rounded-2xl bg-cream-100 p-5 text-sm text-ink-500">
                    {t('recipe.sourceFallback')}
                  </p>
                )}
              </ul>
            </div>
          </aside>

          {/* INSTRUCTIONS */}
          <section className="md:col-span-8 space-y-14">
            {r.youtube && (
              <div data-hide-on-print="true">
                <p className="eyebrow mb-3">{t('recipe.watchFirst')}</p>
                <h2 className="text-display-md mb-6">{t('recipe.videoGuide')}</h2>
                <YouTubeEmbed url={r.youtube} title={displayTitle} thumbnail={r.image} />
              </div>
            )}

            <div>
              <p className="eyebrow mb-3">{t('recipe.theMethod')}</p>
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-display-md">{t('recipe.instructions')}</h2>
                {isVoiceSupported() && hasSteps && (
                  <div className="flex flex-none text-[15px] font-medium text-sage-600" data-hide-on-print="true">
                    <button type="button" className="inline-flex min-h-11 items-center gap-1.5 px-2" onClick={voiceState === 'idle' ? speakAll : voiceState === 'speaking' ? pauseVoice : resumeVoice}>
                      {voiceState === 'idle' ? <Volume2 className="h-4 w-4" /> : voiceState === 'speaking' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {voiceState === 'idle' ? t('common.readAloud') : voiceState === 'speaking' ? t('common.pause') : t('common.resume')}
                    </button>
                    {voiceState !== 'idle' && <button type="button" className="inline-flex min-h-11 items-center gap-1.5 px-2" onClick={stopVoice}><Square className="h-4 w-4" />{t('common.stop')}</button>}
                  </div>
                )}
              </div>

              {hasSteps ? (
                <ol className="mt-8 space-y-8">
                  {displaySteps!.map((step, i) => (
                    <StepRow
                      key={i}
                      step={step}
                      index={i}
                      onSpeak={() => speakStep(`${isAr ? 'الخطوة' : 'Step'} ${i + 1}. ${step}`)}
                      voiceState={voiceState}
                      voiceSupported={isVoiceSupported()}
                      readStepLabel={t('common.readStep')}
                    />
                  ))}
                </ol>
              ) : (
                <div className="mt-7 rounded-2xl bg-cream-100 p-6">
                  <p className="text-ink-600">
                    {t('recipe.noStepsBody')}
                  </p>
                  {r.sourceUrl && (
                    <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium tracking-tight text-terracotta-500 hover:underline">
                      {t('recipe.openFullRecipe')} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {r.sourceUrl && !r.sourceUrl.includes('zaytoun.online') && (
              <p className="text-sm tracking-tight text-ink-500">
                <ChefHat className="me-2 inline h-3.5 w-3.5" />
                {t('recipe.originalAt')}{' '}
                <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="link-underline text-ink-600">
                  {r.sourceName || t('recipe.theSource')}
                </a>
              </p>
            )}
          </section>
        </div>
      </div>

      <div className="container-wide">
        {!r.id.startsWith('cdb-') && <NutritionCard ingredients={r.ingredients ?? []} servings={baseServings} known={r.nutrition} />}
      </div>

      {similar.length > 0 && (
        <section className="mt-24 md:mt-28" data-hide-on-print="true">
          <div className="container-wide">
            <p className="eyebrow mb-3">{t('recipe.youMightAlsoLike')}</p>
            <h2 className="text-display-md">{t('recipe.moreToCook')}</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {similar.map((s, i) => (
                <RecipeCard key={s.id} recipe={s} index={i} still />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}

/** The dish photo edge to edge, under the site header, with its name on it. */
function DishPhoto({ image, alt, children }: { image: string; alt: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useUnderHeader(box);
  const tall = TALL[image];
  return (
    <div ref={box} className="relative -mt-14 h-[62svh] max-h-[640px] min-h-[420px] overflow-hidden bg-ink-900 text-white md:-mt-16 md:h-[74svh] md:max-h-[720px] print:hidden">
      <div className="absolute inset-0 overflow-hidden" style={{ viewTransitionName: 'dish' }}>
        {tall ? (
          <picture><source media="(min-width: 768px)" srcSet={`${tall}-wide.webp`} /><img src={`${tall}.webp`} alt={alt} fetchPriority="high" className="h-full w-full object-cover" /></picture>
        ) : <RecipeImage src={image} alt={alt} eager className="absolute inset-0 h-full w-full object-cover" />}
      </div>
      <div className="dish-shade absolute inset-0" />
      {children && <div className="container-wide absolute inset-x-0 bottom-0 pb-6 md:pb-10">{children}</div>}
    </div>
  );
}

function Tool({ onClick, icon, label, pressed }: { onClick: () => void; icon: ReactNode; label: string; pressed?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} className="flex min-h-[60px] flex-col items-center justify-center gap-1.5 px-1 text-[13px] font-medium text-ink-900 hover:text-sage-600 md:min-w-[96px]">
      {icon}<span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function StepRow({
  step,
  index,
  onSpeak,
  voiceState,
  voiceSupported,
  readStepLabel,
}: {
  step: string;
  index: number;
  onSpeak: () => void;
  voiceState: VoiceState;
  voiceSupported: boolean;
  readStepLabel: string;
}) {
  const timers = useMemo<DetectedTimer[]>(() => detectTimers(step), [step]);
  return (
    <li className="grid gap-3 sm:grid-cols-[64px_1fr] sm:gap-7">
      <div className="text-4xl font-semibold leading-none tabular-nums text-sage-600">
        {index + 1}
      </div>
      <div>
        <p className="text-[18px] leading-relaxed text-ink-900 md:text-xl md:leading-relaxed">{step}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2" data-hide-on-print="true">
          {timers.map((tm, ti) => (
            <TimerChip key={ti} timer={tm} />
          ))}
          {voiceSupported && voiceState === 'idle' && (
            <button
              type="button"
              onClick={onSpeak}
              className="inline-flex items-center gap-1 rounded-full bg-cream-100 px-2.5 py-1 min-h-9 text-[13px] text-ink-600 transition-colors hover:bg-ink-900 hover:text-cream-50"
            >
              <Volume2 className="h-3 w-3" /> {readStepLabel}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function TimerChip({ timer }: { timer: DetectedTimer }) {
  const { seconds, running, start, stop } = useCountdown();
  return (
    <button
      type="button"
      onClick={() => (running ? stop() : start(timer.seconds))}
      className={`inline-flex items-center gap-1.5 min-h-9 px-3 py-1 text-[13px] font-medium transition-colors ${
        running
          ? 'bg-terracotta-500 text-cream-50'
          : 'bg-cream-100 text-ink-700 hover:bg-ink-900 hover:text-cream-50'
      }`}
    >
      <TimerIcon className="h-3 w-3" />
      {running ? fmtRemaining(seconds) : timer.label}
    </button>
  );
}
