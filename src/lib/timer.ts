/**
 * Detect time references inside an instruction step. Returns an array of
 * detected durations (in seconds) so the UI can offer a one-tap timer.
 *
 * Matches phrases like:
 *   - "5 minutes" / "5 min" / "five minutes"
 *   - "1 hour" / "1 hr"
 *   - "30 seconds" / "30 sec"
 *   - "10-15 minutes" (uses the upper bound)
 */

const WORD_TO_NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8,
  nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60,
};

const TIME_RE =
  /(\d+(?:\.\d+)?|[a-z]+)(?:\s*[-–to]+\s*(\d+(?:\.\d+)?|[a-z]+))?\s*(hours?|hrs?|minutes?|mins?|seconds?|secs?)\b/gi;

const AR_WORDS: Record<string, number> = { دقيقة: 1, دقيقتين: 2, دقيقتان: 2, ساعة: 1, ساعتين: 2, ساعتان: 2 };
// "10 دقائق", "10-15 دقيقة", "ساعتين", and "نصف ساعة" / "ربع ساعة".
const AR_RE = /(?:(\d+(?:\.\d+)?)\s*(?:(?:-|–|إلى|الى)\s*(\d+(?:\.\d+)?)\s*)?|(نصف|ربع)\s+)?(دقائق|دقيقة|دقيقتين|دقيقتان|ساعات|ساعة|ساعتين|ساعتان|ثانية|ثواني|ثوان)(?![\u0600-\u06FF])/g;

function arabicTimers(text: string): DetectedTimer[] {
  const out: DetectedTimer[] = [];
  for (const [, a, b, part, unit] of text.matchAll(AR_RE)) {
    const size = /^ساع/.test(unit) ? 3600 : /^دقي|^دقا/.test(unit) ? 60 : 1;
    const n = b ?? a ? Number(b ?? a) : part ? (part === 'نصف' ? 0.5 : 0.25) : AR_WORDS[unit];
    const seconds = Math.round((n ?? 0) * size);
    if (seconds < 5 || seconds > 4 * 3600 || out.some((t) => t.seconds === seconds)) continue;
    const label = seconds >= 3600 ? `${Number((seconds / 3600).toFixed(1))} ساعة` : seconds >= 60 ? `${Math.round(seconds / 60)} دقيقة` : `${seconds} ثانية`;
    out.push({ label, seconds });
  }
  return out;
}

export interface DetectedTimer {
  label: string;
  seconds: number;
}

function toNum(s: string): number | null {
  const n = parseFloat(s);
  if (!isNaN(n)) return n;
  return WORD_TO_NUM[s.toLowerCase()] ?? null;
}

export function detectTimers(text: string): DetectedTimer[] {
  if (!text) return [];
  if (/[\u0600-\u06FF]/.test(text)) return arabicTimers(text);
  const out: DetectedTimer[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;
  TIME_RE.lastIndex = 0;
  while ((m = TIME_RE.exec(text))) {
    const [, a, b, unitRaw] = m;
    const upper = b ? toNum(b) : toNum(a);
    if (upper == null || upper <= 0) continue;
    const unit = unitRaw.toLowerCase();
    const seconds = upper * (unit.startsWith('hour') || unit.startsWith('hr') ? 3600 : unit.startsWith('min') ? 60 : 1);

    if (seconds < 5 || seconds > 4 * 3600) continue;

    const label =
      seconds >= 3600
        ? `${(seconds / 3600).toFixed(seconds % 3600 === 0 ? 0 : 1)} h`
        : seconds >= 60
        ? `${Math.round(seconds / 60)} min`
        : `${seconds} sec`;
    if (seen.has(label)) continue;
    seen.add(label);
    out.push({ label, seconds });
  }
  return out;
}

export function fmtRemaining(secs: number): string {
  if (secs <= 0) return '0:00';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}
