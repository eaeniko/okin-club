import { Oki } from "@/components/ui/oki";

const RAIN =
  "M150 96L144 114M186 104L180 122M222 96L216 114M258 104L252 122M294 96L288 114M168 134L162 152M276 134L270 152";

function Cloud() {
  return (
    <g className="bad-day-cloud">
      <path
        d="M128 84A24 24 0 0 1 132 36A36 36 0 0 1 198 22A32 32 0 0 1 256 30A28 28 0 0 1 306 48A20 20 0 0 1 300 84Z"
        className="fill-brand-outline"
      />
      <g
        className="fill-none stroke-background"
        strokeWidth="5"
        strokeLinecap="round"
      >
        <path d="M192 44L206 50M240 44L226 50" />
        <path d="M200 58V62M232 58V62M208 74Q216 67 224 74" />
      </g>
    </g>
  );
}

function Umbrella() {
  return (
    <g className="bad-day-umbrella">
      <path
        d="M134 150V238Q134 250 124 250Q115 250 115 241"
        className="fill-none stroke-foreground"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M52 176A82 82 0 0 1 300 158Q280 146 259 160Q238 146 217 162Q196 149 175 165Q154 153 134 168Q113 157 93 172Q72 162 52 176Z"
        className="fill-product"
      />
    </g>
  );
}

function Strike() {
  return (
    <g className="bad-day-strike">
      <path
        d="M244 78L214 128H236L222 166L268 114H244L260 78Z"
        className="fill-ring"
      />
      <text
        x="330"
        y="176"
        className="fill-brand-lens-red font-brand text-[2.25rem] font-extrabold"
      >
        −20
      </text>
    </g>
  );
}

// The same bad day in the two paces: globals.css reads the chosen one and opens the umbrella or lets the bolt fall.
export function BadDayPicture() {
  return (
    <div
      aria-hidden="true"
      data-app="lit"
      className="bad-day flex w-full max-w-110 flex-col gap-4"
    >
      <div className="relative aspect-[7/5]">
        <svg
          viewBox="0 0 420 300"
          className="absolute inset-0 overflow-visible"
        >
          <path
            d={RAIN}
            className="stroke-brand-outline"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M20 288H400"
            className="stroke-brand-outline"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="10 12"
          />
          <Cloud />
        </svg>
        <div className="bad-day-oki absolute bottom-[3%] left-[34%] w-[32%]">
          <Oki costume="lit" className="w-full" />
        </div>
        <svg
          viewBox="0 0 420 300"
          className="absolute inset-0 overflow-visible"
        >
          <Umbrella />
          <Strike />
        </svg>
      </div>
      <div className="flex items-center gap-3">
        <svg viewBox="0 0 24 24" className="w-7 flex-none fill-brand-lens-red">
          <path d="M12 21L3 12A5.5 5.5 0 0 1 12 5.5A5.5 5.5 0 0 1 21 12Z" />
        </svg>
        <span className="h-4 flex-1 overflow-clip rounded-full bg-secondary forced-colors:border">
          <span className="bad-day-life block h-full origin-left rounded-full bg-product forced-selected" />
        </span>
        <span className="grid w-12 text-right text-lg font-semibold">
          <span className="life-kept">100</span>
          <span className="life-lost">80</span>
        </span>
      </div>
    </div>
  );
}
