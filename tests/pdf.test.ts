import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { layoutPlan, PARTS } from '../src/coach/pdf/document';
import { splitRuns } from '../src/coach/pdf/page';
import { writePdf } from '../src/coach/pdf/write';
import { FILES, FONTS, plan } from './pdf-cases';

describe('the plan as a PDF', () => {
  it('keeps numbers readable inside Arabic', () => {
    expect(splitRuns('أرز 280 غ (1½ × كوب)', true).filter((r) => !r.rtl).map((r) => r.text)).toEqual(['280', '1½']);
    expect(splitRuns('3 × 8-12', true)).toEqual([{ text: '3 × 8-12', rtl: false }]);
  });

  it('writes a valid file in both languages', async () => {
    for (const lang of ['ar', 'en'] as const) {
      const { pages } = layoutPlan(plan({}, 5), FONTS[lang], { ar: lang === 'ar', parts: [...PARTS], date: new Date(2026, 11, 24) });
      const bytes = await writePdf(pages, FILES[lang], new Map(), { title: 'Zaytoun', language: lang });
      expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe('%PDF-');
      expect(bytes.length).toBeLessThan(400_000);
      if (process.env.PDF_OUT) writeFileSync(`${process.env.PDF_OUT}/plan-${lang}.pdf`, bytes);
    }
  }, 60_000);
});
