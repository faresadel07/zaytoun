/** Fetches the code of the pages people open next, so moving to them does not wait. */
export const warmRecipe = () => void import('../pages/RecipeDetailPage').catch(() => {});

export function warmPages() {
  const net = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (net?.saveData) return;
  warmRecipe();
  void import('../pages/SearchPage').catch(() => {});
  void import('../pages/PlanPage').catch(() => {});
}
