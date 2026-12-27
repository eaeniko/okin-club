import { Oki } from "@/components/ui/oki";
import { HEXAGON_PATH } from "@/components/ui/character-shapes";

// The square at night, in units of its own. On a phone only its middle shows, so the bandstand is there.
const WIDTH = 1440;
const HEIGHT = 260;
const FLOOR = 246;

// Left, width, height and whether the roof has a point.
const HOUSES = [
  [-10, 86, 74, true],
  [80, 60, 112, false],
  [146, 104, 66, true],
  [254, 70, 130, true],
  [330, 92, 90, false],
  [428, 62, 104, true],
  [494, 112, 62, true],
  [858, 74, 96, true],
  [938, 86, 70, false],
  [1030, 60, 118, true],
  [1096, 104, 72, true],
  [1206, 70, 126, false],
  [1282, 92, 84, true],
  [1380, 70, 108, true],
] as const;
const ROOF = 28;

// The middle of each tree, and its size.
const TREES = [
  [16, 0.9],
  [300, 1.05],
  [410, 0.66],
  [1032, 0.66],
  [1130, 1.1],
  [1380, 0.8],
] as const;

const LAMP_POSTS = [500, 940] as const;
const POST_TOP = 88;
const COLUMNS = [624, 684, 748, 808] as const;

// Each cord as a curve: where it starts, the point that pulls it down and where it ends. Between them, where its bulbs hang.
const CORDS = [
  [-20, 20, 240, 120, 500, POST_TOP],
  [500, POST_TOP, 620, 84, 720, 20],
  [720, 20, 820, 84, 940, POST_TOP],
  [940, POST_TOP, 1200, 120, 1460, 20],
] as const;
const BULBS_FOR_EACH_CORD = [9, 4, 4, 9] as const;

function findBulbs(cordIndex: number) {
  const cord = CORDS[cordIndex];
  const count = BULBS_FOR_EACH_CORD[cordIndex];
  if (!cord || count === undefined) return [];
  const [startX, startY, pullX, pullY, endX, endY] = cord;
  return Array.from({ length: count }, (_, index) => {
    const along = (index + 1) / (count + 1);
    const left = 1 - along;
    const place = (start: number, pull: number, end: number) =>
      Math.round(
        left * left * start + 2 * left * along * pull + along * along * end,
      );
    return {
      left: place(startX, pullX, endX),
      top: place(startY, pullY, endY),
    };
  });
}

const BULB_TONES = [
  "fill-drawing-light",
  "fill-product",
  "fill-foreground",
] as const;

function Houses() {
  return HOUSES.map(([left, width, height, isPointed], index) => {
    const top = FLOOR - height;
    const right = left + width;
    const roof = isPointed
      ? `L${String(left + width / 2)} ${String(top - ROOF)}L${String(right)} ${String(top)}`
      : `H${String(right)}`;
    return (
      <g key={left}>
        <path
          d={`M${String(left)} ${String(FLOOR)}V${String(top)}${roof}V${String(FLOOR)}Z`}
          className={index % 2 === 0 ? "fill-secondary" : "fill-border"}
        />
        {[0.24, 0.6].map((share, column) => (
          <rect
            key={share}
            x={left + width * share}
            y={top + 18}
            width="12"
            height="16"
            rx="2"
            className={
              (index + column) % 3 === 0
                ? "fill-drawing-light"
                : "fill-drawing-deep"
            }
          />
        ))}
      </g>
    );
  });
}

function Trees() {
  return TREES.map(([left, size]) => (
    <g
      key={left}
      transform={`translate(${String(left)} ${String(FLOOR)}) scale(${String(size)})`}
    >
      <rect
        x="-5"
        y="-56"
        width="10"
        height="56"
        className="fill-brand-outline"
      />
      <path
        d={HEXAGON_PATH}
        transform="translate(-60 -156)"
        className="fill-drawing-deep"
      />
    </g>
  ));
}

function LampPosts() {
  return LAMP_POSTS.map((left) => (
    <g key={left} className="fill-brand-outline">
      <rect x={left - 4} y={POST_TOP} width="8" height={FLOOR - POST_TOP} />
      <rect x={left - 13} y={FLOOR - 10} width="26" height="10" rx="3" />
      <path
        d={HEXAGON_PATH}
        transform={`translate(${String(left)} ${String(POST_TOP + 24)}) scale(.42) translate(-60 -60)`}
        className="fill-drawing-light"
      />
    </g>
  ));
}

function Lights() {
  return CORDS.map(([startX, startY, pullX, pullY, endX, endY], cordIndex) => (
    <g key={startX}>
      <path
        d={`M${String(startX)} ${String(startY)}Q${String(pullX)} ${String(pullY)} ${String(endX)} ${String(endY)}`}
        className="fill-none stroke-brand-outline"
        strokeWidth="3"
      />
      {findBulbs(cordIndex).map(({ left, top }, index) => (
        <circle
          key={left}
          cx={left}
          cy={top + 9}
          r="7"
          className={BULB_TONES[index % BULB_TONES.length]}
        />
      ))}
    </g>
  ));
}

// Six-sided, as everything here, and as the bandstand of many Brazilian squares.
function Bandstand() {
  return (
    <g>
      <g className="fill-drawing-deep">
        <rect x="580" y="226" width="280" height="20" rx="5" />
        <rect x="602" y="208" width="236" height="20" rx="5" />
        <rect x="624" y="184" width="193" height="8" />
        <path
          d="M640 188V210M664 188V210M700 188V210M728 188V210M766 188V210M790 188V210"
          className="stroke-drawing-deep"
          strokeWidth="4"
        />
      </g>
      <g className="fill-drawing-light">
        {COLUMNS.map((left) => (
          <rect key={left} x={left} y="108" width="9" height="102" />
        ))}
      </g>
      <path
        d="M586 112Q604 100 632 84Q690 46 720 40Q750 46 808 84Q836 100 854 112Z"
        className="fill-product"
      />
      <g className="fill-drawing-light">
        <path d="M684 112Q692 66 720 40Q748 66 756 112Z" />
        <rect x="580" y="108" width="280" height="12" rx="6" />
        <rect x="717" y="18" width="6" height="24" />
      </g>
      <circle cx="720" cy="16" r="9" className="fill-ring" />
    </g>
  );
}

// The place of the Forum, on top of the feed: it leaves with the scroll and nothing in it moves but the Oki, at a pace of its own: there is one in the bar too.
export function ForumSquare({ notice }: Readonly<{ notice: string }>) {
  return (
    <div className="product-light relative flex min-h-56 items-end gap-2 overflow-clip rounded-3xl border border-border bg-card p-3 max-[19rem]:gap-1 max-[19rem]:p-2 scene:gap-4 scene:px-8">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-0 h-46 w-full"
      >
        <Houses />
        <Lights />
        <Trees />
        <LampPosts />
        <Bandstand />
        <rect
          y={FLOOR}
          width={WIDTH}
          height={HEIGHT - FLOOR}
          className="fill-border"
        />
      </svg>
      <Oki
        costume="forum"
        className="relative w-20 flex-none max-[19rem]:w-10 scene:w-28 [--oki-blink:4.7s]! [--oki-breath:2.5s]!"
      />
      <div className="relative mb-auto min-w-0 pb-10">
        <p className="relative max-w-80 rounded-2xl bg-foreground px-4 py-3 text-sm font-medium text-background max-[19rem]:px-2 scene:text-base">
          {notice}
          <span
            aria-hidden="true"
            className="absolute -bottom-1 left-4 size-4 rotate-45 bg-foreground"
          />
        </p>
      </div>
    </div>
  );
}
