import { Oki } from "@/components/ui/oki";
import { APP_IDS } from "@/lib/app-ids";

const PLACES = [
  "[--place:0]",
  "[--place:1]",
  "[--place:2]",
  "[--place:3]",
  "[--place:4]",
];
// Side by side around the center of the pit, which is place 2: closer to each other where the screen is narrow.
const PLACE_ON_THE_FLOOR =
  "bottom-0 left-[calc(50%_+_(var(--place)_-_2)_*_min(20%,_1.5_*_var(--size))_-_var(--size)_/_2)]";
const SIZE = "size-(--size) [--size:6rem] scene:[--size:11rem]";
// Only what moves can be taken: rain-motion.ts marks the pit while it rains, and after it.
const IN_THE_RAIN =
  "in-data-raining:cursor-grab in-data-raining:will-change-transform in-data-raining:active:cursor-grabbing";

// The five Okis standing on the footer. They are here in every mode, and the rain only moves them.
export function RainRow() {
  return APP_IDS.map((app, place) => (
    <div
      key={app}
      data-stands-up
      className={`rain-body absolute rounded-full ${PLACE_ON_THE_FLOOR} ${SIZE} ${IN_THE_RAIN} ${PLACES[place] ?? ""}`}
    >
      {/* The hexagon as wide as its round body: the costume goes past it. */}
      <Oki costume={app} className="absolute -top-[14%] -left-[20%] w-[140%]" />
    </div>
  ));
}
