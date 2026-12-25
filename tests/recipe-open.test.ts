import { readFile } from 'node:fs/promises';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { getRecipeById, searchRecipes } from '../src/api';
import { LOCAL_RECIPES } from '../src/data/local-recipes';

beforeAll(() => { vi.stubGlobal('fetch', async (url: string) => new Response(await readFile(`public${url}`, 'utf8'))); });
afterAll(() => { vi.unstubAllGlobals(); });

it('opens every recipe the site lists, with its ingredients and steps', async () => {
  const { results } = await searchRecipes({ number: 10_000 });
  const ids = new Set([...results.filter((r) => !r.href).map((r) => r.id), ...LOCAL_RECIPES.map((r) => r.id)]);
  expect(ids.size).toBeGreaterThan(500);
  const broken: string[] = [];
  for (const id of ids) {
    const r = await getRecipeById(id).catch(() => null);
    if (!r?.ingredients?.length || !(r.steps?.length || r.instructions)) broken.push(id);
  }
  expect(broken).toEqual([]);
}, 30_000);
