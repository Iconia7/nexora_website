import { useEffect, useState } from 'react';

const loaded = new Set();

/**
 * The picture uploaded in the admin once it has loaded, and the built-in one
 * until then or if it fails. `near` holds the download back until it is needed.
 */
export default function useLivePicture(live, backup, near = true) {
  const [, setReady] = useState(null);

  useEffect(() => {
    if (!live || !backup || !near || loaded.has(live)) return undefined;
    const img = new Image();
    img.onload = () => {
      loaded.add(live);
      setReady(live);
    };
    img.src = live;
    return () => {
      img.onload = null;
    };
  }, [live, backup, near]);

  return live && (!backup || loaded.has(live)) ? live : backup;
}
