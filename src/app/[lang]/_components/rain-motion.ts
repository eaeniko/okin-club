import {
  hop,
  pushAway,
  stepBodies,
  throwTo,
  type Body,
  type Pit,
} from "./falling-bodies";

type Drop = Readonly<{ element: HTMLElement | SVGElement; body: Body }>;

const SECOND_MS = 1000;
// After a pause of the browser the rain goes on from where it was, and not from where it would be.
const LONGEST_FRAME_S = 0.033;
const STEPS_PER_FRAME = 3;
// Heights of the pit over which the drops are spread, above it, on the way down.
const POUR_HEIGHT = 1.5;
const POUR_SPEED = 160;
// Now and then an Oki hops by itself, so the pile never looks dead.
const IDLE_HOP_MS = 2600;
const DRAG_START_PX = 6;
const ANGLE_DIGITS = 3;

function readPit(pit: HTMLElement): Pit {
  return { width: pit.clientWidth, height: pit.clientHeight };
}

// Not the box on the screen, which grows when the body turns.
function readRadius(element: Element) {
  return parseFloat(getComputedStyle(element).width) / 2;
}

function makeDrops(pit: HTMLElement): Drop[] {
  return [...pit.querySelectorAll<HTMLElement | SVGElement>(".rain-body")].map(
    (element) => ({
      element,
      body: {
        x: 0,
        y: 0,
        speedX: 0,
        speedY: 0,
        angle: 0,
        spin: 0,
        radius: readRadius(element),
        standsUp: element.hasAttribute("data-stands-up"),
      },
    }),
  );
}

function lift(drops: readonly Drop[], { width, height }: Pit) {
  for (const [order, { body }] of drops.entries()) {
    const room = width - 2 * body.radius;
    body.x = body.radius + Math.random() * room;
    body.y = -body.radius - (order / drops.length) * height * POUR_HEIGHT;
    body.speedX = (Math.random() - 1 / 2) * POUR_SPEED;
    body.speedY = 0;
    body.angle = Math.random() - 1 / 2;
    body.spin = 0;
  }
}

function draw(drops: readonly Drop[]) {
  for (const { element, body } of drops) {
    const { x, y, radius, angle } = body;
    element.style.transform = `translate(${(x - radius).toFixed(1)}px, ${(y - radius).toFixed(1)}px) rotate(${angle.toFixed(ANGLE_DIGITS)}rad)`;
  }
}

function readPlace(pit: HTMLElement, { clientX, clientY }: MouseEvent) {
  const { left, top } = pit.getBoundingClientRect();
  return { x: clientX - left, y: clientY - top };
}

function findBody(drops: readonly Drop[], { target }: Event) {
  return drops.find(
    ({ element }) => target instanceof Node && element.contains(target),
  )?.body;
}

// What the mouse and the finger do to the pile. Gives back what is held, and what stops listening.
function listen(pit: HTMLElement, drops: readonly Drop[]) {
  const bodies = drops.map(({ body }) => body);
  const ears = new AbortController();
  const { signal } = ears;
  const hand: { held: Body | null; mouse: { x: number; y: number } } = {
    held: null,
    mouse: { x: 0, y: 0 },
  };
  let start = { x: 0, y: 0 };

  pit.addEventListener(
    "pointerdown",
    (event) => {
      start = readPlace(pit, event);
      hand.mouse = start;
      // A finger that goes down here may only want to scroll the page.
      if (event.pointerType === "mouse" && event.button === 0)
        hand.held = findBody(drops, event) ?? null;
    },
    { signal },
  );
  pit.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      hand.mouse = readPlace(pit, event);
      // Let go where nobody told us: over a menu, or out of the window.
      if (event.buttons === 0) hand.held = null;
      if (!hand.held) pushAway(bodies, hand.mouse);
    },
    { signal, passive: true },
  );
  window.addEventListener(
    "pointerup",
    () => {
      hand.held = null;
    },
    { signal },
  );
  pit.addEventListener(
    "click",
    (event) => {
      const end = readPlace(pit, event);
      const isDrag =
        Math.hypot(end.x - start.x, end.y - start.y) > DRAG_START_PX;
      const body = findBody(drops, event);
      if (body && !isDrag) hop(body, Math.random());
    },
    { signal },
  );
  return {
    hand,
    stop: () => {
      ears.abort();
    },
  };
}

// Makes it rain in this place, and gives back what stops it.
export function startRain(pit: HTMLElement) {
  const drops = makeDrops(pit);
  const bodies = drops.map(({ body }) => body);
  const okis = bodies.filter(({ standsUp }) => standsUp);
  const { hand, stop: stopListening } = listen(pit, drops);
  let size = readPit(pit);
  let frame = 0;
  let lastMs = 0;
  let nextHopMs = performance.now() + 2 * IDLE_HOP_MS;

  function move(nowMs: number) {
    const passed = Math.max(0, nowMs - lastMs) / SECOND_MS;
    const seconds = Math.min(LONGEST_FRAME_S, passed);
    lastMs = nowMs;
    if (hand.held) throwTo(hand.held, hand.mouse);
    for (let step = 0; step < STEPS_PER_FRAME; step += 1)
      stepBodies(bodies, size, seconds / STEPS_PER_FRAME);
    if (nowMs > nextHopMs) {
      nextHopMs = nowMs + IDLE_HOP_MS;
      const oki = okis[Math.floor(Math.random() * okis.length)];
      if (oki && oki !== hand.held) hop(oki, Math.random());
    }
    draw(drops);
    frame = requestAnimationFrame(move);
  }

  // Nobody sees it out of the screen: it stops there, and goes on from the same place.
  const watcher = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    if (!entries.at(-1)?.isIntersecting) return;
    lastMs = performance.now();
    frame = requestAnimationFrame(move);
  });
  const ruler = new ResizeObserver(() => {
    size = readPit(pit);
    for (const { element, body } of drops) body.radius = readRadius(element);
  });

  lift(drops, size);
  draw(drops);
  watcher.observe(pit);
  ruler.observe(pit);
  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    ruler.disconnect();
    stopListening();
  };
}
