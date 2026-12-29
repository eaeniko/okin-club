import type { DemoProps } from "../demo-registry";
import { ATTRIBUTES, type Attribute } from "./guess-attribute";
import { ATTRIBUTE_ICONS, WORDS_ICON } from "./lit-icons";
import { LIT_TEXTS } from "./lit-texts";
import { OptionChoices } from "./option-choices";
import { TASK_TEXTS } from "./task-texts";

type AttributeChoicesProps = DemoProps &
  Readonly<{
    // None: the words of the task choose it.
    chosen: Attribute | null;
    onChoose: (attribute: Attribute | null) => void;
  }>;

export function AttributeChoices({
  locale,
  chosen,
  onChoose,
}: AttributeChoicesProps) {
  const { options, automatic } = TASK_TEXTS[locale];
  const { attributes } = LIT_TEXTS[locale];

  return (
    <OptionChoices<Attribute | null>
      label={options.attribute}
      choices={[
        { value: null, name: automatic, icon: WORDS_ICON },
        ...ATTRIBUTES.map((attribute) => ({
          value: attribute,
          name: attributes[attribute],
          icon: ATTRIBUTE_ICONS[attribute],
        })),
      ]}
      chosen={[chosen]}
      onChoose={onChoose}
    />
  );
}
