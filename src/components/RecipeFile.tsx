import type { RecipeSheet } from '../coach/pdf/recipe';
import { useL } from '../coach/ui/helpers';
import FileSheet, { type FileLang } from './FileSheet';

/** One recipe as a PDF. `sheet` returns its content in a language, `langs` says which ones exist. */
export default function RecipeFile({ sheet, langs, onClose }: { sheet: (lang: FileLang) => RecipeSheet; langs?: FileLang[]; onClose: () => void }) {
  const { l } = useL();
  return (
    <FileSheet title={l('The recipe as a file', 'الوصفة في ملف')} version="recipe" langs={langs} onClose={onClose} make={async (lang) => {
      const { makeRecipe } = await import('../coach/pdf/make');
      return makeRecipe(sheet(lang), lang === 'ar');
    }} />
  );
}
