import type { ComponentProps } from "react";
import type { AppId } from "@/lib/app-ids";
import { drawingId, type DrawingOrder } from "@/lib/drawing-files";

type AppDrawingProps = ComponentProps<"svg"> &
  Readonly<{ app: AppId; order: DrawingOrder }>;

// One of the two things of an app, from the sheet of the page (drawing-sheet.tsx). Its colors are the ones of where it is.
export function AppDrawing({ app, order, ...props }: AppDrawingProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      {...props}
    >
      <use href={`#${drawingId(app, order)}`} />
    </svg>
  );
}
