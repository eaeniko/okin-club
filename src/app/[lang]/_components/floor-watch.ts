// Long enough to be a stop, and not a pause between two moves of the finger.
const STILL_MS = 250;

// Tells, once, when the floor is on the screen and the page is still. Gives back what stops it. The floor and not the
// whole place, which on a phone on its side can be taller than the screen.
export function watchFloor(floor: Element, onStill: () => void): () => void {
  const ears = new AbortController();
  let isOnScreen = false;
  let timer = 0;

  function waitAgain() {
    window.clearTimeout(timer);
    if (!isOnScreen) return;
    timer = window.setTimeout(() => {
      stop();
      onStill();
    }, STILL_MS);
  }

  const watcher = new IntersectionObserver((entries) => {
    isOnScreen = entries.at(-1)?.isIntersecting ?? false;
    waitAgain();
  });

  function stop() {
    window.clearTimeout(timer);
    watcher.disconnect();
    ears.abort();
  }

  watcher.observe(floor);
  window.addEventListener("scroll", waitAgain, {
    signal: ears.signal,
    passive: true,
  });
  return stop;
}
