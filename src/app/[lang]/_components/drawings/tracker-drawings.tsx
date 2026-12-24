type KernelProps = Readonly<{
  x: number;
  y: number;
  radius: number;
  turn: number;
}>;

// From the back to the front.
const KERNELS_IN_BUCKET: KernelProps[] = [
  { x: 62, y: 54, radius: 14, turn: 10 },
  { x: 139, y: 52, radius: 14, turn: 60 },
  { x: 82, y: 36, radius: 14, turn: 150 },
  { x: 119, y: 34, radius: 14, turn: -20 },
  { x: 100, y: 20, radius: 13, turn: 80 },
  { x: 50, y: 74, radius: 14, turn: 200 },
  { x: 151, y: 73, radius: 14, turn: 30 },
  { x: 100, y: 50, radius: 16, turn: -40 },
  { x: 76, y: 68, radius: 15, turn: 95 },
  { x: 126, y: 68, radius: 15, turn: -70 },
  { x: 101, y: 78, radius: 15, turn: 20 },
];
// Distance from the middle of the kernel and size, in parts of its radius.
const KERNEL_LOBES = [
  { angle: 200, distance: 0.62, size: 0.62 },
  { angle: 320, distance: 0.66, size: 0.6 },
  { angle: 75, distance: 0.6, size: 0.64 },
  { angle: 265, distance: 0.3, size: 0.6 },
];
const STRIPES_ON_BUCKET = 7;
const REEL_CENTER = { x: 97, y: 91 };
const REEL_HOLE_ANGLES = [0, 72, 144, 216, 288];
const REEL_SCREW_ANGLES = [36, 108, 180, 252, 324];

// One decimal: more would only make the page heavier.
const round = (value: number) => Math.round(value * 10) / 10;
const point = (left: number, top: number) =>
  `${String(round(left))} ${String(round(top))}`;

function findOnCircle(degrees: number, distance: number) {
  const angle = (degrees * Math.PI) / 180;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
}

function Kernel({ x, y, radius, turn }: KernelProps) {
  const creases = [
    `M${point(x - radius * 0.5, y + radius * 0.1)}`,
    `q${point(radius * 0.3, radius * 0.35)} ${point(radius * 0.75, radius * 0.05)}`,
    `M${point(x + radius * 0.05, y - radius * 0.55)}`,
    `q${point(radius * 0.05, radius * 0.3)} ${point(radius * 0.4, radius * 0.35)}`,
  ].join("");

  return (
    <>
      <circle
        className="fill-drawing-shade"
        cx={round(x + 1.5)}
        cy={y + 3}
        r={round(radius * 0.98)}
      />
      <g className="fill-foreground">
        {KERNEL_LOBES.map(({ angle, distance, size }) => {
          const middle = findOnCircle(angle + turn, radius * distance);
          return (
            <circle
              key={angle}
              cx={round(x + middle.x)}
              cy={round(y + middle.y)}
              r={round(radius * size)}
            />
          );
        })}
      </g>
      <path
        className="fill-none stroke-drawing-shade"
        strokeWidth="2"
        d={creases}
      />
    </>
  );
}

// A strip of the bucket, which is narrower at the bottom and curved at both ends. From 0 to 7 across it.
function drawStripe(from: number, to: number) {
  const findTop = (part: number) => {
    const left = 38 + (124 * part) / STRIPES_ON_BUCKET;
    return point(left, 82 + 9 * (1 - ((left - 100) / 62) ** 2));
  };
  const findBottom = (part: number) => {
    const left = 54 + (92 * part) / STRIPES_ON_BUCKET;
    return point(left, 178 + 8 * (1 - ((left - 100) / 46) ** 2));
  };
  return `M${findTop(from)}L${findTop(to)}L${findBottom(to)}L${findBottom(from)}Z`;
}

function Popcorn() {
  return (
    <>
      {KERNELS_IN_BUCKET.map((kernel) => (
        <Kernel key={point(kernel.x, kernel.y)} {...kernel} />
      ))}
      <path
        className="fill-foreground"
        d="M38 82Q100 100 162 82L146 178Q100 194 54 178Z"
      />
      <path
        className="fill-product"
        d={[0, 2, 4, 6].map((part) => drawStripe(part, part + 1)).join("")}
      />
      <path className="fill-background/20" d={drawStripe(5, 7)} />
      <path className="fill-foreground/19" d={drawStripe(0, 0.45)} />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="4.5"
        d="M38 82Q100 100 162 82"
      />
      <path
        className="fill-none stroke-drawing-deep"
        strokeWidth="1.5"
        opacity=".5"
        d="M39 88Q100 106 161 88"
      />
      <Kernel x={180} y={40} radius={10} turn={40} />
    </>
  );
}

// An angle of 0 is the top of the reel.
function findOnReel(angle: number, distance: number) {
  const { x, y } = findOnCircle(angle - 90, distance);
  return { x: REEL_CENTER.x + x, y: REEL_CENTER.y + y };
}

function ReelHole({ angle }: Readonly<{ angle: number }>) {
  const { x, y } = findOnReel(angle, 45);
  return (
    <>
      <circle
        className="fill-drawing-deep"
        cx={round(x)}
        cy={round(y)}
        r="20"
      />
      <circle
        className="fill-drawing-ink"
        cx={round(x + 1.8)}
        cy={round(y + 1.5)}
        r="17.5"
      />
    </>
  );
}

function ReelScrew({ angle }: Readonly<{ angle: number }>) {
  const { x, y } = findOnReel(angle, 62);
  return (
    <circle
      className="fill-drawing-light"
      cx={round(x)}
      cy={round(y)}
      r="2.6"
    />
  );
}

function ReelHub() {
  return (
    <>
      <circle className="fill-foreground" cx="97" cy="91" r="16" />
      <path className="fill-drawing-shade" d="M97 75A16 16 0 0 1 97 107Z" />
      <circle className="fill-drawing-ink" cx="97" cy="91" r="5.5" />
      <path
        className="fill-none stroke-drawing-deep"
        strokeWidth="2"
        d="M97 78.5V82M97 100V103.5M84.5 91H88M106 91H109.5"
      />
    </>
  );
}

function FilmReel() {
  return (
    <>
      <path
        className="fill-drawing-shade"
        d="M58 158C100 186 146 166 198 180V204C146 190 96 206 44 176Z"
      />
      <path
        className="fill-none stroke-drawing-ink"
        strokeWidth="3.5"
        strokeDasharray="4 7"
        strokeLinecap="butt"
        d="M62 166C102 190 146 172 198 185M54 176C98 200 146 183 198 197"
      />
      <circle className="fill-drawing-deep" cx="105" cy="96" r="82" />
      <circle className="fill-product" cx="97" cy="91" r="82" />
      <path
        className="fill-drawing-light"
        d="M97 9A82 82 0 0 0 15 91H22A75 75 0 0 1 97 16Z"
      />
      <circle
        className="fill-none stroke-drawing-deep"
        strokeWidth="2"
        cx="97"
        cy="91"
        r="73"
      />
      {REEL_HOLE_ANGLES.map((angle) => (
        <ReelHole key={angle} angle={angle} />
      ))}
      {REEL_SCREW_ANGLES.map((angle) => (
        <ReelScrew key={angle} angle={angle} />
      ))}
      <ReelHub />
    </>
  );
}

export const TRACKER_DRAWINGS = [Popcorn, FilmReel] as const;
