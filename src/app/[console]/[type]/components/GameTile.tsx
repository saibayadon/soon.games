"use client";

import { memo, useState } from "react";
import type { GameData } from "~/lib/igdb/client";
import { toDay } from "~/lib/utils/date";
import { Cover } from "./Cover";
import { GameDetails } from "./GameDetails";

interface GameTileProps {
  game: GameData;
  /** First game of its day: shows the date */
  startsDay: boolean;
  /** The next game is of the same day: the rule runs on to it */
  continues: boolean;
  open: boolean;
  /** No longer open, but its details are still folding up */
  closing: boolean;
  onToggle: (id: number, tile: HTMLElement, animated: boolean) => void;
}

/**
 * One cover on the wall and, once open, the game's details. Both are items of
 * the wall's grid. The details span it and `grid-flow-row-dense` pulls the
 * next covers up beside this one, so they always end up right under its row.
 */
export const GameTile = memo(function GameTile({
  game,
  startsDay,
  continues,
  open,
  closing,
  onToggle,
}: GameTileProps) {
  const [pointed, setPointed] = useState(false);
  const day =
    game.first_release_date === undefined
      ? undefined
      : toDay(game.first_release_date);

  return (
    <li className="contents">
      <button
        type="button"
        className="tile"
        title={game.name}
        aria-expanded={open}
        data-paper={open || closing || undefined}
        // No detail: it was the keyboard, which shouldn't have to wait.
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
              {day ? (
                <>
                  <span className="hidden @min-[16.625rem]/wall:inline">
                    {day.weekday}{" "}
                  </span>
                  {day.date}
                </>
              ) : (
                "no date"
              )}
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
