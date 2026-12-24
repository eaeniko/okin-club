import type { AppId } from "./app-ids";

// Each app has two drawings.
export const DRAWING_ORDERS = [0, 1] as const;
export type DrawingOrder = (typeof DRAWING_ORDERS)[number];

// Its <symbol> in the page (drawing-sheet.tsx).
export function drawingId(app: AppId, order: DrawingOrder): string {
  return `drawing-${app}-${String(order)}`;
}

// The same drawing as a file, for a canvas. drawings.test.tsx writes them.
export function drawingFile(app: AppId, order: DrawingOrder): string {
  return `/drawings/${app}-${String(order)}.svg`;
}
