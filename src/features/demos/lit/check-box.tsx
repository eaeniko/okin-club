export function CheckBox({ isChecked }: Readonly<{ isChecked: boolean }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-full flex-none fill-none"
    >
      <rect
        x="1"
        y="1"
        width="18"
        height="18"
        rx="5"
        strokeWidth="1.8"
        className={
          isChecked ? "fill-product stroke-product" : "stroke-brand-outline"
        }
      />
      {isChecked && (
        <path
          d="M5.5 10.5L8.7 13.5L14.5 7"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-on-product"
        />
      )}
    </svg>
  );
}
