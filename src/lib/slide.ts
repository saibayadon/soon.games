// A strong ease-out: it answers the click at once, then settles.
const easing = "cubic-bezier(0.23, 1, 0.32, 1)";
export const OPEN = { duration: 250, easing };
export const CLOSE = { duration: 200, easing };

/** The room a panel takes up: its height and the gap under it. */
export type Room = { height: string; marginBottom: string };
export const NO_ROOM: Room = { height: "0px", marginBottom: "0px" };

/** The room a panel takes up right now, also halfway through a slide. */
export function roomOf(panel: Element): Room {
  const { height, marginBottom } = getComputedStyle(panel);
  return { height, marginBottom };
}

/** Stops whatever `element` was doing and animates it from one state to another. */
export function play(
  element: Element,
  from: Keyframe,
  to: Keyframe,
  options: KeyframeAnimationOptions,
) {
  element.getAnimations().forEach((animation) => animation.cancel());
  return element.animate([from, to], options);
}
