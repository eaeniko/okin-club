function PotionLiquid() {
  return (
    <>
      <path
        className="fill-product"
        d="M50 122H150C151 126 151 128 151 131A51 48 0 0 1 49 131C49 128 49 126 50 122Z"
      />
      <path
        className="fill-drawing-deep"
        d="M141 122H150C151 126 151 128 151 131A51 48 0 0 1 68 168C108 172 138 154 141 122Z"
      />
      <ellipse
        className="fill-drawing-light"
        cx="100"
        cy="122"
        rx="50"
        ry="9"
      />
      <ellipse className="fill-product" cx="104" cy="123.5" rx="38" ry="5" />
      <g className="fill-drawing-light">
        <circle cx="76" cy="148" r="6" />
        <circle cx="94" cy="160" r="3.5" />
        <circle cx="108" cy="145" r="4.5" />
        <circle cx="88" cy="140" r="2.2" />
      </g>
      <circle className="fill-foreground" cx="74" cy="146" r="1.8" />
      <circle className="fill-foreground" cx="106.5" cy="143.5" r="1.3" />
      <g className="fill-none stroke-drawing-light" strokeWidth="2">
        <circle cx="92" cy="104" r="4" />
        <circle cx="104" cy="92" r="2.5" />
      </g>
    </>
  );
}

function PotionCork() {
  return (
    <>
      <path className="fill-drawing-shade" d="M88 10Q100 7 112 10L111 38H89Z" />
      <path className="fill-foreground" d="M88 10Q92 9 96 8.5V38H89Z" />
      <path
        className="fill-none stroke-drawing-deep"
        strokeWidth="1.6"
        d="M101 16h3M106 23h2M99 26h2M103 31h3"
      />
      <rect
        className="fill-foreground"
        x="79"
        y="34"
        width="42"
        height="9"
        rx="4.5"
      />
      <path
        className="fill-drawing-shade"
        d="M108 34H116.5A4.5 4.5 0 0 1 116.5 43H108Z"
      />
    </>
  );
}

function PotionLabel() {
  return (
    <>
      <path
        className="fill-none stroke-product"
        strokeWidth="2.5"
        d="M86 66Q100 71 114 66M114 67Q124 68 131 76"
      />
      <g transform="rotate(16 134 76)">
        <path
          className="fill-foreground"
          d="M122 82L134 71L146 82V116Q146 119 143 119H125Q122 119 122 116Z"
        />
        <path
          className="fill-drawing-shade"
          d="M134 71L146 82V116Q146 119 143 119H138Z"
        />
        <circle className="fill-drawing-ink" cx="134" cy="80" r="2.2" />
        <path
          className="fill-product"
          d="M136 88L127.5 101H133L131 112L141 98H135Z"
        />
      </g>
    </>
  );
}

function Potion() {
  return (
    <>
      <path
        className="fill-foreground/12"
        d="M86 40V80C60 87 44 106 44 130A56 54 0 0 0 156 130C156 106 140 87 114 80V40Z"
      />
      <PotionLiquid />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="4"
        d="M86 42V80C60 87 44 106 44 130A56 54 0 0 0 156 130C156 106 140 87 114 80V42"
      />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="3"
        opacity=".75"
        d="M55 120C58 106 65 98 76 92M93 48V72"
      />
      <PotionCork />
      <PotionLabel />
    </>
  );
}

function ShieldRivets() {
  return (
    <g className="fill-drawing-deep stroke-drawing-deep">
      <circle cx="30" cy="39" r="2.6" />
      <circle cx="170" cy="39" r="2.6" />
      <circle cx="100" cy="18" r="2.6" />
      <circle cx="100" cy="184.5" r="2.6" />
      <circle cx="36" cy="112" r="2.6" />
      <circle cx="164" cy="112" r="2.6" />
    </g>
  );
}

function Shield() {
  return (
    <>
      <path
        className="fill-foreground"
        d="M100 10C122 25 150 31 177 31C181 96 161 157 100 192C39 157 19 96 23 31C50 31 78 25 100 10Z"
      />
      <path
        className="fill-drawing-shade"
        d="M100 10C122 25 150 31 177 31C181 96 161 157 100 192Z"
      />
      <path
        className="fill-product"
        d="M100 25C120 38 143 44 165 44.5C166 98 149 148 100 177.5C51 148 34 98 35 44.5C57 44 80 38 100 25Z"
      />
      <path
        className="fill-drawing-deep"
        d="M100 25C120 38 143 44 165 44.5C166 98 149 148 100 177.5Z"
      />
      <path
        className="fill-none stroke-drawing-light"
        strokeWidth="1.8"
        d="M100 37C118 48 137 53 156 54C156 100 140 141 100 166.5C60 141 44 100 44 54C63 53 82 48 100 37Z"
      />
      <path
        className="fill-foreground"
        d="M113 60Q115 57 113 63L106 90H128Q132 90 129 94L89 145Q86 148 87 143L94 111H73Q69 111 72 107Z"
      />
      <path
        className="fill-drawing-shade"
        d="M106 90H128Q132 90 129 94L89 145Q86 148 87 143L94 111Z"
      />
      <ShieldRivets />
    </>
  );
}

export const LIT_DRAWINGS = [Potion, Shield] as const;
