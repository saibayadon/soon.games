/** Makes one paragraph of a text with line breaks and bullets. */
export const toParagraph = (text: string): string =>
  text
    .trim()
    .replace(/(:?)\s*\n\s*[-*•・]\s*/g, (_, colon) => (colon ? ": " : ", "))
    .replace(/\s+/g, " ")
    .replace(/\u2011/g, "-"); // non-breaking hyphen, not in the font

/**
 * Shortens a paragraph to whole sentences, or to whole words and an ellipsis
 * if that would leave less than half of `max` characters.
 */
export const shorten = (text: string, max: number): string => {
  if (text.length <= max) return text;
  const start = text.slice(0, max + 1);
  const sentences = /^.*[.!?]["'”’)]*(?=\s)/.exec(start)?.[0] ?? "";
  if (sentences.length >= max / 2) return sentences;
  return (
    start.slice(0, start.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "") + "…"
  );
};
