import type { DemoProps } from "../demo-registry";
import { PlaceholderDemo } from "../placeholder-demo";

export default function LitDemo({ locale }: DemoProps) {
  return (
    <PlaceholderDemo locale={locale} name="LIT" kind="unlock" gain="Level 13" />
  );
}
