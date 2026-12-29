// The hexagon of LIT, in a square of 20.
export const BOX_PATH = "M10 1.5L17.6 5.8V14.2L10 18.5L2.4 14.2V5.8Z";

export function CheckBox({ isChecked }: Readonly<{ isChecked: boolean }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full flex-none fill-none"
    >
      <path
        d={BOX_PATH}
        strokeWidth="1.6"
        className={
          isChecked ? "fill-product stroke-product" : "stroke-brand-outline"
        }
      />
      {isChecked && (
        <path
          d="M6.5 10.3L9 12.7L13.6 7.7"
          strokeWidth="2.2"
          className="stroke-on-product"
        />
      )}
    </svg>
  );
}
