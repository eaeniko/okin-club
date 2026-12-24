const QUESTION_BUBBLE =
  "M36 26H164Q184 26 184 46V108Q184 128 164 128H92L62 156Q56 161 56 153V128H36Q16 128 16 108V46Q16 26 36 26Z";
const ANSWER_BUBBLE =
  "M118 122H178Q192 122 192 136V154Q192 168 178 168H174V180Q174 185 170 182L154 168H118Q104 168 104 154V136Q104 122 118 122Z";

function Question() {
  return (
    <>
      <path
        className="fill-product-deep"
        transform="translate(6 7)"
        d={QUESTION_BUBBLE}
      />
      <path className="fill-product" d={QUESTION_BUBBLE} />
      <path
        className="fill-none stroke-product-light"
        strokeWidth="2.2"
        d="M24 60V47Q24 34 37 34H112M122 34H128"
      />
      <circle className="fill-foreground" cx="47" cy="63" r="15" />
      <path className="fill-drawing-shade" d="M47 48A15 15 0 0 1 47 78Z" />
      <path
        className="fill-none stroke-drawing-ink"
        strokeWidth="3.6"
        d="M42 60V66M52 60V66"
      />
      <path
        className="fill-none stroke-foreground"
        strokeWidth="5"
        d="M74 57H112"
      />
      <path
        className="fill-none stroke-product-light"
        strokeWidth="2.6"
        d="M74 69H98M120 57H128M34 92H164M34 102H158M34 112H92"
      />
    </>
  );
}

function Answer() {
  return (
    <>
      <path
        className="fill-product-deep"
        transform="translate(4 5)"
        d={ANSWER_BUBBLE}
      />
      <path className="fill-foreground" d={ANSWER_BUBBLE} />
      <path
        className="fill-product"
        d="M128 158c-10-6.5-14-11-14-16.5a7.3 7.3 0 0 1 14-3a7.3 7.3 0 0 1 14 3c0 5.5-4 10-14 16.5Z"
      />
      <path
        className="fill-none stroke-drawing-line"
        strokeWidth="2.6"
        d="M152 140H180M152 149H170"
      />
    </>
  );
}

function SpeechBubbles() {
  return (
    <>
      <Question />
      <Answer />
    </>
  );
}

function ThankYouCard() {
  return (
    <g transform="rotate(-3 100 90)">
      <path
        className="fill-foreground"
        d="M42 24Q42 18 48 18H152Q158 18 158 24V140H42Z"
      />
      <path
        className="fill-drawing-shade"
        d="M146 18H152Q158 18 158 24V140H146Z"
      />
      <path
        className="fill-product"
        d="M100 73c-17-11-24-19-24-28a12.5 12.5 0 0 1 24-5a12.5 12.5 0 0 1 24 5c0 9-7 17-24 28Z"
      />
      <path className="fill-product-light" d="M80 44a8 8 0 0 1 9-10" />
      <path
        className="fill-none stroke-drawing-line"
        strokeWidth="2.2"
        d="M58 86H140M58 95H134M58 104H118"
      />
    </g>
  );
}

function EnvelopeFront() {
  return (
    <>
      <path
        className="fill-product"
        d="M18 86L100 144L182 86V172Q182 180 174 180H26Q18 180 18 172Z"
      />
      <path
        className="fill-product-deep"
        d="M182 86V172Q182 176 179 178.5L118 131Z"
      />
      <path
        className="fill-product-light"
        opacity=".45"
        d="M18 86V172Q18 176 21 178.5L82 131Z"
      />
      <path
        className="fill-product"
        d="M21 178.5L90 124Q100 116 110 124L179 178.5Q177 180 174 180H26Q23 180 21 178.5Z"
      />
      <path
        className="fill-none stroke-product-light"
        strokeWidth="2"
        d="M24 176L90 124Q100 116 110 124L176 176"
      />
    </>
  );
}

function Letter() {
  return (
    <>
      <path
        className="fill-product-deep"
        d="M20 86L90 32Q100 25 110 32L180 86Z"
      />
      <ThankYouCard />
      <EnvelopeFront />
    </>
  );
}

export const FORUM_DRAWINGS = [SpeechBubbles, Letter] as const;
