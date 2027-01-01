import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs without globals, so Testing Library cannot register its own cleanup:
// unmount what each test rendered, so the next test starts from an empty page.
afterEach(() => {
  cleanup();
});

// jsdom draws nothing, so it has no animations: a demo opens there without its fall.
if (typeof Element !== "undefined" && !("getAnimations" in Element.prototype))
  Object.assign(Element.prototype, {
    getAnimations: () => [],
    animate: () => ({ cancel: () => undefined }),
  });
