export const toParagraph = (text: string): string =>
  text
    .trim()
    .replace(/([.!?:]?)\s*\n\s*[-*•・]\s*/g, (_, end) => `${end || ","} `)
    .replace(/\s+/g, " ")
    .replace(/\u2011/g, "-"); // non-breaking hyphen, not in the font

export const shorten = (text: string, max: number): string => {
  if (text.length <= max) return text;
  const start = text.slice(0, max + 1);
  const sentences = /^.*[.!?]["'”’)]*(?=\s)/.exec(start)?.[0] ?? "";
  if (sentences.length >= max / 2) return sentences;
  return (
    start.slice(0, start.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "") + "…"
  );
};
