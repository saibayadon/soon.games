"use client";

import { memo, useState } from "react";
import type { GameData } from "~/lib/igdb/client";
import { toDay } from "~/lib/utils/date";
import { Cover } from "./Cover";
import { GameDetails } from "./GameDetails";

interface GameTileProps {
  game: GameData;
  startsDay: boolean;
  continues: boolean;
  open: boolean;
  closing: boolean;
  onToggle: (id: number, tile: HTMLElement, animated: boolean) => void;
}

export const GameTile = memo(function GameTile({
  game,
  startsDay,
  continues,
  open,
  closing,
  onToggle,
}: GameTileProps) {
  const [pointed, setPointed] = useState(false);
  const day = toDay(game.first_release_date);

  return (
    <li className="contents">
      <button
        type="button"
        className="tile"
        aria-expanded={open}
        data-paper={open || closing || undefined}
        // detail is 0 for clicks from the keyboard.
        onClick={(event) =>
          onToggle(game.id, event.currentTarget, event.detail > 0)
        }
        onPointerEnter={(event) => setPointed(event.pointerType === "mouse")}
        onPointerLeave={() => setPointed(false)}
        onFocus={(event) =>
          setPointed(event.currentTarget.matches(":focus-visible"))
        }
        onBlur={() => setPointed(false)}
      >
        <span className="day" data-continues={continues || undefined}>
          {startsDay ? (
            <span className="chip in-data-paper:bg-live relative whitespace-nowrap">
              <span className="hidden @min-[16.625rem]/wall:inline">
                {day.weekday}
              </span>{" "}
              {day.date}
            </span>
          ) : null}
        </span>
        <Cover imageId={game.cover?.image_id} lit={pointed || open} />
        <span className="name mt-4 line-clamp-2 h-32 wrap-anywhere">
          {game.name}
        </span>
      </button>
      {open || closing ? <GameDetails game={game} inert={!open} /> : null}
    </li>
  );
});
