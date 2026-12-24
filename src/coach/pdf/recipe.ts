/** Lays out one recipe: photo, facts, ingredients beside the method. */
import { A4, Painter, type Fonts, type Op } from './page';

export interface RecipeSheet {
  title: string;
  /** One line under the title, such as the kitchen and the kind of dish. */
  about?: string;
  /** A short text for dishes and drinks with a story. */
  story?: string;
  image?: string;
  /** Servings, time and the like. */
  facts: string[];
  nutrition?: { calories: number; protein: number; carbs: number; fat: number; estimated: boolean };
  ingredients: string[];
  steps: string[];
}

const M = 40;
const W = A4.w - 2 * M;
const TOP = 44;
const BOTTOM = A4.h - 58;
const INK = '#13110f'; const SOFT = '#56524d'; const GREEN = '#566c42'; const PALE = '#f1f4ee';
const SIDE = 182;
const GAP = 28;

/** A smaller photo when that saves a page, so one last step does not sit alone on it. */
export function layoutRecipe(r: RecipeSheet, fonts: Fonts, ar: boolean): { pages: Op[][]; cut: string[] } {
  const tries = (r.image ? [230, 170, 110] : [0]).map((h) => layout(r, fonts, ar, h));
  return tries.reduce((best, x) => (x.pages.length < best.pages.length ? x : best));
}

function layout(r: RecipeSheet, fonts: Fonts, ar: boolean, photo: number): { pages: Op[][]; cut: string[] } {
  const p = new Painter(fonts, ar);
  const l = (en: string, arText: string) => (ar ? arText : en);
  p.newPage();
  let y = TOP;

  if (r.image) {
    p.image(r.image, M, y, W, photo);
    y += photo + 20;
  }
  y += p.text(r.title, M, y, W, { size: 25, weight: 'bold', leading: 1.35, lines: 3 });
  const about = [r.about, ...r.facts].filter(Boolean).join(ar ? '، ' : ', ');
  if (about) y += 3 + p.text(about, M, y + 3, W, { size: 11, color: SOFT, lines: 3 });
  if (r.story) y += 8 + p.text(r.story, M, y + 8, W, { size: 10.5, color: SOFT, lines: 12, leading: 1.65 });

  if (r.nutrition) {
    const n = r.nutrition; const g = l('g', 'غ');
    y += 14;
    p.rect(M, y, W, 52, { fill: PALE });
    ([[`${Math.round(n.calories)}`, l('kcal per serving', 'سعرة للحصة')], [`${Math.round(n.protein)} ${g}`, l('protein', 'بروتين')], [`${Math.round(n.carbs)} ${g}`, l('carbohydrate', 'كربوهيدرات')], [`${Math.round(n.fat)} ${g}`, l('fat', 'دهون')]] as const).forEach(([value, name], i) => {
      p.text(value, M + (i * W) / 4, y + 7, W / 4, { size: 15, weight: 'bold', align: 'center' });
      p.text(name, M + (i * W) / 4, y + 30, W / 4, { size: 9, color: SOFT, align: 'center' });
    });
    y += 52;
    if (n.estimated) y += 4 + p.text(l('Estimated from the ingredient list.', 'قيم تقديرية محسوبة من المكونات.'), M, y + 4, W, { size: 8.5, color: SOFT });
  }
  y += 22;

  /** Fills one column from the first page on, and goes to the next page by itself. */
  const column = (x: number, w: number, heading: string) => {
    let page = 0; let at = y;
    p.onPage(0);
    const need = (h: number) => {
      if (at + h <= BOTTOM) return;
      page += 1;
      if (page === p.pages.length) p.newPage(); else p.onPage(page);
      at = TOP;
    };
    need(60);
    p.rule(x, at, w, INK, 1);
    at += 10 + p.text(heading, x, at + 8, w, { size: 14, weight: 'bold' }) + 4;
    /** Line by line, so a long step can continue on the next page. The mark stays with its first line. */
    const item = (text: string, size: number, inset: number, after: number, mark: (top: number) => void) => {
      p.wrap(text, w - inset, size).forEach((row, i) => {
        need(size * 1.6);
        if (i === 0) mark(at);
        at += p.text(row, x + inset, at, w - inset, { size, leading: 1.6, lines: 2 });
      });
      at += after;
    };
    return item;
  };

  if (r.ingredients.length) {
    const item = column(M, SIDE, l('Ingredients', 'المكونات'));
    r.ingredients.forEach((line) => item(line, 10.5, 17, 5, (top) => p.rect(M + 0.5, top + 4, 9, 9, { stroke: SOFT })));
  }
  if (r.steps.length) {
    const x = M + SIDE + GAP;
    const item = column(x, W - SIDE - GAP, l('Method', 'الطريقة'));
    r.steps.forEach((step, i) => item(step, 11, 24, 8, (top) => p.text(`${i + 1}`, x, top - 1.5, 20, { size: 13, weight: 'bold', color: GREEN, leading: 1.5 })));
  }

  p.pages.forEach((_, i) => {
    p.onPage(i);
    p.rule(M, A4.h - 44, W);
    p.text(l('Zaytoun', 'زيتون'), M, A4.h - 38, 120, { size: 9, weight: 'bold', color: GREEN });
    p.text('zaytoun.online', M + W / 2 - 80, A4.h - 38, 160, { size: 9, color: SOFT, align: 'center' });
    p.text(`${i + 1} / ${p.pages.length}`, M + W - 120, A4.h - 38, 120, { size: 9, color: SOFT, align: 'end' });
  });
  return { pages: p.pages, cut: p.cut };
}
