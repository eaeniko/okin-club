import { eyeOffset } from "@/lib/effects/eye-offset";

export function findOkis(area: HTMLElement) {
  return [...area.querySelectorAll<SVGElement>("svg[data-app]")];
}

// The Okis of an area look at the mouse. Gives back what stops it. Only a mouse: a finger is not anywhere between two
// touches.
export function followMouse(area: HTMLElement) {
  const page = document.documentElement;
  const okis = findOkis(area);
  // Nearer or further than the Oki: from -1 to 1 across the window, for depth (opening.css).
  const depths = area.querySelectorAll<HTMLElement>(".opening-depth");
  let frame = 0;
  let mouse = { x: 0, y: 0 };

  function look() {
    frame = 0;
    const { top, bottom } = area.getBoundingClientRect();
    if (bottom < 0 || top > window.innerHeight) return;
    // Everything is measured before anything is written, so the browser lays the page out once.
    const looks = okis.map((oki) => {
      const { x, y, width, height } = oki.getBoundingClientRect();
      return eyeOffset(mouse, { x: x + width / 2, y: y + height / 2 });
    });
    for (const [order, oki] of okis.entries())
      oki
        .querySelector(".oki-eyes")
        ?.setAttribute(
          "transform",
          `translate(${String(looks[order]?.x)} ${String(looks[order]?.y)})`,
        );
    const lookX = String((mouse.x / window.innerWidth) * 2 - 1);
    const lookY = String((mouse.y / window.innerHeight) * 2 - 1);
    for (const thing of depths) {
      thing.style.setProperty("--look-x", lookX);
      thing.style.setProperty("--look-y", lookY);
    }
  }

  function follow({ pointerType, clientX, clientY }: PointerEvent) {
    if (pointerType !== "mouse") return;
    mouse = { x: clientX, y: clientY };
    frame ||= requestAnimationFrame(look);
  }

  function lookAhead() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const oki of okis)
      oki.querySelector(".oki-eyes")?.removeAttribute("transform");
    for (const thing of depths) {
      thing.style.removeProperty("--look-x");
      thing.style.removeProperty("--look-y");
    }
  }

  window.addEventListener("pointermove", follow, { passive: true });
  page.addEventListener("pointerleave", lookAhead);
  return () => {
    window.removeEventListener("pointermove", follow);
    page.removeEventListener("pointerleave", lookAhead);
    lookAhead();
  };
}
