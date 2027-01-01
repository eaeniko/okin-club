// Every text with the path to it ("effects.label"), so a list with one entry less is a difference too.
export function readTexts(value: unknown, path = ""): [string, unknown][] {
  if (typeof value !== "object" || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    readTexts(child, path === "" ? key : `${path}.${key}`),
  );
}
