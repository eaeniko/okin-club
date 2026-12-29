import type { Attribute } from "./guess-attribute";
import { ATTRIBUTE_ICONS } from "./lit-icons";

// The color never comes alone: always with the icon and the name (AC-24b).
export const ATTRIBUTE_COLORS: Record<Attribute, string> = {
  intelligence: "text-attribute-intelligence",
  vigor: "text-attribute-vigor",
  strength: "text-attribute-strength",
  focus: "text-attribute-focus",
};

type AttributeTagProps = Readonly<{ attribute: Attribute; name: string }>;

export function AttributeTag({ attribute, name }: AttributeTagProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm font-medium ${ATTRIBUTE_COLORS[attribute]}`}
    >
      <span className="size-4 flex-none">{ATTRIBUTE_ICONS[attribute]}</span>
      {name}
    </span>
  );
}
