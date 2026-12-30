export const dateToRelative = (date: number): string => {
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

// Not `Intl`: Node and browsers disagree on "Sep"/"Sept", which breaks hydration.
export const toDay = (date: number) => {
  const d = new Date(date * 1000);
  return {
    weekday: WEEKDAYS[d.getUTCDay()]!,
    date: `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]!}`,
    year: d.getUTCFullYear(),
  };
};
