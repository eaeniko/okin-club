type Point = Readonly<{ x: number; y: number }>;

// In the units of the Oki's drawing: any further and the Tracker's eyes would leave the glasses.
export const EYE_REACH = 4;
// In pixels of the screen: from here on the eyes are as far to the side as they go.
const FULL_LOOK_DISTANCE = 80;

export function eyeOffset(pointer: Point, center: Point): Point {
  const across = pointer.x - center.x;
  const down = pointer.y - center.y;
  const distance = Math.max(Math.hypot(across, down), FULL_LOOK_DISTANCE);
  const scale = EYE_REACH / distance;
  return { x: across * scale, y: down * scale };
}
