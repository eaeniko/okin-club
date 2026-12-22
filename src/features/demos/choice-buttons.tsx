type ChoiceButtonsProps<Choice extends string> = Readonly<{
  // What the group chooses, for a screen reader.
  label: string;
  choices: readonly Choice[];
  names: Readonly<Record<Choice, string>>;
  chosen: Choice;
  onChoose: (choice: Choice) => void;
}>;

// The screens of a demo, or the filter of a list.
export function ChoiceButtons<Choice extends string>({
  label,
  choices,
  names,
  chosen,
  onChoose,
}: ChoiceButtonsProps<Choice>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {choices.map((choice) => (
        <button
          key={choice}
          type="button"
          aria-pressed={choice === chosen}
          onClick={() => {
            onChoose(choice);
          }}
          className="min-h-11 cursor-pointer rounded-full border border-brand-outline px-4 font-medium hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:forced-selected"
        >
          {names[choice]}
        </button>
      ))}
    </div>
  );
}
