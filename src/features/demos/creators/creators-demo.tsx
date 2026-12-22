import type { DemoProps } from "../demo-registry";
import { PlaceholderDemo } from "../placeholder-demo";

export default function CreatorsDemo({ locale }: DemoProps) {
  return (
    <PlaceholderDemo
      locale={locale}
      name="Creators"
      kind="next"
      gain="+10 XP"
    />
  );
}
