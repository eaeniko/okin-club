import { useId } from "react";
import { ATTRIBUTES, type Attribute } from "./guess-attribute";

type AttributeChoicesProps = Readonly<{
  // The field is described by the legend and by the chosen attribute.
  legendId: string;
  chosenId: string;
  legend: string;
  names: Record<Attribute, string>;
  chosen: Attribute;
  onChoose: (attribute: Attribute) => void;
}>;

// The four on the screen at once: whatever the guess, any other one is a single tap away.
export function AttributeChoices({
  legendId,
  chosenId,
  legend,
  names,
  chosen,
  onChoose,
}: AttributeChoicesProps) {
  const groupName = useId();

  return (
    <fieldset className="min-w-0">
      <legend id={legendId} className="mb-2 text-sm text-muted-foreground">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2">
        {ATTRIBUTES.map((attribute) => (
          <label
            key={attribute}
            className="relative flex min-h-11 cursor-pointer items-center"
          >
            <input
              type="radio"
              name={groupName}
              checked={attribute === chosen}
              onChange={() => {
                onChoose(attribute);
              }}
              autoComplete="off"
              className="peer absolute inset-0 cursor-pointer appearance-none rounded-full border border-brand-outline transition-colors checked:border-product-button checked:bg-product-button checked:forced-selected hover:border-foreground"
            />
            <span
              id={attribute === chosen ? chosenId : undefined}
              className="pointer-events-none relative px-3 text-sm font-semibold peer-checked:text-on-product peer-checked:forced-color-adjust-none forced-colors:peer-checked:text-[SelectedItemText]"
            >
              {names[attribute]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
