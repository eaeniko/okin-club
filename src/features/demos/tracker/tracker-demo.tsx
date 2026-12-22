import type { DemoProps } from "../demo-registry";
import { PlaceholderDemo } from "../placeholder-demo";

export default function TrackerDemo({ locale }: DemoProps) {
  return (
    <PlaceholderDemo locale={locale} name="Tracker" kind="save" gain="+1" />
  );
}
