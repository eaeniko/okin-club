import { eyeOffset } from "@/lib/effects/eye-offset";

export function findOkis(area: HTMLElement) {
  return [...area.querySelectorAll<SVGElement>("svg[data-app]")];
}

// The Okis of an area look at the mouse. Gives back what stops it. Only a mouse: a finger is not anywhere between two
// touches.
export function followMouse(area: HTMLElement) {
  const page = document.documentElement;
  const okis = findOkis(area);
  let frame = 0;
  let mouse = { x: 0, y: 0 };

  function look() {
    frame = 0;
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
    // From -1 to 1 across the window: what floats near an Oki reads it, for depth (opening.css).
    area.style.setProperty(
      "--look-x",
      String((mouse.x / window.innerWidth) * 2 - 1),
    );
    area.style.setProperty(
      "--look-y",
      String((mouse.y / window.innerHeight) * 2 - 1),
    );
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
    area.style.removeProperty("--look-x");
    area.style.removeProperty("--look-y");
  }

  window.addEventListener("pointermove", follow, { passive: true });
  page.addEventListener("pointerleave", lookAhead);
  return () => {
    window.removeEventListener("pointermove", follow);
    page.removeEventListener("pointerleave", lookAhead);
    lookAhead();
  };
}
