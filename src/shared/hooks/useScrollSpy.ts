import { useEffect, useState } from 'react';

/**
 * Returns the id of the section crossing a line just above the middle of the
 * screen, or '' when none does (over the hero, or on a page without sections).
 * `page` is the current path: sections are looked up again when it changes.
 */
export function useScrollSpy(ids: string[], page: string) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const visible = new Set<string>();
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        });
        setActive(ids.find((id) => visible.has(id)) ?? '');
      },
      { rootMargin: '-45% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids, page]);

  return active;
}
