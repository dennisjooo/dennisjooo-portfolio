import { useCallback, useState } from "react";

export function useImageLoaded() {
  const [loaded, setLoaded] = useState(false);
  const ref = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);
  const onLoad = useCallback(() => setLoaded(true), []);
  return {
    loaded,
    props: { ref, onLoad, "data-loaded": loaded || undefined },
  };
}
