const STARS = [1, 2, 3, 4, 5] as const;

const STAR_PATH =
  "M12 2.5L14.9 8.6L21.5 9.5L16.7 14.1L17.9 20.7L12 17.5L6.1 20.7L7.3 14.1L2.5 9.5L9.1 8.6Z";

function Star({ isOn }: Readonly<{ isOn: boolean }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeWidth="1.6"
      strokeLinejoin="round"
      className={`w-full stroke-product ${isOn ? "fill-product" : "fill-none"}`}
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

type StarRatingProps = Readonly<{
  label: string;
  stars: number;
  nameOf: (count: number) => string;
  onRate: (stars: number, button: HTMLButtonElement) => void;
}>;

export function StarRating({ label, stars, nameOf, onRate }: StarRatingProps) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full">
      {STARS.map((count) => (
        <button
          key={count}
          type="button"
          aria-label={nameOf(count)}
          aria-pressed={count === stars}
          onClick={({ currentTarget }) => {
            onRate(count, currentTarget);
          }}
          className="size-11 min-w-6 cursor-pointer rounded-lg p-1.5 max-[19rem]:p-0.5"
        >
          <Star isOn={count <= stars} />
        </button>
      ))}
    </div>
  );
}

export function StillStars({
  stars,
  name,
}: Readonly<{ stars: number; name: string }>) {
  return (
    <span role="img" aria-label={name} className="flex w-full max-w-24 gap-0.5">
      {STARS.map((count) => (
        <Star key={count} isOn={count <= stars} />
      ))}
    </span>
  );
}
