/**
 * tvN 뇌섹시대 - 문제적 남자 (#33 난이도 하 / #34 난이도 중·상)
 * 네온 퀴즈 인포그래픽 SVG 생성기
 */

const SVG_OPEN =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 320" style="width:100%; max-width:660px; height:auto; border-radius:18px; background:#09071a; border:2px solid rgba(168,85,247,0.55); box-shadow:0 0 32px rgba(168,85,247,0.22);">';
const SVG_DEFS = `
  <defs>
    <pattern id="neonGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(168,85,247,0.12)" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="680" height="320" fill="#09071a"/>
  <rect width="680" height="320" fill="url(#neonGrid)"/>
`;
const SVG_CLOSE = '</svg>';

const INFOGRAPHICS = {
  // =========================================================
  // #33 난이도 하 (e1 ~ e10)
  // =========================================================
  // e1: 주차장 뒤집기 (16, 06, 68, 88, ?, 98)
  e1: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON BRAIN PUZZLE · 주차장 빈칸 추리</text>
    <g stroke="#22d3ee" stroke-width="2.5" fill="rgba(34,211,238,0.08)">
      <rect x="35" y="75" width="92" height="175" rx="10"/>
      <rect x="140" y="75" width="92" height="175" rx="10"/>
      <rect x="245" y="75" width="92" height="175" rx="10"/>
      <rect x="350" y="75" width="92" height="175" rx="10"/>
      <rect x="455" y="75" width="92" height="175" rx="10" stroke="#fb7185" fill="rgba(251,113,133,0.16)"/>
      <rect x="560" y="75" width="92" height="175" rx="10"/>
    </g>
    <g text-anchor="middle" font-size="40" font-weight="900" fill="#f8fafc">
      <text x="81" y="178">16</text>
      <text x="186" y="178">06</text>
      <text x="291" y="178">68</text>
      <text x="396" y="178">88</text>
      <text x="606" y="178">98</text>
    </g>
    <!-- 빨간 자동차 -->
    <rect x="468" y="96" width="66" height="132" rx="16" fill="#fb7185" stroke="#ffe4e6" stroke-width="2.5"/>
    <rect x="478" y="116" width="46" height="30" rx="6" fill="#0f172a"/>
    <rect x="478" y="182" width="46" height="22" rx="6" fill="#0f172a"/>
    <text x="501" y="174" text-anchor="middle" font-size="26" font-weight="900" fill="#ffffff">?</text>
    <text x="340" y="290" text-anchor="middle" font-size="15" fill="#a3e635" font-weight="700">TIP: 차가 주차된 방향에서 바라보면?</text>
  `,

  // e2: 숫자 동그라미 개수 (8809=6, 7111=0, 6666=4, 9312=1, 8096=?)
  e2: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON BRAIN PUZZLE · 암호 해독</text>
    <g font-size="30" font-weight="900" fill="#f8fafc">
      <rect x="65" y="64" width="250" height="52" rx="12" fill="rgba(168,85,247,0.16)" stroke="#a855f7"/>
      <text x="190" y="100" text-anchor="middle">8809  =  <tspan fill="#a3e635">6</tspan></text>

      <rect x="365" y="64" width="250" height="52" rx="12" fill="rgba(168,85,247,0.16)" stroke="#a855f7"/>
      <text x="490" y="100" text-anchor="middle">7111  =  <tspan fill="#a3e635">0</tspan></text>

      <rect x="65" y="132" width="250" height="52" rx="12" fill="rgba(168,85,247,0.16)" stroke="#a855f7"/>
      <text x="190" y="168" text-anchor="middle">6666  =  <tspan fill="#a3e635">4</tspan></text>

      <rect x="365" y="132" width="250" height="52" rx="12" fill="rgba(168,85,247,0.16)" stroke="#a855f7"/>
      <text x="490" y="168" text-anchor="middle">9312  =  <tspan fill="#a3e635">1</tspan></text>
    </g>
    <rect x="165" y="210" width="350" height="72" rx="16" fill="rgba(251,191,36,0.16)" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="340" y="257" text-anchor="middle" font-size="38" font-weight="900" fill="#fef3c7">8096  =  <tspan fill="#fbbf24">?</tspan></text>
  `,

  // e3: O T T F F S S E N ?
  e3: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON SEQUENCE · 알파벳 수열</text>
    <g font-size="34" font-weight="900" text-anchor="middle">
      ${['O', 'T', 'T', 'F', 'F', 'S', 'S', 'E', 'N', '?']
        .map((ch, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const x = 100 + col * 120;
          const y = 110 + row * 105;
          const isQ = ch === '?';
          return `
            <rect x="${x - 42}" y="${y - 42}" width="84" height="72" rx="14"
              fill="${isQ ? 'rgba(163,230,53,0.2)' : 'rgba(168,85,247,0.18)'}"
              stroke="${isQ ? '#a3e635' : '#a855f7'}" stroke-width="2.5"/>
            <text x="${x}" y="${y + 6}" fill="${isQ ? '#a3e635' : '#ffffff'}">${ch}</text>
          `;
        })
        .join('')}
    </g>
    <text x="340" y="294" text-anchor="middle" font-size="15" fill="#94a3b8">영어로 숫자를 세어보세요 (1, 2, 3...)</text>
  `,

  // e4: 밭(田) - 밭둑(口) = ?
  e4: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">한자 발상 퀴즈 · 나이는 몇 살?</text>
    <rect x="110" y="75" width="130" height="130" rx="14" fill="rgba(251,191,36,0.12)" stroke="#fbbf24" stroke-width="3"/>
    <text x="175" y="162" text-anchor="middle" font-size="82" font-weight="900" fill="#fbbf24">田</text>
    <text x="275" y="155" text-anchor="middle" font-size="48" font-weight="900" fill="#fb7185">−</text>
    <rect x="310" y="75" width="130" height="130" rx="14" fill="rgba(251,113,133,0.12)" stroke="#fb7185" stroke-width="3"/>
    <text x="375" y="162" text-anchor="middle" font-size="82" font-weight="900" fill="#fb7185">口</text>
    <text x="472" y="155" text-anchor="middle" font-size="44" font-weight="900" fill="#a3e635">=</text>
    <rect x="505" y="75" width="100" height="130" rx="14" fill="rgba(163,230,53,0.16)" stroke="#a3e635" stroke-width="3"/>
    <text x="555" y="158" text-anchor="middle" font-size="56" font-weight="900" fill="#a3e635">?</text>
    <text x="340" y="264" text-anchor="middle" font-size="20" font-weight="800" fill="#e2e8f0">“밭(田)에서 테두리 밭둑(口)이 사라지면?”</text>
  `,

  // e5: ONE->N, TWO->W, THREE->H, FOUR->O, FIVE->?
  e5: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON WORD CODE · 단어 규칙</text>
    <g font-size="25" font-weight="800">
      <rect x="65" y="68" width="250" height="48" rx="10" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="190" y="100" text-anchor="middle" fill="#ffffff">ONE  →  <tspan fill="#a3e635">N</tspan></text>
      <rect x="365" y="68" width="250" height="48" rx="10" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="490" y="100" text-anchor="middle" fill="#ffffff">TWO  →  <tspan fill="#a3e635">W</tspan></text>
      <rect x="65" y="132" width="250" height="48" rx="10" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="190" y="164" text-anchor="middle" fill="#ffffff">THREE  →  <tspan fill="#a3e635">H</tspan></text>
      <rect x="365" y="132" width="250" height="48" rx="10" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="490" y="164" text-anchor="middle" fill="#ffffff">FOUR  →  <tspan fill="#a3e635">O</tspan></text>
    </g>
    <rect x="175" y="206" width="330" height="68" rx="14" fill="rgba(168,85,247,0.22)" stroke="#a855f7" stroke-width="2.5"/>
    <text x="340" y="250" text-anchor="middle" font-size="34" font-weight="900" fill="#ffffff">FIVE  →  <tspan fill="#fbbf24">?</tspan></text>
  `,

  // e6: Starts with T, filled with T, ends in T
  e6: `
    <text x="340" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">ENGLISH RIDDLE · 문제적남자 언어 퀴즈</text>
    <rect x="75" y="72" width="530" height="160" rx="18" fill="rgba(168,85,247,0.14)" stroke="#a855f7" stroke-width="2"/>
    <text x="340" y="122" text-anchor="middle" font-size="24" font-weight="800" fill="#f8fafc">Starts with  <tspan fill="#a3e635">'T'</tspan></text>
    <text x="340" y="164" text-anchor="middle" font-size="24" font-weight="800" fill="#f8fafc">Filled with  <tspan fill="#fbbf24">'T'</tspan> (Tea)</text>
    <text x="340" y="206" text-anchor="middle" font-size="24" font-weight="800" fill="#f8fafc">Ends in  <tspan fill="#fb7185">'T'</tspan></text>
    <text x="340" y="280" text-anchor="middle" font-size="20" font-weight="800" fill="#22d3ee">이 물건(영단어)은 무엇일까요? ☕</text>
  `,

  // e7: 11월 성냥개비 3개 움직여 12월 오게 하기
  e7: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">주우재 출제 · 성냥개비 발상 퀴즈</text>
    <rect x="75" y="72" width="210" height="150" rx="16" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" stroke-width="2"/>
    <text x="180" y="112" text-anchor="middle" font-size="20" font-weight="800" fill="#fde68a">현재: 11월</text>
    <text x="180" y="182" text-anchor="middle" font-size="68">🌙</text>
    <path d="M310 148 L368 148" stroke="#a3e635" stroke-width="6" stroke-linecap="round"/>
    <polygon points="362,135 386,148 362,161" fill="#a3e635"/>
    <rect x="405" y="72" width="205" height="150" rx="16" fill="rgba(163,230,53,0.12)" stroke="#a3e635" stroke-width="2"/>
    <text x="507" y="116" text-anchor="middle" font-size="20" font-weight="800" fill="#ecfccb">12월이 빨리 오려면?</text>
    <text x="507" y="176" text-anchor="middle" font-size="38" font-weight="900" fill="#a3e635">??? 달</text>
    <text x="340" y="274" text-anchor="middle" font-size="16" fill="#cbd5e1">성냥개비 3개를 움직여 무슨 단어를 만들었을까요?</text>
  `,

  // e8: 정육각형에 선 1개로 삼각형 2개 만들기
  e8: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">서울대생 70%가 막힌 레전드 공간 퀴즈</text>
    <polygon points="340,72 440,122 440,218 340,268 240,218 240,122" fill="rgba(168,85,247,0.16)" stroke="#a855f7" stroke-width="5"/>
    <text x="340" y="178" text-anchor="middle" font-size="34" font-weight="900" fill="#fbbf24">선 1개 = 🔺 2개</text>
    <text x="340" y="302" text-anchor="middle" font-size="15" fill="#94a3b8">곡선(한붓그리기)도 선 1개로 인정! 무엇을 그리면 될까요?</text>
  `,

  // e9: 구슬 10개를 3개 컵에 홀수 개씩
  e9: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">창의 논리 퍼즐 · 컵과 구슬 딜레마</text>
    <text x="340" y="84" text-anchor="middle" font-size="22" font-weight="800" fill="#fbbf24">구슬 10개 🔵 × 10  →  컵 3개에 각각 [홀수] 개씩!</text>
    <g stroke="#22d3ee" stroke-width="4" fill="rgba(34,211,238,0.1)">
      <polygon points="120,125 200,125 186,225 134,225"/>
      <polygon points="300,125 380,125 366,225 314,225"/>
      <polygon points="480,125 560,125 546,225 494,225"/>
    </g>
    <text x="160" y="185" text-anchor="middle" font-size="24" font-weight="900" fill="#a3e635">홀수</text>
    <text x="340" y="185" text-anchor="middle" font-size="24" font-weight="900" fill="#a3e635">홀수</text>
    <text x="520" y="185" text-anchor="middle" font-size="24" font-weight="900" fill="#a3e635">홀수</text>
    <text x="340" y="274" text-anchor="middle" font-size="16" fill="#f8fafc">홀수+홀수+홀수 = 홀수인데… 어떻게 10개를 담을까요?</text>
  `,

  // e10: SBIANXLEATNTEARS -> SIX LETTER 지우기 -> BANANA
  e10: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">암호 해독 · 여섯 글자를 지워라!</text>
    <rect x="45" y="88" width="590" height="86" rx="16" fill="rgba(168,85,247,0.18)" stroke="#a855f7" stroke-width="2.5"/>
    <text x="340" y="144" text-anchor="middle" font-size="34" font-weight="900" letter-spacing="4" fill="#a3e635">SBIANXLEATNTEARS</text>
    <text x="340" y="220" text-anchor="middle" font-size="22" font-weight="800" fill="#fbbf24">위 알파벳에서 '여섯 글자'를 지우면 남는 과일은?</text>
    <text x="340" y="264" text-anchor="middle" font-size="15" fill="#94a3b8">힌트: 영어로 '여섯 글자' = S I X  L E T T E R</text>
  `,

  // =========================================================
  // #34 난이도 중·상 (h1 ~ h10)
  // =========================================================
  // h1: 다잉 메시지 '수어어' -> 조상호
  h1: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">NEON MYSTERY · 다잉 메시지 추리</text>
    <rect x="75" y="68" width="215" height="170" rx="16" fill="rgba(251,113,133,0.14)" stroke="#fb7185" stroke-width="2.5"/>
    <text x="182" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#ffe4e6">피해자의 마지막 메모</text>
    <text x="182" y="178" text-anchor="middle" font-size="48" font-weight="900" fill="#fb7185">수어어</text>
    <rect x="325" y="68" width="280" height="170" rx="16" fill="rgba(168,85,247,0.14)" stroke="#a855f7" stroke-width="2"/>
    <text x="465" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#e9d5ff">용의자 4명</text>
    <text x="465" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">1. 조상호   2. 이수억</text>
    <text x="465" y="182" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">3. 최수호   4. 박홍수</text>
    <text x="340" y="282" text-anchor="middle" font-size="15" fill="#a3e635">TIP: 피해자가 반대편에서 거꾸로 적었다면?</text>
  `,

  // h2: 19 - 18 = 18 성냥 1개 움직이기
  h2: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">성냥개비 등식 · 선 1개만 이동하라!</text>
    <rect x="65" y="82" width="550" height="120" rx="18" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="340" y="160" text-anchor="middle" font-size="68" font-weight="900" letter-spacing="8" fill="#ffffff">19 - 18 = 18</text>
    <text x="340" y="252" text-anchor="middle" font-size="19" font-weight="800" fill="#a3e635">등호(=)는 그대로 두고 성냥 1개만 움직여 참으로 만들면?</text>
  `,

  // h3: 9 + 5 = 2, 8 + 7 = ? (12시간 시계 연산)
  h3: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">창의 연산 퍼즐 · 이상한 덧셈</text>
    <rect x="85" y="75" width="230" height="80" rx="14" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="2.5"/>
    <text x="200" y="128" text-anchor="middle" font-size="40" font-weight="900" fill="#ffffff">9 + 5 = <tspan fill="#a3e635">2</tspan></text>
    <rect x="365" y="75" width="230" height="80" rx="14" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="2.5"/>
    <text x="480" y="128" text-anchor="middle" font-size="40" font-weight="900" fill="#ffffff">10 + 4 = <tspan fill="#a3e635">2</tspan></text>
    <rect x="165" y="182" width="350" height="84" rx="16" fill="rgba(251,113,133,0.18)" stroke="#fb7185" stroke-width="2.5"/>
    <text x="340" y="238" text-anchor="middle" font-size="44" font-weight="900" fill="#ffffff">8 + 7 = <tspan fill="#fbbf24">?</tspan></text>
    <text x="340" y="298" text-anchor="middle" font-size="14" fill="#94a3b8">벽에 걸려 있는 둥근 시계를 떠올려보세요 🕒</text>
  `,

  // h4: J, F, M, A, M, J, J, ?
  h4: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON CALENDAR CODE · 알파벳 수열</text>
    <g font-size="36" font-weight="900" text-anchor="middle">
      ${['J', 'F', 'M', 'A', 'M', 'J', 'J', '?']
        .map((ch, idx) => {
          const x = 68 + idx * 77;
          const isQ = ch === '?';
          return `
            <rect x="${x - 30}" y="95" width="60" height="90" rx="12"
              fill="${isQ ? 'rgba(251,191,36,0.22)' : 'rgba(168,85,247,0.18)'}"
              stroke="${isQ ? '#fbbf24' : '#a855f7'}" stroke-width="2.5"/>
            <text x="${x}" y="153" fill="${isQ ? '#fbbf24' : '#ffffff'}">${ch}</text>
          `;
        })
        .join('')}
    </g>
    <text x="340" y="248" text-anchor="middle" font-size="18" font-weight="700" fill="#a3e635">1년 12달(January, February...)을 떠올리면?</text>
  `,

  // h5: 5+3=28, 9+1=810, 8+6=214, 5+4=19, 7+3=?
  h5: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#a5b4fc">NEON PATTERN · 규칙 추리</text>
    <g font-size="28" font-weight="900" fill="#ffffff">
      <rect x="65" y="64" width="250" height="48" rx="10" fill="rgba(168,85,247,0.15)" stroke="#a855f7"/>
      <text x="190" y="98" text-anchor="middle">5 + 3 = <tspan fill="#22d3ee">28</tspan></text>
      <rect x="365" y="64" width="250" height="48" rx="10" fill="rgba(168,85,247,0.15)" stroke="#a855f7"/>
      <text x="490" y="98" text-anchor="middle">9 + 1 = <tspan fill="#22d3ee">810</tspan></text>
      <rect x="65" y="128" width="250" height="48" rx="10" fill="rgba(168,85,247,0.15)" stroke="#a855f7"/>
      <text x="190" y="162" text-anchor="middle">8 + 6 = <tspan fill="#22d3ee">214</tspan></text>
      <rect x="365" y="128" width="250" height="48" rx="10" fill="rgba(168,85,247,0.15)" stroke="#a855f7"/>
      <text x="490" y="162" text-anchor="middle">5 + 4 = <tspan fill="#22d3ee">19</tspan></text>
    </g>
    <rect x="175" y="202" width="330" height="72" rx="14" fill="rgba(163,230,53,0.18)" stroke="#a3e635" stroke-width="2.5"/>
    <text x="340" y="250" text-anchor="middle" font-size="38" font-weight="900" fill="#ffffff">7 + 3 = <tspan fill="#a3e635">?</tspan></text>
  `,

  // h6: 2(3), 4(4), 6(3), 8(5), 10(3), 12(?)
  h6: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">고난이도 암호 · 괄호 안 숫자의 비밀</text>
    <g font-size="28" font-weight="900" text-anchor="middle">
      <rect x="60" y="70" width="170" height="60" rx="12" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="145" y="110" fill="#ffffff">2 → <tspan fill="#a3e635">( 3 )</tspan></text>
      <rect x="255" y="70" width="170" height="60" rx="12" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="340" y="110" fill="#ffffff">4 → <tspan fill="#a3e635">( 4 )</tspan></text>
      <rect x="450" y="70" width="170" height="60" rx="12" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="535" y="110" fill="#ffffff">6 → <tspan fill="#a3e635">( 3 )</tspan></text>

      <rect x="60" y="154" width="170" height="60" rx="12" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="145" y="194" fill="#ffffff">8 → <tspan fill="#a3e635">( 5 )</tspan></text>
      <rect x="255" y="154" width="170" height="60" rx="12" fill="rgba(34,211,238,0.12)" stroke="#22d3ee"/>
      <text x="340" y="194" fill="#ffffff">10 → <tspan fill="#a3e635">( 3 )</tspan></text>
      <rect x="450" y="154" width="170" height="60" rx="12" fill="rgba(251,191,36,0.2)" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="535" y="194" fill="#ffffff">12 → <tspan fill="#fbbf24">( ? )</tspan></text>
    </g>
    <text x="340" y="268" text-anchor="middle" font-size="16" fill="#e2e8f0">TWO(3), FOUR(4), SIX(3), EIGHT(5), TEN(3)... 그렇다면 TWELVE는?</text>
  `,

  // h7: 5 + 5 + 5 = 550 선 1개만 추가해 참 만들기
  h7: `
    <text x="340" y="40" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">뇌섹 레전드 · 직선 단 1개만 추가하라!</text>
    <rect x="65" y="82" width="550" height="118" rx="18" fill="rgba(251,113,133,0.12)" stroke="#fb7185" stroke-width="2.5"/>
    <text x="340" y="158" text-anchor="middle" font-size="58" font-weight="900" letter-spacing="4" fill="#ffffff">5 + 5 + 5 = 550</text>
    <text x="340" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#fbbf24">등호(=)를 ≠로 바꾸지 말고! 덧셈 기호(+) 하나를 자세히 보세요!</text>
  `,

  // h8: 데칼코마니 암호 (ㄱ, ㄴ, ㄷ 다음 ?)
  h8: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">대칭 암호 추리 · 다음 그림은?</text>
    <g stroke="#a855f7" stroke-width="2.5" fill="rgba(168,85,247,0.12)">
      <rect x="55" y="82" width="125" height="145" rx="14"/>
      <rect x="200" y="82" width="125" height="145" rx="14"/>
      <rect x="345" y="82" width="125" height="145" rx="14"/>
      <rect x="490" y="82" width="135" height="145" rx="14" stroke="#a3e635" fill="rgba(163,230,53,0.15)"/>
    </g>
    <!-- 대칭축 -->
    <g stroke="#64748b" stroke-dasharray="5,5" stroke-width="2">
      <line x1="117" y1="90" x2="117" y2="218"/>
      <line x1="262" y1="90" x2="262" y2="218"/>
      <line x1="407" y1="90" x2="407" y2="218"/>
    </g>
    <!-- ㄱ 좌우대칭 / ㄴ 좌우대칭 / ㄷ 좌우대칭 -->
    <text x="117" y="172" text-anchor="middle" font-size="42" font-weight="900" fill="#22d3ee">ㄱ|ㄱ</text>
    <text x="262" y="172" text-anchor="middle" font-size="42" font-weight="900" fill="#22d3ee">ㄴ|ㄴ</text>
    <text x="407" y="172" text-anchor="middle" font-size="42" font-weight="900" fill="#22d3ee">ㄷ|ㄷ</text>
    <text x="557" y="174" text-anchor="middle" font-size="52" font-weight="900" fill="#a3e635">?</text>
    <text x="340" y="274" text-anchor="middle" font-size="16" fill="#cbd5e1">가운데 거울선을 기준으로 글자가 데칼코마니로 대칭됩니다!</text>
  `,

  // h9: 키보드 QWERTY 암호 (Q=1, W=2, E=3, R=4, T=5, Y=6, U=?)
  h9: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">키보드 암호 · 다음 숫자는?</text>
    <g font-size="24" font-weight="900" text-anchor="middle">
      ${[
        ['Q', '1'],
        ['W', '2'],
        ['E', '3'],
        ['R', '4'],
        ['T', '5'],
        ['Y', '6'],
        ['U', '?'],
      ]
        .map(([k, v], i) => {
          const x = 76 + i * 88;
          const isQ = v === '?';
          return `
            <rect x="${x - 36}" y="82" width="72" height="122" rx="12"
              fill="${isQ ? 'rgba(251,191,36,0.2)' : 'rgba(34,211,238,0.12)'}"
              stroke="${isQ ? '#fbbf24' : '#22d3ee'}" stroke-width="2.5"/>
            <text x="${x}" y="128" fill="#ffffff">${k}</text>
            <line x1="${x - 22}" y1="145" x2="${x + 22}" y2="145" stroke="rgba(255,255,255,0.25)"/>
            <text x="${x}" y="185" fill="${isQ ? '#fbbf24' : '#a3e635'}">${v}</text>
          `;
        })
        .join('')}
    </g>
    <text x="340" y="258" text-anchor="middle" font-size="18" font-weight="700" fill="#a5b4fc">컴퓨터/스마트폰 키보드 윗줄을 순서대로 확인해보세요!</text>
  `,

  // h10: 세 개의 전구 스위치 논리 퍼즐
  h10: `
    <text x="340" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fb7185">최고난이도 논리 · 스위치와 전구</text>
    <rect x="55" y="70" width="240" height="165" rx="16" fill="rgba(168,85,247,0.14)" stroke="#a855f7" stroke-width="2.5"/>
    <text x="175" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#e9d5ff">문 밖 (스위치 3개)</text>
    <rect x="85" y="124" width="46" height="84" rx="8" fill="#1e293b" stroke="#a3e635"/>
    <rect x="152" y="124" width="46" height="84" rx="8" fill="#1e293b" stroke="#fbbf24"/>
    <rect x="219" y="124" width="46" height="84" rx="8" fill="#1e293b" stroke="#fb7185"/>
    <text x="108" y="174" text-anchor="middle" font-size="22" font-weight="900" fill="#a3e635">1</text>
    <text x="175" y="174" text-anchor="middle" font-size="22" font-weight="900" fill="#fbbf24">2</text>
    <text x="242" y="174" text-anchor="middle" font-size="22" font-weight="900" fill="#fb7185">3</text>

    <path d="M312 152 L366 152" stroke="#22d3ee" stroke-width="5" stroke-linecap="round"/>
    <polygon points="360,140 382,152 360,164" fill="#22d3ee"/>

    <rect x="392" y="70" width="232" height="165" rx="16" fill="rgba(251,191,36,0.12)" stroke="#fbbf24" stroke-width="2.5"/>
    <text x="508" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#fef3c7">닫힌 방 안 (단 1번 입장!)</text>
    <text x="508" y="174" text-anchor="middle" font-size="68">💡</text>
    <text x="340" y="282" text-anchor="middle" font-size="16" font-weight="700" fill="#a3e635">방에는 딱 한 번만 들어갈 수 있습니다. 어떤 스위치가 진짜일까요?</text>
  `,
};

export function renderBrainInfographicSvg(infoId) {
  const body = INFOGRAPHICS[infoId] || '';
  return `${SVG_OPEN}${SVG_DEFS}${body}${SVG_CLOSE}`;
}
