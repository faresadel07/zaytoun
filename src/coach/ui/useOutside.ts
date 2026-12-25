import { useEffect, useMemo, useState } from 'react';
import { outsideMeals, suitable, type Outside } from '../../api/live';
import { mealdbKnown } from '../../api/mealdb';
import type { Profile } from '../types';

type Found = [Awaited<ReturnType<typeof outsideMeals>>, Awaited<ReturnType<typeof mealdbKnown>>];

/** Dishes from outside Zaytoun this person can eat, or null while asking and when the source does not answer. */
export function useOutside(p: Profile): Outside | null {
  const [found, setFound] = useState<Found | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([outsideMeals(), mealdbKnown()]).then((x) => { if (live) setFound(x); }, () => { /* The plan does not depend on it. */ });
    return () => { live = false; };
  }, []);
  return useMemo(() => (found?.[0].length ? suitable(found[0], p, found[1]) : null), [found, p]);
}
