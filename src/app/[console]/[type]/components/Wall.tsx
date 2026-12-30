"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { GameData } from "~/lib/igdb/client";
import { CLOSE, NO_ROOM, OPEN, play, roomOf, type Room } from "~/lib/slide";
import { GameTile } from "./GameTile";

/** What there was on screen when a tile was used. */
interface Use {
  tile: HTMLElement;
  top: number;
  /** The room the details start from, and how visible their text is. */
  room: Room;
  opacity: string;
  animated: boolean;
  slides: boolean;
}

const DAY = 24 * 60 * 60;

function isSameDay(a?: GameData, b?: GameData) {
  if (!a || !b) return false;
  return (
    Math.floor(a.first_release_date / DAY) ===
    Math.floor(b.first_release_date / DAY)
  );
}

/** Scrolls until `tile` is `top` from the top of the screen. */
function moveTo(tile: HTMLElement, top: number) {
  const by = tile.getBoundingClientRect().top - top;
  // Scrolling by next to nothing would still interrupt a finger or a wheel.
  if (Math.abs(by) >= 0.5) window.scrollBy({ top: by, behavior: "instant" });
}

/**
 * The wall of covers, in the order given. One game can be open at a time.
 */
export function Wall({ games }: { games: GameData[] }) {
  const wall = useRef<HTMLUListElement>(null);
  const [{ openId, closing }, setPanels] = useState<{
    openId?: number;
    /** Games whose details are still folding up */
    closing: number[];
  }>({ closing: [] });
  const use = useRef<Use>(undefined);
  const frame = useRef<number>(undefined);

  const toggle = useCallback(
    (id: number, tile: HTMLElement, animated: boolean) => {
      const slides =
        animated && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const opened = wall.current?.querySelector<HTMLElement>(
        '.tile[aria-expanded="true"]',
      );
      // In the same row the paper stays where it is and only changes text.
      const swaps =
        !!opened && opened !== tile && opened.offsetTop === tile.offsetTop;
      const own = tile.nextElementSibling;
      const paper = own ?? (swaps ? opened.nextElementSibling : null);

      use.current = {
        tile,
        top: tile.getBoundingClientRect().top,
        room: paper ? roomOf(paper) : NO_ROOM,
        opacity: own ? getComputedStyle(own.firstElementChild!).opacity : "0",
        animated,
        slides,
      };
      setPanels(({ openId, closing }) => ({
        openId: openId === id ? undefined : id,
        closing: !slides
          ? []
          : closing
              .concat(openId === undefined || swaps ? [] : openId)
              .filter((other) => other !== id || openId === id),
      }));
    },
    [],
  );

  // Details that open or close move what is around them, and those of another
  // game may sit further up. The tile that was used has to stay under the
  // pointer, or go no further than it takes to bring its details into view.
  useLayoutEffect(() => {
    if (!use.current || !wall.current) return;
    const { tile, top, room, opacity, animated, slides } = use.current;
    use.current = undefined;
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);

    const panels = [...wall.current.querySelectorAll<HTMLElement>("section")];
    const opening = panels.find(
      (panel) => !panel.inert && panel === tile.nextElementSibling,
    );
    const leaving = panels
      .filter((panel) => panel !== opening)
      .map((panel) => ({ panel, room: roomOf(panel) }));

    // First how it ends up...
    opening
      ?.getAnimations({ subtree: true })
      .forEach((animation) => animation.cancel());
    leaving.forEach(({ panel }) => (panel.style.display = "none"));
    moveTo(tile, top);
    opening?.scrollIntoView({ block: "nearest", behavior: "instant" });
    const end = tile.getBoundingClientRect().top;
    leaving.forEach(({ panel }) => (panel.style.display = ""));

    // ...then the way there.
    const timing = opening ? OPEN : CLOSE;
    if (opening && animated) {
      play(
        opening.firstElementChild!,
        { opacity },
        { opacity: 1 },
        { duration: 200, delay: 50, easing: "ease", fill: "backwards" },
      );
    }
    if (!slides) return;

    const slide =
      opening && play(opening, { ...room }, roomOf(opening), timing);
    const folds = leaving.map(({ panel, room }) => {
      panel.firstElementChild!.animate(
        { opacity: 0 },
        { duration: 100, easing: "ease", fill: "forwards" },
      );
      return play(
        panel,
        { ...room },
        { ...NO_ROOM },
        { ...timing, fill: "forwards" },
      );
    });
    Promise.all(folds.map((fold) => fold.finished)).then(
      () =>
        setPanels((panels) =>
          panels.closing.length ? { ...panels, closing: [] } : panels,
        ),
      () => undefined, // another tile was used meanwhile, and took over
    );

    const clock = slide ?? folds[0];
    let scrolled = window.scrollY;
    let byUser = 0;
    const follow = () => {
      const progress = clock?.effect?.getComputedTiming().progress ?? 1;
      // A page that gets shorter may scroll by itself. The rest is the user.
      const last = document.documentElement.scrollHeight - window.innerHeight;
      byUser += window.scrollY - Math.min(scrolled, last);
      moveTo(tile, top + (end - top) * progress - byUser);
      scrolled = window.scrollY;
      if (clock?.playState === "running") {
        frame.current = requestAnimationFrame(follow);
      }
    };
    moveTo(tile, top);
    scrolled = window.scrollY;
    follow();
  }, [openId, closing]);

  // The page can go away halfway through a slide.
  useEffect(
    () => () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    },
    [],
  );

  function onKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === "Escape") {
      const tile = wall.current?.querySelector<HTMLElement>(
        '.tile[aria-expanded="true"]',
      );
      if (!tile || openId === undefined) return;
      // First, as this scrolls to it if its details fill the screen.
      tile.focus();
      toggle(openId, tile, false);
      return;
    }

    if (!wall.current || !(event.target instanceof HTMLElement)) return;
    const tiles = [...wall.current.querySelectorAll<HTMLElement>(".tile")];
    const index = tiles.indexOf(event.target);
    const columns = getComputedStyle(wall.current).gridTemplateColumns.split(
      " ",
    ).length;
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
    }[event.key];
    if (index === -1 || step === undefined) return;

    event.preventDefault();
    tiles[index + step]?.focus();
  }

  return (
    <ul ref={wall} className="wall" onKeyDown={onKeyDown}>
      {games.map((game, index) => (
        <GameTile
          key={game.id}
          game={game}
          startsDay={!isSameDay(games[index - 1], game)}
          continues={isSameDay(game, games[index + 1])}
          open={game.id === openId}
          closing={closing.includes(game.id)}
          onToggle={toggle}
        />
      ))}
    </ul>
  );
}
