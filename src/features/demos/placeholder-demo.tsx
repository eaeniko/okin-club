import { useReaction } from "@/components/ui/reaction-layer";
import type { ReactionKind } from "@/lib/effects/reaction-kinds";
import type { DemoProps } from "./demo-registry";

const TEXTS = {
  en: { action: "Try the reaction", message: "The reaction gave {gain}" },
  pt: { action: "Testar a reação", message: "A reação deu {gain}" },
};

type PlaceholderDemoProps = DemoProps &
  Readonly<{ name: string; kind: ReactionKind; gain: string }>;

// Holds the place of each demo until the real one (specs/002-landing, plan tasks 7 to 11).
export function PlaceholderDemo({
  locale,
  name,
  kind,
  gain,
}: PlaceholderDemoProps) {
  const react = useReaction();
  const { action, message } = TEXTS[locale];

  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-6">
      <p>Demo {name}</p>
      <button
        type="button"
        onClick={({ currentTarget }) => {
          react(currentTarget, {
            kind,
            gain,
            message: message.replace("{gain}", gain),
          });
        }}
        className="min-h-12 cursor-pointer rounded-full bg-product px-6 font-semibold text-on-product"
      >
        {action}
      </button>
    </div>
  );
}
