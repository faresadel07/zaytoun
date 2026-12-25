import { useLayoutEffect, type RefObject } from 'react';

/**
 * While this dark photo is behind the site header, the header has white text:
 * clear at the top of the photo, dark glass once the page has moved under it.
 */
export function useUnderHeader(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () => {
      const { top, bottom } = el.getBoundingClientRect();
      if (top > 28 || bottom <= 56) root.removeAttribute('data-over');
      else root.setAttribute('data-over', window.scrollY < 24 ? 'clear' : 'dark');
    };
    set();
    window.addEventListener('scroll', set, { passive: true });
    window.addEventListener('resize', set);
    return () => { window.removeEventListener('scroll', set); window.removeEventListener('resize', set); root.removeAttribute('data-over'); };
  }, [ref]);
}
