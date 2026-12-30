"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Renders nothing during SSR/hydration (the cached list streams in right
 * behind the shell, so the skeleton would only flash); shows immediately on
 * client navigations.
 */
export function GamesSkeleton() {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  if (!isClient) return null;

  return (
    <div className="wall" aria-hidden>
      {Array.from({ length: 48 }, (_, index) => (
        <div key={index} className="mb-16">
          <div className="day" data-continues />
          <div className="frame">
            <div className="dots absolute inset-0" />
          </div>
          <div className="mt-4 h-32" />
        </div>
      ))}
    </div>
  );
}
