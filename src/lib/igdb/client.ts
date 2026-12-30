import { cacheLife, cacheTag } from "next/cache";
import { env } from "~/env.js";
import { Consoles, Types, CONSOLES, CONSOLE_ID } from "~/data/constants";
import { shorten, toParagraph } from "~/lib/utils/text";

type BaseGame = {
  id: number;
  name: string;
  url: string;
  first_release_date: number;
  cover?: { id: number; image_id: string };
  videos?: { id: number; video_id: string }[];
};

// Keep in sync with `IGDB_FIELDS`.
type IGDBGame = BaseGame & {
  screenshots?: { id: number; image_id: string }[];
  summary?: string;
  genres?: { name: string }[];
  involved_companies?: {
    developer: boolean;
    publisher: boolean;
    company: { name: string };
  }[];
};

export type GameData = BaseGame & {
  screenshots: string[];
  summary?: string;
  genres: string[];
  studio?: string;
};

const IGDB_FIELDS =
  "id, name, url, first_release_date, cover.image_id, videos.video_id, screenshots.image_id, summary, genres.name, involved_companies.developer, involved_companies.publisher, involved_companies.company.name";

const MAX_SUMMARY = 320;

const MAX_SCREENSHOTS = 5;

const toGameData = ({
  screenshots = [],
  summary,
  genres = [],
  involved_companies: companies = [],
  ...game
}: IGDBGame): GameData => {
  const names = genres.map(({ name }) =>
    name.replace(/ \(.*\)$/, "").toLowerCase(),
  );
  const telling = names.filter((name) => name !== "indie");
  const developers = companies.filter(({ developer }) => developer);
  const makers = developers.length
    ? developers
    : companies.filter(({ publisher }) => publisher);

  return {
    ...game,
    screenshots: screenshots
      .slice(0, MAX_SCREENSHOTS)
      .map(({ image_id }) => image_id),
    summary: summary && shorten(toParagraph(summary), MAX_SUMMARY),
    genres: (telling.length ? telling : names).slice(0, 3),
    studio: [...new Set(makers.map(({ company }) => company.name))]
      .slice(0, 2)
      .join(" & "),
  };
};

export const fetchIGDBToken = async (): Promise<string> => {
  "use cache";
  cacheLife({
    stale: 5 * 60, // 5 minutes
    revalidate: 60 * 60, // 1 hour
  });
  cacheTag("igdb-token");

  const response = await fetch("https://id.twitch.tv/oauth2/token", {
    body: new URLSearchParams({
      client_id: env.IGDB_CLIENT,
      client_secret: env.IGDB_SECRET,
      grant_type: "client_credentials",
    }),
    cache: "no-store",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch IGDB token: ${response.status} ${response.statusText}`,
    );
  }

  const { access_token } = await response.json();
  return access_token as string;
};

export const generateQuery = (
  c: Consoles,
  t: Types,
  currentTime: number,
): string => {
  const release_date = `& first_release_date ${
    t === "new" ? "<" : ">"
  } ${currentTime}`;

  const sort = t === "coming_soon" ? "asc" : "desc";

  const platform = CONSOLE_ID[CONSOLES[c]] || CONSOLE_ID["switch 2"];
  return `fields ${IGDB_FIELDS}; where platforms = [${platform}] ${release_date}; sort first_release_date ${sort}; limit 200;`;
};

// Throws if IGDB fails, so that the stale cached page is kept.
export const fetchGamesIGDB = async (
  c: Consoles,
  t: Types,
  currentTime: number = Math.floor(Date.now() / 1000),
): Promise<GameData[]> => {
  const token = await fetchIGDBToken();

  const response = await fetch("https://api.igdb.com/v4/games", {
    body: generateQuery(c, t, currentTime),
    cache: "no-store",
    headers: {
      "Client-ID": env.IGDB_CLIENT,
      Authorization: `Bearer ${token}`,
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(
      `IGDB API error: ${response.status} ${response.statusText}`,
    );
  }

  const games = await response.json();
  return Array.isArray(games) ? (games as IGDBGame[]).map(toGameData) : [];
};
