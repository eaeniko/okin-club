export const DEMO_VIEWS = ["computer", "phone"] as const;

// How the person sees a demo: over the whole window, or in the shape of a phone (demo-frame.css).
export type DemoView = (typeof DEMO_VIEWS)[number];
