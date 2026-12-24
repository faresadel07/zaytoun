/**
 * A small page layout engine. Everything is placed in points on an A4 page
 * from its top edge and its reading edge, so one layout serves both languages:
 * a right-to-left page is the exact mirror of a left-to-right one.
 *
 * It only records what to draw. The recorded pages go to a PDF file or to a
 * canvas, so the preview and the file can never differ.
 */
import type { Font, Glyph, GlyphRun } from '@pdf-lib/fontkit';

export const A4 = { w: 595.28, h: 841.89 };
export type Weight = 'regular' | 'bold';
export type Fonts = Record<Weight, Font>;

export interface TextOp { kind: 'text'; x: number; y: number; size: number; weight: Weight; color: string; glyphs: { glyph: Glyph; x: number; y: number }[]; text: string; width: number }
export interface RectOp { kind: 'rect'; x: number; y: number; w: number; h: number; fill?: string; stroke?: string }
export interface ImageOp { kind: 'image'; x: number; y: number; w: number; h: number; src: string;
  /** The photo cut to this shape. */
  key: string }
export type Op = TextOp | RectOp | ImageOp;

export interface TextStyle { size?: number; weight?: Weight; color?: string; align?: 'start' | 'end' | 'center'; lines?: number; leading?: number;
  /** May end in an ellipsis: the full text is written elsewhere in the file. */
  short?: boolean }

/** The library takes a direction too, which its types leave out. */
type Layout = (text: string, features: undefined, script: string, language: undefined, direction: 'rtl' | 'ltr') => GlyphRun;

const ARABIC = /[\u0600-\u06ff]/;
/** Numbers, Latin words and what joins them read left to right inside Arabic. */
const LTR_RUN = /[A-Za-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f½¼¾](?:[A-Za-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f½¼¾ .,:/×%+\-'&@]*[A-Za-z0-9\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f½¼¾%])?/g;
const MIRROR: Record<string, string> = { '(': ')', ')': '(', '[': ']', ']': '[', '«': '»', '»': '«' };

export function splitRuns(text: string, rtl: boolean): { text: string; rtl: boolean }[] {
  if (!rtl) return [{ text, rtl: false }];
  const out: { text: string; rtl: boolean }[] = [];
  let at = 0;
  for (const m of text.matchAll(LTR_RUN)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index), rtl: true });
    out.push({ text: m[0], rtl: false });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), rtl: true });
  return out;
}

/** Shaping is the slow part, and every layout of a plan repeats the same words, so results stay with the fonts. */
interface Shaped { widths: Map<string, number>; rows: Map<string, GlyphRun[]> }
const shaped = new WeakMap<Fonts, Shaped>();

export class Painter {
  readonly pages: Op[][] = [];
  /** Texts that did not fit and were cut. Kept at zero by the tests. */
  cut: string[] = [];
  private ops: Op[] = [];
  private readonly known: Shaped;
  private readonly fonts: Fonts;
  readonly rtl: boolean;

  constructor(fonts: Fonts, rtl: boolean) {
    this.fonts = fonts; this.rtl = rtl;
    this.known = shaped.get(fonts) ?? { widths: new Map(), rows: new Map() };
    shaped.set(fonts, this.known);
  }

  newPage() { this.ops = []; this.pages.push(this.ops); }
  /** Draw on a page that is already finished, for page numbers. */
  onPage(i: number) { this.ops = this.pages[i]; }

  private shape(text: string, weight: Weight): GlyphRun[] {
    const key = weight + text;
    const known = this.known.rows.get(key);
    if (known) return known;
    const font = this.fonts[weight];
    const layout = font.layout.bind(font) as unknown as Layout;
    const runs = splitRuns(text, this.rtl).map((r) => {
      const s = r.rtl ? r.text.replace(/[()[\]«»]/g, (c) => MIRROR[c]) : r.text;
      return r.rtl ? layout(s, undefined, 'arab', undefined, 'rtl') : layout(s, undefined, ARABIC.test(s) ? 'arab' : 'latn', undefined, 'ltr');
    });
    if (this.rtl) runs.reverse();
    this.known.rows.set(key, runs);
    return runs;
  }

