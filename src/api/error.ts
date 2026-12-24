/** Friendly error so the UI can show a consistent error state. */
export class RecipeApiError extends Error {
  kind: 'network' | 'not-found' | 'unknown';
  constructor(message: string, kind: RecipeApiError['kind'] = 'unknown') {
    super(message);
    this.kind = kind;
  }
}
