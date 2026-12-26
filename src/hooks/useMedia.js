import { useCallback, useSyncExternalStore } from 'react';

/** True while a media query matches, e.g. useMedia('(max-width: 767px)'). */
const useMedia = (query) =>
  useSyncExternalStore(
    useCallback(
      (tell) => {
        const m = window.matchMedia(query);
        m.addEventListener('change', tell);
        return () => m.removeEventListener('change', tell);
      },
      [query]
    ),
    () => window.matchMedia(query).matches
  );

export default useMedia;
