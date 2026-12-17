/* ══════════════════════════════════════════════════════════════
   검은 계시 · 장면 일러스트 (인라인 SVG)
   외부 이미지 없이 CSS/SVG만 사용한다.
   ══════════════════════════════════════════════════════════════ */

function _sil(x, y, s, o, col) {
  const c = col || "#07080a";
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="${o}" fill="${c}">
    <circle cx="0" cy="-42" r="11"/><path d="M-13,-30 C-15,-12 -14,8 -11,26 L-4,26 L-4,4 L4,4 L4,26 L11,26 C14,8 15,-12 13,-30 Z"/>
    <path d="M-13,-28 C-22,-18 -26,-6 -27,4 L-21,6 C-18,-6 -16,-14 -13,-20 Z"/>
    <path d="M13,-28 C22,-18 26,-6 27,4 L21,6 C18,-6 16,-14 13,-20 Z"/></g>`;
}
function _frame(inner) { return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`; }
function _vign() { return `<rect width="800" height="450" fill="url(#vig)"/>`; }
function _base(defs) {
  return `<defs>
    <radialGradient id="vig" cx="50%" cy="45%" r="72%">
      <stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".82"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#20232a"/><stop offset="1" stop-color="#0a0b0e"/>
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2d34"/><stop offset="1" stop-color="#14161b"/>
    </linearGradient>
    <radialGradient id="lamp" cx="50%" cy="0%" r="80%">
      <stop offset="0%" stop-color="#f4e2b4" stop-opacity=".55"/><stop offset="60%" stop-color="#f4e2b4" stop-opacity=".08"/>
      <stop offset="100%" stop-color="#f4e2b4" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3e46"/><stop offset="1" stop-color="#1a1c22"/>
    </linearGradient>
    ${defs || ""}
  </defs>`;
}

