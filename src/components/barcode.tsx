"use client";
import { useEffect, useRef, useState } from "react";
import { Button, inputCls } from "./ui";

type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/** Lê um código de barras com a câmara (BarcodeDetector, Chrome/Android) ou deixa escrever à mão. */
export function BarcodeScanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [manual, setManual] = useState("");
  useEffect(() => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: object) => Detector }).BarcodeDetector;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!BD);
    if (!BD) return;
    let stream: MediaStream | null = null;
    let stop = false;
    const det = new BD({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then(async (s) => {
        stream = s;
        if (!video.current) return;
        video.current.srcObject = s;
        await video.current.play();
        const tick = async () => {
          if (stop || !video.current) return;
          try {
            const r = await det.detect(video.current);
            if (r[0]?.rawValue) { onCode(r[0].rawValue); return; }
          } catch {}
          setTimeout(tick, 250);
        };
        tick();
      })
      .catch(() => setSupported(false));
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [onCode]);
  return (
    <div className="flex flex-col gap-3">
      {supported && <video ref={video} className="aspect-[4/3] w-full rounded-2xl bg-ink object-cover" muted playsInline />}
      {supported === false && <p className="text-sm text-muted">Este browser não lê códigos com a câmara (o Safari no iPhone ainda não suporta). Escreve os números por baixo do código.</p>}
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (manual) onCode(manual); }}>
        <input className={inputCls} inputMode="numeric" placeholder="5601234567890" value={manual} onChange={(e) => setManual(e.target.value.replace(/\D/g, ""))} aria-label="Código de barras" />
        <Button type="submit" variant="dark">OK</Button>
      </form>
    </div>
  );
}
