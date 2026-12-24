import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChefHat,
  ClipboardList,
  ExternalLink,
  FileDown,
  Heart,
  Minus,
  Pause,
  Play,
  PlayCircle,
  Plus,
  Salad,
  Share2,
  Square,
  Tag,
  Timer as TimerIcon,
  Volume2,
} from 'lucide-react';
import { getRecipeById, getSimilarRecipes } from '../api';
import { useFavorites } from '../hooks/useFavorites';
import { useCountdown } from '../hooks/useCountdown';
import { useTranslation } from '../i18n';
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
      <div className="container-wide pt-8">
        {known ? (
          <div className="mt-[46px] grid gap-8 md:grid-cols-12 md:gap-12">
            <div className="relative aspect-[4/3] overflow-hidden bg-cream-200 md:col-span-7 md:aspect-[5/4]" style={{ viewTransitionName: 'dish' }}><img src={known} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" /></div>
            <div className="md:col-span-5 md:pt-6"><Skeleton className="h-12 w-4/5" /><Skeleton className="mt-4 h-5 w-1/2" /></div>
          </div>
        ) : <Skeleton className="h-[55vh] w-full" />}
      </div>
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
  const displayArea = isAr ? r.areaAr || r.area : r.area;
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

  return (
    <article>
      {file && <Suspense fallback={null}><RecipeFile sheet={sheet} langs={r.ingredientsAr && r.stepsAr ? ['ar', 'en'] : ['en']} onClose={() => setFile(false)} /></Suspense>}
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

      <header className="relative">
        <div className="container-wide pt-5 md:pt-8" data-hide-on-print="true">
          <Link to="/recipes" className="-my-3 inline-flex min-h-11 items-center gap-1 text-[15px] text-ink-600 hover:text-ink-900">
            <ArrowLeft className="rtl-flip h-4 w-4" /> {t('recipe.backToRecipes')}
          </Link>
        </div>

        <div className="container-wide mt-5 grid gap-8 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden bg-cream-200 md:aspect-[5/4]" style={{ viewTransitionName: 'dish' }}>
              <RecipeImage src={r.image} alt={displayTitle} eager className="absolute inset-0 h-full w-full object-cover" />
              {r.youtube && (
                <div className="absolute end-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream-50/90 px-3 py-1.5 text-[14px] font-medium tracking-tight text-ink-900 backdrop-blur-md">
                  <PlayCircle className="h-3.5 w-3.5" />
                  {t('recipe.videoBelow')}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-5 md:pt-6">
            <h1 className="text-display-lg">{displayTitle}</h1>
            <p className="mt-3 text-[16px] text-ink-500">
              {[displayArea, displayCategory, r.readyInMinutes && (isAr ? `${r.readyInMinutes} دقيقة` : `${r.readyInMinutes} min`)].filter(Boolean).join(isAr ? '، ' : ', ')}
            </p>

            {r.publisher && (
              <p className="mt-5 text-sm tracking-tight text-ink-500">
                {t('recipe.recipeBy')} <span className="text-ink-600">{r.publisher}</span>
              </p>
            )}

            {/* PRIMARY ACTIONS */}
            <div className="mt-8 flex flex-wrap gap-3" data-hide-on-print="true">
              <button
                type="button"
                onClick={() => toggleFavorite(r)}
                className={`btn-primary ${fav ? '!bg-terracotta-500' : ''}`}
              >
                <Heart className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
                {fav ? t('common.saved') : t('common.save')}
              </button>
              <button type="button" onClick={share} className="btn-outline">
                <Share2 className="h-4 w-4" />
                {linkCopied ? t('common.copied') : t('common.share')}
              </button>
            </div>

            {/* SECONDARY TOOLBAR */}
            <div className="mt-4 flex flex-wrap gap-1.5" data-hide-on-print="true">
              <ToolButton onClick={() => setFile(true)} icon={<FileDown className="h-3.5 w-3.5" />} label={isAr ? 'ملف PDF أو طباعة' : 'PDF or print'} />
              <ToolButton
                onClick={handleCopyShoppingList}
                icon={<ClipboardList className="h-3.5 w-3.5" />}
                label={copied ? t('common.copied') : t('common.shoppingList')}
              />
              {isVoiceSupported() && hasSteps && (
                <>
                  {voiceState === 'idle' && (
                    <ToolButton onClick={speakAll} icon={<Volume2 className="h-3.5 w-3.5" />} label={t('common.readAloud')} />
                  )}
                  {voiceState === 'speaking' && (
                    <ToolButton onClick={pauseVoice} icon={<Pause className="h-3.5 w-3.5" />} label={t('common.pause')} />
                  )}
                  {voiceState === 'paused' && (
                    <ToolButton onClick={resumeVoice} icon={<Play className="h-3.5 w-3.5" />} label={t('common.resume')} />
                  )}
                  {voiceState !== 'idle' && (
                    <ToolButton onClick={stopVoice} icon={<Square className="h-3.5 w-3.5" />} label={t('common.stop')} />
                  )}
                </>
              )}
            </div>

            {!isAr && r.tags && r.tags.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-2" data-hide-on-print="true">
                {r.tags.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-3 py-1 text-[14px] font-medium tracking-tight text-sage-600">
                    <Tag className="h-3 w-3" /> {tag}
                  </span>
                ))}
              </div>
            )}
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
                  ingredientLines.map((line, i) => (
                    <li key={`${line.name}-${i}`} className="flex items-start gap-3.5 py-3">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-cream-100">
                        <Salad className="h-3.5 w-3.5 text-ink-500" />
                      </span>
                      <span className="pt-1.5 text-sm leading-snug tracking-tight text-ink-900">
                        {line.measure ? (
                          <>
                            <span className="font-medium">{line.measure}</span>
                            <span className="ms-1 text-ink-600">{line.name}</span>
                          </>
                        ) : (
                          line.name
                        )}
                      </span>
                    </li>
                  ))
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
              <h2 className="text-display-md">{t('recipe.instructions')}</h2>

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

function ToolButton({
  onClick,
  icon,
  label,
  disabled,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 border border-ink-200 bg-cream-50 min-h-11 px-3.5 text-[14px] font-medium tracking-tight text-ink-900 transition-all hover:border-ink-900 hover:bg-ink-900 hover:text-cream-50 disabled:opacity-50"
    >
      {icon}
      {label}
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
      <div className="text-4xl font-light tracking-tighter text-terracotta-500">
        {String(index + 1).padStart(2, '0')}
      </div>
      <div>
        <p className="text-base leading-relaxed tracking-tight text-ink-900 sm:text-lg">{step}</p>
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
