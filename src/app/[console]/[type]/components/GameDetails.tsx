import type { GameData } from "~/lib/igdb/client";
import { toDay } from "~/lib/utils/date";
import { RelativeDate } from "./RelativeDate";
import { Screenshot } from "./Screenshot";

// The rest are a click away on IGDB.
const MAX_VIDEOS = 8;

/**
 * What there is to know about the open game, on paper under its row. Wall.tsx
 * slides the section and fades what is in it.
 */
export function GameDetails({
  game,
  inert,
}: {
  game: GameData;
  inert: boolean;
}) {
  const videos = game.videos ?? [];
  const more = videos.length - MAX_VIDEOS;
  const day =
    game.first_release_date === undefined
      ? undefined
      : toDay(game.first_release_date);
  const about = [game.genres.join(", "), game.studio]
    .filter(Boolean)
    .join(" · ");

  return (
    <section
      aria-label={game.name}
      inert={inert}
      className="bg-paper text-ink relative z-2 col-span-full -mx-12 mb-16 scroll-my-12 overflow-clip sm:-mx-16"
    >
      <div className="px-12 pt-12 pb-10 sm:px-16 sm:pt-14 sm:pb-12">
        <div className="gap-x-32 sm:flex sm:justify-between">
          <div className="max-w-560 wrap-anywhere">
            <h2 className="text-lg">{game.name}</h2>
            {about ? <p className="text-soft pt-4">{about}</p> : null}
            {game.summary ? (
              <p className="pt-8 text-pretty">{game.summary}</p>
            ) : null}
          </div>
          <div className="shrink-0 pt-8 sm:pt-4">
            <p className="text-soft">
              {day ? (
                <>
                  {day.weekday} {day.date} {day.year},{" "}
                  <RelativeDate timestamp={game.first_release_date} />
                </>
              ) : (
                "no date yet"
              )}
            </p>
            <ul className="flex max-w-240 flex-wrap gap-x-16 max-sm:mt-6">
              <li>
                <GameLink href={game.url || "#"}>info</GameLink>
              </li>
              {videos.slice(0, MAX_VIDEOS).map((video, index) => (
                <li key={video.video_id}>
                  <GameLink
                    href={`https://youtu.be/${video.video_id}`}
                    label={`video ${index + 1}`}
                  >
                    {index === 0 ? "video 1" : index + 1}
                  </GameLink>
                </li>
              ))}
              {more > 0 ? (
                <li>
                  <GameLink
                    href={game.url || "#"}
                    label={`${more} more videos on igdb`}
                  >
                    +{more}
                  </GameLink>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
        {game.screenshots.length > 0 ? (
          <ul className="shots">
            {game.screenshots.map((imageId, index) => (
              <li key={imageId}>
                <Screenshot
                  imageId={imageId}
                  label={`screenshot ${index + 1}`}
                />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function GameLink({
  href,
  label,
  children,
}: {
  href: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className="bar"
      href={href}
      aria-label={label}
      rel="external noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}
