/**
 * Converts a Unix timestamp to a relative time string
 * @param date Unix timestamp in seconds
 * @returns Relative time string (e.g., "today", "in 3 days", "2 hours ago")
 */
export const dateToRelative = (date?: number): string => {
  if (date === undefined) return "";
  const now = Math.floor(Date.now() / 1000);
  const diff = date - now;
  // trunc, not floor: floor turns "2 hours ago" into -1 day ("yesterday")
  const days = Math.trunc(diff / (60 * 60 * 24));

  if (days === 0) {
    const hours = Math.floor(Math.abs(diff) / (60 * 60));
    if (hours === 0) return "today";

    if (diff > 0) {
      return `in ${hours} hour${hours !== 1 ? "s" : ""}`;
    } else {
      return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
    }
  }

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  return rtf.format(days, "day");
};

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

/**
 * Splits a Unix timestamp into the parts of a calendar day, in UTC as IGDB
 * stores them. Not `Intl`: servers and browsers disagree on "Sep"/"Sept",
 * which would break hydration.
 * @param date Unix timestamp in seconds
 */
export const toDay = (date: number) => {
  const d = new Date(date * 1000);
  return {
    weekday: WEEKDAYS[d.getUTCDay()]!,
    date: `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]!}`,
    year: d.getUTCFullYear(),
  };
};

/** True when both timestamps (or neither) fall on the same UTC day. */
export const isSameDay = (a?: number, b?: number): boolean => {
  if (a === undefined || b === undefined) return a === b;
  return Math.floor(a / 86400) === Math.floor(b / 86400);
};
