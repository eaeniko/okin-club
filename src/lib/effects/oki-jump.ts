const JUMP_MS = 450;
const JUMP: Keyframe[] = [
  { transform: "none", easing: "ease-in" },
  { transform: "scale(1.08, 0.88)", offset: 0.18, easing: "ease-out" },
  { transform: "translateY(-32%)", offset: 0.5, easing: "ease-in" },
  { transform: "scale(1.06, 0.92)", offset: 0.82, easing: "ease-out" },
  { transform: "none" },
];

// An Oki that answers. Only in Anime: whoever calls it looks at the mode, because the CSS does not stop this movement.
export function jumpOki(oki: Element, delayMs = 0) {
  return oki.animate(JUMP, { duration: JUMP_MS, delay: delayMs });
}
