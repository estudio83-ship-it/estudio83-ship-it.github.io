/* LATTE WORLD · ilustraciones v2
   Estilo: contorno oscuro grueso, color plano pastel con volumen (sombra interna abajo-derecha, brillo arriba-izquierda),
   texturas de material (madera, tela, mimbre, cartón, heno) y muchos detalles chiquitos. Todo dibujado a mano en SVG. */
const {ART,FOODART,svgOf,WINDOW,ICONS,DEFS}=(()=>{
const O = "#4a3540";
const V = ' filter="url(#v)"';
const P = (d, f, w = 3, fx = 1) => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${fx && f !== "none" && w ? V : ""}/>`;
const R = (x, y, w, h, f, rx = 4, sw = 3, fx = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${O}" stroke-width="${sw}"${fx && sw ? V : ""}/>`;
const E = (cx, cy, rx, ry, f, sw = 3, fx = 1) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${O}" stroke-width="${sw}"${fx && sw ? V : ""}/>`;
const C = (cx, cy, r, f, sw = 3, fx = 1) => E(cx, cy, r, r, f, sw, fx);
const L = (d, w = 2.5, c = O, op = (c === O && w <= 2.5) ? .38 : 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const H = (d, w = 3.5) => L(d, w, "#fff", .75);                 // brillo
const D = (d, c = "#fff", w = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="4 3" stroke-linecap="round" opacity=".85"/>`; // costura
const SH = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${Math.max(4, rx * .13)}" fill="#2b202530"/>`;
const SP = (x, y, s = 1) => `<path d="M${x} ${y - 5 * s}Q${x} ${y} ${x + 5 * s} ${y}Q${x} ${y} ${x} ${y + 5 * s}Q${x} ${y} ${x - 5 * s} ${y}Q${x} ${y} ${x} ${y - 5 * s}Z" fill="#fff"/>`; // destello
const SCREW = (x, y) => C(x, y, 2.2, "#c9ced6", 1.5, 0);
/* veta de madera dentro de un rectángulo */
const GRAIN = (x, y, w, h, c = "#8a5a3466") => { let s = ""; for (let i = 1; i < 4; i++) { const yy = y + h * i / 4; s += L(`M${x + 6} ${yy}Q${x + w * .3} ${yy - 3} ${x + w * .5} ${yy}T${x + w - 6} ${yy}`, 1.6, c); } s += `<ellipse cx="${x + w * .7}" cy="${y + h * .45}" rx="5" ry="2.4" fill="none" stroke="${c}" stroke-width="1.5"/>`; return s; };
/* mueble en 3/4: tapa en trapecio + frente + lateral */
const BOX = (x, y, w, h, t, f, top, side) => P(`M${x} ${y}L${x + t} ${y - t}H${x + w - t}L${x + w} ${y}Z`, top) + R(x, y, w, h, f, 4) + (side ? P(`M${x + w} ${y}L${x + w + t * .6} ${y - t * .6}V${y + h - t * .6}L${x + w} ${y + h}Z`, side) : "");
const KNOB = (x, y) => C(x, y, 3.5, "#f3e3c8", 2.5) + `<circle cx="${x - 1}" cy="${y - 1}" r="1.2" fill="#fff"/>`;
const HANDLE = (x, y, w) => R(x, y, w, 5, "#e9edf2", 2.5, 2.5) + L(`M${x + 2} ${y + 1.5}H${x + w - 4}`, 1.5, "#fff");
const LEAF = (x, y, a, s = 1, c = "#6fc95c") => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P("M0 0Q-10 -14 0 -30Q10 -14 0 0Z", c, 2.5)}${L("M0 -3V-26", 1.5, "#3f8a3a")}</g>`;
const BOOK = (x, y, w, h, c, a = 0) => `<g transform="rotate(${a} ${x + w / 2} ${y + h})">${R(x, y, w, h, c, 2, 2.5)}${L(`M${x + 2} ${y + 5}H${x + w - 2}M${x + 2} ${y + h - 6}H${x + w - 2}`, 1.6, "#fff")}</g>`;

/* ---------- DEFS (filtro de volumen + texturas) ---------- */
const DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<filter id="v" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
 <feMorphology in="SourceAlpha" operator="erode" radius="1.4" result="in"/>
 <feOffset in="in" dx="-6" dy="-7" result="o1"/><feComposite in="in" in2="o1" operator="out" result="e1"/><feGaussianBlur in="e1" stdDeviation=".5" result="b1"/>
 <feColorMatrix in="SourceGraphic" type="matrix" values=".8 0 0 0 0  0 .76 0 0 0  0 0 .8 0 0  0 0 0 1 0" result="dark"/>
 <feComposite in="dark" in2="b1" operator="in" result="sh"/>
 <feOffset in="in" dx="2.2" dy="2.6" result="o2"/><feComposite in="in" in2="o2" operator="out" result="e2"/><feGaussianBlur in="e2" stdDeviation=".35" result="b2"/>
 <feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b2" operator="in" result="hl"/>
 <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="sh"/><feMergeNode in="hl"/></feMerge>
</filter>
<pattern id="wood" width="60" height="18" patternUnits="userSpaceOnUse"><rect width="60" height="18" fill="#d6a574"/><path d="M0 6Q15 3 30 6T60 6M0 13Q20 11 34 14T60 12" fill="none" stroke="#b8845299" stroke-width="1.5"/><ellipse cx="44" cy="9" rx="4" ry="1.6" fill="none" stroke="#b8845299" stroke-width="1.2"/></pattern>
<pattern id="woodL" width="60" height="18" patternUnits="userSpaceOnUse"><rect width="60" height="18" fill="#ecd3b0"/><path d="M0 6Q15 3 30 6T60 6M0 13Q20 11 34 14T60 12" fill="none" stroke="#cfae8599" stroke-width="1.4"/></pattern>
<pattern id="woodD" width="60" height="18" patternUnits="userSpaceOnUse"><rect width="60" height="18" fill="#a8703f"/><path d="M0 6Q15 3 30 6T60 6M0 13Q20 11 34 14T60 12" fill="none" stroke="#7a4a2699" stroke-width="1.5"/></pattern>
<pattern id="wicker" width="12" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="#c99a63"/><path d="M0 2.5Q3 0 6 2.5T12 2.5M0 7.5Q3 5 6 7.5T12 7.5" fill="none" stroke="#8f6436" stroke-width="1.6"/><path d="M6 0V10" stroke="#e3bb86" stroke-width="1.4"/></pattern>
<pattern id="card" width="8" height="40" patternUnits="userSpaceOnUse"><rect width="8" height="40" fill="#d9a66b"/><path d="M4 0V40" stroke="#c79358" stroke-width="1.2"/></pattern>
<pattern id="hay" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#f2cf6e"/><path d="M0 4Q8 1 14 6M6 12Q14 8 24 11M2 9L10 7M14 14L22 12" fill="none" stroke="#c9a03a" stroke-width="1.4"/></pattern>
<pattern id="fleeceP" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#ffc2da"/><circle cx="3.5" cy="3.5" r="2" fill="#fff" opacity=".8"/><circle cx="10.5" cy="10.5" r="2" fill="#fff" opacity=".8"/></pattern>
<pattern id="fleeceB" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#b9a6ef"/><path d="M8 3l1.3 2.7 3 .4-2.2 2 .6 3L8 9.6 5.3 11l.6-3-2.2-2 3-.4z" fill="#fff6c4"/></pattern>
<pattern id="check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><rect width="8" height="8" fill="#ffd3e4"/><rect x="8" y="8" width="8" height="8" fill="#ffd3e4"/></pattern>
<pattern id="stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><rect width="14" height="14" fill="#ffb3cf"/><rect width="7" height="14" fill="#ff8fb8"/></pattern>
<pattern id="knit" width="10" height="8" patternUnits="userSpaceOnUse"><rect width="10" height="8" fill="#8fbcff"/><path d="M0 0L5 6L10 0" fill="none" stroke="#6f9ee6" stroke-width="1.6"/></pattern>
<pattern id="tile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#f2f6fa"/><path d="M0 0H20V20" fill="none" stroke="#dbe2ea" stroke-width="1.5"/></pattern>
<pattern id="roof" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#ef8a7a"/><path d="M0 12Q4.5 4 9 12Q13.5 4 18 12" fill="#e2705f" stroke="#b9503f" stroke-width="1.3"/></pattern>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3f6ff"/><stop offset="1" stop-color="#9fd8f7"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe2ff"/><stop offset="1" stop-color="#4fb4f0"/></linearGradient>
<linearGradient id="screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset="1" stop-color="#d6f2ff"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff6b0"/><stop offset="1" stop-color="#fff6b000"/></radialGradient>
</defs></svg>`;

const ART = {
 /* ================= CASITAS ================= */
 "🏠": [140, 130,
  SH(70, 126, 66) +
  P("M18 60L70 18L122 60V122H18Z", "url(#woodL)") +
  L("M18 78H122M18 96H122M18 114H122", 2, "#c7a27a") + L("M40 60V78M66 78V96M92 60V78M50 96V114M96 96V114M30 114V122M80 114V122", 1.6, "#c7a27a") +
  P("M6 66L70 6L134 66L124 74L70 26L16 74Z", "url(#roof)") + L("M70 6L70 26", 2) +
  R(98, 22, 14, 26, "#e9b48f", 2) + R(95, 18, 20, 7, "#c98b62", 2) + `<path d="M104 14q-4-6 2-10q6-4 2-8" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>` +
  P("M48 122V90Q70 62 92 90V122Z", "url(#woodD)") + L("M70 74V122", 2) + KNOB(80, 104) +
  P("M46 122H94V127H46Z", "#c7a27a", 2.5) +
  R(100, 76, 18, 18, "url(#glass)", 3) + L("M109 76V94M100 85H118", 2) + P("M98 94H120V99H98Z", "#ff9fbf", 2) +
  `<g>${C(102, 100, 3, "#ff6f9e", 1.5, 0)}${C(110, 100, 3, "#ffd23e", 1.5, 0)}${C(118, 100, 3, "#ff6f9e", 1.5, 0)}</g>` +
  R(54, 36, 32, 14, "#fff3dc", 3, 2.5) + `<text x="70" y="47" font-size="10" font-weight="900" text-anchor="middle" fill="${O}" font-family="Arial Rounded MT Bold,Arial">LATTE</text>` +
  LEAF(22, 122, -30, .7) + LEAF(28, 122, 10, .8, "#8fdc74") + LEAF(124, 122, 20, .7) + H("M24 72V116")],

 "📦": [130, 104,
  SH(65, 100, 60) +
  P("M10 40L-2 20L48 14L60 40Z", "url(#card)") + P("M120 40L132 20L82 14L70 40Z", "url(#card)") +
  P("M18 40L34 26H96L112 40Z", "#8a5a34") +
  R(10, 40, 110, 58, "url(#card)", 3) +
  P("M48 40H82V60H48Z", "#e9c79c", 2) + L("M52 46H78M52 52H72", 1.5, "#a67642") +
  `<g transform="translate(22 66)">${P("M0 0h14v12H0z", "none", 2)}${L("M7 0V12M3 4l4-4 4 4", 1.8)}</g>` +
  `<text x="84" y="84" font-size="9" font-weight="900" fill="#8a5a34" font-family="Arial">FRÁGIL</text>` +
  P("M64 66l3 6h6l-5 4 2 6-6-4-6 4 2-6-5-4h6z", "#ff8fb8", 2) +
  H("M18 48V90") + L("M10 52H120", 1.2, "#b98450")],

 "⛺": [140, 112,
  SH(70, 108, 66) +
  P("M6 104Q10 12 70 8Q130 12 134 104Z", "url(#fleeceP)") +
  L("M70 8Q50 50 40 104M70 8Q90 50 100 104", 2, "#e36f9c") + D("M70 12Q52 52 44 102") + D("M70 12Q88 52 96 102") +
  P("M44 104Q46 60 70 58Q94 60 96 104Z", "#5a3346") + P("M44 104Q46 60 70 58Q58 76 56 104Z", "#ffd3e4") +
  C(70, 8, 6, "#ffd23e", 2.5) +
  E(70, 104, 64, 6, "#ffb3cf", 3) + D("M14 104H126", "#fff") + H("M22 80Q24 38 52 20")],

 "🏰": [150, 150,
  SH(75, 146, 70) +
  R(10, 46, 36, 96, "url(#woodL)", 3) + R(104, 46, 36, 96, "url(#woodL)", 3) +
  R(36, 72, 78, 70, "#f6e2c2", 3) + L("M36 90H114M36 108H114M36 126H114M56 72V90M86 72V90M46 90V108M76 90V108M104 90V108M60 108V126M92 108V126", 1.4, "#d8bb92") +
  P("M36 72V60H50V72M60 72V60H74V72M84 72V60H98V72M100 72V60H114V72", "#f6e2c2") +
  P("M4 48L28 6L52 48Z", "#9cc1f5") + P("M98 48L122 6L146 48Z", "#9cc1f5") + L("M16 30L40 30M110 30L134 30", 1.5, "#6f95d6") +
  L("M28 6V-10M122 6V-10") + P("M28 -10L46 -4L28 2Z", "#ff7a9a", 2) + P("M122 -10L140 -4L122 2Z", "#ffd23e", 2) +
  R(20, 66, 16, 22, "#3e2a52", 8) + R(114, 66, 16, 22, "#3e2a52", 8) + C(24, 72, 1.5, "#fff6c4", 0, 0) + C(118, 70, 1.5, "#fff6c4", 0, 0) +
  P("M56 142V110Q75 90 94 110V142Z", "url(#woodD)") + L("M62 112V142M70 104V142M80 104V142M88 112V142", 1.4, "#6e4423") + KNOB(86, 126) +
  P("M60 50q6-8 14-2", "none") + `<g>${C(75, 56, 7, "#ffd23e", 2.5)}${L("M75 52V60M71 56H79", 1.5)}</g>` +
  H("M16 54V134")],

 "🛖": [140, 110,
  SH(70, 106, 66) +
  P("M6 104Q4 20 70 10Q136 20 134 104Z", "url(#hay)") +
  L("M12 80Q70 66 128 80M8 56Q70 40 132 56M20 32Q70 18 120 32", 3, "#c9a03a") +
  L("M30 22Q26 10 34 6M96 18Q102 8 98 2M60 12Q58 2 64 -2", 2.5, "#c9a03a") +
  P("M44 104Q46 62 70 60Q94 62 96 104Z", "#5a3a24") +
  P("M44 104Q46 62 70 60L66 104Z", "#7a5236", 0) +
  E(70, 104, 64, 6, "#e6bd57", 3) + H("M20 86Q16 48 40 28")],

 "🍄": [140, 140,
  SH(70, 136, 60) +
  P("M34 74H106V132H34Z", "#fff3dc") + L("M34 92H106M34 112H106", 1.4, "#e6d3b0") +
  P("M54 132V102Q70 86 86 102V132Z", "url(#woodD)") + KNOB(80, 118) +
  C(96, 98, 8, "url(#glass)") + L("M96 90V106M88 98H104", 1.6) +
  P("M38 132l6-10 6 10z", "#8fdc74", 2) + P("M100 132l5-8 5 8z", "#8fdc74", 2) +
  P("M4 80Q4 8 70 6Q136 8 136 80Q70 94 4 80Z", "#ef5b5b") +
  P("M12 76Q70 88 128 76Q70 98 12 76Z", "#c94444", 2) +
  `<g>${C(34, 42, 11, "#fff", 2.5)}${C(78, 24, 9, "#fff", 2.5)}${C(108, 54, 10, "#fff", 2.5)}${C(60, 60, 7, "#fff", 2.5)}${C(110, 26, 5, "#fff", 2.5)}</g>` +
  H("M18 56Q22 28 46 16") + SP(124, 40)],

 /* ================= CAMAS ================= */
 "🛏️": [140, 80,
  SH(70, 76, 66) +
  E(70, 50, 66, 24, "url(#fleeceB)") +
  E(70, 46, 52, 15, "#f2ecff") + D("M24 46Q70 72 116 46", "#fff") +
  P("M22 44Q24 26 48 28Q60 36 46 46Z", "#fff") + D("M28 34Q38 30 46 36", "#c9b8f2") +
  P("M92 34q14-8 22 4q-12 6-22-4z", "#ffd3e4", 2.5) +
  E(70, 74, 54, 4, "#9a86d6", 0) + H("M12 52Q18 66 42 70")],

 "🧺": [140, 94,
  SH(70, 90, 64) +
  P("M8 40H132L118 86H22Z", "url(#wicker)") + P("M6 36H134V44H6Z", "#b07e48", 3) + L("M10 40H130", 1.6, "#e3bb86") +
  P("M8 38Q30 16 64 30Q96 14 132 38Q96 50 64 42Q30 50 8 38Z", "url(#check)") +
  P("M100 30q10-16 24-6q-10 10-24 6z", "#fff", 2.5) +
  L("M30 36Q70 -20 110 36", 6, O) + L("M30 36Q70 -20 110 36", 3, "#c99a63") +
  P("M58 6l-6-6 6-4 6 4 6-4 6 4-6 6z", "#ff6f9e", 2.5) + H("M18 50L26 80")],

 "☁️": [140, 84,
  SH(70, 80, 64) +
  P("M16 74Q-2 56 20 42Q18 18 46 24Q56 4 80 14Q104 4 114 28Q138 30 128 54Q138 72 116 76Z", "#fff") +
  P("M16 74Q30 82 70 80Q110 82 116 76Q100 68 70 70Q36 68 16 74Z", "#e6ecf7", 2) +
  D("M22 66Q70 74 118 66", "#c7d3ea") +
  L("M44 50Q50 57 56 50M84 50Q90 57 96 50", 2.5) + E(38, 60, 7, 3.5, "#ffb6c8", 0, 0) + E(102, 60, 7, 3.5, "#ffb6c8", 0, 0) +
  P("M66 58q4 4 8 0", "none", 2.5) + H("M26 42Q32 30 44 30") + SP(118, 20)],

 "🌙": [150, 130,
  SH(75, 126, 70) +
  R(10, 6, 10, 120, "url(#woodD)", 3) + R(130, 6, 10, 120, "url(#woodD)", 3) + R(4, 118, 22, 8, "#8f5a2e", 3) + R(124, 118, 22, 8, "#8f5a2e", 3) +
  L("M15 12L38 58M135 12L112 58", 2.5) + C(15, 12, 3, "#c9ced6", 2) + C(135, 12, 3, "#c9ced6", 2) +
  P("M32 58Q75 112 118 58Q75 74 32 58Z", "url(#fleeceB)") + P("M32 58Q75 74 118 58Q75 64 32 58Z", "#f2ecff", 2) +
  D("M40 66Q75 100 110 66") +
  P("M60 72q10 14 30 0", "#ffc2da", 2.5) + H("M16 20V110", 2.5)],

 /* ================= COMEDOR ================= */
 "🌾": [120, 110,
  SH(60, 106, 56) +
  `<g>${L("M26 58Q14 24 24 6M42 56Q36 18 48 2M58 56Q60 14 72 4M74 58Q86 24 98 12M34 58Q22 34 10 26M66 56Q74 30 88 30M50 58Q52 30 44 18", 4, O)}${L("M26 58Q14 24 24 6M42 56Q36 18 48 2M58 56Q60 14 72 4M74 58Q86 24 98 12M34 58Q22 34 10 26M66 56Q74 30 88 30M50 58Q52 30 44 18", 2.2, "#ecc552")}</g>` +
  R(10, 54, 100, 46, "url(#wood)", 5) + L("M30 54V100M50 54V100M70 54V100M90 54V100", 3) + L("M30 54V100M50 54V100M70 54V100M90 54V100", 1, "#ecd3b0") +
  R(4, 96, 112, 9, "url(#woodD)", 3) + SCREW(16, 60) + SCREW(104, 60) +
  R(40, 70, 40, 14, "#fff3dc", 3, 2.5) + `<text x="60" y="81" font-size="9" font-weight="900" text-anchor="middle" fill="${O}" font-family="Arial">HENO</text>` + H("M16 62V92")],

 "🥣": [110, 70,
  SH(55, 66, 50) +
  P("M8 28Q12 64 55 64Q98 64 102 28Z", "#ff9fb8") + E(55, 28, 47, 12, "#ffe1ea") +
  L("M20 44Q55 54 90 44", 1.6, "#fff") + `<g fill="#fff">${C(30, 46, 3, "#fff", 0, 0)}${C(55, 52, 3, "#fff", 0, 0)}${C(80, 46, 3, "#fff", 0, 0)}</g>` +
  E(36, 24, 11, 7, "#7cc96a", 2.5) + L("M30 24Q36 20 42 24", 1.4, "#3f8a3a") + P("M56 16l13-4 8 11-11 4z", "#ff8a3d", 2.5) + L("M60 16l3 5M66 14l3 5", 1.4) + E(78, 26, 9, 6, "#9be37a", 2.5) + C(48, 28, 4, "#ffd23e", 2) +
  `<text x="55" y="58" font-size="8" font-weight="900" text-anchor="middle" fill="#d65a8a" font-family="Arial">LATTE</text>` + H("M16 36Q20 50 30 56")],

 "🧃": [80, 140,
  SH(40, 136, 34) +
  R(30, 108, 20, 24, "url(#woodD)", 3) + R(12, 128, 56, 9, "url(#wood)", 3) +
  R(16, 12, 48, 82, "url(#glass)", 16) +
  P("M16 46H64V78Q64 94 48 94H32Q16 94 16 78Z", "url(#water)", 3, 0) +
  L("M20 46H60", 1.6, "#fff") + `<g fill="#fff" opacity=".85">${C(46, 62, 3.5, "#fff", 0, 0)}${C(36, 74, 2.2, "#fff", 0, 0)}${C(50, 82, 1.8, "#fff", 0, 0)}</g>` +
  L("M24 30H30M24 40H30M24 52H30M24 64H30M24 76H30", 1.6, "#7fb6d6") +
  R(20, 2, 40, 14, "#ff9fb8", 5) + L("M26 6H54", 1.6, "#fff") +
  R(33, 94, 14, 10, "#d7dbe2", 3) + L("M40 104L40 118", 5, O) + L("M40 104L40 118", 2.5, "#c9ced6") + C(40, 120, 3.5, "#c9ced6", 2) +
  P("M40 125q2 4 0 6q-2-2 0-6z", "#7fd0ff", 1.5) + H("M24 20V40")],

 "🥬": [140, 100,
  SH(70, 96, 66) +
  `<g>${E(32, 44, 22, 20, "#8fdc74")}${L("M20 44Q32 32 44 48M32 30V58", 1.6, "#4f9e3e")}${E(70, 36, 24, 22, "#6fc95c")}${L("M58 36Q70 22 82 42M70 18V54", 1.6, "#3f8a3a")}${E(108, 44, 22, 20, "#8fdc74")}${L("M96 42Q108 32 120 48M108 30V58", 1.6, "#4f9e3e")}${P("M50 54l4-14 4 14z", "#ff8a3d", 2)}${P("M86 56l4-12 4 12z", "#ff8a3d", 2)}</g>` +
  BOX(6, 56, 128, 38, 6, "url(#wood)", "url(#woodD)") + L("M6 75H134", 2) +
  R(52, 62, 36, 10, "#fff3dc", 3, 2) + `<text x="70" y="70" font-size="7" font-weight="900" text-anchor="middle" fill="${O}" font-family="Arial">HUERTA</text>` +
  SCREW(14, 64) + SCREW(126, 64) + H("M12 64V88")],

 "🧊": [110, 140,
  SH(55, 136, 50) +
  BOX(8, 14, 94, 118, 6, "#eef1f5", "#d9dee6", "#cfd6df") +
  L("M8 56H102", 3) + HANDLE(84, 24, 8) + R(84, 24, 6, 24, "#dfe4ea", 3, 2.5) + R(84, 66, 6, 40, "#dfe4ea", 3, 2.5) +
  `<g>${P("M22 26q7-9 14 0q-7 9-14 0z", "#ff9fb8", 2)}${C(28, 80, 8, "#ffd85e", 2.5)}${C(28, 80, 3, "#ff8a3d", 0, 0)}${R(44, 70, 18, 14, "#fff", 3, 2)}${L("M47 75H59M47 79H55", 1.2, "#7f8a99")}${P("M18 100l8-6 8 6-8 6z", "#8fdc74", 2)}</g>` +
  R(12, 130, 12, 7, "#9aa3ad", 2) + R(86, 130, 12, 7, "#9aa3ad", 2) + L("M14 112H80", 1.2, "#c3cad4") +
  `<text x="54" y="124" font-size="7" font-weight="900" text-anchor="middle" fill="#9aa3ad" font-family="Arial">FRIO♥</text>` + H("M16 64V116") + H("M16 22V48")],

 "🧊open": [170, 140,
  SH(85, 136, 80) +
  BOX(35, 14, 100, 118, 6, "#eef1f5", "#d9dee6") + R(41, 20, 88, 106, "url(#tile)", 3) +
  `<rect x="41" y="20" width="88" height="106" rx="3" fill="url(#glow)" opacity=".7"/>` +
  R(41, 50, 88, 4, "#bfe6ff", 1, 2) + R(41, 84, 88, 4, "#bfe6ff", 1, 2) +
  P("M35 14L6 24V124L35 132Z", "#e3e8ef") + P("M135 14L164 24V124L135 132Z", "#e3e8ef") +
  P("M10 62H32V68H10ZM10 98H32V104H10Z", "#bfe6ff", 2) + P("M138 62H160V68H138ZM138 98H160V104H138Z", "#bfe6ff", 2) +
  R(13, 40, 8, 22, "#fff", 3, 2) + R(13, 36, 8, 5, "#7fc6ff", 1, 1.5) + R(22, 44, 8, 18, "#fff", 3, 2) + R(22, 40, 8, 5, "#7fc6ff", 1, 1.5) +
  R(142, 42, 10, 20, "#ff9f5a", 3, 2) + R(144, 36, 6, 7, "#fff", 1, 1.5) + R(152, 78, 8, 20, "#ff6f91", 3, 2) + R(142, 80, 9, 18, "#ffe266", 3, 2) +
  `<g transform="translate(0 -2)">${E(52, 48, 9, 3, "#c98b62", 2)}${P("M44 46q4-12 9-3q4-9 8 3z", "#7cc96a", 2)}${E(70, 48, 9, 3, "#c98b62", 2)}${P("M64 47l6-14 6 14z", "#ef4d4d", 2)}${E(88, 48, 9, 3, "#c98b62", 2)}${P("M82 47l6-14 6 14z", "#ffd23e", 2)}${E(108, 48, 9, 3, "#c98b62", 2)}${P("M102 47l6-14 6 14z", "#5fbf4a", 2)}</g>` +
  `<g>${E(66, 84, 22, 4, "#fff", 2)}${C(56, 76, 7, "#ffa53a", 2.5)}${C(70, 76, 7, "#ffa53a", 2.5)}${P("M78 82q6-16 22-14q-10 4-16 14z", "#ffe266", 2.5)}${R(104, 64, 18, 20, "url(#glass)", 4, 2.5)}${R(104, 74, 18, 10, "url(#water)", 2, 0, 0)}${P("M106 64h14v-4h-14z", "#ffb3cf", 2)}</g>` +
  `<g>${R(46, 106, 34, 16, "#fff", 4, 2.5)}${E(54, 112, 6, 4, "#7cd36a", 2)}${E(66, 114, 6, 4, "#4fae4a", 2)}${P("M84 120q8-14 18-10q4 6-4 10z", "#ff5a6e", 2.5)}${C(110, 114, 6, "#ff5a6e", 2.5)}${C(120, 116, 5, "#ff5a6e", 2.5)}${L("M110 108l2-3M120 111l2-3", 1.5, "#3f8a3a")}</g>` +
  SP(122, 30) + SP(58, 96, .7)],

 /* ================= JUGUETES ================= */
 "🕳️": [150, 80,
  SH(75, 76, 70) +
  P("M32 12H128Q144 12 144 42Q144 72 128 72H32Z", "url(#stripes)") +
  L("M56 12Q50 42 56 72M80 12Q74 42 80 72M104 12Q98 42 104 72", 3) + L("M56 12Q50 42 56 72M80 12Q74 42 80 72M104 12Q98 42 104 72", 1.4, "#fff") +
  E(32, 42, 26, 30, "#ffd3e4") + E(32, 42, 17, 21, "#5a3346", 2.5) + P("M32 21Q49 30 46 54Q40 32 32 21Z", "#3d2232", 0, 0) +
  D("M14 30Q10 42 14 56", "#ff6f9e") + C(136, 22, 5, "#ffd23e", 2) + H("M64 18H120")],

 "🎾": [64, 64,
  SH(32, 61, 28) + C(32, 32, 27, "url(#wicker)") +
  L("M8 24Q32 38 56 24M8 42Q32 28 56 42M22 7Q34 32 22 57M42 7Q30 32 42 57", 3, "#8f6436") +
  P("M28 26h8v10h-8z", "#ff8fb8", 2) + C(32, 31, 2, "#fff", 0, 0) + H("M16 16Q22 10 30 9")],

 "🧸": [100, 112,
  SH(50, 108, 42) +
  C(22, 18, 13, "url(#knit)") + C(22, 18, 6, "#dcebff", 2) + C(78, 18, 13, "url(#knit)") + C(78, 18, 6, "#dcebff", 2) +
  E(50, 82, 33, 27, "url(#knit)") +
  E(20, 74, 10, 16, "url(#knit)") + E(80, 74, 10, 16, "url(#knit)") +
  C(50, 40, 29, "url(#knit)") +
  E(50, 52, 13, 9, "#dcebff", 2.5) + P("M45 47h10l-5 5z", O, 2) + L("M50 52V56M46 58Q50 61 54 58", 2) +
  C(38, 36, 4.5, O, 0, 0) + C(62, 36, 4.5, O, 0, 0) + C(39.5, 34.5, 1.5, "#fff", 0, 0) + C(63.5, 34.5, 1.5, "#fff", 0, 0) +
  E(32, 48, 5, 3, "#ffb6c8", 0, 0) + E(68, 48, 5, 3, "#ffb6c8", 0, 0) +
  E(50, 86, 17, 14, "#dcebff", 2.5) + D("M36 86Q50 70 64 86", "#8fb3e8") +
  E(26, 104, 12, 7, "#dcebff", 2.5) + E(74, 104, 12, 7, "#dcebff", 2.5) + `<g fill="#8fb3e8">${C(26, 104, 2, "#8fb3e8", 0, 0)}${C(74, 104, 2, "#8fb3e8", 0, 0)}</g>` +
  P("M38 66l12 8 12-8-3 12H41z", "#ff8fb8", 2.5) + C(50, 70, 3, "#ff6f9e", 2)],

 "🐇": [90, 120,
  SH(45, 116, 38) +
  E(32, 24, 9, 24, "#fff") + E(58, 24, 9, 24, "#fff") + E(32, 26, 4, 16, "#ffc4d6", 0, 0) + E(58, 26, 4, 16, "#ffc4d6", 0, 0) +
  E(45, 90, 29, 26, "#fff") + C(74, 100, 8, "#f6f2ec") +
  C(45, 60, 24, "#fff") +
  C(37, 58, 4, O, 0, 0) + C(53, 58, 4, O, 0, 0) + C(38.5, 56.5, 1.4, "#fff", 0, 0) + C(54.5, 56.5, 1.4, "#fff", 0, 0) +
  P("M42 66h6l-3 3z", "#ff8fb0", 1.8) + L("M45 69Q42 73 39 71M45 69Q48 73 51 71", 1.6) + L("M30 66H18M30 70L19 73M60 66H72M60 70L71 73", 1.2, "#9a8a90") +
  E(31, 70, 5, 3, "#ffc4d6", 0, 0) + E(59, 70, 5, 3, "#ffc4d6", 0, 0) +
  P("M30 40l-6 8 10-2z", "#7fc6ff", 2) + D("M24 92Q45 110 66 92", "#e6ddd2") +
  E(30, 114, 12, 5, "#f2eee8", 2.5) + E(60, 114, 12, 5, "#f2eee8", 2.5)],

 "🐰": [90, 120,
  SH(45, 116, 38) +
  E(32, 24, 9, 24, "#ffb3cf") + E(58, 24, 9, 24, "#ffb3cf") + E(32, 26, 4, 16, "#ff8fb8", 0, 0) + E(58, 26, 4, 16, "#ff8fb8", 0, 0) +
  P("M20 96Q20 66 45 66Q70 66 70 96L76 114H14Z", "url(#check)") +
  C(45, 60, 24, "#ffc2d9") +
  C(37, 58, 4, O, 0, 0) + C(53, 58, 4, O, 0, 0) + C(38.5, 56.5, 1.4, "#fff", 0, 0) + C(54.5, 56.5, 1.4, "#fff", 0, 0) + L("M33 53l-3-2M57 53l3-2", 1.5) +
  P("M42 66h6l-3 3z", "#e2557f", 1.8) + L("M45 69Q42 73 39 71M45 69Q48 73 51 71", 1.6) +
  E(31, 70, 5, 3, "#ff8fb8", 0, 0) + E(59, 70, 5, 3, "#ff8fb8", 0, 0) +
  P("M48 34l12-10 2 14z", "#ff5a8a", 2) + P("M48 34l-6-12 14 2z", "#ff5a8a", 2) + C(49, 33, 3.5, "#ffd23e", 2) +
  D("M22 100H68", "#ff8fb8")],

 "🪵": [130, 70,
  SH(65, 66, 60) +
  P("M22 10H110V60H22Z", "url(#woodD)") + L("M40 22H70M54 46H94M82 32H102M30 34H48", 1.8, "#6e4423") +
  P("M92 10q6 -8 12 -4", "none") + P("M70 10Q72 2 80 0Q84 6 78 10Z", "#8fdc74", 2) +
  E(22, 35, 15, 25, "#ecd3b0") + E(22, 35, 10, 17, "none", 1.8, 0) + E(22, 35, 5, 9, "none", 1.8, 0) + C(22, 35, 1.8, O, 0, 0) +
  E(110, 35, 7, 25, "#8f5a2e") + `<path d="M50 60l4-6 4 6" fill="#ecd3b0" stroke="${O}" stroke-width="2"/>` + H("M34 16H90")],

 "🧶": [70, 70,
  SH(35, 67, 30) + C(35, 35, 29, "#ff8fb8") +
  L("M10 24Q35 40 60 20M8 40Q35 56 62 34M16 56Q36 64 54 56M24 8Q44 28 40 62M46 8Q30 30 30 62", 2.2, "#d65a8a") +
  L("M60 52Q76 58 70 66Q64 70 58 66", 2.5) + `<g transform="translate(52 6) rotate(30)">${R(0, 0, 4, 22, "#c9ced6", 2, 2)}</g>` + H("M18 18Q24 12 32 11")],

 "🛝": [160, 120,
  SH(80, 116, 76) +
  R(114, 22, 11, 92, "#ffd25e", 3) + R(138, 22, 11, 92, "#ffd25e", 3) +
  `<g>${[42, 62, 82, 102].map(y => R(118, y, 28, 6, "#ff8fb8", 2, 2.5)).join("")}</g>` +
  P("M108 20H154V30H108Z", "#ff8fb8") + P("M112 20Q130 4 150 20Z", "#7fc6ff") +
  P("M110 26Q72 30 42 94Q32 110 6 110V98Q26 98 34 86Q66 24 110 16Z", "#8fd3ff") +
  L("M104 24Q68 30 40 90Q32 104 8 104", 2, "#fff") + H("M96 26Q64 40 44 80") + SP(130, 10)],

 "🎈": [100, 150,
  L("M34 66Q40 108 50 148M66 60Q60 108 52 148M52 46Q50 96 52 148", 1.6) +
  E(34, 44, 24, 28, "#ff6f91") + E(68, 38, 24, 28, "#7fc6ff") + E(52, 24, 24, 26, "#ffd25e") +
  P("M31 72l3-4 3 4z", "#ff6f91", 2) + P("M65 66l3-4 3 4z", "#7fc6ff", 2) + P("M49 50l3-4 3 4z", "#ffd25e", 2) +
  H("M24 34Q26 26 34 24") + H("M58 26Q60 18 68 16") + H("M42 14Q44 6 52 6") + R(42, 136, 20, 14, "#ff8fb8", 3, 2.5)],

 /* ================= MUEBLES ================= */
 "📺": [150, 130,
  SH(75, 126, 66) +
  BOX(26, 102, 98, 22, 5, "url(#wood)", "url(#woodD)") + L("M75 102V124", 2) + KNOB(66, 113) + KNOB(84, 113) +
  R(66, 90, 18, 12, "#9aa3ad", 3) +
  R(8, 6, 134, 86, "#3b3340", 10) + R(16, 14, 118, 70, "#4c5666", 4, 2.5) + P("M16 14H80L40 84H16Z", "#5a6577", 0, 0) +
  C(132, 86, 2, "#ff5a6e", 0, 0) + H("M24 22H54") + L("M40 92H110", 1.4, "#5b5160")],
 "📺on": [150, 130,
  SH(75, 126, 66) +
  BOX(26, 102, 98, 22, 5, "url(#wood)", "url(#woodD)") + L("M75 102V124", 2) + KNOB(66, 113) + KNOB(84, 113) +
  R(66, 90, 18, 12, "#9aa3ad", 3) +
  R(8, 6, 134, 86, "#3b3340", 10) + R(16, 14, 118, 70, "url(#screen)", 4, 2.5, 0) +
  P("M17 66Q48 46 74 62Q100 78 133 56V83H17Z", "#8fdc74", 0, 0) + P("M17 74Q60 62 133 74V83H17Z", "#6fc95c", 0, 0) +
  C(104, 34, 10, "#ffe36e", 0, 0) + `<g fill="#fff">${E(36, 30, 10, 5, "#fff", 0, 0)}${E(44, 27, 8, 5, "#fff", 0, 0)}</g>` +
  `<g transform="translate(50 50)">${E(10, 10, 14, 10, "#fff4e3", 2)}${P("M-2 6q4-8 10-6l-2 8z", "#b8865b", 0, 0)}${C(18, 8, 2, O, 0, 0)}</g>` +
  `<text x="98" y="58" font-size="14" fill="${O}">♪</text><text x="114" y="46" font-size="11" fill="${O}">♫</text>` +
  C(132, 86, 2, "#5fe08a", 0, 0) + H("M24 22H54")],

 "🛋️": [170, 120,
  SH(85, 116, 80) +
  R(28, 10, 114, 64, "#fff3e8", 22) + D("M40 22Q85 12 130 22", "#e8cdb8") + L("M64 14V60M106 14V60", 1.6, "#ead6c4") +
  R(22, 58, 126, 38, "#f6e7da", 12) + L("M85 60V94", 2) + D("M30 66H80M90 66H140", "#e0c7b3") +
  R(6, 32, 34, 72, "#f6e7da", 16) + R(130, 32, 34, 72, "#f6e7da", 16) + E(23, 40, 13, 6, "#fff8f0", 2) + E(147, 40, 13, 6, "#fff8f0", 2) +
  R(30, 100, 9, 16, "url(#woodD)", 3, 2.5) + R(131, 100, 9, 16, "url(#woodD)", 3, 2.5) +
  `<g transform="rotate(-10 62 40)">${R(44, 24, 36, 30, "url(#fleeceP)", 9)}${D("M48 28H76M48 50H76", "#fff")}</g>` +
  `<g transform="rotate(8 112 40)">${R(98, 28, 30, 26, "#b9e0ff", 8)}${P("M108 38q5-6 10 0q-5 7-10 0z", "#fff", 1.5)}</g>` +
  H("M38 20Q60 14 90 16")],

 "🪑": [90, 130,
  SH(45, 126, 38) +
  R(14, 6, 62, 60, "#fff3e8", 20) + L("M26 16Q45 10 64 16", 1.6, "#ead6c4") + D("M22 24V54", "#e8cdb8") + D("M68 24V54", "#e8cdb8") +
  P("M8 66H82Q84 82 78 84H12Q6 82 8 66Z", "#f6e7da") + D("M14 72H76", "#e0c7b3") +
  L("M20 84L12 126M70 84L78 126M32 84L30 116M58 84L60 116", 6, O) + L("M20 84L12 126M70 84L78 126M32 84L30 116M58 84L60 116", 3, "#c98b62") +
  L("M18 104H72", 3) + L("M18 104H72", 1.4, "#c98b62") + H("M22 14Q36 8 54 10")],

 "🍽️": [160, 110,
  SH(80, 106, 74) +
  L("M36 56L24 104M124 56L136 104M62 60L60 98M98 60L100 98", 6, O) + L("M36 56L24 104M124 56L136 104M62 60L60 98M98 60L100 98", 3, "#a8703f") +
  P("M8 36V44Q80 70 152 44V36Z", "#9a6a40") + E(80, 36, 72, 20, "url(#wood)") + E(80, 36, 56, 14, "none", 1.4, 0) +
  E(80, 38, 26, 7, "#fff", 2.5) + R(70, 10, 20, 24, "#e5d4ff", 6, 2.5) + L("M70 18H90", 1.4, "#fff") +
  `<g>${LEAF(80, 12, -40, .6)}${LEAF(80, 12, 0, .7, "#8fdc74")}${LEAF(80, 12, 40, .6)}</g>` +
  `<g>${E(40, 40, 12, 4, "#fff", 2)}${P("M34 38l6-8 6 8z", "#ef4d4d", 2)}${R(116, 28, 10, 14, "#fff3dc", 2, 2)}${P("M116 32h10", "none", 1.5)}${L("M128 32q5 2 0 6", 2)}</g>` +
  H("M22 30Q50 20 80 20")],

 "📚": [140, 150,
  SH(70, 146, 64) +
  BOX(6, 14, 124, 128, 6, "#f2d4cf", "#e8c1bb", "#dcb0a9") +
  R(12, 20, 112, 52, "#fbe9e6", 3) + R(12, 78, 54, 58, "#fbe9e6", 3) + R(72, 78, 52, 58, "url(#glass)", 3) +
  L("M80 86L114 128M92 86L114 112", 2.5, "#fff") + R(110, 100, 8, 12, "#e3eef8", 2, 2) +
  BOOK(18, 34, 12, 38, "#ff8fb8") + BOOK(30, 30, 12, 42, "#7fc6ff") + BOOK(42, 38, 10, 34, "#ffd25e") + BOOK(54, 36, 11, 36, "#b7a0e8", 14) +
  `<g>${E(96, 66, 13, 6, "#c98b62", 2.5)}${R(84, 52, 24, 14, "#ffb3cf", 4, 2.5)}${LEAF(96, 52, -30, .6)}${LEAF(96, 52, 20, .7, "#8fdc74")}</g>` +
  `<g>${R(20, 104, 32, 32, "#ffe3ee", 5)}${C(36, 116, 7, "#ffb3cf", 2.5)}${L("M28 128H44", 1.6, "#ff8fb8")}</g>` +
  `<g>${C(92, 128, 6, "#ffd23e", 2)}${C(104, 128, 6, "#ff8fb8", 2)}</g>` +
  P("M2 142H134V148H2Z", "#dcb0a9", 2.5)],

 "📓": [80, 56,
  SH(40, 53, 36) +
  P("M6 20L56 6L72 32L20 48Z", "#7fc6ff") + P("M20 48L72 32V38L20 54Z", "#fff") + L("M24 50L72 35", 1.2, "#c9d8e8") +
  L("M14 22L24 44", 2) + `<g>${[0, 1, 2, 3, 4].map(i => C(10 + i * 2.6, 24 + i * 4.6, 1.8, "#c9ced6", 1.2, 0)).join("")}</g>` +
  P("M38 22l7-2 2 7-7 2z", "#ffd23e", 2) + P("M54 14l4 10 3-3 3 3-3-12z", "#ff5a8a", 1.8) +
  L("M30 34L56 26M32 39L50 34", 1.4, "#fff")],

 "🧱": [130, 120,
  SH(65, 116, 60) +
  BOX(8, 68, 56, 46, 5, "url(#card)", "#c48d52") + BOX(64, 68, 56, 46, 5, "url(#card)", "#d0a066") + BOX(34, 22, 56, 46, 5, "url(#card)", "#c48d52") +
  L("M26 86H46M82 86H102M52 40H72", 3, "#a67642") +
  `<text x="36" y="104" font-size="9" font-weight="900" fill="#8a5a34" font-family="Arial">1</text><text x="92" y="104" font-size="9" font-weight="900" fill="#8a5a34" font-family="Arial">2</text><text x="62" y="58" font-size="9" font-weight="900" fill="#8a5a34" font-family="Arial">3</text>` +
  P("M100 18l4-10 8 2-4 10z", "#ff6f9e", 2) + L("M104 18v-8", 1.5) + H("M14 76V108")],

 "🪟": [150, 160,
  R(16, 8, 118, 144, "#fff", 12) + R(24, 16, 49, 128, "url(#glass)", 4, 2.5) + R(77, 16, 49, 128, "url(#glass)", 4, 2.5) +
  P("M24 112Q50 98 73 112V144H24Z", "#a8e08a", 2, 0) + P("M77 106Q102 94 126 108V144H77Z", "#a8e08a", 2, 0) + C(104, 44, 8, "#ffe36e", 0, 0) +
  L("M30 44L50 24M84 48L106 26", 4, "#fff") + R(66, 72, 6, 18, "#c9ced6", 2, 2) + R(78, 72, 6, 18, "#c9ced6", 2, 2) +
  R(0, 114, 150, 8, "#9aa3ad", 3) + L("M10 122V158M30 122V158M50 122V158M70 122V158M90 122V158M110 122V158M130 122V158", 3) + R(0, 152, 150, 6, "#9aa3ad", 3)],

 /* ================= DECO ================= */
 "🪴": [90, 120,
  SH(45, 116, 34) +
  LEAF(45, 70, -60, 1.1) + LEAF(45, 70, -30, 1.3, "#8fdc74") + LEAF(45, 70, 0, 1.5) + LEAF(45, 70, 30, 1.3, "#8fdc74") + LEAF(45, 70, 60, 1.1) +
  P("M20 70H70L63 114H27Z", "#ffb3cf") + R(16, 64, 58, 12, "#ff9fbf", 4) + D("M24 92H66", "#fff") +
  `<g>${C(36, 100, 2.5, "#fff", 0, 0)}${C(54, 102, 2.5, "#fff", 0, 0)}</g>` + H("M26 80L30 108")],

 "🌻": [80, 140,
  SH(40, 136, 30) + L("M40 54V108", 6) + L("M40 54V108", 3, "#5fae4a") +
  `<g>${LEAF(40, 92, -60, .9)}${LEAF(40, 84, 55, .8, "#8fdc74")}</g>` +
  `<g fill="#ffd23e" stroke="${O}" stroke-width="2.5">` + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<ellipse cx='40' cy='16' rx='6.5' ry='14' transform='rotate(${a} 40 34)'/>`).join("") + "</g>" +
  C(40, 34, 13, "#8a5a34") + `<g fill="#5e3a1e">${[[-5, -4], [3, -6], [6, 2], [-2, 5], [-7, 3], [1, 0]].map(([x, y]) => `<circle cx="${40 + x}" cy="${34 + y}" r="1.6"/>`).join("")}</g>` +
  P("M18 106H62L56 136H24Z", "#7fc6ff") + R(14, 102, 52, 9, "#9fd4ff", 3) + D("M24 122H56")],

 "🖼️": [120, 100,
  L("M40 6L60 -10L80 6", 2) + C(60, -10, 3, "#c9ced6", 2) +
  R(6, 6, 108, 86, "url(#wood)", 6) + R(10, 10, 100, 78, "none", 4, 1.4, 0) +
  R(18, 18, 84, 62, "#dff3ff", 2, 2.5) +
  P("M18 80L46 48L64 66L78 52L102 74V80Z", "#8fdc74", 2.5, 0) + P("M46 48L52 55L40 55Z", "#fff", 0, 0) +
  C(80, 32, 9, "#ffd23e", 2.5) + `<g transform="translate(30 66)">${E(8, 6, 9, 6, "#fff4e3", 2)}${E(3, 4, 4, 3, "#b8865b", 0, 0)}${C(14, 5, 1.2, O, 0, 0)}</g>`],

 "💡": [80, 150,
  SH(40, 146, 30) +
  `<ellipse cx="40" cy="60" rx="38" ry="12" fill="url(#glow)"/>` +
  P("M10 56L22 10H58L70 56Z", "#ffe3a3") + L("M16 40H64M19 26H61", 1.4, "#f0c86a") + D("M12 52H68", "#fff") +
  L("M40 56V136", 6) + L("M40 56V136", 3, "#c98b62") +
  E(40, 138, 26, 8, "url(#wood)") + R(36, 80, 8, 4, "#c9ced6", 1, 1.5) + H("M26 14L18 50")],

 "🪞": [90, 150,
  SH(45, 146, 34) +
  E(45, 66, 38, 62, "#ffd3e4") + `<g fill="#fff">${[0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<circle cx="45" cy="6" r="3.5" stroke="${O}" stroke-width="1.5" transform="rotate(${a} 45 66)"/>`).join("")}</g>` +
  E(45, 66, 28, 52, "url(#glass)", 2.5) + L("M30 42L48 22M32 64L56 40", 4, "#fff") +
  L("M24 122L16 146M66 122L74 146", 6) + L("M24 122L16 146M66 122L74 146", 3, "#c98b62") + SP(60, 90)],

 "⭐": [80, 76,
  P("M40 4L50 26L74 28L55 44L61 70L40 57L19 70L25 44L6 28L30 26Z", "#ffe266") +
  C(32, 36, 3, O, 0, 0) + C(48, 36, 3, O, 0, 0) + C(33, 35, 1, "#fff", 0, 0) + C(49, 35, 1, "#fff", 0, 0) +
  L("M36 44Q40 48 44 44", 2) + E(28, 44, 4, 2.4, "#ffb6c8", 0, 0) + E(52, 44, 4, 2.4, "#ffb6c8", 0, 0) + H("M34 14L30 24")],

 "🌈": [150, 90,
  P("M8 84A67 67 0 0 1 142 84H126A51 51 0 0 0 24 84Z", "#ff8a9a") + P("M24 84A51 51 0 0 1 126 84H112A37 37 0 0 0 38 84Z", "#ffd25e") +
  P("M38 84A37 37 0 0 1 112 84H98A23 23 0 0 0 52 84Z", "#8fdc74") + P("M52 84A23 23 0 0 1 98 84H86A11 11 0 0 0 64 84Z", "#7fc6ff") +
  P("M2 84Q2 66 20 68Q26 54 42 66Q50 76 42 86H4Z", "#fff") + P("M148 84Q148 66 130 68Q124 54 108 66Q100 76 108 86H146Z", "#fff") +
  H("M22 70Q30 40 60 24")],

 "🎀": [100, 70,
  P("M50 34L8 8Q-2 34 8 60Z", "#ff6f9e") + P("M50 34L92 8Q102 34 92 60Z", "#ff6f9e") +
  L("M14 18Q24 34 14 50M86 18Q76 34 86 50", 1.8, "#d6487e") +
  P("M42 34L30 66H44L50 46L56 66H70L58 34Z", "#ff6f9e") + R(40, 22, 20, 24, "#ff8fb4", 7) + D("M44 28V40", "#fff") + H("M12 18L14 46")],

 "🪩": [90, 110,
  L("M45 0V24", 2.5) + C(45, 62, 36, "#c9d1dc") +
  L("M12 50H78M9 64H81M14 78H76M20 36H70M45 26V98M27 30Q20 62 29 94M63 30Q70 62 61 94", 1.6) +
  `<g>${R(24, 40, 9, 9, "#fff", 0, 0, 0)}${R(50, 54, 9, 9, "#ffd3e4", 0, 0, 0)}${R(33, 68, 9, 9, "#bfe6ff", 0, 0, 0)}${R(60, 40, 6, 6, "#fff6c4", 0, 0, 0)}</g>` +
  SP(76, 30) + SP(14, 84, .8)],

 "🕯️": [60, 100,
  SH(30, 96, 26) + `<ellipse cx="30" cy="24" rx="20" ry="22" fill="url(#glow)"/>` +
  E(30, 92, 26, 7, "#ffd3e4") + D("M8 92H52", "#fff") + R(18, 42, 24, 50, "#fff3dc", 5) + P("M18 48Q24 56 26 48Q30 58 34 48Q38 54 42 48V44H18Z", "#ffe9c4", 2) +
  L("M30 42V32", 2) + P("M30 8Q42 24 30 32Q18 24 30 8Z", "#ffb23e", 2.5) + P("M30 18Q34 26 30 30Q26 26 30 18Z", "#fff3a0", 0, 0)],

 "📚b": [110, 80,
  SH(55, 76, 50) +
  R(8, 52, 94, 18, "#7fc6ff", 4) + L("M14 56H96M14 66H96", 1.4, "#fff") + R(14, 34, 86, 18, "#ff8fb8", 4) + L("M20 38H94M20 48H94", 1.4, "#fff") +
  R(20, 16, 72, 18, "#ffd25e", 4) + L("M26 20H86M26 30H86", 1.4, "#fff") +
  P("M64 16q4-14 18-8q-2 10-18 8z", "#b7a0e8", 2) + C(40, 10, 6, "#ffd3e4", 2) + C(38, 9, 1.4, O, 0, 0) + C(43, 9, 1.4, O, 0, 0)],

 "🎂": [110, 100,
  SH(55, 96, 50) + E(55, 90, 50, 8, "#fff") + D("M10 90H100", "#d7dbe2") +
  R(14, 50, 82, 38, "#ffe3a3", 7) + P("M14 60Q24 72 34 60Q44 72 54 60Q64 72 74 60Q84 72 96 60V54H14Z", "#ff9fc4", 2.5) +
  R(18, 34, 74, 18, "#ffb3cf", 7) + D("M22 44H88", "#fff") +
  R(51, 12, 8, 22, "#7fc6ff", 2, 2.5) + L("M51 18l8-3M51 26l8-3", 1.5, "#fff") + P("M55 0Q62 7 55 12Q48 7 55 0Z", "#ffb23e", 2) +
  C(30, 32, 6, "#ff5a6e", 2.5) + C(80, 32, 6, "#ff5a6e", 2.5) + L("M30 26l2-3M80 26l2-3", 1.5, "#3f8a3a") +
  `<g fill="#fff">${C(30, 70, 2, "#fff", 0, 0)}${C(55, 76, 2, "#fff", 0, 0)}${C(80, 70, 2, "#fff", 0, 0)}</g>`],
};

/* ================= COMIDA ================= */
const MORRON = (c, d) => [74, 86,
 P("M15 28Q5 58 18 76Q29 86 37 76Q45 86 56 76Q69 58 59 28Q49 18 37 24Q25 18 15 28Z", c) +
 L("M37 26V70", 2) + L("M26 30Q20 50 26 70M48 30Q54 50 48 70", 1.4, d) +
 P("M29 20Q37 10 45 20Q38 27 29 20Z", "#4fae4a", 2.5) + L("M37 16Q36 4 44 2", 3) + L("M37 16Q36 4 44 2", 1.4, "#4fae4a") +
 H("M20 36Q16 50 20 64") + SP(52, 40, .8)];
const FOODART = {
 "Morrón verde": MORRON("#5fbf4a", "#3f8a3a"), "Morrón rojo": MORRON("#ef4d4d", "#b82c2c"), "Morrón amarillo": MORRON("#ffd23e", "#d6a82c"),
 "Mandarina": [74, 74, C(37, 42, 29, "#ffa53a") + `<g fill="#ffcf8a">${[[24, 34], [46, 50], [32, 58], [52, 32], [20, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join("")}</g>` + C(37, 16, 3, "#8a5a34", 2) + P("M38 15Q50 2 64 10Q52 22 38 15Z", "#5fbf4a", 2.5) + L("M42 14Q52 10 58 11", 1.2, "#3f8a3a") + H("M18 32Q22 20 32 18")],
 "Banana": [84, 74, P("M10 22Q14 64 56 66Q76 64 78 52Q48 54 32 32Q26 22 20 14Z", "#ffe266") + P("M20 14Q30 34 48 46Q62 54 78 52", "none", 1.6) + L("M22 34Q34 52 60 58", 1.6, "#d6a82c") + P("M10 22L8 8L20 14Z", "#8a5a34", 2.5) + C(78, 52, 3, "#5e3a1e", 1.5) + H("M18 30Q22 46 34 54")],
 "Frutilla": [68, 78, P("M8 26Q4 52 34 74Q64 52 60 26Q34 18 8 26Z", "#ff5a6e") + P("M12 26L20 8L34 20L48 8L56 26Q34 32 12 26Z", "#5fbf4a", 2.5) + L("M34 20V8", 3) + `<g fill="#ffe9a6" stroke="#d6a82c" stroke-width=".8">${[[22, 40], [42, 38], [32, 52], [46, 54], [20, 54], [34, 64], [52, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4"/>`).join("")}</g>` + H("M14 34Q16 46 24 56")],
 "Lechuga": [84, 70, P("M8 48Q0 22 22 20Q28 2 48 8Q70 4 74 26Q88 36 76 54Q42 70 8 48Z", "#9be37a") + P("M18 50Q12 30 30 28Q40 14 56 22Q70 26 66 44Q42 58 18 50Z", "#c3f0a8", 2) + L("M42 58Q40 36 46 18M42 44Q30 34 22 34M44 38Q56 30 64 32", 1.8, "#5fae4a") + H("M14 40Q14 30 22 26")],
 "Rúcula": [84, 76, [[-24, "#5fae4a"], [0, "#6fc95c"], [24, "#4f9e3e"]].map(([a, c]) => `<g transform='rotate(${a} 42 72)'>${P("M42 72V10Q32 14 34 22Q24 22 30 32Q20 36 30 42Q22 48 34 52Q38 62 42 72Z", c, 2.5)}${L("M42 70V14", 1.2, "#2f6a2a")}</g>`).join("")],
 "Acelga": [74, 86, L("M37 84V38", 7) + L("M37 84V38", 4, "#ff6f91") + P("M37 54Q6 50 10 22Q18 2 37 6Q56 2 64 22Q68 50 37 54Z", "#3f9a46") + L("M37 50V12M37 32L22 22M37 26L52 16M37 42L24 36M37 40L50 34", 2, "#ff6f91") + H("M16 22Q20 12 28 10")],
 "Espinaca": [84, 74, P("M24 66Q2 52 10 28Q26 20 32 42Q36 58 24 66Z", "#2f8a3e") + P("M60 66Q82 52 74 28Q58 20 52 42Q48 58 60 66Z", "#3f9a46") + P("M42 68Q22 42 32 12Q42 2 52 12Q62 42 42 68Z", "#4fae4a") + L("M42 64V18M24 62L18 36M60 62L66 36M42 40L34 32M42 32L50 24", 1.8, "#215f2a") + H("M36 20Q32 30 34 40")],
 "Heno": [84, 64, L("M8 56Q30 32 74 54M10 44Q40 22 78 46M14 32Q40 14 70 36M20 54Q36 12 64 56M30 58Q52 24 68 26M6 50Q26 40 40 52", 4.5) + L("M8 56Q30 32 74 54M10 44Q40 22 78 46M14 32Q40 14 70 36M20 54Q36 12 64 56M30 58Q52 24 68 26M6 50Q26 40 40 52", 2.4, "#ecc552")],
 "Zanahoria": [84, 74, P("M26 18Q4 32 12 54Q42 74 76 68Q56 46 26 18Z", "#ff8a3d") + L("M26 36L34 33M38 50L48 47M54 60L62 58M18 46l6-1", 2, "#d0621e") + P("M22 20Q10 2 22 4Q26 -4 32 6Q44 0 36 16Z", "#5fbf4a", 2.5) + H("M18 40Q22 50 36 58")],
};

/* ================= ICONOS DE LA BARRA ================= */
const ICONS = {
 food: FOODART["Zanahoria"], water: [60, 60, P("M30 4Q50 30 50 40Q50 58 30 58Q10 58 10 40Q10 30 30 4Z", "url(#water)") + H("M20 38Q20 48 28 52")],
 pet: [64, 60, P("M32 56Q4 36 6 18Q10 2 24 6Q30 8 32 16Q34 8 40 6Q54 2 58 18Q60 36 32 56Z", "#ff6f9e") + H("M14 16Q16 10 22 10")],
 play: ART["🎾"], clean: [64, 64, L("M50 6L28 34", 7) + L("M50 6L28 34", 4, "#c98b62") + P("M24 30L36 40L26 60Q14 62 4 52Z", "#ffd25e") + L("M10 48L22 40M14 56L26 46", 1.6, "#c9a03a")],
 sleep: [60, 60, P("M40 6Q16 10 14 32Q14 56 40 56Q50 56 56 48Q30 50 28 30Q28 14 40 6Z", "#ffe266") + `<text x="44" y="22" font-size="14" font-weight="900" fill="${O}">z</text>`],
 decor: ART["🛋️"], listen: [50, 70, R(14, 4, 22, 38, "#ff8fb8", 11) + L("M18 16H32M18 24H32M18 32H32", 1.4, "#fff") + L("M8 30Q8 50 25 50Q42 50 42 30", 3) + L("M25 50V62M14 64H36", 3)],
 trick: ART["⭐"], hide: ART["📦"], help: [80, 56, P("M14 10H66Q80 10 78 34Q76 54 62 50L52 40H28L18 50Q4 54 2 34Q0 10 14 10Z", "#d7dbe2") + R(14, 20, 6, 16, O, 1, 0, 0) + R(9, 25, 16, 6, O, 1, 0, 0) + C(58, 22, 3.5, "#7fc6ff", 1.5) + C(66, 30, 3.5, "#ff6f91", 1.5) + C(50, 30, 3.5, "#ffd3e4", 1.5) + C(58, 38, 3.5, "#8fdc74", 1.5)],
};

const hx = c => { let r = parseInt(c.slice(1, 3), 16) / 255, g = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255;
 const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, s = 0, l = (mx + mn) / 2;
 if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; }
 s *= .7; l = l + (.84 - l) * .18;
 const f = n => { const k = (n + hh * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
 return "#" + f(0) + f(8) + f(4); };
const soft = str => str.replace(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g, c => c.toLowerCase() === O ? c : hx(c));
const thin = (str, k) => k === 1 ? str : str.replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(+w * k).toFixed(2)}"`);
for (const T of [null]) { }
const svgOf = (a, h) => a ? `<svg viewBox="-8 -14 ${a[0] + 16} ${a[1] + 20}" style="height:${h};overflow:visible">${a[2]}</svg>` : "";

/* ventana de la pared: marco de madera clara, cortinas con lazo, maceta en el alféizar */
const WINDOW = `<svg viewBox="0 0 220 210" style="width:100%;height:100%;overflow:visible">
 ${R(20, 14, 180, 160, "url(#woodL)", 12)}${R(32, 26, 72, 136, "VAR_SKY", 4, 2.5, 0)}${R(116, 26, 72, 136, "VAR_SKY", 4, 2.5, 0)}
 ${E(70, 60, 16, 8, "#ffffffcc", 0, 0)}${E(80, 56, 12, 7, "#ffffffcc", 0, 0)}${E(150, 90, 14, 7, "#ffffffaa", 0, 0)}
 ${L("M44 70L70 44M126 80L156 50", 5, "#ffffff99")}${SP(170, 44)}
 ${P("M8 6Q44 70 24 168Q14 172 4 168V6Z", "url(#fleeceP)")}${P("M212 6Q176 70 196 168Q206 172 216 168V6Z", "url(#fleeceP)")}
 ${P("M14 92q12 -6 22 4q-10 8 -22 -4z", "#ff6f9e", 2.5)}${P("M206 92q-12 -6 -22 4q10 8 22 -4z", "#ff6f9e", 2.5)}
 ${R(0, 0, 220, 14, "url(#woodD)", 5)}${C(6, 7, 6, "#ffd23e", 2.5)}${C(214, 7, 6, "#ffd23e", 2.5)}
 ${R(10, 172, 200, 16, "url(#woodL)", 5)}
 ${P("M150 172L154 146H184L188 172Z", "#7fc6ff")}${D("M154 160H184")}${LEAF(169, 148, -35, .9)}${LEAF(169, 148, 0, 1.1, "#8fdc74")}${LEAF(169, 148, 35, .9)}
 ${R(40, 156, 26, 16, "#fff3dc", 4, 2.5)}${C(53, 150, 7, "#ff8fb8", 2.5)}
</svg>`;

for (const set of [ART, FOODART, ICONS]) for (const k in set) { const a = set[k]; if (a.soft) continue; a[2] = thin(soft(a[2]), a[1] >= 110 ? .78 : a[1] >= 85 ? .9 : 1); a.soft = 1; }
const DEFS2 = soft(DEFS), WINDOW2 = thin(soft(WINDOW), .8);
return { ART, FOODART, svgOf, WINDOW: WINDOW2, ICONS, DEFS: DEFS2 };
})();
