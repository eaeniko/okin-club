import type { ReactNode } from "react";
import type { Attribute } from "./guess-attribute";

// In the color of the text around it, as large as the place it is in.
function LineIcon({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full fill-none stroke-current stroke-2"
    >
      {children}
    </svg>
  );
}

export const TODAY_ICON = (
  <LineIcon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
  </LineIcon>
);

// A pencil.
export const NOTES_ICON = (
  <LineIcon>
    <path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7L17 10.5" />
  </LineIcon>
);

export const FOLDER_ICON = (
  <LineIcon>
    <path d="M3 5h6l2.5 3H21v11H3z" />
  </LineIcon>
);

// A box with its lid.
export const ARCHIVE_ICON = (
  <LineIcon>
    <path d="M3 4h18v4H3zM5 8v12h14V8M10 12h4" />
  </LineIcon>
);

export const BRING_BACK_ICON = (
  <LineIcon>
    <path d="M9 15l-5-5 5-5M4 10h10a5 5 0 0 1 0 10h-3" />
  </LineIcon>
);

// Something said, with the eyes of the Oki.
export const ASSISTANT_ICON = (
  <LineIcon>
    <path d="M4 4h16v12h-9l-5 4v-4H4zM9.5 9v2M14.5 9v2" />
  </LineIcon>
);

export const CHECK_ICON = (
  <LineIcon>
    <path d="M5 13l4 4L19 7" />
  </LineIcon>
);

export const PLUS_ICON = (
  <LineIcon>
    <path d="M12 4v16M4 12h16" />
  </LineIcon>
);

export const CROSS_ICON = (
  <LineIcon>
    <path d="M4 4l16 16M20 4L4 20" />
  </LineIcon>
);

// To the right; what opens downwards turns it.
export const CHEVRON_ICON = (
  <LineIcon>
    <path d="M8 4l8 8-8 8" />
  </LineIcon>
);

export const WHEN_ICON = (
  <LineIcon>
    <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
  </LineIcon>
);

// Lines of a text: what the person wrote decides.
export const WORDS_ICON = (
  <LineIcon>
    <path d="M4 6h16M4 12h10M4 18h13" />
  </LineIcon>
);

export const REMINDER_ICON = (
  <LineIcon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </LineIcon>
);

export const BELL_ICON = (
  <LineIcon>
    <path d="M5 17h14l-2-3V10a5 5 0 0 0-10 0v4zM10 20.5h4" />
  </LineIcon>
);

export const REPEAT_ICON = (
  <LineIcon>
    <path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4" />
  </LineIcon>
);

export const SUBTASKS_ICON = (
  <LineIcon>
    <path d="M3 6l1.5 1.5L7 5M3 13l1.5 1.5L7 12M11 6h10M11 13h10M11 20h10M4 20h1" />
  </LineIcon>
);

// A cup.
export const ACHIEVEMENTS_ICON = (
  <LineIcon>
    <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H3.5c0 3.5 1.5 5 4 5M17 5h3.5c0 3.5-1.5 5-4 5M12 14v5M8 20h8" />
  </LineIcon>
);

// A dial.
export const MODE_ICON = (
  <LineIcon>
    <path d="M5 18a9 9 0 1 1 14 0M12 13l4-4" />
  </LineIcon>
);

// A glint.
export const EFFECTS_ICON = (
  <LineIcon>
    <path d="M12 3c.8 5.5 3.5 8.2 9 9-5.5.8-8.2 3.5-9 9-.8-5.5-3.5-8.2-9-9 5.5-.8 8.2-3.5 9-9z" />
  </LineIcon>
);

export const ATTRIBUTE_ICONS: Record<Attribute, ReactNode> = {
  // An open book.
  intelligence: (
    <LineIcon>
      <path d="M12 6v14M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2z" />
    </LineIcon>
  ),
  // A heart with its beat.
  vigor: (
    <LineIcon>
      <path d="M12 20.5C5 15.5 3 12 3 8.5A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 9 2c0 3.5-2 7-9 12zM3.5 12H9l1.5-2.5 2.5 4.5 1.5-2h6" />
    </LineIcon>
  ),
  // A dumbbell.
  strength: (
    <LineIcon>
      <path d="M7 6v12M17 6v12M7 12h10M3.5 9v6M20.5 9v6" />
    </LineIcon>
  ),
  // A target.
  focus: (
    <LineIcon>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </LineIcon>
  ),
};

type LitIconProps = Readonly<{ className: string }>;

export function EnergyBolt({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M14 2L4 14H11L9 22L20 9H13Z" />
    </svg>
  );
}

export function StreakFlame({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M12 2C13 7 19 9 19 15A7 7 0 0 1 5 15C5 12 6.5 10.5 8 9C8.5 11 9.5 12 10.5 12C12 9 10.5 5 12 2Z" />
    </svg>
  );
}

export function RestMoon({ className }: LitIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5Z" />
    </svg>
  );
}
