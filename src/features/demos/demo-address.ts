import { APP_IDS, type AppId } from "@/lib/app-ids";

const DEMO_HASH = "#try-";

export function demoFromHash(hash: string): AppId | null {
  return APP_IDS.find((app) => hash === `${DEMO_HASH}${app}`) ?? null;
}

const listeners = new Set<() => void>();

// A click on a demo's link that has not reached the address yet.
let clickedLink: HTMLAnchorElement | null = null;
// Safari does not focus a link that is clicked, so the link is kept to give the focus back.
let openerLink: HTMLAnchorElement | null = null;
// True when the entry before this one in the history is the page without a demo.
let isOpenedByClick = false;

function rememberClick({ target }: MouseEvent) {
  clickedLink =
    target instanceof Element
      ? target.closest<HTMLAnchorElement>(`a[href^="${DEMO_HASH}"]`)
      : null;
}

function notifyListeners() {
  for (const notify of listeners) notify();
}

function readNewAddress() {
  isOpenedByClick = clickedLink !== null;
  openerLink = clickedLink ?? openerLink;
  clickedLink = null;
  notifyListeners();
}

export function currentDemo(): AppId | null {
  return demoFromHash(window.location.hash);
}

export function subscribeToDemo(listener: () => void) {
  listeners.add(listener);
  document.addEventListener("click", rememberClick);
  window.addEventListener("hashchange", readNewAddress);
  return () => {
    listeners.delete(listener);
    document.removeEventListener("click", rememberClick);
    window.removeEventListener("hashchange", readNewAddress);
  };
}

export function leaveDemoAddress() {
  if (currentDemo() === null) return;
  if (isOpenedByClick) {
    window.history.back();
    return;
  }
  // Without a click, Back could leave the site. Next.js puts its own state in the entry when it gets null.
  const { pathname, search } = window.location;
  window.history.replaceState(null, "", `${pathname}${search}`);
  notifyListeners();
}

export function returnFocusToOpener() {
  openerLink?.focus({ preventScroll: true });
  openerLink = null;
}
