"use client";

import { useSyncExternalStore } from "react";
import { dateToRelative } from "~/lib/utils/date";

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    listeners.forEach((notify) => notify());
  }, 60_000);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

/**
 * How far away a date is, kept up to date. Blank until it runs on the client:
 * the page is cached, so the server's answer would be stale.
 */
export function RelativeDate({ timestamp }: { timestamp?: number }) {
  return useSyncExternalStore(
    subscribe,
    () => dateToRelative(timestamp),
    () => "",
  );
}
