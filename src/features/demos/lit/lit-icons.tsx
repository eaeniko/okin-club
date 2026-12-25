type LitIconProps = Readonly<{ className: string }>;

export function EnergyBolt({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M14 2L4 14H11L9 22L20 9H13Z" />
    </svg>
  );
}

export function StreakFlame({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M12 2C13 7 19 9 19 15A7 7 0 0 1 5 15C5 12 6.5 10.5 8 9C8.5 11 9.5 12 10.5 12C12 9 10.5 5 12 2Z" />
    </svg>
  );
}

export function RestMoon({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z" />
    </svg>
  );
}