  /** Letters never join across a space, so a line is as wide as its words. Each word is shaped once. */
  measure(text: string, size: number, weight: Weight = 'regular'): number {
    const em = text.split(' ').reduce((n, word) => n + this.word(word, weight), 0) + (text.split(' ').length - 1) * this.word(' ', weight);
    return em * size;
  }
  private word(word: string, weight: Weight): number {
    const key = weight + word;
    let em = this.known.widths.get(key);
    if (em === undefined) {
      em = word ? this.shape(word, weight).reduce((n, r) => n + r.positions.reduce((a, p) => a + p.xAdvance, 0), 0) / this.fonts[weight].unitsPerEm : 0;
      this.known.widths.set(key, em);
    }
    return em;
  }

  /** A letter the font does not have is written without its accent: "finjān" becomes "finjan". */
  private writable(text: string): string {
    const has = (c: string) => this.fonts.regular.hasGlyphForCodePoint(c.codePointAt(0)!);
    return [...text].map((c) => (/\s/.test(c) || has(c) ? c : [...c.normalize('NFD')].filter(has).join(''))).join('');
  }

  wrap(text: string, width: number, size: number, weight: Weight = 'regular', max = 99, short = false): string[] {
    const lines: string[] = [];
    const space = this.word(' ', weight) * size;
    let line = ''; let used = 0;
    for (const word of this.writable(text).replace(/\s+/g, ' ').trim().split(' ')) {
      const w = this.word(word, weight) * size;
      if (!line) { line = word; used = w; continue; }
      if (used + space + w <= width) { line += ` ${word}`; used += space + w; continue; }
      if (lines.length === max - 1) {
        if (!short) this.cut.push(text);
        while (line.includes(' ') && this.measure(`${line}…`, size, weight) > width) line = line.replace(/\s*\S+$/, '');
        return [...lines, `${line.replace(/[،,.]$/, '')}…`];
      }
      lines.push(line);
      line = word; used = w;
    }
    return line ? [...lines, line] : lines;
  }

  /** Writes text in a box and returns the height used. `x` runs from the reading edge. */
  text(text: string, x: number, y: number, w: number, s: TextStyle = {}): number {
    const { size = 10, weight = 'regular', color = '#13110f', align = 'start', lines = 1, leading = 1.5, short } = s;
    const lh = size * leading;
    const rows = this.wrap(text, w, size, weight, lines, short);
    rows.forEach((row, i) => {
      const width = this.measure(row, size, weight);
      const inset = align === 'start' ? 0 : align === 'end' ? w - width : (w - width) / 2;
      const left = this.rtl ? A4.w - x - inset - width : x + inset;
      const k = size / this.fonts[weight].unitsPerEm;
      const glyphs: TextOp['glyphs'] = [];
      let pen = 0;
      for (const run of this.shape(row, weight)) run.glyphs.forEach((glyph, n) => {
        const p = run.positions[n];
        glyphs.push({ glyph, x: (pen + p.xOffset) * k, y: p.yOffset * k });
        pen += p.xAdvance;
      });
      this.ops.push({ kind: 'text', x: left, y: y + i * lh + lh / 2 + size * 0.34, size, weight, color, glyphs, text: row, width });
    });
    return rows.length * lh;
  }

  rect(x: number, y: number, w: number, h: number, o: { fill?: string; stroke?: string }) {
    this.ops.push({ kind: 'rect', x: this.rtl ? A4.w - x - w : x, y, w, h, ...o });
  }
  rule(x: number, y: number, w: number, color = '#dedad2', weight = 0.6) { this.rect(x, y - weight / 2, w, weight, { fill: color }); }
  image(src: string, x: number, y: number, w: number, h: number) {
    this.rect(x, y, w, h, { fill: '#eae7e0' });
    this.ops.push({ kind: 'image', src, key: `${(w / h).toFixed(2)} ${src}`, x: this.rtl ? A4.w - x - w : x, y, w, h });
  }
}
