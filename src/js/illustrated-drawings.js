// One small drawing per place on the homepage map. Letters are fills: r g t b p l c d v s w n.
// k is a line, x is a fill without an outline.
(() => {
const star = (x, y, r, c = "g") => {
  const t = (up) =>
    [0, 1, 2]
      .map((i) => {
        const a = ((i * 120 + (up ? -90 : 90)) * Math.PI) / 180;
        return (x + r * Math.cos(a)).toFixed(1) + " " + (y + r * Math.sin(a)).toFixed(1);
      })
      .join("L");
  return `<path class="${c} x" d="M${t(1)}zM${t(0)}z"/>`;
};
const bloom = (x, y, r, c, m = "g") =>
  [0, 72, 144, 216, 288]
    .map((a) => {
      const q = ((a - 90) * Math.PI) / 180;
      return `<circle class="${c}" cx="${(x + r * 0.75 * Math.cos(q)).toFixed(1)}" cy="${(y + r * 0.75 * Math.sin(q)).toFixed(1)}" r="${r * 0.62}"/>`;
    })
    .join("") + `<circle class="${m}" cx="${x}" cy="${y}" r="${r * 0.45}"/>`;
const pine = (x, y, h, c = "l") =>
  `<path class="w" d="M${x - 1.5} ${y - 4}h3v7h-3z"/><path class="${c}" d="M${x} ${y - h}l${h * 0.3} ${h * 0.45}h-${h * 0.12}l${h * 0.24} ${h * 0.42}h-${h * 0.84}l${h * 0.24}-${h * 0.42}h-${h * 0.12}z"/>`;

// Use the same silhouette at every zoom level, including the small phone markers.
const schoolhouse = roof => `
  <path class="k" d="M32 17V2"/><path class="r" d="M32 2h15l-4 4 4 4H32z"/>
  <path class="n" d="M5 32h54v26H5z"/>
  <path class="${roof}" d="M2 34l5-12h50l5 12z"/>
  <path class="c" d="M19 58V28l13-12 13 12v30z"/>
  <path class="${roof}" d="M14 29l18-17 18 17-4 4-14-13-14 13z"/>
  <circle class="g" cx="32" cy="32" r="5.5"/><path class="k thin" d="M32 29v3l3 1"/>
  <path class="s" d="M9 39h6v11H9zM49 39h6v11h-6z"/>
  <path class="${roof}" d="M26 58V43h12v15z"/><path class="k" d="M32 43v15M3 58h58"/>
  <path class="c" d="M21 58h22l3 4H18z"/>`;
const highSchool = schoolhouse("b");
const DRAWINGS = {
  jcc: `<path class="s" d="M5 34q27-9 54 0v20q-27 8-54 0z"/><path class="k thin" d="M10 50q4-3 8 0t8 0 8 0 8 0 8 0 6-1"/><path class="p" d="M18 45q5-13 17-9l-4 5q-7-2-9 5z"/><circle class="p" cx="40" cy="42" r="5.500"/><path class="r" d="M34.500 41a5.500 5.500 0 0 1 11 0z"/><path class="k" d="M52 33V7"/><path class="c" d="M52 8H29l4 7-4 7h23z"/>${star(43, 15, 5, "b")}`,
  shds: `<path class="k" d="M25 13q0-8 7-8t7 8"/><path class="t" d="M10 34q-4 2-4 8v8q0 4 5 4zM54 34q4 2 4 8v8q0 4-5 4z"/><path class="b" d="M12 28q0-17 20-17t20 17v25q0 6-6 6H18q-6 0-6-6z"/><rect class="g" x="19" y="38" width="26" height="15" rx="4"/><path class="k thin" d="M19 44h26M32 44v4"/><text class="c x" x="32" y="33" font-size="17">א</text>`,
  early: `<rect class="r" x="6" y="33" width="25" height="25" rx="3"/><rect class="t" x="33" y="33" width="25" height="25" rx="3"/><rect class="g" x="19" y="6" width="25" height="25" rx="3" transform="rotate(-5 32 18)"/><text class="c x" x="18.500" y="52" font-size="19">ב</text><text class="c x" x="45.500" y="52" font-size="19">ג</text><text class="d x" x="31.500" y="25" font-size="19">א</text>`,
  concord: `<path class="c" d="M15 14h34v36H15z"/><path class="k thin" d="M22 21h20M22 26h20M22 31h14M22 37h20M22 42h17"/><rect class="w" x="8" y="6" width="8" height="52" rx="3.500"/><rect class="w" x="48" y="6" width="8" height="52" rx="3.500"/><path class="n" d="M6 12h12v40H6zM46 12h12v40H46z"/>`,
  adath: `<g class="branch"><path d="M10 23a22 20 0 0 0 44 0M17 23a15 13 0 0 0 30 0M25 23a7 6 0 0 0 14 0M32 22v32M21 56h22"/></g><g class="branch in"><path d="M10 23a22 20 0 0 0 44 0M17 23a15 13 0 0 0 30 0M25 23a7 6 0 0 0 14 0M32 22v32M21 56h22"/></g>${[10, 17, 25, 32, 39, 47, 54].map((x) => `<path class="r fine" d="M${x} 9q4.500 6 0 9.500q-4.500-3.500 0-9.500z"/>`).join("")}`,
  cbscs: `<path class="b" d="M12 59V27a20 20 0 0 1 40 0v32z"/><path class="g" d="M12 59V43h20v16z"/><path class="t" d="M52 59V43H32v16z"/><path class="p" d="M12 43V27a20 20 0 0 1 5-13l15 13-20 16z"/><path class="v" d="M52 43V27a20 20 0 0 0-5-13L32 27l20 16z"/><circle class="c" cx="32" cy="29" r="10.500"/>${star(32, 29, 8, "r")}`,
  shaarei: `<path class="w" d="M20 52h5v9h-5zM39 52h5v9h-5z"/><path class="v" d="M17 26h30l4 29H13z"/><path class="g fine" d="M12.500 53h39l.5 4h-40z"/><path class="g" d="M19 26L15 11l9 6 8-11 8 11 9-6-4 15z"/><circle class="r fine" cx="32" cy="20" r="2.500"/>${star(32, 40, 8, "g")}`,
  challah: `<g transform="rotate(-15 32 32)">
    <path class="w" d="M3 37C3 18 16 14 34 14s27 8 27 22c0 12-12 15-30 15S3 48 3 37Z"/>
    <path class="n" d="M5 41Q-2 24 16 20l14 8Q13 48 5 41ZM16 20Q19 8 35 16l10 10-13 9Z"/>
    <path class="g" d="M11 44Q18 32 33 22L43 32Q24 57 11 44ZM33 22Q44 5 55 21L43 34Z"/>
    <path class="n" d="M27 47Q36 32 50 25L59 35Q46 53 27 47ZM51 25Q56 17 60 28l1 11Z"/>
    <path class="light thin" d="m10 30 3-2m12-8 3 1m-6 16 3-3m18-13 3-2m-5 20 3-2"/>
  </g>`,
  pizza: `<path class="n" d="M6 16Q32-2 59 16L31 60Z"/>
    <path class="g" d="m9 22 24 36 6-12q4 2 4-5l13-19Q32 7 9 22Z"/>
    <path class="n" d="M4 15Q32-4 60 15q4 9-5 9Q32 10 9 24q-9 0-5-9Z"/>
    <g class="c thin"><circle cx="22" cy="27" r="5"/><circle cx="41" cy="26" r="5"/><circle cx="32" cy="41" r="4"/></g>
    <path class="l thin" d="M29 22q9 0 4 10-7-4-4-10Zm10 12q7-4 8 1-4 6-8-1Z"/>
    <path class="light" d="M11 16q7-5 14-5"/>
  `,
  sandwich: `<path class="n" d="M5 42h54v7L36 60 5 51Z"/>
    <path class="p" d="M4 37q4-7 13-3l40-3q10 8-2 12L37 52q-10-6-18-5T4 37Z"/>
    <path class="r" d="M5 31 28 20l31 8q5 10-4 10L37 46Q-1 41 5 31Z"/>
    <path class="l" d="M4 28q-2-9 13-7l37 1q14 8-2 10l-17 7Q-2 35 4 28Z"/>
    <path class="w" d="M5 19 27 7l33 9v8L37 36 5 27Z"/>
    <path class="n" d="M5 19Q0 9 17 10L28 4q10-4 16 3l12 4q7 1 4 6L37 29Z"/>
    <path class="k thin" d="m21 15 2-1m8-3 2 1m5 7 2-1m4-5 2 1"/>
  `,
  chabad: `<path class="w" d="M4 49h56l-4 8H8z"/><path class="n" d="M6 42q1-17 26-19 25 2 26 19 0 7-7 7H13q-7 0-7-7z"/><path class="k thin" d="M11 47q3-15 15-22M20 48q2-13 16-24M30 48q1-11 16-21M41 48q1-8 12-14M10 34q8 1 12 9M19 27q9 2 13 12M31 24q8 3 11 13M43 26q7 5 8 13"/>`,
  hillel: `<path class="k" d="M20 15q-4-4 0-8M29 15q-4-4 0-8M38 15q-4-4 0-8"/><path class="k fat" d="M43 27h5q9 0 9 9t-9 9h-6"/><path class="b" d="M11 21h34v26q0 10-10 10H21q-10 0-10-10z"/>${star(28, 39, 9, "c")}`,
  wegmans: `<path class="g" d="M37 30L46 6q4-3 7 1l-6 24z"/><path class="k thin" d="M46 13l5 2M44 19l5 2"/><path class="l" d="M20 30q-10-6-5-14 1-8 8-7 7-4 9 4 7 6 0 17z"/><path class="r" d="M30 32q-3-10 5-9 8-1 6 9z"/><path class="n" d="M11 28h41l-3 32H14z"/><path class="k thin" d="M11 28l4 6 5-6 5 6 5-6 5 6 5-6 5 6 7-6"/>`,
  trader: `<path class="l" d="M14 36q-7-9-9-17 12 2 16 13zM50 36q7-9 9-17-12 2-16 13z"/>${bloom(21, 20, 8, "p")}${bloom(43, 20, 8, "v")}${bloom(32, 13, 8, "r")}<path class="n" d="M14 30q18 8 36 0L38 61H26z"/><path class="r" d="M24 47h16l-2 6H26z"/>`,
  price: `<path class="r" d="M20 20q0-9 8-9t8 9z"/><path class="g" d="M34 20V6h11v14z"/><path class="t" d="M14 19h44l-6 23H20z"/><path class="k thin" d="M26 20l2 21M36 20v21M46 20l-2 21M17 27h39M18 34h36"/><path class="k" d="M3 11h8l10 38h31"/><circle class="d" cx="25" cy="55" r="4"/><circle class="d" cx="48" cy="55" r="4"/>`,
  fairmount: `<path class="k fat" d="M13 32q0-24 19-24t19 24"/><circle class="r" cx="22" cy="27" r="8"/><path class="l" d="M33 32q-3-14 6-16 10 3 7 16z"/><path class="g" d="M6 31h52l-6 27H12z"/><path class="k thin" d="M9 40h46M11 49h42M20 32l3 25M32 32v25M44 32l-3 25"/>`,
  glenn: `<path class="c" d="M8 26l5-11h16l5 11v33H8z"/><path class="b" d="M8 36h26v14H8z"/><path class="s" d="M13 8h16v7H13z"/><path class="k thin" d="M8 26h26"/><path class="r" d="M47 35q-6-3-9 3-3 9 3 17 3 5 7 3 5 2 8-3 5-8 2-17-4-6-11-3z"/><path class="l" d="M48 32q1-9 9-9-1 8-9 9z"/>`,
  upstate: `<path class="c" d="M16 22h32v37H16z"/><path class="t" d="M4 34h12v25H4zM48 34h12v25H48z"/><path class="s fine" d="M21 28h6v6h-6zM37 28h6v6h-6zM21 39h6v6h-6zM37 39h6v6h-6zM7 40h5v5H7zM52 40h5v5h-5z"/><path class="d" d="M28 50h8v9h-8z"/><path class="r" d="M23 5h18v17H23z"/><path class="c x" d="M30 8h4v4h4v4h-4v4h-4v-4h-4v-4h4z"/>`,
  crouse: `<path class="p" d="M32 57Q5 39 6 23 8 9 20 9q8 0 12 8 4-8 12-8 12 0 14 14 1 16-26 34z"/><path class="k" d="M6 32h13l5-10 8 20 6-13 3 5h17"/>`,
  joseph: `<path class="c" d="M4 17h36v31H4z"/><path class="c" d="M40 25h11l9 11v12H40z"/><path class="s" d="M44 29h6l5 7H44z"/><path class="r x" d="M5 38h54v4H5zM18 21h6v4h4v6h-4v4h-6v-4h-4v-6h4z"/><path class="r" d="M27 12h7v5h-7z"/><circle class="d" cx="16" cy="50" r="6.500"/><circle class="d" cx="48" cy="50" r="6.500"/><circle class="c x" cx="16" cy="50" r="2.500"/><circle class="c x" cx="48" cy="50" r="2.500"/>`,
  jd: highSchool, fm: highSchool, wg: highSchool,
  high: highSchool, middle: schoolhouse("t"), elementary: schoolhouse("r"),
  school: schoolhouse("g"),
  megaton: `<path class="v" d="M18 19h28q13 0 16 21 1 13-7 13-5 0-11-11H20Q14 53 9 53q-8 0-7-13 3-21 16-21z"/><path class="c" d="M15 25h5v4h4v5h-4v4h-5v-4h-4v-5h4z"/><circle class="r" cx="50" cy="28" r="3.600"/><circle class="g" cx="43" cy="34" r="3.600"/><path class="k" d="M29 31h6"/>`,
  sound: `<circle class="d" cx="40" cy="32" r="21"/><circle class="k light thin" cx="40" cy="32" r="16"/><circle class="k light thin" cx="40" cy="32" r="12"/><circle class="g" cx="40" cy="32" r="7"/><circle class="d x" cx="40" cy="32" r="1.500"/><path class="r" d="M4 11h34v42H4z"/><path class="g x" d="M4 53V37L38 21v12z"/><path class="c x" d="M4 53l34-20v7L12 53z"/><path class="k" d="M4 11h34v42H4z"/>`,
  melodies: `<path class="r" d="M8 47h46v11H8z"/><path class="g" d="M13 36h42v11H13z"/><path class="t" d="M9 25h40v11H9z"/><path class="k thin" d="M15 47v11M20 47v11M20 36v11M43 25v11M38 25v11"/><path class="v" d="M15 21l35-11 3 9-35 11z"/><path class="c x" d="M28 19l12-4 1 3-12 4z"/>`,
  canal: `<path class="k" d="M12 20V6"/><path class="r" d="M12 6l11 4-11 4z"/><path class="c" d="M12 22h38v16H12z"/><path class="s fine" d="M17 27h7v7h-7zM28 27h7v7h-7zM39 27h7v7h-7z"/><path class="g" d="M8 17h46l3 6H5z"/><path class="r" d="M2 37h60l-7 14H10z"/><path class="s" d="M1 51q5-4 10 0t10 0 10 0 10 0 10 0 12 0v8H1z"/>`,
  onondaga: `<circle class="k" cx="15" cy="43" r="12"/><circle class="k" cx="49" cy="43" r="12"/><path class="k thin" d="M15 31v24M3 43h24M49 31v24M37 43h24"/><g class="frame"><path d="M15 43l9-20 11 20H15zM24 23h20L35 43M42 16l7 27"/></g><path class="k fat" d="M19 20h10M42 16q8-3 9 3"/><path class="n" d="M46 20h13l-2 9h-9z"/><circle class="d" cx="35" cy="43" r="3.500"/>`,
  beach: `<path class="s" d="M2 46q8-4 15 0t15 0 15 0 15 0v13H2z"/><path class="n" d="M6 59q24-16 52 0z"/><path class="k fat" d="M33 26l5 28"/><path class="r" d="M5 32Q8 7 30 6q22 1 29 18z"/><path class="c" d="M17 29Q20 9 30 6q12 5 17 20z"/><path class="r" d="M27 28Q26 12 30 6q6 7 8 20z"/><circle class="g" cx="18" cy="52" r="5"/>`,
  library: `<path class="b" d="M3 18h58v38H35l-3 3-3-3H3z"/><path class="c" d="M32 20Q20 9 7 13v36q13-4 25 5 12-9 25-5V13Q44 9 32 20z"/><path class="k thin" d="M32 20v34M13 21q7-1 13 3M13 28q7-1 13 3M13 35q7-1 13 3M51 21q-7-1-13 3M51 28q-7-1-13 3"/><path class="r" d="M43 12h7v24l-3.500-4-3.500 4z"/>`,
  lake: `<circle class="g" cx="47" cy="14" r="8"/>${pine(12, 40, 30)}${pine(27, 38, 34, "t")}${pine(52, 40, 24)}<path class="q" d="M2 47q2-10 30-10t30 10-30 12T2 47z"/><path class="k light thin" d="M14 47h12M31 51h16M34 44h10"/>`,
  thornden: `<path class="k fat" d="M32 32q3 16-2 28"/><path class="l" d="M31 48q-13 3-17-8 13-2 17 8zM33 44q3-11 15-9-2 11-15 9z"/><path class="r" d="M32 36q-17-2-16-17 5 1 7-1 1-10 9-13 8 3 9 13 2 2 7 1 1 15-16 17z"/><path class="p" d="M32 30q-10-2-9-12 4-10 9-10 6 1 9 10 1 10-9 12z"/><path class="k thin" d="M26 18q5-6 10-1 2 6-4 7-4-1-3-4"/>`,
  most: `<path class="g" d="M26 46h12l-6 17z"/><path class="t" d="M20 30L9 44v8l12-5zM44 30l11 14v8l-12-5z"/><path class="c" d="M32 2q14 14 11 45H21Q18 16 32 2z"/><path class="r" d="M32 2q7 7 9.500 17h-19Q25 9 32 2z"/><circle class="s" cx="32" cy="29" r="6"/><path class="k thin" d="M21 41h22"/>`,
  aquarium: `<path class="n" d="M44 32L61 18q-4 14 0 28z"/><path class="r" d="M22 19q8-12 18-8l-3 12zM24 46q5 9 14 8l-2-10z"/><path class="n" d="M3 33q10-18 27-17 13 2 20 16-7 15-20 16Q13 50 3 33z"/><path class="c" d="M21 17.500q6 14 0 30 5 1 9 .5 5-15 0-32-5 0-9 1.500z"/><circle class="d" cx="13" cy="29" r="2.500"/><path class="k thin" d="M37 29l5 3-5 4M4 34q5 2 8 1"/><circle class="s" cx="7" cy="14" r="3.500"/><circle class="s" cx="14" cy="6" r="2.500"/>`,
  zoo: `<path class="k" d="M6 28q-4 4-2 11"/><path class="e" d="M11 40h10v19H11zM31 40h10v19H31z"/><path class="e" d="M5 34q0-19 21-19h8q14 0 14 17-1 15-14 15H18Q5 47 5 34z"/><path class="e" d="M34 23q1-13 13-13 13 1 13 15 1 9 0 17-1 8-7 8-5 0-5-4 0-3 3-3 1 2 2 1 2-3 0-10-19 3-19-11z"/><path class="p" d="M31 14q12-4 14 9-1 12-9 12-9-5-5-21z"/><circle class="d x" cx="50" cy="22" r="1.800"/><path class="c fine" d="M50 32q5 2 9-3-1 9-9 3z"/><path class="k thin" d="M13 59h6M33 59h6"/>`,
  mall: `<circle class="c" cx="17" cy="19" r="7"/><circle class="g" cx="29" cy="12" r="7.500"/><circle class="c" cx="41" cy="14" r="7"/><circle class="g" cx="48" cy="22" r="6.500"/><circle class="c" cx="25" cy="22" r="7"/><circle class="c" cx="37" cy="23" r="7"/><path class="c" d="M9 25h46l-6 36H15z"/><path class="r" d="M9 25h9l3 36h-6zM27 25h10l-1.500 36h-7zM46 25h9l-6 36h-6z"/>`,
  landmark: `<path class="g" d="M3 58V17Q32-6 61 17v41z"/><path class="d" d="M10 58V23q22-14 44 0v35z"/><path class="r" d="M10 58V23q8-6 20-7-2 26-12 34v8zM54 58V23q-8-6-20-7 2 26 12 34v8z"/><path class="n" d="M8 52h48v7H8z"/><path class="g x" d="M32 27l2.500 5.500 6 .7-4.500 4 1.300 6L32 40l-5.300 3.200 1.300-6-4.500-4 6-.7z"/>`,
};
Object.assign(DRAWINGS, {
  apple: `<path class="r" d="M32 19C3 4 1 36 15 55Q21 63 32 58Q44 63 49 55C63 36 61 4 32 19Z"/><path class="l" d="M32 17Q33 0 52 4Q48 17 32 17Z"/><path class="k fat" d="M32 21Q30 8 23 5"/>`,
  basketball: `<circle class="r" cx="32" cy="32" r="28"/><path class="k" d="M4 32h56M32 4v56M12 12Q38 32 12 52M52 12Q26 32 52 52"/>`,
  dining: `<circle class="w" cx="32" cy="32" r="22"/><circle class="g" cx="32" cy="32" r="15"/><path class="k fat" d="M5 10v46M0 10v14h10V10M59 10v46"/><path class="t" d="M59 10q-10 8-7 25h7z"/>`,
  cocktail: `<path class="w" d="M4 13h56L32 42z"/><path class="r" d="M13 22h38L32 42z"/><path class="k fat" d="M32 42v15M19 58h26M42 26L54 3"/><circle class="l" cx="43" cy="23" r="6"/>`,
  music: `<path class="b" d="M17 14L55 4v40q0 12-15 10c-10-3-3-18 9-15V17l-26 7v26q0 12-15 10c-10-3-3-18 9-15Z"/>`,
  waterfall: `<path class="l" d="M3 12h58v39H3z"/><path class="s" d="M16 12h28q-5 25 10 37H9q11-14 7-37z"/><path class="w" d="M4 56q-5-14 12-11 8-12 17 0 13-9 17 1 14-4 10 10z"/><path class="k" d="M24 18v16m9-12v15"/>`,
  rink: `<path class="b" d="M9 6h22q0 24 20 26 12 1 9 13H7z"/><path class="k fat" d="M16 45v10m30-10v10M6 56h46q8 0 9-6"/><path class="w" d="M20 15h11v4H20zm4 9h11v4H24z"/>`,
  airport:`<path class="b" d="M27 22V9q5-14 10 0v13l24 16v6l-24-7v14l8 6v4l-13-3-13 3v-4l8-6V37L3 44v-6z"/>`,
  station:`<path class="k fat" d="M22 46L10 62m32-16 12 16M13 58h38"/><rect class="t" x="10" y="4" width="44" height="48" rx="10"/><rect class="c" x="15" y="13" width="34" height="18" rx="3"/><path class="k" d="M32 13v18"/><circle class="g" cx="21" cy="41" r="4"/><circle class="g" cx="43" cy="41" r="4"/>`,
});
const drawing = (id) =>
  `<svg class="drawing" viewBox="-5 -5 74 74" aria-hidden="true"><g class="halo">${DRAWINGS[id] || DRAWINGS.landmark}</g><g>${DRAWINGS[id] || DRAWINGS.landmark}</g></svg>`;
if (typeof window === "undefined") module.exports = drawing;
else window.mapDrawing = drawing;
})();
