const CAPSULE = "M68 40A32 32 0 0 1 132 40V84A32 32 0 0 1 68 84Z";
const CAPSULE_CLIP_ID = "drawing-capsule";
const GRILLE_LINES = Array.from({ length: 9 }, (_, index) => index * 7);
const GRILLE = [
  ...GRILLE_LINES.map((offset) => `M${String(72 + offset)} 8V74`),
  ...GRILLE_LINES.map((offset) => `M66 ${String(16 + offset)}H134`),
].join("");
const CAMERA_TEXTURE =
  "M24 90H178M27 97H178M24 104H178M27 111H178M24 118H178M27 125H178M24 132H178M27 139H178";

// Keeps the lights and the grille inside the capsule. Beside the symbols and not inside one: an id is once in the page.
export function CapsuleClip() {
  return (
    <clipPath id={CAPSULE_CLIP_ID}>
      <path d={CAPSULE} />
    </clipPath>
  );
}

function MicrophoneStand() {
  return (
    <>
      <ellipse className="fill-product-deep" cx="100" cy="187" rx="46" ry="9" />
      <ellipse className="fill-foreground" cx="100" cy="182" rx="46" ry="9" />
      <ellipse
        className="fill-drawing-shade"
        cx="100"
        cy="181"
        rx="36"
        ry="5.5"
      />
      <path className="fill-drawing-shade" d="M95 134H105V182H95Z" />
      <path className="fill-foreground" d="M95 134H98.5V182H95Z" />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="6"
        d="M54 60V84C54 118 76 134 100 134C124 134 146 118 146 84V60"
      />
      <path
        className="fill-none stroke-drawing-shade"
        strokeWidth="5"
        d="M54 64H68M146 64H132"
      />
      <circle className="fill-foreground" cx="54" cy="62" r="7" />
      <circle className="fill-foreground" cx="146" cy="62" r="7" />
      <path
        className="fill-none stroke-product-deep"
        strokeWidth="2"
        d="M51 62H57M143 62H149"
      />
    </>
  );
}

function MicrophoneBand() {
  return (
    <>
      <path className="fill-foreground" d="M66 74H134V84H66Z" />
      <path className="fill-drawing-shade" d="M118 74H134V84H118Z" />
      <path
        className="fill-none stroke-product-deep"
        strokeWidth="1.2"
        d="M66 77H134"
      />
    </>
  );
}

function Microphone() {
  return (
    <>
      <MicrophoneStand />
      <path className="fill-product" d={CAPSULE} />
      <g clipPath={`url(#${CAPSULE_CLIP_ID})`}>
        <path className="fill-product-light" d="M68 6H80V118H68Z" />
        <path className="fill-product-deep" d="M118 6H132V118H118Z" />
        <path
          className="fill-none stroke-product-deep"
          strokeWidth="1.6"
          d={GRILLE}
        />
      </g>
      <MicrophoneBand />
      <circle className="fill-foreground" cx="100" cy="98" r="4.5" />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="3"
        opacity=".8"
        d="M76 36A24 24 0 0 1 88 19"
      />
    </>
  );
}

function CameraTop() {
  return (
    <>
      <path
        className="fill-drawing-shade"
        d="M32 64Q32 54 42 54H64L73 38Q76 33 82 33H122Q128 33 131 38L140 54H160Q170 54 170 64V84H32Z"
      />
      <path
        className="fill-foreground"
        d="M32 64Q32 54 42 54H64L73 38Q76 33 82 33H98V84H32Z"
      />
      <rect
        className="fill-drawing-ink"
        x="88"
        y="41"
        width="28"
        height="12"
        rx="3"
      />
      <path className="fill-product-light" d="M91 44H99L94 50H91Z" />
      <path
        className="fill-product"
        d="M42 47Q42 45 44 45H58Q60 45 60 47V54H42Z"
      />
      <path
        className="fill-none stroke-product-deep"
        strokeWidth="1.3"
        d="M46 45V54M50 45V54M54 45V54"
      />
      <rect
        className="fill-product"
        x="146"
        y="47"
        width="18"
        height="7"
        rx="3"
      />
    </>
  );
}

function CameraBody() {
  return (
    <>
      <rect
        className="fill-product"
        x="20"
        y="66"
        width="162"
        height="98"
        rx="13"
      />
      <path className="fill-product-deep" d="M20 82H182V148H20Z" />
      <path
        className="fill-none stroke-product-light"
        strokeWidth="2"
        opacity=".8"
        d="M34 71H168"
      />
      <path
        className="fill-none stroke-product"
        strokeWidth="1.4"
        strokeDasharray="1 5"
        d={CAMERA_TEXTURE}
      />
      <path
        className="fill-product"
        d="M20 79A13 13 0 0 1 33 66H46V164H33A13 13 0 0 1 20 151Z"
      />
      <path
        className="fill-product-light"
        opacity=".7"
        d="M20 79A13 13 0 0 1 33 66H35V164H33A13 13 0 0 1 20 151Z"
      />
    </>
  );
}

function CameraLens() {
  return (
    <>
      <circle className="fill-product-deep" cx="110" cy="119" r="50" />
      <circle className="fill-foreground" cx="106" cy="116" r="50" />
      <path className="fill-drawing-shade" d="M106 66A50 50 0 0 1 106 166Z" />
      <circle className="fill-drawing-ink" cx="106" cy="116" r="44" />
      <circle
        className="fill-none stroke-drawing-line"
        strokeWidth="4"
        strokeDasharray="1.5 5"
        strokeLinecap="butt"
        cx="106"
        cy="116"
        r="39"
      />
      <circle className="fill-product" cx="106" cy="116" r="33" />
      <circle className="fill-drawing-ink" cx="106" cy="116" r="29" />
      <circle className="fill-product-deep" cx="106" cy="116" r="22" />
      <circle className="fill-drawing-ink" cx="106" cy="116" r="12" />
      <path
        className="fill-product-light"
        d="M88 108A20 20 0 0 1 103 96.5L104 102A14.5 14.5 0 0 0 93.5 110Z"
      />
      <circle className="fill-foreground" cx="115" cy="125" r="3" />
    </>
  );
}

function Camera() {
  return (
    <g transform="rotate(-7 100 100)">
      <CameraTop />
      <CameraBody />
      <CameraLens />
      <circle className="fill-brand-lens-red" cx="168" cy="75" r="4" />
    </g>
  );
}

export const CREATORS_DRAWINGS = [Microphone, Camera] as const;
