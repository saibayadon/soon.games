import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import {
  Consoles,
  Types,
  CONSOLES,
  TYPES,
  isConsole,
  isType,
} from "~/data/constants";
import { fetchGamesIGDB } from "~/lib/igdb/client";
import { GamesSkeleton } from "./components/GamesSkeleton";
import { Wall } from "./components/Wall";

type PageParams = Promise<{ console: string; type: string }>;

// Generate static params for all console/type combinations
// This tells Next.js to prerender these routes at build time
export function generateStaticParams() {
  const consoles = Object.keys(CONSOLES) as Consoles[];
  const types = Object.keys(TYPES) as Types[];

  return consoles.flatMap((console) =>
    types.map((type) => ({
      console,
      type,
    })),
  );
}

export async function generateMetadata(props: {
  params: PageParams;
}): Promise<Metadata> {
  const { console: selectedConsole, type: selectedType } = await props.params;
  if (!isConsole(selectedConsole) || !isType(selectedType)) return {};

  return { title: `${TYPES[selectedType]} · ${CONSOLES[selectedConsole]}` };
}

async function GamesList({
  selectedConsole,
  selectedType,
}: {
  selectedConsole: Consoles;
  selectedType: Types;
}) {
  "use cache";

  cacheLife("games");
  cacheTag(`games-${selectedConsole}-${selectedType}`);

  const games = await fetchGamesIGDB(selectedConsole, selectedType);

  if (games.length === 0) {
    return <p>i&apos;m sorry mario, but your results are in another castle.</p>;
  }

  return <Wall games={games} />;
}

async function Games({ params }: { params: PageParams }) {
  const { console: selectedConsole, type: selectedType } = await params;

  // Validate URL - or go back to the root
  if (!isConsole(selectedConsole) || !isType(selectedType)) {
    redirect("/");
  }

  return (
    <GamesList selectedConsole={selectedConsole} selectedType={selectedType} />
  );
}

export default function ListPage({ params }: { params: PageParams }) {
  // Awaiting `params` out here would tie the prefetched shell to one URL.
  return (
    <Suspense fallback={<GamesSkeleton />}>
      <Games params={params} />
    </Suspense>
  );
}
