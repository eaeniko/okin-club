// A whole number whose digits roll to the new ones when it changes (motion.css, "rolling-digit").
// It is silent when it changes: the page's status region says the result.
export function RollingNumber({ value }: Readonly<{ value: number }>) {
  const text = String(value);
  if (!Number.isSafeInteger(value) || value < 0) return <span>{text}</span>;

  const digits = Array.from(text);
  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex tabular-nums">
        {digits.map((digit, index) => (
          // Counted from the units: from 99 to 100 they keep their place, and the new digit comes in front.
          <span
            key={digits.length - index}
            data-digit={digit}
            className="rolling-digit"
          />
        ))}
      </span>
    </span>
  );
}
