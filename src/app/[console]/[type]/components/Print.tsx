"use client";

import { useEffect, useRef, useState } from "react";
import { printImage, type ImagePrint } from "~/lib/print-image";

/**
 * A dithered picture that fills its parent. `lit` brings up its own colours.
 */
export function Print({
  src,
  lit,
  fallback,
}: {
  src: string;
  lit: boolean;
  /** What to show if there is no such image. The waiting dots, by default */
  fallback?: React.ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const print = useRef<ImagePrint>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    print.current = printImage(canvas.current, src, () => setFailed(true));
    return () => print.current?.stop();
  }, [src]);

  useEffect(() => {
    print.current?.light(lit);
  }, [lit]);

  return failed && fallback ? (
    fallback
  ) : (
    <canvas ref={canvas} className="dots block size-full" aria-hidden />
  );
}
