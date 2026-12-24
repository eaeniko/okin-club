function LeftPage() {
  return (
    <>
      <path
        className="fill-none stroke-product"
        strokeWidth="5"
        d="M34 58Q48 55 62 58.5"
      />
      <path
        className="fill-none stroke-drawing-line"
        strokeWidth="2.2"
        d="M34 71Q56 67 76 74M34 80Q56 76 76 83M34 89Q50 86 64 89M34 105Q56 101 76 108M34 114Q56 110 76 117M34 123Q56 119 76 126M34 132Q46 129.5 56 131.5"
      />
    </>
  );
}

function RightPage() {
  return (
    <>
      <g className="fill-none stroke-product" strokeWidth="2.5">
        <circle cx="152" cy="74" r="16" />
        <path d="M152 74V58M152 74L166 82" />
      </g>
      <path className="fill-product" d="M152 74V58A16 16 0 0 1 166 82Z" />
      <path
        className="fill-none stroke-drawing-line"
        strokeWidth="2.2"
        d="M134 107Q150 101 168 104M134 116Q150 110 168 113M134 125Q146 120.5 156 121"
      />
    </>
  );
}

function RibbonBookmark() {
  return (
    <>
      <path
        className="fill-product"
        d="M109 50C117 84 110 132 116 188L122.5 180L131 186C124 132 131 80 122 43.5Z"
      />
      <path
        className="fill-drawing-deep"
        d="M116 46C124 82 117 130 122.5 180L131 186C124 132 131 80 122 43.5Z"
      />
    </>
  );
}

function OpenBook() {
  return (
    <>
      <path
        className="fill-drawing-deep"
        d="M10 64Q10 57 17 57L94 66H106L183 57Q190 57 190 64V163Q190 169 183 170L108 177Q100 181 92 177L17 170Q10 169 10 163Z"
      />
      <path
        className="fill-product"
        d="M10 59Q10 52 17 52L94 61H106L183 52Q190 52 190 59V158Q190 164 183 165L108 172Q100 176 92 172L17 165Q10 164 10 158Z"
      />
      <path
        className="fill-drawing-shade"
        d="M19 52C48 44 80 46 100 62V166C80 152 48 150 19 158Z"
      />
      <path
        className="fill-drawing-shade"
        d="M181 52C152 44 120 46 100 62V166C120 152 152 150 181 158Z"
      />
      <path
        className="fill-none stroke-drawing-deep"
        strokeWidth="1"
        d="M19 154C48 146 80 148 100 162C120 148 152 146 181 154"
      />
      <path
        className="fill-foreground"
        d="M22 43C50 35 80 39 100 56V157C80 143 50 141 22 149Z"
      />
      <path
        className="fill-foreground"
        d="M178 43C150 35 120 39 100 56V157C120 143 150 141 178 149Z"
      />
      <path
        className="fill-drawing-shade"
        d="M100 56C93 50 87 46.5 80 44V145C88 148 94 152 100 157Z"
      />
      <path
        className="fill-drawing-shade"
        opacity=".6"
        d="M100 56C102 54 105 52 108 50.5V151C105 153 102 155 100 157Z"
      />
      <LeftPage />
      <RightPage />
      <RibbonBookmark />
    </>
  );
}

function PencilEraser() {
  return (
    <>
      <path className="fill-foreground" d="M85 20Q85 4 100 4T115 20V28H85Z" />
      <path className="fill-drawing-shade" d="M106 5.5Q115 8 115 20V28H106Z" />
      <path className="fill-drawing-shade" d="M83 26H117V48H83Z" />
      <path className="fill-foreground" d="M88 26H94V48H88Z" />
      <path
        className="fill-none stroke-drawing-deep"
        strokeWidth="1.4"
        d="M83 31.5H117M83 35H117M83 42.5H117"
      />
    </>
  );
}

function PencilTip() {
  return (
    <>
      <path
        className="fill-foreground"
        d="M84 148Q88.5 140 93 148Q100.5 139 108 148Q112 140 116 148L103.5 186H96.5Z"
      />
      <path
        className="fill-drawing-shade"
        d="M108 148Q112 140 116 148L103.5 186H100Z"
      />
      <path
        className="fill-drawing-deep"
        d="M94.9 181.5Q100 178.5 105.1 181.5L101.5 194Q100 197 98.5 194Z"
      />
    </>
  );
}

function Pencil() {
  return (
    <g transform="rotate(36 100 100)">
      <PencilEraser />
      <path className="fill-product" d="M84 48H116V148H84Z" />
      <path className="fill-drawing-light" d="M84 48H93V148H84Z" />
      <path className="fill-drawing-deep" d="M108 48H116V148H108Z" />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="2"
        d="M100.5 58V84"
      />
      <circle className="fill-foreground" cx="100.5" cy="91" r="1.8" />
      <PencilTip />
    </g>
  );
}

export const SKILLS_DRAWINGS = [OpenBook, Pencil] as const;
