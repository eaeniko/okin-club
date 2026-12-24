import {
  hop,
  pushAway,
  stepBodies,
  throwTo,
  type Body,
  type Pit,
} from "./falling-bodies";

type Drop = Readonly<{ element: HTMLElement | SVGElement; body: Body }>;
// An Oki that stands in its place of the page until its first hop. "Place" is where its center is there.
type Oki = Readonly<{ element: HTMLElement; body: Body }> & {
  place: Readonly<{ x: number; y: number }>;
  hopAtS: number;
};
type Rain = {
  readonly things: readonly Drop[];
  readonly okis: readonly Oki[];
  // What the rain moves: the things, and each Oki from its first hop on.
  readonly moving: Drop[];
  size: Pit;
  // The time of the rain, which stops with it out of the screen.
  nowS: number;
  idleHopAtS: number;
};

const SECOND_MS = 1000;
// After a pause of the browser the rain goes on from where it was, and not from where it would be.
const LONGEST_FRAME_S = 0.033;
const STEPS_PER_FRAME = 3;
// Heights of the pit over which the drops are spread, above it, on the way down.
const POUR_HEIGHT = 1.5;
const POUR_SPEED = 160;
// Now and then an Oki hops by itself, so the pile never looks dead.
const IDLE_HOP_S = 2.6;
// When it starts to rain they hop, one after the other.
const FIRST_HOP_S = 0.26;
const HOP_GAP_S = 0.09;
const DRAG_START_PX = 6;
const ANGLE_DIGITS = 3;

function readPit(pit: HTMLElement): Pit {
  return { width: pit.clientWidth, height: pit.clientHeight };
}

// Not the box on the screen, which grows when the body turns.
function readRadius(element: Element) {
  return parseFloat(getComputedStyle(element).width) / 2;
}

function makeDrop<Kind extends HTMLElement | SVGElement>(element: Kind) {
  const body: Body = {
    x: 0,
    y: 0,
    speedX: 0,
    speedY: 0,
    angle: 0,
    spin: 0,
    radius: readRadius(element),
    standsUp: element.hasAttribute("data-stands-up"),
  };
  return { element, body };
}

function findThings(pit: HTMLElement): Drop[] {
  const things = pit.querySelectorAll<HTMLElement | SVGElement>(
    ".rain-body:not([data-stands-up])",
  );
  return [...things].map(makeDrop);
}

function findOkis(pit: HTMLElement): Oki[] {
  const okis = pit.querySelectorAll<HTMLElement>(".rain-body[data-stands-up]");
  return [...okis].map((element) => ({
    ...makeDrop(element),
    place: { x: 0, y: 0 },
    hopAtS: Infinity,
  }));
}