const ART = {
  /* 지하 기록실 — 프롤로그 */
  recordroom() {
    let shelves = "";
    for (let s = 0; s < 2; s++) {
      const x = s ? 600 : 40;
      shelves += `<g opacity=".9"><rect x="${x}" y="120" width="150" height="230" fill="#171a20" stroke="#343943"/>
        ${[0,1,2,3].map(i=>`<rect x="${x+8}" y="${132+i*56}" width="134" height="46" fill="#101216" stroke="#2b2f38"/>
        <rect x="${x+16+i*7}" y="${140+i*56}" width="${28+i*9}" height="30" fill="#232730" opacity=".8"/>`).join("")}</g>`;
    }
    return _frame(_base() + `
      <rect width="800" height="450" fill="url(#wall)"/>
      <rect y="300" width="800" height="150" fill="url(#floor)"/>
      ${[0,1,2,3,4,5,6].map(i=>`<path d="M${-40+i*140} 300 L${60+i*120} 450" stroke="#252932" stroke-width="1" opacity=".7"/>`).join("")}
      ${shelves}
      <g class="flick"><ellipse cx="400" cy="60" rx="330" ry="220" fill="url(#lamp)"/>
        <rect x="342" y="0" width="116" height="7" fill="#4a4740"/><rect x="392" y="7" width="16" height="26" fill="#3a382f"/>
        <path d="M370 33 L430 33 L452 58 L348 58 Z" fill="#55524a"/><ellipse cx="400" cy="58" rx="52" ry="7" fill="#f0e0b4" opacity=".85"/></g>
      <g><rect x="300" y="252" width="210" height="12" rx="2" fill="#4a4034" stroke="#5f5340"/>
        <rect x="312" y="264" width="10" height="46" fill="#332b22"/><rect x="488" y="264" width="10" height="46" fill="#332b22"/>
        <path d="M322 244 l52 -12 l58 6 l-6 14 z" fill="#cfc6ae" opacity=".72"/>
        <path d="M360 240 l40 -6" stroke="#8d8471" stroke-width="1" opacity=".7"/>
        <rect x="452" y="238" width="26" height="14" rx="2" fill="#3c3934" stroke="#585349"/></g>
      <g opacity=".95"><rect x="660" y="176" width="96" height="196" fill="#0c0e12" stroke="#3b414c" stroke-width="2"/>
        <rect x="676" y="196" width="64" height="12" rx="2" fill="#2a3038"/><rect x="690" y="222" width="36" height="6" rx="2" fill="#4b5158"/>
        <circle cx="708" cy="250" r="4" fill="#7d3c33"/></g>
      <path d="M540 300 L700 300 L760 450 L500 450 Z" fill="#0b0c10" opacity=".55"/>
      <g stroke="#e8d6a8" stroke-width="1" opacity=".18">
        <path d="M420 90 L360 300"/><path d="M440 90 L560 300"/></g>
      ${_vign()}`);
  },

  /* 회의실 — CHAPTER 1 */
  meeting() {
    const chairs = [[150,300,.86],[288,318,.94],[420,326,1],[548,318,.94],[680,300,.86]];
    return _frame(_base() + `
      <rect width="800" height="450" fill="url(#wall)"/>
      <rect y="292" width="800" height="158" fill="url(#floor)"/>
      <g opacity=".5"><rect x="30" y="60" width="740" height="180" fill="none" stroke="#33383f"/>
        ${[1,2,3,4].map(i=>`<path d="M${30+i*148} 60 L${30+i*148} 240" stroke="#2c3037"/>`).join("")}</g>
      <g transform="translate(0,10)" opacity=".9">
        <ellipse cx="400" cy="430" rx="420" ry="120" fill="url(#lamp)"/>
        <rect x="360" y="0" width="80" height="6" fill="#4c4942"/><rect x="396" y="6" width="8" height="40" fill="#3c3a33"/>
        <path d="M356 46 L444 46 L476 74 L324 74 Z" fill="#57544b"/><ellipse cx="400" cy="74" rx="74" ry="9" fill="#f2e3b8" opacity=".8"/></g>
      ${chairs.map((c,i)=>`<g transform="translate(${c[0]},${c[1]}) scale(${c[2]})">
        <rect x="-26" y="-8" width="52" height="8" rx="3" fill="#20242b"/>
        <rect x="-5" y="-70" width="10" height="62" fill="#171a20"/>
        ${_sil(0,-46,.92,.92)}</g>`).join("")}
      <g><path d="M170 340 L630 340 L700 392 L100 392 Z" fill="#2a241d" stroke="#463c2e" stroke-width="1.5"/>
        <path d="M100 392 L700 392 L700 404 L100 404 Z" fill="#15120e"/>
        <ellipse cx="400" cy="352" rx="60" ry="10" fill="#3b3227" opacity=".7"/>
        <rect x="300" y="344" width="86" height="8" rx="1" fill="#cfc5ab" opacity=".5" transform="rotate(-2 343 348)"/>
        <rect x="430" y="346" width="60" height="9" rx="1" fill="#cfc5ab" opacity=".35" transform="rotate(3 460 350)"/></g>
      ${_vign()}`);
  },

  /* 기록 보관실 — CHAPTER 2 */
  archive() {
    let grid = "";
    for (let side = 0; side < 2; side++) {
      const bx = side ? 470 : 40;
      grid += `<g>`;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          grid += `<rect x="${bx + c*140}" y="${80 + r*78}" width="132" height="70" fill="#161a20" stroke="#2f343d"/>
            <rect x="${bx + c*140 + 10}" y="${88 + r*78}" width="${40 + ((r*3+c*7)%50)}" height="18" fill="#242a33" opacity=".9"/>
            <rect x="${bx + c*140 + 10}" y="${112 + r*78}" width="${70 + ((r*5+c*3)%40)}" height="10" fill="#1b2028"/>`;
        }
      }
      grid += `</g>`;
    }
    return _frame(_base() + `
      <rect width="800" height="450" fill="#0e1015"/>
      <path d="M0 0 L340 0 L300 450 L0 450 Z" fill="#14171d"/>
      <path d="M800 0 L460 0 L500 450 L800 450 Z" fill="#111419"/>
      ${grid}
      <path d="M340 0 L460 0 L500 450 L300 450 Z" fill="url(#floor)" opacity=".9"/>
      <g class="flick"><ellipse cx="400" cy="120" rx="150" ry="240" fill="url(#lamp)"/>
        <rect x="392" y="0" width="16" height="34" fill="#3f3d36"/><circle cx="400" cy="40" r="9" fill="#f3e4ba" opacity=".9"/></g>
      <g><rect x="300" y="332" width="200" height="10" fill="#3a3227" stroke="#544733"/>
        <rect x="318" y="342" width="8" height="66" fill="#2b241b"/><rect x="472" y="342" width="8" height="66" fill="#2b241b"/>
        <rect x="336" y="318" width="62" height="14" fill="#cfc4a8" opacity=".6" transform="rotate(-6 367 325)"/>
        <rect x="410" y="316" width="54" height="16" fill="#c9bea2" opacity=".45" transform="rotate(4 437 324)"/>
        <rect x="452" y="330" width="26" height="26" fill="#2f2a22" stroke="#4a4033"/></g>
      <path d="M300 450 L340 300 L460 300 L500 450 Z" fill="#05060a" opacity=".4"/>
      ${_vign()}`);
  },

  /* 통제실 — CHAPTER 3 */
  control() {
    let screens = "";
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const on = (r * 4 + c) % 3 !== 1;
      screens += `<g><rect x="${118 + c*142}" y="${70 + r*96}" width="128" height="82" rx="2" fill="#0b0f13" stroke="#3a4049"/>
        ${on ? `<rect x="${124 + c*142}" y="${76 + r*96}" width="116" height="70" fill="#121a20"/>
        <path d="M${124+c*142} ${146+r*96} L${240+c*142} ${146+r*96}" stroke="#2c3a42"/>
        <rect x="${132+c*142}" y="${84+r*96}" width="${30+(c*13%50)}" height="3" fill="#4d6f66" opacity=".8"/>
        <rect x="${132+c*142}" y="${92+r*96}" width="${20+(c*7%40)}" height="3" fill="#3d5a55" opacity=".6"/>` : `<rect x="${124+c*142}" y="${76+r*96}" width="116" height="70" fill="#080a0d"/>
        <text x="${182+c*142}" y="${118+r*96}" font-family="monospace" font-size="12" fill="#333c44" text-anchor="middle">NO SIGNAL</text>`}</g>`;
    }
    return _frame(_base() + `
      <rect width="800" height="450" fill="url(#wall)"/>
      <rect y="300" width="800" height="150" fill="url(#floor)"/>
      ${screens}
      <rect x="90" y="252" width="620" height="10" fill="#2b3038"/>
      <g><path d="M60 340 L740 340 L780 400 L20 400 Z" fill="#1e222a" stroke="#39404a"/>
        <rect x="300" y="348" width="200" height="46" rx="3" fill="#141820" stroke="#333b46"/>
        ${[0,1,2,3,4,5].map(i=>`<circle cx="${318+i*30}" cy="362" r="4" fill="${i%3===0?"#9d5a3f":"#3f5a4c"}" opacity="${i%2?.5:.9}"/>`).join("")}
        <rect x="316" y="376" width="168" height="6" rx="2" fill="#2c333d"/></g>
      <g transform="translate(640,340)">${_sil(0,-30,1.05,.55,"#0a0c10")}</g>
      <ellipse cx="400" cy="70" rx="300" ry="150" fill="url(#lamp)" opacity=".5"/>
      ${_vign()}`);
  },

  /* 심문실 — CHAPTER 4 */
  interrogation() {
    return _frame(_base() + `
      <rect width="800" height="450" fill="url(#wall)"/>
      <rect y="316" width="800" height="134" fill="url(#floor)"/>
      <g opacity=".35" stroke="#3b414a">${[0,1,2,3].map(i=>`<path d="M0 ${100+i*54} L800 ${100+i*54}"/>`).join("")}</g>
      <g class="flick"><ellipse cx="400" cy="150" rx="250" ry="240" fill="url(#lamp)"/>
        <rect x="398" y="0" width="4" height="46" fill="#4a4740"/><circle cx="400" cy="52" r="8" fill="#f6e8c2"/>
        <path d="M368 62 L432 62 L452 82 L348 82 Z" fill="#4f4c44"/></g>
      <g><rect x="250" y="300" width="300" height="14" rx="3" fill="#3d3327" stroke="#584a36"/>
        <rect x="266" y="314" width="12" height="76" fill="#2a231a"/><rect x="522" y="314" width="12" height="76" fill="#2a231a"/>
        <rect x="330" y="286" width="72" height="12" fill="#d5cab0" opacity=".55" transform="rotate(-3 366 292)"/>
        <rect x="470" y="240" width="40" height="50" rx="3" fill="#242830" stroke="#3c434e"/>
        <circle cx="490" cy="252" r="4" fill="#8a4038"/></g>
      <g transform="translate(180,318)">${_sil(0,-40,1.15,.9)}</g>
      <g transform="translate(636,318)">${_sil(0,-40,1.15,.9)}</g>
      <g opacity=".5"><rect x="640" y="86" width="120" height="150" fill="#101419" stroke="#39404a"/>
        <rect x="652" y="98" width="96" height="126" fill="#1a2028"/></g>
      ${_vign()}`);
  },

  /* 복도 — CHAPTER 5 */
  corridor() {
    let doors = "";
    for (let i = 0; i < 4; i++) {
      const f = 1 - i * .19, w = 90 * f, h = 170 * f, x = 400 - 210 * f - w / 2 + i * 6, y = 300 - h + i * 16;
      doors += `<g opacity="${1 - i*.16}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0f13" stroke="#39404b"/>
        <rect x="${x+w-10}" y="${y+h*0.45}" width="5" height="12" fill="#6a6250" opacity=".7"/></g>`;
      const xr = 400 + 210 * f - w / 2 + i * 6;
      doors += `<g opacity="${1 - i*.16}"><rect x="${xr}" y="${y}" width="${w}" height="${h}" fill="#0d0f13" stroke="#39404b"/></g>`;
    }
    return _frame(_base() + `
      <rect width="800" height="450" fill="#0b0d11"/>
      <path d="M0 0 L320 300 L320 450 L0 450 Z" fill="#161920"/>
      <path d="M800 0 L480 300 L480 450 L800 450 Z" fill="#14171d"/>
      <path d="M320 300 L480 300 L480 450 L320 450 Z" fill="#0a0c10"/>
      <path d="M320 300 L480 300 L480 450 L320 450 Z" fill="url(#floor)" opacity=".5"/>
      ${doors}
      <path d="M400 60 L400 330" stroke="#20242c"/>
      ${[0,1,2].map(i=>`<g class="flick"><ellipse cx="400" cy="${110+i*90}" rx="${70-i*10}" ry="16" fill="#e9d9ac" opacity="${.20-i*.04}"/>
        <rect x="${390-i}" y="${96+i*90}" width="${20+i*2}" height="5" fill="#4c4a43"/></g>`).join("")}
      <ellipse cx="400" cy="360" rx="190" ry="60" fill="url(#lamp)" opacity=".35"/>
      ${_vign()}`);
  },

  /* 검은 계시 — CHAPTER 6 */
  void() {
    let rings = "";
    for (let i = 1; i <= 9; i++) rings += `<circle cx="400" cy="222" r="${i*38}" fill="none" stroke="#c9a86a" stroke-width=".7" opacity="${.30 - i*.027}"/>`;
    return _frame(_base(`<radialGradient id="eye" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c9a86a" stop-opacity=".5"/><stop offset="38%" stop-color="#6b5a38" stop-opacity=".12"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>`) + `
      <rect width="800" height="450" fill="#040507"/>
      ${rings}
      <circle cx="400" cy="222" r="120" fill="url(#eye)"/>
      <path d="M400 118 L400 326" stroke="#e6d3a4" stroke-width="1" opacity=".55"/>
      <path d="M300 222 L500 222" stroke="#e6d3a4" stroke-width="1" opacity=".3"/>
      <g opacity=".8"><path d="M400 190 C420 200 424 232 404 250 C384 238 384 208 400 190 Z" fill="#0a0b0d" stroke="#c9a86a" stroke-width="1"/>
        <circle cx="400" cy="220" r="6" fill="#c9a86a" opacity=".8"/></g>
      <g stroke="#000" stroke-width="1" opacity=".6">${[0,1,2,3,4,5,6].map(i=>`<path d="M${-100+i*140} 450 L${200+i*90} 0"/>`).join("")}</g>
      ${_vign()}`);
  },

  /* CCTV 화면 */
  cctv() {
    return _frame(`<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1e2a22"/><stop offset="1" stop-color="#0a1210"/></linearGradient></defs>
      <rect width="800" height="450" fill="#0a1210"/>
      <rect x="0" y="0" width="800" height="450" fill="url(#gr)" opacity=".8"/>
      <g stroke="#2b4a3c" stroke-width="1" opacity=".4">${[0,1,2,3,4,5,6,7,8].map(i=>`<path d="M${i*100} 0 L${i*100} 450"/>`).join("")}
        ${[0,1,2,3,4].map(i=>`<path d="M0 ${i*100} L800 ${i*100}"/>`).join("")}</g>
      <rect x="470" y="120" width="180" height="330" fill="#060d0b"/>
      <path d="M470 130 L650 130 L690 450 L430 450 Z" fill="none" stroke="#3f6b58" stroke-width="2"/>
      <g transform="translate(548,300) scale(1.5)" opacity=".92" fill="#040807">
        <circle cx="0" cy="-46" r="12"/><path d="M-14,-32 C-16,-12 -15,10 -12,30 L-4,30 L-4,4 L4,4 L4,30 L12,30 C15,10 16,-12 14,-32 Z"/>
        <path d="M14,-30 C24,-20 28,-8 28,2 L22,4 C20,-8 17,-16 14,-22 Z"/></g>
      <rect x="590" y="286" width="26" height="18" fill="#0b1512" stroke="#39604f" opacity=".9"/>
      <g font-family="monospace" fill="#7fbfa4" font-size="13" opacity=".85">
        <text x="26" y="40">CAM-04</text><text x="26" y="62">2014-11-21</text><text x="26" y="84">23:04:02</text></g>
      <rect x="0" y="0" width="800" height="450" fill="none" stroke="#4d7f68" stroke-width="6" opacity=".2"/>
      <g opacity=".25">${Array.from({length:26}).map((_,i)=>`<rect x="0" y="${i*18}" width="800" height="${i%3?1:2}" fill="#9ad4ba" opacity="${.05+(i%4)*.02}"/>`).join("")}</g>
      <rect width="800" height="450" fill="url(#vig)"/>`);
  },

  /* 문서 클로즈업 */
  document() {
    return _frame(_base() + `
      <rect width="800" height="450" fill="#0d0e12"/>
      <ellipse cx="400" cy="120" rx="300" ry="200" fill="url(#lamp)" opacity=".55"/>
      <g transform="rotate(-2 400 250)"><rect x="180" y="90" width="440" height="300" fill="#e7e0cf"/>
        <rect x="196" y="110" width="408" height="260" fill="none" stroke="#c3b89f"/>
        ${[0,1,2,3,4,5,6,7,8,9].map(i=>`<rect x="216" y="${132+i*24}" width="${150+((i*47)%210)}" height="6" fill="#8d8471" opacity=".5"/>`).join("")}
        <rect x="216" y="128" width="120" height="10" fill="#5c5344" opacity=".8"/></g>
      <g><rect x="600" y="330" width="150" height="90" fill="#1c2027" stroke="#39404a"/>
        <rect x="616" y="346" width="118" height="58" fill="#0f1216"/></g>
      <path d="M0 380 L800 380" stroke="#000" opacity=".5"/>
      ${_vign()}`);
  },

  /* 엔딩 · 불완전한 탈출 */
  endEscape() {
    return _frame(_base(`<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#c9b28a"/><stop offset="1" stop-color="#6c6a5e"/></linearGradient>`) + `
      <rect width="800" height="450" fill="#0a0b0e"/>
      <rect x="330" y="60" width="230" height="360" fill="url(#dawn)"/>
      <path d="M0 0 L330 0 L330 450 L0 450 Z" fill="#07080a"/>
      <path d="M800 0 L560 0 L560 450 L800 450 Z" fill="#07080a"/>
      <rect x="300" y="40" width="30" height="410" fill="#101216"/>
      <g transform="translate(440,330) scale(1.6)" opacity=".93" fill="#0a0b0e">
        <circle cx="0" cy="-46" r="12"/><path d="M-14,-32 C-16,-12 -15,10 -12,30 L-4,30 L-4,4 L4,4 L4,30 L12,30 C15,10 16,-12 14,-32 Z"/>
        <path d="M-14,-30 C-24,-20 -28,-8 -28,2 L-22,4 C-20,-8 -17,-16 -14,-22 Z"/>
        <path d="M14,-30 C22,-22 26,-14 28,-4 L23,-2 C20,-12 17,-18 14,-22 Z"/></g>
      <path d="M330 420 L560 420 L620 450 L270 450 Z" fill="#b9a98a" opacity=".35"/>
      <ellipse cx="445" cy="120" rx="180" ry="120" fill="#f0e3c4" opacity=".18"/>
      ${_vign()}`);
  },

  /* 엔딩 · 침묵의 대가 */
  endSilence() {
    return _frame(_base() + `
      <rect width="800" height="450" fill="#08090c"/>
      <ellipse cx="400" cy="90" rx="240" ry="160" fill="url(#lamp)" opacity=".35"/>
      <g transform="rotate(-1 400 260)"><rect x="250" y="110" width="300" height="280" fill="#dcd5c4" opacity=".92"/>
        <rect x="264" y="130" width="272" height="240" fill="none" stroke="#b8ae96" opacity=".7"/>
        <rect x="286" y="168" width="180" height="14" fill="#6b6353" opacity=".55"/>
        <rect x="286" y="196" width="228" height="4" fill="#8d8471" opacity=".35"/>
        <rect x="286" y="212" width="212" height="4" fill="#8d8471" opacity=".25"/></g>
      <path d="M250 390 L550 390 L620 450 L180 450 Z" fill="#14161b"/>
      <g opacity=".6"><rect x="600" y="60" width="120" height="160" fill="#0d0f13" stroke="#2c3038"/></g>
      ${_vign()}`);
  },

  /* 엔딩 · 검은 계시(진실) */
  endTruth() {
    return _frame(_base(`<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#f3e3bd" stop-opacity=".9"/><stop offset="100%" stop-color="#f3e3bd" stop-opacity="0"/></linearGradient>`) + `
      <rect width="800" height="450" fill="#06070a"/>
      <path d="M340 450 L460 450 L620 0 L180 0 Z" fill="url(#beam)" opacity=".28"/>
      ${[0,1,2,3,4].map(i=>`<g transform="translate(${180+i*120},${300-i*14}) rotate(${-6+i*3})">
        <rect width="150" height="110" fill="#e2dac7" opacity="${.55-i*.06}"/>
        ${[0,1,2,3].map(j=>`<rect x="14" y="${16+j*20}" width="${100-((i+j)*11%40)}" height="4" fill="#6b6353" opacity=".5"/>`).join("")}</g>`).join("")}
      <circle cx="400" cy="200" r="150" fill="url(#vig)" opacity=".4"/>
      ${_vign()}`);
  },

  /* 엔딩 · 마지막 기록 */
  endRecord() {
    return _frame(_base() + `
      <rect width="800" height="450" fill="#05060a"/>
      <ellipse cx="400" cy="150" rx="260" ry="200" fill="url(#lamp)" opacity=".45"/>
      <g><rect x="250" y="130" width="300" height="220" fill="#14110c" fill-opacity=".9" stroke="#4a3f2b" stroke-width="2"/>
        <rect x="266" y="146" width="268" height="188" fill="#1c1811"/>
        <rect x="286" y="176" width="180" height="8" fill="#c9b489" opacity=".5"/>
        <rect x="286" y="200" width="228" height="3" fill="#8d7a52" opacity=".4"/>
        <rect x="286" y="216" width="200" height="3" fill="#8d7a52" opacity=".3"/>
        <rect x="286" y="232" width="220" height="3" fill="#8d7a52" opacity=".25"/>
        <circle cx="400" cy="250" r="26" fill="none" stroke="#8f3f38" stroke-width="1.5" opacity=".6"/>
        <text x="400" y="256" font-family="monospace" font-size="9" fill="#b56b60" text-anchor="middle" opacity=".8">SEALED</text></g>
      <g transform="rotate(2 400 400)"><rect x="300" y="352" width="200" height="70" fill="#dcd5c4" opacity=".8"/>
        <rect x="316" y="370" width="140" height="5" fill="#6b6353" opacity=".6"/>
        <rect x="316" y="384" width="110" height="4" fill="#6b6353" opacity=".4"/></g>
      ${_vign()}`);
  },

  /* 타이틀 */
  title() {
    return _frame(_base() + `
      <rect width="800" height="450" fill="#07080b"/>
      <path d="M0 0 L800 0 L800 300 L0 300 Z" fill="#0d0f14"/>
      <g class="flick"><ellipse cx="400" cy="110" rx="260" ry="180" fill="url(#lamp)" opacity=".5"/>
        <rect x="380" y="0" width="40" height="8" fill="#454239"/><rect x="396" y="8" width="8" height="30" fill="#3a382f"/>
        <path d="M364 38 L436 38 L470 62 L330 62 Z" fill="#524f47"/></g>
      <rect y="300" width="800" height="150" fill="url(#floor)"/>
      ${[0,1,2,3,4,5].map(i=>`<path d="M${-40+i*170} 300 L${60+i*140} 450" stroke="#252932"/>`).join("")}
      <g transform="translate(400,300) scale(2.1)">${_sil(0,0,1,.75,"#05060a")}</g>
      ${_vign()}`);
  }
};

function art(key, cls) {
  const f = ART[key] || ART.recordroom;
  return `<div class="art ${cls || ""}">${f()}<div class="grain"></div></div>`;
}
