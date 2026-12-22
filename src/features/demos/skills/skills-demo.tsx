import type { DemoProps } from "../demo-registry";
import { PlaceholderDemo } from "../placeholder-demo";

export default function SkillsDemo({ locale }: DemoProps) {
  return (
    <PlaceholderDemo
      locale={locale}
      name="Skills"
      kind="complete"
      gain="+20 XP"
    />
  );
}
