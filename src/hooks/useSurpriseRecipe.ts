import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/** Opens a random recipe from the whole catalogue. */
export function useSurpriseRecipe() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const surprise = useCallback(async () => {
    setLoading(true);
    try {
      const { getRandomRecipes } = await import('../api');
      const [r] = await getRandomRecipes(1);
      if (r) navigate(r.href ?? `/recipe/${r.id}`);
    } catch {
      navigate('/recipes');
    } finally {
      setLoading(false);
    }
  }, [navigate]);
  return { surprise, loading };
}
