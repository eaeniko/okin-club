import { useEffect, type RefObject } from "react";

const LIFT = "--panel-lift";

// The keyboard of an iPhone covers the page and does not make it smaller, as it does in Android (interactiveWidget, in the
// layout): an open panel goes up by what is hidden of the app (demo-frame.css).
export function useKeyboardLift(dialogRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const dialog = dialogRef.current;
    const app = dialog?.closest(".demo-app");
    const viewport = window.visualViewport;
    if (!dialog || !app || !viewport) return;
    const lift = () => {
      const { scale, offsetTop, height } = viewport;
      // Of the app and not of the window: in "See it on a phone" the app ends above it.
      const { bottom } = app.getBoundingClientRect();
      const hiddenPx = Math.round(bottom - offsetTop - height);
      // Zoomed with the fingers, a part of the page is out of the screen because the person wants it.
      if (scale === 1 && hiddenPx > 0)
        dialog.style.setProperty(LIFT, `${String(hiddenPx)}px`);
      else dialog.style.removeProperty(LIFT);
    };
    lift();
    viewport.addEventListener("resize", lift);
    viewport.addEventListener("scroll", lift);
    return () => {
      viewport.removeEventListener("resize", lift);
      viewport.removeEventListener("scroll", lift);
    };
  }, [dialogRef]);
}
