import { useEffect } from 'react';
import data from '@/data/data.json';

/** Keeps the tab title right when moving between pages inside the app. */
export function usePageTitle(page: keyof typeof data.pages) {
  useEffect(() => {
    document.title = data.pages[page].title;
  }, [page]);
}
