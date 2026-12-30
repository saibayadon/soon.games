"use client";

import { useState } from "react";
import { screenshotUrl } from "~/lib/igdb/images";
import { Print } from "./Print";

/**
 * A screenshot on paper, so in the ink of the white strip. It leads to the
 * full picture.
 */
export function Screenshot({
  imageId,
  label,
}: {
  imageId: string;
  label: string;
}) {
  const [lit, setLit] = useState(false);
  const url = screenshotUrl(imageId);

  return (
    <a
      className="frame bg-paper text-foot aspect-video [--mark:var(--foot)]"
      href={url}
      aria-label={label}
      rel="external noopener noreferrer"
      target="_blank"
      onPointerEnter={(event) => setLit(event.pointerType === "mouse")}
      onPointerLeave={() => setLit(false)}
      onFocus={(event) => setLit(event.currentTarget.matches(":focus-visible"))}
      onBlur={() => setLit(false)}
    >
      <Print src={url} lit={lit} />
    </a>
  );
}
