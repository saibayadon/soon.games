"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { CONSOLES, TYPES, isConsole, isType } from "~/data/constants";

/** The platform and type in the address, unless it's a wrong one. */
function useSelected() {
  const { console, type } = useParams<{ console: string; type: string }>();
  return isConsole(console) && isType(type) ? { console, type } : undefined;
}

/** The page in its platform's colours: data-console picks them in globals.css. */
export function Ground({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-console={useSelected()?.console}
      className="bg-ground text-mark flex min-h-dvh flex-col"
    >
      {children}
    </div>
  );
}

export default function Navigation() {
  const selected = useSelected();
  const selectedConsole = selected?.console;
  const selectedType = selected?.type;

  // Remembered for the "/" redirect.
  useEffect(() => {
    if (!selectedConsole || !selectedType) return;
    document.cookie = `selectedConsole=${selectedConsole}; path=/; max-age=31536000; SameSite=Lax`;
    document.cookie = `selectedType=${selectedType}; path=/; max-age=31536000; SameSite=Lax`;
  }, [selectedConsole, selectedType]);

  // The scrollbar and what shows when you pull past the edge of the page.
  useEffect(() => {
    if (!selectedConsole) return;
    document.documentElement.dataset.console = selectedConsole;
  }, [selectedConsole]);

  if (!selectedConsole || !selectedType) return null;

  return (
    <nav
      aria-label="platform and type"
      className="flex flex-1 flex-wrap justify-between gap-x-16 gap-y-8 max-sm:-mx-6 max-sm:mt-12 max-sm:flex-col max-sm:gap-y-10"
    >
      <NavigationList
        items={CONSOLES}
        selected={selectedConsole}
        href={(key) => `/${key}/${selectedType}`}
      />
      <NavigationList
        items={TYPES}
        selected={selectedType}
        href={(key) => `/${selectedConsole}/${key}`}
      />
    </nav>
  );
}

function NavigationList<Key extends string>({
  items,
  selected,
  href,
}: {
  items: Record<Key, string>;
  selected: Key;
  href: (key: Key) => string;
}) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-6">
      {(Object.keys(items) as Key[]).map((key) => (
        <li key={key}>
          <Link
            // the ::after makes room for a thumb
            className={`relative block after:absolute after:-inset-x-2 after:-inset-y-5 ${
              selected === key
                ? "chip"
                : "px-6 underline-offset-3 hover:underline"
            }`}
            aria-current={selected === key ? "page" : undefined}
            prefetch={selected !== key}
            href={href(key)}
          >
            {items[key]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
