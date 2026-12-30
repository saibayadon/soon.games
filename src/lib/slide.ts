const easing = "cubic-bezier(0.23, 1, 0.32, 1)";
export const OPEN = { duration: 250, easing };
export const CLOSE = { duration: 200, easing };

export type Room = { height: string; marginBottom: string };
export const NO_ROOM: Room = { height: "0px", marginBottom: "0px" };

export function roomOf(panel: Element): Room {
  const { height, marginBottom } = getComputedStyle(panel);
  return { height, marginBottom };
}

export function play(
  element: Element,
  from: Keyframe,
  to: Keyframe,
  options: KeyframeAnimationOptions,
) {
  element.getAnimations().forEach((animation) => animation.cancel());
  return element.animate([from, to], options);
}
