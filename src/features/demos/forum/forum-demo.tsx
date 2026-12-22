import type { DemoProps } from "../demo-registry";
import { PlaceholderDemo } from "../placeholder-demo";

export default function ForumDemo({ locale }: DemoProps) {
  return <PlaceholderDemo locale={locale} name="Forum" kind="undo" gain="−1" />;
}
