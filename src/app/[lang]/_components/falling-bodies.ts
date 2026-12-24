// The rain at the end of the page, as round bodies in a pit: plain numbers, with no page around them. Distances in pixels,
// times in seconds, angles in radians. The bodies change in place: this runs up to 180 times a second.
export type Body = {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  angle: number;
  spin: number;
  // Changes only with the width of the screen.
  radius: number;
  // An Oki on its side gets up by itself.
  readonly standsUp: boolean;
};
export type Pit = Readonly<{ width: number; height: number }>;
type Point = Readonly<{ x: number; y: number }>;

const GRAVITY = 2100;
const DRAG_PER_S = 0.9;
const SPIN_DRAG_PER_S = 2.7;
const STAND_UP_FORCE = 34;
const GROUND = { bounce: 0.36, restSpeed: 40, friction: 5.4, grip: 36 };
const WALL_BOUNCE = 0.5;
const CONTACT = { correction: 0.8, bounce: 0.28, hitSpeed: 90, spin: 0.0016 };

function moveBody(body: Body, seconds: number) {
  body.speedY += GRAVITY * seconds;
  body.speedX *= Math.exp(-DRAG_PER_S * seconds);
  body.spin *= Math.exp(-SPIN_DRAG_PER_S * seconds);
  if (body.standsUp)
    body.spin -= Math.sin(body.angle) * STAND_UP_FORCE * seconds;
  body.x += body.speedX * seconds;
  body.y += body.speedY * seconds;
  body.angle += body.spin * seconds;
}

function keepInside(body: Body, { width, height }: Pit, seconds: number) {
  const { radius } = body;
  const ground = height - radius;
  if (body.y > ground) {
    body.y = ground;
    if (body.speedY > 0) body.speedY *= -GROUND.bounce;
    if (Math.abs(body.speedY) < GROUND.restSpeed) body.speedY = 0;
    body.speedX *= Math.exp(-GROUND.friction * seconds);
    // On the ground it rolls: the edge goes as fast as the body.
    const rolling = body.speedX / radius;
    body.spin += (rolling - body.spin) * Math.min(1, GROUND.grip * seconds);
  }
  if (body.x < radius) {
    body.x = radius;
    body.speedX = Math.abs(body.speedX) * WALL_BOUNCE;
  } else if (body.x > width - radius) {
    body.x = width - radius;
    body.speedX = -Math.abs(body.speedX) * WALL_BOUNCE;
  }
}

// What falls on an Oki that goes up bounces off, in a hop or thrown by the mouse: things that come from so high would stop it
// at once.
function weigh({ radius, standsUp, speedY }: Body) {
  const isGoingUp = standsUp && speedY < -HOP.pushSpeed;
  return radius ** 2 * (isGoingUp ? HOP.push : 1);
}

// Two that touch go apart, the heavy one less, and pass their speed to each other.
function collide(one: Body, other: Body) {
  const acrossX = other.x - one.x;
  const acrossY = other.y - one.y;
  const reach = one.radius + other.radius;
  const distance = Math.hypot(acrossX, acrossY);
  if (distance >= reach || distance === 0) return;

  const normalX = acrossX / distance;
  const normalY = acrossY / distance;
  const oneWeight = weigh(one);
  const otherWeight = weigh(other);
  const oneShare = otherWeight / (oneWeight + otherWeight);
  const otherShare = 1 - oneShare;
  const overlap = (reach - distance) * CONTACT.correction;
  one.x -= normalX * overlap * oneShare;
  one.y -= normalY * overlap * oneShare;
  other.x += normalX * overlap * otherShare;
  other.y += normalY * overlap * otherShare;

  const speedX = other.speedX - one.speedX;
  const speedY = other.speedY - one.speedY;
  const closing = speedX * normalX + speedY * normalY;
  if (closing >= 0) return;
  // A soft touch does not bounce: the pile would never rest.
  const bounce = closing < -CONTACT.hitSpeed ? CONTACT.bounce : 0;
  const push = closing * (1 + bounce);
  one.speedX += push * normalX * oneShare;
  one.speedY += push * normalY * oneShare;
  other.speedX -= push * normalX * otherShare;
  other.speedY -= push * normalY * otherShare;
  const slide = (speedY * normalX - speedX * normalY) * CONTACT.spin;
  one.spin += slide;
  other.spin += slide;
}

export function stepBodies(bodies: Body[], pit: Pit, seconds: number) {
  for (const body of bodies) moveBody(body, seconds);
  for (const [index, body] of bodies.entries())
    for (let next = index + 1; next < bodies.length; next += 1) {
      const other = bodies[next];
      if (other) collide(body, other);
    }
  for (const body of bodies) keepInside(body, pit, seconds);
}

// "Push": how much heavier an Oki is while it goes up faster than "pushSpeed", thrown by the mouse too.
const HOP = { up: 560, aside: 170, spin: 4, pushSpeed: 100, push: 20 };

// "Chance" goes from 0 to 1: how high, and to which side.
export function hop(body: Body, chance: number) {
  body.speedY = -HOP.up * (1 + chance / 2);
  body.speedX += HOP.aside * (2 * chance - 1);
  body.spin += HOP.spin * (2 * chance - 1);
}

const MOUSE = { reach: 34, push: 190, hold: 14 };

export function pushAway(bodies: Body[], mouse: Point) {
  for (const body of bodies) {
    const acrossX = body.x - mouse.x;
    const acrossY = body.y - mouse.y;
    const reach = body.radius + MOUSE.reach;
    const distance = Math.hypot(acrossX, acrossY);
    if (distance >= reach || distance === 0) continue;
    const push = (MOUSE.push * (reach - distance)) / reach / distance;
    body.speedX += acrossX * push;
    body.speedY += acrossY * push;
  }
}

export function throwTo(body: Body, mouse: Point) {
  body.speedX = (mouse.x - body.x) * MOUSE.hold;
  body.speedY = (mouse.y - body.y) * MOUSE.hold;
}
