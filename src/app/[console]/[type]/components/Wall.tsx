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

interface Use {
  tile: HTMLElement;
  top: number;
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

function moveTo(tile: HTMLElement, top: number) {
  const by = tile.getBoundingClientRect().top - top;
  // Even a tiny scroll would interrupt a finger or a wheel.
  if (Math.abs(by) >= 0.5) window.scrollBy({ top: by, behavior: "instant" });
}

export function Wall({ games }: { games: GameData[] }) {
  const wall = useRef<HTMLUListElement>(null);
  const [{ openId, closing }, setPanels] = useState<{
    openId?: number;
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

    opening
      ?.getAnimations({ subtree: true })
      .forEach((animation) => animation.cancel());
    leaving.forEach(({ panel }) => (panel.style.display = "none"));
    moveTo(tile, top);
    opening?.scrollIntoView({ block: "nearest", behavior: "instant" });
    const end = tile.getBoundingClientRect().top;
    leaving.forEach(({ panel }) => (panel.style.display = ""));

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
      () => undefined, // cancelled by the next click
    );

    const clock = slide ?? folds[0];
    let scrolled = window.scrollY;
    let byUser = 0;
    const follow = () => {
      const progress = clock?.effect?.getComputedTiming().progress ?? 1;
      // The browser scrolls by itself when the page gets shorter.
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
      // Before toggle, which holds the tile where this scrolls it.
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
