import type { ReactNode } from "react";

const ink = "#1D1D1B";

const Frame = ({ accent, children }: { accent: string; children: ReactNode }) => (
  <svg className="doc-ill" viewBox="0 0 520 420" role="img" aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M118 56C188 16 334 26 404 106c70 80 52 190-28 240s-212 22-272-48S48 96 118 56Z" fill={accent} />
    <g stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);

const Spark = ({ x, y, s = 10, fill = ink }: { x: number; y: number; s?: number; fill?: string }) => {
  const k = s * 0.3;
  return (
    <path
      d={`M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z`}
      fill={fill}
      stroke="none"
    />
  );
};

const SCENES: Record<string, ReactNode> = {
  problem: (
    <Frame accent="#F3BC9F">
      <g transform="rotate(-3 250 210)">
        <rect x="168" y="66" width="152" height="284" rx="16" fill="#fff" />
        <path d="M190 108h94M190 136h70M190 164h94M190 192h58" />
        <path d="M252 66l-16 62 30 42-24 66 22 58-10 46" />
        <path d="M190 232h52M190 260h38M190 288h70M190 316h48" />
      </g>
      <circle cx="362" cy="306" r="42" fill="#fff" />
      <path d="M362 286v24" strokeWidth="4" />
      <circle cx="362" cy="326" r="3.4" fill={ink} stroke="none" />
      <circle cx="130" cy="132" r="28" fill="#fff" />
      <path d="M130 116v16l12 9" />
      <Spark x={420} y={96} s={13} />
      <Spark x={98} y={290} s={9} />
      <Spark x={402} y={192} s={8} />
    </Frame>
  ),
  solution: (
    <Frame accent="#C3DAF5">
      <rect x="96" y="92" width="236" height="190" rx="20" fill="#fff" />
      <path d="M96 132h236" />
      <circle cx="120" cy="112" r="4" fill={ink} stroke="none" />
      <circle cx="136" cy="112" r="4" fill={ink} stroke="none" />
      <circle cx="152" cy="112" r="4" fill={ink} stroke="none" />
      <path d="M124 164h110a16 16 0 0 1 16 16v24a16 16 0 0 1-16 16h-70l-24 22v-22a16 16 0 0 1-16-16v-24a16 16 0 0 1 0-16Z" fill="#F7F5EE" />
      <path d="M142 190h62M142 208h42" />
      <rect x="238" y="176" width="204" height="184" rx="20" fill="#fff" />
      <path d="M258 214l22-14 22 14v26c0 20-14 34-22 38-8-4-22-18-22-38Z" fill="#EEF4EA" />
      <path d="M270 230l8 8 16-16" />
      <path d="M330 216h80M330 242h60M330 268h72" />
      <Spark x={86} y={318} s={11} />
      <Spark x={462} y={120} s={12} />
      <Spark x={446} y={340} s={8} />
    </Frame>
  ),
  "why-now": (
    <Frame accent="#F3BC9F">
      <path d="M116 330c96 4 190-64 272-198" />
      <path d="M388 132l-22 2M388 132l-4 22" />
      <circle cx="252" cy="206" r="112" fill="#fff" />
      <circle cx="252" cy="206" r="4" fill={ink} stroke="none" />
      <path d="M252 124v20M252 268v20M170 206h20M314 206h20M194 148l14 14M296 250l14 14M310 148l-14 14M208 250l-14 14" />
      <path d="M252 206v-64" strokeWidth="4" />
      <path d="M252 206l44 28" strokeWidth="4" />
      <Spark x={96} y={112} s={11} />
      <Spark x={432} y={300} s={10} />
    </Frame>
  ),
  "judge-quickstart": (
    <Frame accent="#C3DAF5">
      <rect x="92" y="98" width="300" height="212" rx="20" fill="#fff" />
      <path d="M92 138h300" />
      <circle cx="116" cy="118" r="4" fill={ink} stroke="none" />
      <circle cx="132" cy="118" r="4" fill={ink} stroke="none" />
      <circle cx="148" cy="118" r="4" fill={ink} stroke="none" />
      <circle cx="242" cy="206" r="46" fill="#F3BC9F" />
      <path d="M230 184l34 22-34 22Z" fill={ink} stroke="none" />
      <path d="M330 290l36 12-14 8-6 16Z" fill="#fff" />
      <path d="M368 252c26 18 44 40 54 68" strokeDasharray="4 10" />
      <Spark x={430} y={140} s={12} />
      <Spark x={108} y={342} s={9} />
    </Frame>
  ),
  demo: (
    <Frame accent="#C3DAF5">
      <rect x="96" y="86" width="210" height="78" rx="26" fill={ink} stroke="none" />
      <path d="M128 116h128M128 138h84" stroke="#fff" />
      <rect x="178" y="182" width="232" height="102" rx="24" fill="#fff" />
      <path d="M204 216h150M204 240h112M204 262h132" />
      <path d="M196 284l-8 26 32-8" fill="#fff" />
      <circle cx="382" cy="322" r="46" fill="#fff" />
      <path d="M414 354l28 28" strokeWidth="6" />
      <path d="M360 322h44M368 338h28" />
      <path d="M180 344h130" strokeDasharray="3 12" />
      <Spark x={428} y={112} s={12} />
      <Spark x={90} y={252} s={9} />
    </Frame>
  ),
  market: (
    <Frame accent="#C4D8C9">
      <circle cx="252" cy="208" r="112" fill="#fff" />
      <ellipse cx="252" cy="208" rx="54" ry="112" />
      <path d="M140 208h224M160 152h184M160 264h184" />
      <path d="M216 118c44 18 72 48 72 90s-28 72-72 90" />
      <path d="M300 118c-22 20-36 52-36 90s14 70 36 90" />
      <path d="M392 124l-22 4M392 124l-4 22" />
      <path d="M356 92c-8-14-26-14-32 0-6 14 12 30 32 42 20-12 38-28 32-42-6-14-24-14-32 0Z" fill="#F3BC9F" />
      <Spark x={96} y={144} s={11} />
      <Spark x={430} y={296} s={10} />
    </Frame>
  ),
  traction: (
    <Frame accent="#F3BC9F">
      <path d="M118 320h300" />
      <rect x="146" y="238" width="56" height="82" rx="12" fill="#fff" />
      <rect x="234" y="188" width="56" height="132" rx="12" fill="#fff" />
      <rect x="322" y="122" width="56" height="198" rx="12" fill={ink} />
      <path d="M136 206c52-6 92-26 124-60 22-24 42-52 66-82" />
      <path d="M326 64l-8 22 22-4" />
      <circle cx="108" cy="124" r="34" fill="#fff" />
      <path d="M108 106a18 18 0 0 1 18 18" strokeWidth="4" />
      <path d="M108 124l10-8" />
      <Spark x={428} y={196} s={11} />
      <Spark x={98} y={322} s={8} />
    </Frame>
  ),
  competition: (
    <Frame accent="#C3DAF5">
      <path d="M100 330h240" />
      <path d="M104 330h70v-40h-70Z" fill="#fff" />
      <path d="M174 330h86v-64h-86Z" fill="#fff" />
      <path d="M260 330h70v-40h-70Z" fill="#fff" />
      <path d="M210 266v-44" />
      <path d="M178 122c0 46 12 74 32 88 20-14 32-42 32-88Z" fill="#fff" />
      <path d="M178 132h-26c0 30 14 46 32 48M242 132h26c0 30-14 46-32 48" />
      <path d="M210 210v22M190 232h40l6 34h-52Z" fill="#fff" />
      <path d="M210 154l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z" fill="#F3BC9F" stroke="none" />
      <Spark x={344} y={110} s={13} />
      <Spark x={116} y={180} s={9} />
    </Frame>
  ),
  advantage: (
    <Frame accent="#C4D8C9">
      <circle cx="260" cy="210" r="132" strokeDasharray="3 12" />
      <circle cx="260" cy="210" r="104" strokeDasharray="3 12" />
      <path d="M260 96l86 34v72c0 58-40 96-86 120-46-24-86-62-86-120v-72Z" fill="#fff" />
      <path d="M260 126l58 23v52c0 40-27 66-58 84-31-18-58-44-58-84v-52Z" />
      <path d="M238 210l16 16 30-34" strokeWidth="5" />
      <Spark x={100} y={110} s={12} />
      <Spark x={420} y={304} s={11} />
      <Spark x={424} y={118} s={9} />
    </Frame>
  ),
  gtm: (
    <Frame accent="#F3BC9F">
      <path d="M108 330h300l-24-40H132Z" fill="#fff" />
      <path d="M148 290v-104a14 14 0 0 1 14-14h208a14 14 0 0 1 14 14v104" fill="#fff" />
      <path d="M178 290v-86a8 8 0 0 1 8-8h168a8 8 0 0 1 8 8v86" />
      <g transform="rotate(38 300 214)">
        <path d="M300 150c22 18 32 44 32 74l-16 26h-32l-16-26c0-30 10-56 32-74Z" fill="#fff" />
        <circle cx="300" cy="212" r="14" fill="#C3DAF5" />
        <path d="M284 250l-20 26 22-6M316 250l20 26-22-6" fill="#fff" />
        <path d="M300 250v34" />
        <path d="M290 284c4 16 6 24 10 32 4-8 6-16 10-32" fill="#F3BC9F" />
      </g>
      <path d="M180 300c34 26 62 42 96 44" strokeDasharray="4 10" />
      <Spark x={430} y={112} s={12} />
      <Spark x={104} y={212} s={9} />
    </Frame>
  ),
  vision: (
    <Frame accent="#C3DAF5">
      <path d="M96 344c52-26 108-36 164-36 62 0 118 12 164 36" />
      <g transform="rotate(-26 262 210)">
        <rect x="170" y="186" width="200" height="60" rx="30" fill="#fff" />
        <rect x="350" y="176" width="52" height="80" rx="20" fill="#fff" />
        <rect x="142" y="200" width="34" height="32" rx="10" fill="#fff" />
        <path d="M204 202h118" />
      </g>
      <path d="M262 258v84M262 342l-52 34M262 342l52 34M262 300l52 30" />
      <circle cx="406" cy="110" r="30" fill="#fff" />
      <path d="M406 92a20 20 0 1 0 22 26 16 16 0 0 1-22-26Z" fill={ink} stroke="none" />
      <Spark x={362} y={72} s={10} />
      <Spark x={448} y={176} s={7} />
      <Spark x={128} y={112} s={11} />
    </Frame>
  ),
  overview: (
    <Frame accent="#C3DAF5">
      <rect x="156" y="104" width="270" height="162" rx="22" fill="#F5F6F1" />
      <path d="M184 144h142M184 172h98" />
      <rect x="132" y="146" width="270" height="162" rx="22" fill="#fff" />
      <circle cx="176" cy="190" r="10" />
      <path d="M156 214c4-12 14-18 20-18s16 6 20 18" />
      <path d="M214 184h120M214 206h84" />
      <path d="M214 242l8 9 16-18" />
      <path d="M246 234h96M246 254h64" />
      <Spark x={108} y={112} s={11} />
      <Spark x={440} y={132} s={11} />
      <Spark x={118} y={336} s={8} />
    </Frame>
  ),
  architecture: (
    <Frame accent="#C4D8C9">
      <path d="M260 218L148 124M260 218l108-92M260 218l-108 96M260 218l112 92" strokeDasharray="4 10" />
      <rect x="216" y="170" width="88" height="88" rx="24" fill="#fff" />
      <circle cx="260" cy="214" r="14" fill="#F3BC9F" />
      <rect x="92" y="78" width="96" height="76" rx="20" fill="#fff" />
      <circle cx="116" cy="106" r="6" fill={ink} stroke="none" />
      <path d="M132 106h36M112 130h56" />
      <rect x="332" y="78" width="96" height="76" rx="20" fill="#fff" />
      <circle cx="356" cy="106" r="6" fill={ink} stroke="none" />
      <path d="M372 106h36M352 130h56" />
      <rect x="96" y="284" width="96" height="76" rx="20" fill="#fff" />
      <circle cx="120" cy="312" r="6" fill={ink} stroke="none" />
      <path d="M136 312h36M116 336h56" />
      <rect x="332" y="284" width="96" height="76" rx="20" fill="#fff" />
      <circle cx="356" cy="312" r="6" fill={ink} stroke="none" />
      <path d="M372 312h36M352 336h56" />
      <Spark x={448} y={208} s={10} />
      <Spark x={72} y={214} s={9} />
    </Frame>
  ),
  "data-flow": (
    <Frame accent="#F3BC9F">
      <rect x="72" y="150" width="108" height="120" rx="22" fill="#fff" />
      <path d="M96 182h60M96 206h42M96 230h54" />
      <path d="M188 210h40M218 200l12 10-12 10" />
      <rect x="236" y="140" width="112" height="140" rx="22" fill="#fff" />
      <circle cx="292" cy="196" r="22" fill="#C3DAF5" />
      <circle cx="292" cy="196" r="7" fill={ink} stroke="none" />
      <path d="M258 244h68" />
      <path d="M354 210h32M376 200l12 10-12 10" />
      <rect x="396" y="150" width="92" height="120" rx="22" fill="#fff" />
      <path d="M420 210l16 16 26-30" strokeWidth="5" />
      <path d="M292 286v38M190 314h204" />
      <path d="M180 304l-12 10 12 10" />
      <Spark x={108} y={104} s={11} />
      <Spark x={444} y={110} s={10} />
      <Spark x={118} y={332} s={8} />
    </Frame>
  ),
  features: (
    <Frame accent="#C3DAF5">
      <rect x="152" y="84" width="216" height="282" rx="22" fill="#fff" />
      <rect x="210" y="66" width="100" height="34" rx="14" fill="#fff" />
      <path d="M188 158l10 12 20-22" />
      <path d="M236 150h96M236 168h64" />
      <path d="M188 222l10 12 20-22" />
      <path d="M236 214h96M236 232h72" />
      <path d="M188 286l10 12 20-22" />
      <path d="M236 278h92M236 296h56" />
      <circle cx="390" cy="308" r="36" fill="#F3BC9F" />
      <path d="M374 308l12 12 20-22" strokeWidth="4" />
      <Spark x={108} y={128} s={12} />
      <Spark x={442} y={112} s={9} />
      <Spark x={100} y={320} s={8} />
    </Frame>
  ),
  "tech-stack": (
    <Frame accent="#E8DFA9">
      <path d="M140 152l120-52 120 52-120 52Z" fill="#fff" />
      <path d="M140 152v40l120 52 120-52v-40" fill="#fff" />
      <path d="M170 226l90-38 90 38-90 38Z" fill="#fff" />
      <path d="M170 226v36l90 38 90-38v-36" fill="#fff" />
      <path d="M200 292l60-26 60 26-60 26Z" fill="#fff" />
      <path d="M200 292v30l60 26 60-26v-30" fill="#fff" />
      <path d="M260 100v52M230 266v26" />
      <Spark x={102} y={112} s={11} />
      <Spark x={438} y={320} s={10} />
    </Frame>
  ),
  "api-docs": (
    <Frame accent="#F3BC9F">
      <rect x="92" y="96" width="292" height="216" rx="20" fill="#fff" />
      <path d="M92 136h292" />
      <circle cx="116" cy="116" r="4" fill={ink} stroke="none" />
      <circle cx="132" cy="116" r="4" fill={ink} stroke="none" />
      <circle cx="148" cy="116" r="4" fill={ink} stroke="none" />
      <path d="M122 176h48M184 176h84M122 204h64M200 204h62M122 232h40" />
      <path d="M150 260h112" stroke="#2F6B55" />
      <path d="M150 284h70" />
      <path d="M396 190h36v48h-36Z" fill="#fff" />
      <path d="M432 202h16M432 226h16" />
      <path d="M396 214h-38c-14 0-22 12-22 26" />
      <Spark x={452} y={112} s={11} />
      <Spark x={84} y={292} s={9} />
    </Frame>
  ),
  "data-layer": (
    <Frame accent="#C4D8C9">
      <path d="M154 124c0-20 54-36 106-36s106 16 106 36v150c0 20-54 36-106 36s-106-16-106-36Z" fill="#fff" />
      <ellipse cx="260" cy="124" rx="106" ry="36" fill="#fff" />
      <path d="M154 176c0 20 54 36 106 36s106-16 106-36M154 228c0 20 54 36 106 36s106-16 106-36" />
      <rect x="300" y="232" width="128" height="112" rx="22" fill="#fff" />
      <path d="M334 262v-18a30 30 0 0 1 60 0v18" />
      <rect x="320" y="262" width="88" height="66" rx="14" fill="#F3BC9F" />
      <circle cx="364" cy="290" r="8" fill={ink} stroke="none" />
      <path d="M364 296v16" />
      <Spark x={98} y={112} s={11} />
      <Spark x={430} y={112} s={10} />
      <Spark x={106} y={332} s={8} />
    </Frame>
  ),
  "ai-layer": (
    <Frame accent="#C3DAF5">
      <path d="M128 128l96 60M218 112l10 76M128 240l100-48M220 296l8-70M322 122l-140 66M326 206l-92 20M214 132l104 64M224 288l94-58" strokeDasharray="3 9" />
      <circle cx="128" cy="128" r="20" fill="#fff" />
      <circle cx="218" cy="112" r="20" fill="#fff" />
      <circle cx="128" cy="240" r="20" fill="#fff" />
      <circle cx="220" cy="296" r="20" fill="#fff" />
      <circle cx="322" cy="122" r="20" fill="#fff" />
      <circle cx="326" cy="206" r="20" fill="#fff" />
      <circle cx="215" cy="224" r="24" fill="#F3BC9F" />
      <rect x="332" y="238" width="118" height="118" rx="18" fill="#fff" />
      <path d="M356 270h70M356 296h48M356 322h60" />
      <circle cx="418" cy="336" r="34" fill="#fff" />
      <path d="M442 360l18 18" strokeWidth="5" />
      <Spark x={104} y={328} s={9} />
      <Spark x={452} y={104} s={11} />
    </Frame>
  ),
  roadmap: (
    <Frame accent="#C4D8C9">
      <path d="M110 344c70-8 108-44 96-88-10-40 4-76 58-92 40-12 66-38 70-76" strokeDasharray="6 12" strokeWidth="4" />
      <circle cx="122" cy="340" r="14" fill="#fff" />
      <circle cx="214" cy="256" r="14" fill="#F3BC9F" />
      <circle cx="274" cy="172" r="14" fill="#fff" />
      <path d="M354 100v-40" />
      <path d="M354 60l54 16-54 18Z" fill="#fff" />
      <circle cx="128" cy="118" r="32" fill="#fff" />
      <path d="M128 98l10 22-10 22-10-22Z" fill="#F3BC9F" />
      <Spark x={430} y={176} s={11} />
      <Spark x={98} y={252} s={8} />
    </Frame>
  ),
  performance: (
    <Frame accent="#F3BC9F">
      <path d="M152 292a120 120 0 0 1 240 0" fill="#fff" />
      <path d="M190 288a82 82 0 0 1 164 0" />
      <path d="M274 288l48-62" strokeWidth="5" />
      <circle cx="274" cy="288" r="12" fill={ink} stroke="none" />
      <path d="M196 250l16 12M240 214l6 20M308 214l-6 20M352 250l-16 12" />
      <path d="M382 140l-18 42h26l-14 44" fill="#E8DFA9" />
      <path d="M130 330h288" />
      <Spark x={112} y={132} s={11} />
      <Spark x={432} y={244} s={10} />
      <Spark x={104} y={318} s={8} />
    </Frame>
  ),
  security: (
    <Frame accent="#C3DAF5">
      <circle cx="260" cy="216" r="134" strokeDasharray="3 12" />
      <path d="M222 244v-42a38 38 0 0 1 76 0v42" />
      <rect x="186" y="240" width="148" height="112" rx="24" fill="#fff" />
      <circle cx="260" cy="284" r="14" fill="#F3BC9F" />
      <path d="M260 296v22" />
      <path d="M230 158a56 56 0 0 1 60 0" strokeDasharray="3 10" />
      <Spark x={104} y={108} s={12} />
      <Spark x={424} y={138} s={10} />
      <Spark x={430} y={338} s={9} />
    </Frame>
  ),
  analytics: (
    <Frame accent="#C4D8C9">
      <rect x="98" y="108" width="286" height="200" rx="20" fill="#fff" />
      <path d="M98 148h286" />
      <circle cx="122" cy="128" r="4" fill={ink} stroke="none" />
      <circle cx="138" cy="128" r="4" fill={ink} stroke="none" />
      <circle cx="154" cy="128" r="4" fill={ink} stroke="none" />
      <path d="M136 272h44v-52h-44ZM204 272h44v-88h-44ZM272 272h44v-126h-44Z" fill="#F7F5EE" />
      <path d="M148 246l50-44 40 26 62-60" stroke="#2F6B55" strokeWidth="4" />
      <path d="M300 168l-4 14 14-2" />
      <circle cx="402" cy="278" r="40" fill="#fff" />
      <path d="M402 278V250M402 278l20 12" strokeWidth="4" />
      <Spark x={422} y={114} s={11} />
      <Spark x={84} y={250} s={9} />
    </Frame>
  ),
  changelog: (
    <Frame accent="#E8DFA9">
      <circle cx="242" cy="196" r="98" fill="#fff" />
      <circle cx="242" cy="196" r="4" fill={ink} stroke="none" />
      <path d="M242 196v-52M242 196l38 24" strokeWidth="4" />
      <path d="M164 264a106 106 0 1 1 156 0" />
      <path d="M166 244l-4 24 24-4" />
      <path d="M352 122l62-26 18 44-62 26Z" fill="#fff" />
      <circle cx="374" cy="128" r="7" fill="#F3BC9F" stroke="none" />
      <path d="M398 180v36" />
      <Spark x={94} y={116} s={11} />
      <Spark x={436} y={270} s={9} />
    </Frame>
  ),
};

const NO_ART_IDS = new Set(["team", "business-model", "contributors", "top"]);

export const hasDocIllustration = (id?: string) => Boolean(id && !NO_ART_IDS.has(id) && SCENES[id]);

export default function DocIllustration({ id }: { id: string }) {
  const scene = SCENES[id];
  if (!scene) return null;
  return <>{scene}</>;
}
