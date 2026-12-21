import { useEffect, useState } from 'react';
import { verifyAvifSupport } from './avif-encoder';

export function useAvifSupport() {
  const [supported, setSupported] = useState<boolean>();
  useEffect(() => {
    let live = true;
    void verifyAvifSupport().then(value => { if (live) setSupported(value); });
    return () => { live = false; };
  }, []);
  return supported;
}
