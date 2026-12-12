import { useEffect } from 'react';

/**
 * Sets the browser tab title for each SPA route view.
 */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Plantify`;
  }, [title]);
}
