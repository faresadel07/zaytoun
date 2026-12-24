/** Lays out the whole plan: overview, meals, training, shopping and recipes. */
import { EXERCISE_BY_ID, exercisePhoto } from '../exercises';
import { dayMacros, mealMacros, recipeById, type PlannedDay } from '../meals';
import { AISLES, amount, shoppingList } from '../shopping';
import type { CoachState } from '../store';
import { targetsOf } from '../store';
import type { Session } from '../training';
import { DAYS, GOALS, inOrder, portionText, sideText, slotName } from '../ui/helpers';
import { A4, Painter, type Fonts, type Op } from './page';
import { SPLIT_NAME, splitOf } from '../splits';

export const PARTS = ['meals', 'training', 'shopping', 'recipes'] as const;
export type Part = (typeof PARTS)[number];
export interface PdfOptions { ar: boolean; parts: Part[]; date: Date }

const M = 40;
const W = A4.w - 2 * M;
const TOP = 44;
/** Last usable line above the footer. */
const BOTTOM = A4.h - 58;
const INK = '#13110f'; const SOFT = '#56524d'; const GREEN = '#566c42'; const PALE = '#f1f4ee'; const LINE = '#dedad2';

export function layoutPlan(s: CoachState, fonts: Fonts, o: PdfOptions): { pages: Op[][]; cut: string[] } {
  const { ar } = o;
  const l = (en: string, arText: string) => (ar ? arText : en);
  const k = ar ? 1 : 0;
  const comma = ar ? '، ' : ', ';
  const p = new Painter(fonts, ar);
  const has = (x: Part) => o.parts.includes(x);
  const g = l('g', 'غ');
  const kcal = l('kcal', 'سعرة');

  const title = (text: string, note?: string) => {
    p.newPage();
    p.text(text, M, TOP, W, { size: 22, weight: 'bold', leading: 1.4 });
    if (note) p.text(note, M, TOP + 33, W, { size: 10, color: SOFT });
    return TOP + (note ? 62 : 46);
  };

  /* ---------- Overview ---------- */
  const t = targetsOf(s);
  p.newPage();
  p.text(l('My weekly plan', 'خطتي الأسبوعية'), M, TOP, W * 0.7, { size: 28, weight: 'bold', leading: 1.4 });
  p.text(`${o.date.getDate()}/${o.date.getMonth() + 1}/${o.date.getFullYear()}`, M + W * 0.7, TOP + 12, W * 0.3, { size: 10, color: SOFT, align: 'end' });
  p.text([GOALS[s.profile.goal][k], s.profile.trainDays ? l(`${s.profile.trainDays} training days`, s.profile.trainDays === 2 ? 'يوما تمرين' : `${s.profile.trainDays} أيام تمرين`) : '', splitOf(s.profile) !== 'auto' ? SPLIT_NAME[splitOf(s.profile)][k] : ''].filter(Boolean).join(comma), M, TOP + 42, W, { size: 11.5, color: SOFT });
  const facts: [string, string][] = [
    [`${t.average.kcal}`, l('kcal a day', 'سعرة في اليوم')], [`${t.average.protein} ${g}`, l('protein', 'بروتين')],
    [`${t.average.carbs} ${g}`, l('carbohydrate', 'كربوهيدرات')], [`${t.average.fat} ${g}`, l('fat', 'دهون')], [`${t.waterL} ${l('L', 'لتر')}`, l('water', 'ماء')],
  ];
  const box = W / facts.length;
  p.rect(M, TOP + 74, W, 62, { fill: PALE });
  facts.forEach(([value, name], i) => {
    p.text(value, M + i * box, TOP + 84, box, { size: 17, weight: 'bold', align: 'center', leading: 1.4 });
    p.text(name, M + i * box, TOP + 109, box, { size: 9, color: SOFT, align: 'center' });
  });

  const slots = inOrder(s.week[0].meals, s.profile.ramadan).map((m) => m.slot);
  const trains = s.training.sessions.length > 0;
  const dayW = ar ? 58 : 66; const cols = slots.length + (trains ? 1 : 0); const colW = (W - dayW) / cols;
  const headY = TOP + 158; const gridY = headY + 24; const rowH = (BOTTOM - gridY) / 7;
  const heads = [...slots.map((x) => slotName(x, l, s.profile.ramadan)), ...(trains ? [l('Training', 'التمرين')] : [])];
  heads.forEach((h, i) => p.text(h, M + dayW + i * colW + 5, headY, colW - 8, { size: 9, weight: 'bold', color: GREEN }));
  const cell = cols > 5 ? 8 : 9; const cellLh = cell * 1.4;
  const dish = (d: PlannedDay, slot: string) => { const m = d.meals.find((x) => x.slot === slot); return m && recipeById(m.recipeId); };
  // Two lines for a name when its full form is on the page of the day. The photos take what the names leave free, so every row has the same shape.
  const cap = has('meals') ? 2 : 9;
  const most = Math.min(cap, Math.max(...s.week.flatMap((d) => slots.map((slot) => { const r = dish(d, slot); return r ? p.wrap(ar ? r.titleAr : r.title, colW - 8, cell).length : 1; }))));
  const picH = Math.min(44, rowH - 20 - most * cellLh);
  const textY = picH >= 20 ? 9 + picH + 4 : 9;
  s.week.forEach((d, i) => {
    const y = gridY + i * rowH;
    p.rule(M, y, W, i ? LINE : INK, i ? 0.6 : 1);
    p.text(DAYS[d.weekday][k], M, y + 9, dayW - 4, { size: 10.5, weight: 'bold' });
    slots.forEach((slot, c) => {
      const r = dish(d, slot);
      if (!r) return;
      if (picH >= 20) p.image(r.image, M + dayW + c * colW + 5, y + 9, colW - 10, picH);
      p.text(ar ? r.titleAr : r.title, M + dayW + c * colW + 5, y + textY, colW - 8, { size: cell, lines: Math.min(cap, Math.floor((rowH - 12) / cellLh)), short: cap === 2, leading: 1.4 });
    });
    const session = s.training.sessions.find((x) => x.weekday === d.weekday);
    if (trains) p.text(session ? session.name[k] : l('Rest', 'راحة'), M + dayW + slots.length * colW + 5, y + 9, colW - 8, { size: cell, lines: 4, leading: 1.4, weight: session ? 'bold' : 'regular', color: session ? INK : SOFT });
  });

  /* ---------- Meals: two days on a page, on one fixed grid ---------- */
  const macros = (d: PlannedDay) => {
    const m = dayMacros(d);
    return [`${Math.round(m.kcal)} ${kcal}`, l(`protein ${Math.round(m.protein)} g`, `بروتين ${Math.round(m.protein)} غ`), l(`carbs ${Math.round(m.carbs)} g`, `كربوهيدرات ${Math.round(m.carbs)} غ`), l(`fat ${Math.round(m.fat)} g`, `دهون ${Math.round(m.fat)} غ`)].join(comma);
  };
  const gap = 26;
  const half = (BOTTOM - TOP - gap) / 2;
  const dayBlock = (d: PlannedDay, y: number) => {
    p.text(DAYS[d.weekday][k], M, y, 130, { size: 17, weight: 'bold', leading: 1.5 });
    p.text(macros(d), M + 130, y + 6, W - 130, { size: 9.5, color: SOFT, align: 'end' });
    const top = y + 32;
    const h = (half - 32) / d.meals.length;
    const photo = Math.min(h - 14, 66);
    inOrder(d.meals, s.profile.ramadan).forEach((m, i) => {
      const r = recipeById(m.recipeId);
      if (!r) return;
      const at = top + i * h;
      const q = mealMacros(m);
      p.rule(M, at, W, i ? LINE : INK, i ? 0.6 : 1);
      p.image(r.image, M, at + (h - photo) / 2, photo, photo);
      const x = M + photo + 14; const w = W - photo - 14 - 92;
      const name = ar ? r.titleAr : r.title;
      const sides = [portionText(m.portion, ar), ...m.sides.map((z) => sideText(z, ar))].join(comma);
      const titleLines = p.wrap(name, w, 11.5, 'bold', 2).length;
      // The text block is centred on the photo, whatever number of lines it has.
      const room = Math.max(1, Math.floor((h - 8 - 13 - titleLines * 16) / 12.6));
      const sideLines = p.wrap(sides, w, 9, 'regular', room).length;
      let ty = at + (h - (13 + titleLines * 16.1 + sideLines * 12.6)) / 2;
      p.text(slotName(m.slot, l, s.profile.ramadan) + (m.leftover ? l(', from last night', '، من طبخة أمس') : ''), x, ty, w, { size: 8.5, color: GREEN, weight: 'bold' });
      ty += 13;
      ty += p.text(name, x, ty, w, { size: 11.5, weight: 'bold', lines: 2, leading: 1.4 });
      p.text(sides, x, ty, w, { size: 9, color: SOFT, lines: room, leading: 1.4 });
      p.text(`${Math.round(q.kcal)} ${kcal}`, M + W - 88, at + h / 2 - 15, 88, { size: 10.5, weight: 'bold', align: 'end', leading: 1.4 });
      p.text(l(`${Math.round(q.protein)} g protein`, `${Math.round(q.protein)} غ بروتين`), M + W - 88, at + h / 2 + 1, 88, { size: 9, color: SOFT, align: 'end', leading: 1.4 });
    });
  };
  if (has('meals')) {
    s.week.forEach((d, i) => {
      if (i % 2 === 0) p.newPage();
      dayBlock(d, TOP + (i % 2) * (half + gap));
    });
    // The seventh day leaves half a page: a tracker to fill in by hand.
    const y = TOP + half + gap;
    p.text(l('Track your week', 'تابع أسبوعك'), M, y, W, { size: 17, weight: 'bold', leading: 1.5 });
    const names = [l('Morning weight', 'الوزن صباحًا'), l('Ate to plan', 'أكلت حسب الخطة'), l('Trained', 'تمرّنت'), l('Water', 'الماء'), l('7 hours of sleep', 'نمت 7 ساعات')];
    const cw = (W - 90) / names.length; const rh = (half - 60) / 7;
    names.forEach((n, i) => p.text(n, M + 90 + i * cw, y + 36, cw, { size: 8.5, color: SOFT, align: 'center' }));
    DAYS.forEach((d, i) => {
      const ry = y + 60 + i * rh;
      p.rule(M, ry, W, i ? LINE : INK, i ? 0.6 : 1);
      p.text(d[k], M, ry + rh / 2 - 8, 88, { size: 10.5, weight: 'bold' });
      names.forEach((_, c) => {
        if (c === 0) p.rule(M + 90 + c * cw + 20, ry + rh / 2 + 7, cw - 40, SOFT, 0.5);
        else if (c !== 2 || s.training.sessions.some((x) => x.weekday === i)) p.rect(M + 90 + c * cw + cw / 2 - 6, ry + rh / 2 - 6, 12, 12, { stroke: SOFT });
      });
    });
  }

  /* ---------- Training: two sessions on a page ---------- */
  const sessionBlock = (x: Session, y: number, height: number) => {
    p.text(`${DAYS[x.weekday][k]}${comma}${x.name[k]}`, M, y, W - 110, { size: 15, weight: 'bold', leading: 1.5 });
    p.text(l(`about ${x.minutes} min`, `نحو ${x.minutes} دقيقة`), M + W - 110, y + 4, 110, { size: 9.5, color: SOFT, align: 'end' });
    const weekW = 38; const setsW = 74; const weeksX = M + W - 4 * weekW;
    p.text(l('Sets and reps', 'المجموعات والعدّات'), weeksX - setsW - 6, y + 26, setsW, { size: 7.5, color: SOFT, align: 'center' });
    [1, 2, 3, 4].forEach((n, i) => p.text(l(`Week ${n}, kg`, `أسبوع ${n}، كغ`), weeksX + i * weekW - 3, y + 26, weekW + 2, { size: 6.6, color: SOFT, align: 'center' }));
    const top = y + 42; const h = Math.min(46, (height - 42) / x.items.length); const ph = Math.min(34, h - 8);
    x.items.forEach((i, n) => {
      const e = EXERCISE_BY_ID.get(i.id);
      if (!e) return;
      const at = top + n * h; const tx = M + ph * 1.35 + 10; const tw = weeksX - setsW - 14 - tx;
      p.rule(M, at, W, n ? LINE : INK, n ? 0.6 : 1);
      p.image(exercisePhoto(i.id), M, at + (h - ph) / 2, ph * 1.35, ph);
      const name = ar ? e.ar : e.en; const cue = ar ? e.cueAr : e.cueEn;
      const cueLines = Math.min(p.wrap(cue, tw, 7.8).length, Math.max(1, Math.floor((h - 15) / 10.6)));
      const ty = at + (h - 15 - cueLines * 10.6) / 2;
      p.text(name, tx, ty, tw, { size: 10, weight: 'bold' });
      p.text(cue, tx, ty + 15, tw, { size: 7.8, color: SOFT, lines: cueLines, leading: 1.36 });
      p.text(`${i.sets} × ${i.low}-${i.high}${e.timed ? l(' s', ' ث') : ''}`, weeksX - setsW - 6, at + h / 2 - 15, setsW, { size: 10.5, weight: 'bold', align: 'center', leading: 1.4 });
      p.text(l(`rest ${i.restSec} s`, `راحة ${i.restSec} ث`), weeksX - setsW - 6, at + h / 2, setsW, { size: 8, color: SOFT, align: 'center', leading: 1.4 });
      for (let c = 0; c < 4; c++) p.rect(weeksX + c * weekW + 2, at + h / 2 - 10, weekW - 4, 20, { stroke: LINE });
    });
  };
  if (has('training') && trains) {
    let y = 0; const first = 62;
    s.training.sessions.forEach((x, i) => {
      if (i === 0) y = title(l('Training', 'جدول التمرين'), l('Add weight when every set reaches the top number. Do about half the sets in week 4.', 'زد الوزن حين تصل كل المجموعات إلى الرقم الأعلى. وفي الأسبوع الرابع خفف المجموعات إلى نحو النصف.'));
      else if (i % 2 === 0) { p.newPage(); y = TOP; }
      const room = (BOTTOM - (i < 2 ? TOP + first : TOP) - gap) / 2;
      sessionBlock(x, y + (i % 2) * (room + gap), room);
    });
  }

  /* ---------- Shopping: two columns that fill in order ---------- */
  if (has('shopping')) {
    const list = shoppingList(s.week, s.people);
    const heading = () => title(l('Shopping list', 'قائمة التسوق'), l(`For one week and ${s.people === 1 ? 'one person' : `${s.people} people`}. Weights are before cooking.`, `لأسبوع واحد، ${s.people === 1 ? 'لشخص واحد' : `عدد الأشخاص ${s.people}`}. الأوزان قبل الطبخ.`));
    const top = heading(); const cw = (W - 28) / 2;
    const staples = list.staples.map((i) => (ar ? i.ar : i.en)).join(comma);
    const staplesH = staples ? 24 + p.wrap(staples, cw, 9.5).length * 15.2 : 0;
    /** Whether the whole list fits two columns with rows of this height. */
    const fits = (rowHeight: number) => {
      let c = 0; let at = top;
      const step = (h: number, keep = h, again = 0) => { if (at + keep > BOTTOM) { c += 1; at = top + again; } at += h; };
      list.aisles.forEach((a) => { step(24, 30 + rowHeight * 2); a.lines.forEach(() => step(rowHeight, rowHeight, 24)); at += 12; });
      if (staplesH) step(staplesH);
      return c < 2;
    };
    const rh = [20, 19, 18, 17, 16, 15].find(fits) ?? 18;
    let col = 0; let y = top;
    const need = (h: number) => {
      if (y + h <= BOTTOM) return false;
      col += 1; y = top;
      if (col === 2) { heading(); col = 0; }
      return true;
    };
    const X = () => M + col * (cw + 28);
    list.aisles.forEach((a) => {
      const name = () => { p.text(AISLES[a.aisle][k], X(), y, cw, { size: 12, weight: 'bold', color: GREEN }); y += 24; };
      need(30 + rh * 2);
      name();
      a.lines.forEach((x) => {
        if (need(rh)) name();
        p.rule(X(), y, cw);
        p.rect(X(), y + rh / 2 - 4.5, 9, 9, { stroke: SOFT });
        const qty = amount(x, ar); const qw = p.measure(qty, 8.8) + 2;
        p.text(ar ? x.item.ar : x.item.en, X() + 17, y + rh / 2 - 7.5, cw - 25 - qw, { size: 10 });
        p.text(qty, X() + cw - qw, y + rh / 2 - 6.6, qw, { size: 8.8, color: SOFT, align: 'end' });
        y += rh;
      });
      y += 12;
    });
    if (staples) {
      need(staplesH);
      p.text(l('Check you have these', 'تأكد أنها عندك'), X(), y, cw, { size: 12, weight: 'bold', color: GREEN });
      p.text(staples, X(), y + 24, cw, { size: 9.5, color: SOFT, lines: 99, leading: 1.6 });
    }
  }

  /* ---------- Recipes: text that flows from page to page ---------- */
  if (has('recipes')) {
    const ids = [...new Set(s.week.flatMap((d) => inOrder(d.meals, s.profile.ramadan).map((m) => m.recipeId)))];
    let y = title(l('Recipes', 'طريقة التحضير'), l('Amounts are for the whole recipe. Your own portion is on the page of its day.', 'المقادير للوصفة كاملة، وحصتك مكتوبة في صفحة اليوم.'));
    const need = (h: number) => { if (y + h > BOTTOM) { p.newPage(); y = TOP; } };
    /** Writes line by line, so a long step can continue on the next page. */
    const flow = (text: string, x: number, w: number, size: number, color = INK) => {
      for (const row of p.wrap(text, w, size)) { need(size * 1.6); y += p.text(row, x, y, w, { size, color, leading: 1.6, lines: 2 }); }
    };
    ids.forEach((id) => {
      const r = recipeById(id);
      if (!r) return;
      const items = ar ? r.ingredientsAr : r.ingredients; const steps = ar ? r.stepsAr : r.steps;
      need(130);
      p.rule(M, y, W, INK, 1);
      y += 10;
      p.image(r.image, M, y, 60, 60);
      const used = p.text(ar ? r.titleAr : r.title, M + 74, y + 6, W - 74, { size: 14, weight: 'bold', lines: 2, leading: 1.45 });
      p.text(l(`${r.servings} ${r.servings === 1 ? 'serving' : 'servings'}, ${r.minutes} min, ${Math.round(r.calories)} kcal each`, `عدد الحصص ${r.servings}، ${r.minutes} دقيقة، ${Math.round(r.calories)} سعرة للحصة`), M + 74, y + 8 + used, W - 74, { size: 9.5, color: SOFT });
      y += 70;
      flow(items.join(ar ? '، ' : '; '), M, W, 9.5, SOFT);
      y += 5;
      steps.forEach((step, i) => {
        need(16);
        p.text(`${i + 1}`, M, y, 16, { size: 10, weight: 'bold', color: GREEN, leading: 1.6 });
        flow(step, M + 18, W - 18, 10);
        y += 2;
      });
      y += 18;
    });
  }

  /* ---------- Footer ---------- */
  p.pages.forEach((_, i) => {
    p.onPage(i);
    p.rule(M, A4.h - 44, W);
    p.text(l('Zaytoun', 'زيتون'), M, A4.h - 38, 120, { size: 9, weight: 'bold', color: GREEN });
    p.text('zaytoun.online', M + W / 2 - 80, A4.h - 38, 160, { size: 9, color: SOFT, align: 'center' });
    p.text(`${i + 1} / ${p.pages.length}`, M + W - 120, A4.h - 38, 120, { size: 9, color: SOFT, align: 'end' });
  });
  return { pages: p.pages, cut: p.cut };
}
