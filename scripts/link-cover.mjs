// Writes public/link-cover-<lang>.png, the picture of a shared link, from the site itself: its fonts, logo, Okis and colors.
// Run it after a change in the main sentence, in an Oki or in a color, with the built site open ("pnpm build", then
// "pnpm start --port 3100"): node scripts/link-cover.mjs http://localhost:3100
import { chromium } from "@playwright/test";

const [siteUrl = "http://localhost:3100"] = process.argv.slice(2);
const SIZE = { width: 1200, height: 630 };
const COVERS = [
  {
    lang: "en",
    address: "/",
    title: { top: "162px", fontSize: "62px", lineHeight: "72px" },
  },
  {
    lang: "pt",
    address: "/pt",
    title: { top: "135px", fontSize: "56px", lineHeight: "65px" },
  },
  {
    lang: "th",
    address: "/th",
    title: { top: "142px", fontSize: "64px", lineHeight: "90px" },
  },
];

// Runs in the page. The styles go in one by one: the security policy blocks a style attribute in the HTML.
function drawCover(titleStyles) {
  const APPS = ["skills", "lit", "tracker", "forum", "creators"];
  const create = (tag, className, styles) => {
    const element = document.createElement(tag);
    element.className = className;
    Object.assign(element.style, styles);
    return element;
  };
  const copy = (selector) => {
    const element = document.querySelector(selector);
    if (!element) throw new Error(`The page has no ${selector}`);
    return element.cloneNode(true);
  };

  const cover = create("div", "bg-background", {
    position: "fixed",
    inset: "0",
    zIndex: "99",
    padding: "53px 60px",
  });
  const logo = copy('header [role="img"]');
  Object.assign(logo.style, { fontSize: "44px" });
  const title = create("p", "font-brand font-extrabold", {
    position: "absolute",
    left: "60px",
    width: "1080px",
    textWrap: "balance",
    ...titleStyles,
  });
  title.textContent = document.querySelector("h1").textContent;
  const row = create("div", "", {
    position: "absolute",
    top: "370px",
    left: "60px",
    display: "grid",
    gridTemplateColumns: "repeat(5, 203px)",
    justifyContent: "space-between",
    width: "1080px",
  });
  for (const app of APPS) {
    const card = create("div", "border border-border bg-card product-light", {
      display: "grid",
      placeItems: "center",
      height: "204px",
      borderRadius: "28px",
    });
    card.dataset.app = app;
    card.style.setProperty("--light-x", "50%");
    const oki = copy(`.together svg[data-app="${app}"]`);
    oki.style.width = "145px";
    card.append(oki);
    row.append(card);
  }
  cover.append(logo, title, row);
  document.body.append(cover);
}

const browser = await chromium.launch();
for (const { lang, address, title } of COVERS) {
  const page = await browser.newPage({
    viewport: SIZE,
    reducedMotion: "reduce",
  });
  await page.goto(siteUrl + address, { waitUntil: "networkidle" });
  await page.evaluate(drawCover, title);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/link-cover-${lang}.png` });
  await page.close();
}
await browser.close();
