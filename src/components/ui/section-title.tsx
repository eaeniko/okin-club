import type { ReactNode } from "react";

type SectionTitleProps = Readonly<{ id: string; children: ReactNode }>;

export function SectionTitle({ id, children }: SectionTitleProps) {
  return (
    <h2
      id={id}
      className="scroll-title font-brand text-heading font-extrabold text-balance wrap-anywhere max-[19rem]:text-xl"
    >
      {children}
    </h2>
  );
}
