import { Suspense } from "react";
import { preconnect } from "react-dom";
import Navigation, { Ground } from "./navigation";

// Doesn't take `params`: awaiting them would tie the prefetched shell to one
// URL. What depends on them is a Client Component, which has them on click.
export default function ListLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  preconnect("https://images.igdb.com", { crossOrigin: "anonymous" });

  return (
    // No fallback: every real address is prerendered, others are sent to "/".
    <Suspense>
      <Ground>
        <header className="mesh @container z-10 border-b sm:sticky sm:top-0">
          <div className="flex-wrap items-center gap-x-20 gap-y-8 px-12 pt-14 pb-12 sm:flex sm:px-16 sm:py-12">
            <h1 className="text-xl uppercase sm:text-lg sm:@min-[53.75rem]:text-xl">
              soon.games
            </h1>
            <Navigation />
          </div>
        </header>
        <main className="@container/wall flex-1 px-12 pt-12 pb-24 sm:px-16 sm:pt-16 sm:pb-32">
          {children}
        </main>
        <footer className="text-foot @container z-10 bg-white sm:sticky sm:bottom-0">
          <div className="flex-wrap justify-between gap-x-28 px-12 pt-12 pb-20 sm:px-16 sm:pt-7 sm:pb-9 @min-[53.75rem]:flex">
            <p className="inline">all information is sourced from igdb.</p>{" "}
            <p className="inline">
              crafted in the melting summer of buenos aires. by{" "}
              <a
                className="underline underline-offset-3"
                href="https://yadon.dev"
                rel="external noopener noreferrer"
                target="_blank"
              >
                @saibayadon
              </a>
              .
            </p>
          </div>
        </footer>
      </Ground>
    </Suspense>
  );
}
