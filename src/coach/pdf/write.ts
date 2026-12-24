/** Turns recorded pages into a PDF file with real, selectable text. */
import fontkit from '@pdf-lib/fontkit';
import type { Glyph } from '@pdf-lib/fontkit';
import { PDFDocument, PDFHexString, beginText, endText, popGraphicsState, pushGraphicsState, rgb, setFillingRgbColor, setFontAndSize, setTextMatrix, showText, type PDFFont } from 'pdf-lib';
import { A4, type Op, type Weight } from './page';

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

/** pdf-lib can only encode strings. The layout already chose the glyphs, so they are registered in its font subset directly. */
interface Subsetter {
  subset: { includeGlyph(g: Glyph): number }; glyphs: Glyph[]; glyphIdMap: Map<number, number>; glyphCache: { invalidate(): void };
}
function encode(font: PDFFont, glyph: Glyph): PDFHexString {
  const e = (font as unknown as { embedder: Subsetter; modified: boolean });
  const id = e.embedder.subset.includeGlyph(glyph);
  e.embedder.glyphs[id - 1] = glyph;
  e.embedder.glyphIdMap.set(glyph.id, id);
  e.embedder.glyphCache.invalidate();
  e.modified = true;
  return PDFHexString.of(id.toString(16).padStart(4, '0'));
}

export async function writePdf(pages: Op[][], fontFiles: Record<Weight, Uint8Array>, images: Map<string, Uint8Array>, info: { title: string; language: string }): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(info.title, { showInWindowTitleBar: true });
  doc.setLanguage(info.language);
  doc.setCreator('zaytoun.online');
  doc.setProducer('zaytoun.online');
  const fonts = { regular: await doc.embedFont(fontFiles.regular, { subset: true }), bold: await doc.embedFont(fontFiles.bold, { subset: true }) };
  const pictures = new Map(await Promise.all([...images].map(async ([src, bytes]) => [src, await doc.embedJpg(bytes)] as const)));

  for (const ops of pages) {
    const page = doc.addPage([A4.w, A4.h]);
    const keys = { regular: page.node.newFontDictionary('R', fonts.regular.ref), bold: page.node.newFontDictionary('B', fonts.bold.ref) };
    for (const op of ops) {
      if (op.kind === 'rect') {
        page.drawRectangle({
          x: op.x, y: A4.h - op.y - op.h, width: op.w, height: op.h,
          color: op.fill ? rgb(...channels(op.fill)) : undefined, borderColor: op.stroke ? rgb(...channels(op.stroke)) : undefined, borderWidth: op.stroke ? 0.7 : 0,
        });
      } else if (op.kind === 'image') {
        const picture = pictures.get(op.key);
        if (picture) page.drawImage(picture, { x: op.x, y: A4.h - op.y - op.h, width: op.w, height: op.h });
      } else {
        page.pushOperators(
          pushGraphicsState(), beginText(), setFillingRgbColor(...channels(op.color)), setFontAndSize(keys[op.weight], op.size),
          ...op.glyphs.flatMap((q) => [setTextMatrix(1, 0, 0, 1, op.x + q.x, A4.h - op.y + q.y), showText(encode(fonts[op.weight], q.glyph))]),
          endText(), popGraphicsState(),
        );
      }
    }
  }
  return doc.save();
}
