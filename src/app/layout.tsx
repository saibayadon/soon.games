import "~/styles/globals.css";

import localFont from "next/font/local";
import type { Metadata } from "next";

const departure = localFont({
  src: "./fonts/departure-mono-latin.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-departure",
  adjustFontFallback: false,
});

const departureExtra = localFont({
  src: "./fonts/departure-mono-extra.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-departure-extra",
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "soon.games",
    template: "%s | soon.games",
  },
  description: "soon.games - what's dropping today?",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${departure.variable} ${departureExtra.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
