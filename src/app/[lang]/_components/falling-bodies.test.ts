import { describe, expect, it } from "vitest";
import {
  hop,
  pushAway,
  stepBodies,
  throwTo,
  tuckIn,
  type Body,
} from "./falling-bodies";

const PIT = { width: 900, height: 400 };
const STEP_S = 1 / 180;
const body = (changes: Partial<Body> = {}): Body => ({
  x: 450,
  y: 0,
  speedX: 0,
  speedY: 0,
  angle: 0,
  spin: 0,
  radius: 40,
  tuck: 0,
  standsUp: false,
  ...changes,
});

function run(bodies: Body[], seconds: number) {
  for (let time = 0; time < seconds; time += STEP_S)
    stepBodies(bodies, PIT, STEP_S);
}

// Always the same crowd: a test that fails has to fail again.
const crowd = () =>
  Array.from({ length: 27 }, (_, index) =>
    body({
      x: (index * 137) % PIT.width,
      y: -index * 60,
      radius: 16 + ((index * 7) % 30),
      speedX: ((index * 53) % 160) - 80,
    }),
  );

describe("falling bodies (spec 010, AC-16)", () => {
  it("falls and rests on the ground", () => {
    const [alone] = [body()];
    run([alone], 4);

    expect(alone.y).toBeCloseTo(PIT.height - alone.radius, 0);
    expect(Math.abs(alone.speedY)).toBeLessThan(15);
  });

  it("keeps every body between the two sides and above the ground, all along", () => {
    const bodies = crowd();
    for (let part = 0; part < 60; part += 1) {
      run(bodies, 0.1);
      for (const { x, y, radius } of bodies) {
        expect(x).toBeGreaterThanOrEqual(radius - 1);
        expect(x).toBeLessThanOrEqual(PIT.width - radius + 1);
        expect(y).toBeLessThanOrEqual(PIT.height - radius + 1);
      }
    }
  });

  it("piles them up, one never inside the other", () => {
    const bodies = crowd();
    run(bodies, 8);

    for (const [index, one] of bodies.entries())
      for (const other of bodies.slice(index + 1)) {
        const distance = Math.hypot(one.x - other.x, one.y - other.y);
        expect(distance).toBeGreaterThan((one.radius + other.radius) * 0.85);
      }
  });

  it("an Oki that fell on its side stands up again by itself", () => {
    const oki = body({ angle: 1.4, standsUp: true, y: 360 });
    run([oki], 6);

    expect(Math.abs(oki.angle)).toBeLessThan(0.1);
  });

  it("a hop leaves the ground and comes back", () => {
    const oki = body({ y: 360 });
    hop(oki, 1);
    run([oki], 0.2);
    expect(oki.y).toBeLessThan(330);

    run([oki], 4);
    expect(oki.y).toBeCloseTo(360, 0);
  });

  it("the mouse pushes away what is near it, and nothing else", () => {
    const near = body({ x: 500, y: 360 });
    const far = body({ x: 100, y: 360 });
    pushAway([near, far], { x: 470, y: 360 });

    expect(near.speedX).toBeGreaterThan(0);
    expect(far.speedX).toBe(0);
  });

  it("a held body goes to the mouse and keeps the speed when it is let go", () => {
    const held = body({ x: 100, y: 360 });
    throwTo(held, { x: 300, y: 200 });

    expect(held.speedX).toBeGreaterThan(0);
    expect(held.speedY).toBeLessThan(0);
  });

  it("a slow device that skips drawings never shoots a body out of the pit", () => {
    const bodies = crowd();
    for (let step = 0; step < 200; step += 1) stepBodies(bodies, PIT, 1 / 90);

    for (const { x, y } of bodies) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(PIT.width);
      expect(y).toBeLessThan(PIT.height);
    }
  });
});

describe("five Okis that start one over the other (spec 011, AC-14)", () => {
  const PHONE_PIT = { width: 320, height: 384 };
  const RADIUS = 48;
  // The places of rain-row.tsx on a phone of 320 px: each one 64 px from the next, and the ones at the ends past the side.
  const okis = () =>
    [32, 96, 160, 224, 288].map((place) =>
      body({
        x: place,
        y: PHONE_PIT.height - RADIUS,
        radius: RADIUS,
        standsUp: true,
      }),
    );

  it("spec 011, AC-14: they hop one after the other and part little by little, with no jump", () => {
    const moving: Body[] = [];
    for (const [order, oki] of okis().entries()) {
      tuckIn(oki, moving, PHONE_PIT);
      hop(oki, order / 4);
      moving.push(oki);
      for (let time = 0; time < 0.09; time += STEP_S) {
        const before = moving.map(({ x, y }) => ({ x, y }));
        stepBodies(moving, PHONE_PIT, STEP_S);
        for (const [index, { x, y }] of moving.entries()) {
          const from = before[index] ?? { x: 0, y: 0 };
          // The highest hop alone takes 4.8.
          expect(Math.hypot(x - from.x, y - from.y)).toBeLessThan(6);
        }
      }
    }
  });

  it("spec 011, AC-14: what falls on an Oki that hops does not stop it", () => {
    const [oki] = [
      body({ y: PIT.height - RADIUS, radius: RADIUS, standsUp: true }),
    ];
    const thing = body({ y: oki.y - 100, radius: 26, speedY: 1300 });
    hop(oki, 0);
    run([oki, thing], 0.2);

    // Alone it goes up 70, and with the thing on its head, 5.
    expect(PIT.height - RADIUS - oki.y).toBeGreaterThan(40);
  });

  it("spec 011, AC-14: a while later none is inside another, nor past the sides", () => {
    const moving = okis();
    for (const [order, oki] of moving.entries()) {
      tuckIn(oki, moving.slice(0, order), PHONE_PIT);
      hop(oki, order / 4);
    }
    for (let time = 0; time < 6; time += STEP_S)
      stepBodies(moving, PHONE_PIT, STEP_S);

    for (const [index, one] of moving.entries()) {
      expect(one.tuck).toBe(0);
      expect(one.x).toBeGreaterThanOrEqual(RADIUS - 1);
      expect(one.x).toBeLessThanOrEqual(PHONE_PIT.width - RADIUS + 1);
      for (const other of moving.slice(index + 1))
        expect(Math.hypot(one.x - other.x, one.y - other.y)).toBeGreaterThan(
          2 * RADIUS * 0.85,
        );
    }
  });
});
