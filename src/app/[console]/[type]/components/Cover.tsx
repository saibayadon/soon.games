import { coverUrl } from "~/lib/igdb/images";
import { Print } from "./Print";

export function Cover({ imageId, lit }: { imageId?: string; lit: boolean }) {
  const blank = (
    <span className="dots absolute inset-0 flex items-end p-6">
      <span className="bg-ground in-data-paper:bg-paper px-3">no cover</span>
    </span>
  );

  return (
    <span className="frame">
      {imageId ? (
        <Print src={coverUrl(imageId)} lit={lit} fallback={blank} />
      ) : (
        blank
      )}
    </span>
  );
}