// The page decides where an Oki stands, and that changes with the screen. One that is in the rain stays where it is, or
// where the pit ends now.
function measureOki(oki: Oki, pit: Pit, isWaiting: boolean) {
  const { element, body } = oki;
  const { offsetLeft, offsetWidth } = element;
  body.radius = readRadius(element);
  oki.place = { x: offsetLeft + offsetWidth / 2, y: pit.height - body.radius };
  if (isWaiting) {
    Object.assign(body, oki.place);
    return;
  }
  const lastX = pit.width - body.radius;
  body.x = Math.max(body.radius, Math.min(body.x, lastX));
  body.y = Math.min(body.y, oki.place.y);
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

// As a shift from its place: without it, the Oki is back there.
function drawOki({ element, body, place }: Oki) {
  const { x, y, angle } = body;
  element.style.transform = `translate(${(x - place.x).toFixed(1)}px, ${(y - place.y).toFixed(1)}px) rotate(${angle.toFixed(ANGLE_DIGITS)}rad)`;
}

const readBodies = (drops: readonly Drop[]) => drops.map(({ body }) => body);

function readPlace(pit: HTMLElement, { clientX, clientY }: MouseEvent) {
  const { left, top } = pit.getBoundingClientRect();
  return { x: clientX - left, y: clientY - top };
}

function findBody(drops: readonly Drop[], { target }: Event) {
  return drops.find(
    ({ element }) => target instanceof Node && element.contains(target),
  )?.body;
}

// What the mouse and the finger do to what is in the rain by then. Gives back what is held, and what stops listening.
function listen(pit: HTMLElement, drops: readonly Drop[]) {
  const ears = new AbortController();
  const { signal } = ears;
  const hand: { held: Body | null; mouse: { x: number; y: number } } = {
    held: null,
    mouse: { x: 0, y: 0 },
  };
  let start = { x: 0, y: 0 };
  // From the press, as not every browser says it in the click.
  let isMouse = false;

  pit.addEventListener(
    "pointerdown",
    (event) => {
      start = readPlace(pit, event);
      hand.mouse = start;
      isMouse = event.pointerType === "mouse";
      // A finger that goes down here may only want to scroll the page.
      if (isMouse && event.button === 0)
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
      if (!hand.held) pushAway(readBodies(drops), hand.mouse);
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
      // A finger does not drag, and the browser may move its click to the middle of what it touched.
      const isDrag =
        isMouse && Math.hypot(end.x - start.x, end.y - start.y) > DRAG_START_PX;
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

function makeRain(pit: HTMLElement): Rain {
  return {
    things: findThings(pit),
    okis: findOkis(pit),
    moving: [],
    size: readPit(pit),
    nowS: 0,
    idleHopAtS: Infinity,
  };
}

function hopOkis(rain: Rain, held: Body | null) {
  const { okis, moving, nowS } = rain;
  if (nowS > rain.idleHopAtS) {
    rain.idleHopAtS = nowS + IDLE_HOP_S;
    const oki = okis[Math.floor(Math.random() * okis.length)];
    if (oki) oki.hopAtS = nowS;
  }
  for (const oki of okis) {
    if (nowS < oki.hopAtS) continue;
    oki.hopAtS = Infinity;
    if (!moving.includes(oki)) moving.push(oki);
    if (oki.body !== held) hop(oki.body, Math.random());
  }
}

function moveRain(rain: Rain, seconds: number) {
  const bodies = readBodies(rain.moving);
  for (let step = 0; step < STEPS_PER_FRAME; step += 1)
    stepBodies(bodies, rain.size, seconds / STEPS_PER_FRAME);
}

function drawRain({ things, okis, moving }: Rain) {
  draw(things);
  for (const oki of okis) if (moving.includes(oki)) drawOki(oki);
}

// For the first time, and when the screen changes.
function measureRain(rain: Rain, pit: HTMLElement) {
  const { things, okis, moving } = rain;
  rain.size = readPit(pit);
  for (const { element, body } of things) body.radius = readRadius(element);
  for (const oki of okis) measureOki(oki, rain.size, !moving.includes(oki));
  // Before the rain, larger things would show below the top of the pit.
  if (moving.length === 0) lift(things, rain.size);
  drawRain(rain);
}

function pourAgain(rain: Rain) {
  const { things, okis, size, nowS } = rain;
  lift(things, size);
  for (const [order, oki] of okis.entries())
    oki.hopAtS = nowS + FIRST_HOP_S + order * HOP_GAP_S;
  rain.idleHopAtS = nowS + 2 * IDLE_HOP_S;
}

// Gets everything ready in this place. Nothing moves before the first "pour"; "stop" leaves the Okis where the page has them.
export function startRain(
  pit: HTMLElement,
): Readonly<{ pour: () => void; stop: () => void }> {
  const rain = makeRain(pit);
  let hands: ReturnType<typeof listen> | null = null;
  let isOnScreen = false;
  let isOver = false;
  let frame = 0;
  let lastMs = 0;

  function move(nowMs: number) {
    const passed = Math.max(0, nowMs - lastMs) / SECOND_MS;
    const seconds = Math.min(LONGEST_FRAME_S, passed);
    lastMs = nowMs;
    rain.nowS += seconds;
    const { held = null, mouse } = hands?.hand ?? {};
    if (held && mouse) throwTo(held, mouse);
    hopOkis(rain, held);
    moveRain(rain, seconds);
    drawRain(rain);
    frame = requestAnimationFrame(move);
  }

  // Nobody sees it out of the screen: it stops there, and goes on from the same place.
  function run() {
    cancelAnimationFrame(frame);
    if (!isOnScreen || !hands) return;
    lastMs = performance.now();
    frame = requestAnimationFrame(move);
  }

  const watcher = new IntersectionObserver((entries) => {
    isOnScreen = entries.at(-1)?.isIntersecting ?? false;
    run();
  });
  const ruler = new ResizeObserver(() => {
    measureRain(rain, pit);
  });

  measureRain(rain, pit);
  watcher.observe(pit);
  ruler.observe(pit);
  return {
    pour() {
      // The wait for the floor may end just after the page is left.
      if (isOver) return;
      if (!hands) {
        rain.moving.push(...rain.things);
        hands = listen(pit, rain.moving);
        pit.dataset.raining = "";
      }
      pourAgain(rain);
      run();
    },
    stop() {
      isOver = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      ruler.disconnect();
      hands?.stop();
      delete pit.dataset.raining;
      for (const { element } of rain.okis) element.style.transform = "";
    },
  };
}
