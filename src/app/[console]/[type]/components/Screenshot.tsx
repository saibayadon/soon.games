import { fullScreenshotUrl, screenshotUrl } from "~/lib/igdb/images";
import { Print } from "./Print";

/** A dithered screenshot, in colour. It leads to the full picture. */
export function Screenshot({
  imageId,
  label,
}: {
  imageId: string;
  label: string;
}) {
  return (
    <a
      className="frame bg-paper hover:text-foot aspect-video"
      href={fullScreenshotUrl(imageId)}
      aria-label={label}
      rel="external noopener noreferrer"
      target="_blank"
    >
      <Print src={screenshotUrl(imageId)} lit />
    </a>
  );
}
