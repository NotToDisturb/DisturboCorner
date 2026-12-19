import { useEffect, useState } from 'react';

export function useFontsReady(fontSpecs: string[]): boolean {
  const [ready, setReady] = useState(false);
  const key = fontSpecs.join('|');

  useEffect(() => {
    let active = true;
    if (typeof document === 'undefined' || !('fonts' in document)) {
      setReady(true);
      return;
    }

    const specs = key ? key.split('|') : [];
    const loaders = specs.map((spec) => document.fonts.load(spec).catch(() => []));
    Promise.all([...loaders, document.fonts.ready]).then(() => {
      if (active) setReady(true);
    });

    return () => {
      active = false;
    };
  }, [key]);

  return ready;
}
