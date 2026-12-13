"use client";
import { useEffect, useState } from "react";
/** Lê um parâmetro do URL no cliente (evita Suspense de useSearchParams). undefined = ainda não lido. */
export function useQueryParam(name: string) {
  const [v, setV] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setV(new URLSearchParams(window.location.search).get(name));
  }, [name]);
  return v;
}
