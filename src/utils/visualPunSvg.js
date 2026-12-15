/**
 * 그림연상 성경 퀴즈 (#31, #32) 전용 카툰 SVG 일러스트 렌더러
 * - 예배당 스크린(Host)에 선명한 벡터 그림 힌트를 표시합니다.
 */

const WRAP_START =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 280" style="width:100%; max-width:540px; height:auto; border-radius:18px; background:#f8fafc; box-shadow:0 8px 28px rgba(0,0,0,0.35);">';
const WRAP_END = '</svg>';

const VISUAL_MAP = {
  // 1) 마리아 ("나는... 말이야" - 말 그림 + 말풍선)
  maria: `
    <rect width="560" height="280" fill="#eef6ff"/>
    <text x="36" y="42" font-size="20" font-weight="800" fill="#475569">누구일까요?</text>
    <ellipse cx="195" cy="115" rx="68" ry="38" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <polygon points="245,125 275,136 250,145" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    <text x="195" y="123" text-anchor="middle" font-size="26" font-weight="900" fill="#0f172a">나는...</text>
    <!-- 귀여운 말 얼굴 -->
    <path d="M350 75 Q410 35 450 95 L465 185 Q420 220 350 215 Q300 185 288 155 Q278 125 325 98 Z" fill="#c68b59" stroke="#1e293b" stroke-width="4"/>
    <polygon points="355,75 362,36 385,68" fill="#c68b59" stroke="#1e293b" stroke-width="4"/>
    <polygon points="402,68 422,32 432,76" fill="#c68b59" stroke="#1e293b" stroke-width="4"/>
    <path d="M430 78 Q480 105 476 195 Q455 170 445 135 Z" fill="#f1f5f9" stroke="#1e293b" stroke-width="3"/>
    <circle cx="358" cy="112" r="10" fill="#0f172a"/>
    <circle cx="355" cy="109" r="3" fill="#ffffff"/>
    <ellipse cx="308" cy="148" rx="7" ry="10" fill="#7c2d12"/>
    <path d="M298 175 Q325 185 352 172" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
    <rect x="308" y="175" width="38" height="14" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
  `,

  // 2) 성탄 (성 + 불타는 그림)
  seongtan: `
    <rect width="560" height="280" fill="#fff7ed"/>
    <!-- 불꽃 배경 -->
    <path d="M135 235 Q120 165 168 145 Q155 100 205 118 Q230 55 280 95 Q325 50 355 112 Q405 95 395 148 Q440 165 425 235 Z" fill="#f97316"/>
    <path d="M165 235 Q160 185 198 172 Q220 115 280 135 Q335 115 360 172 Q398 185 395 235 Z" fill="#facc15"/>
    <!-- 성 -->
    <rect x="200" y="128" width="160" height="105" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
    <rect x="175" y="102" width="46" height="131" fill="#e2e8f0" stroke="#1e293b" stroke-width="4"/>
    <rect x="339" y="102" width="46" height="131" fill="#e2e8f0" stroke="#1e293b" stroke-width="4"/>
    <polygon points="170,102 198,60 226,102" fill="#dc2626" stroke="#1e293b" stroke-width="4"/>
    <polygon points="334,102 362,60 390,102" fill="#dc2626" stroke="#1e293b" stroke-width="4"/>
    <polygon points="248,128 280,76 312,128" fill="#dc2626" stroke="#1e293b" stroke-width="4"/>
    <path d="M258 233 L258 185 Q280 165 302 185 L302 233 Z" fill="#78350f" stroke="#1e293b" stroke-width="4"/>
    <!-- 앞 불꽃 -->
    <path d="M150 245 Q175 195 205 225 Q235 180 265 225 Q295 182 325 225 Q355 185 385 228 Q410 205 420 245 Z" fill="#ef4444" stroke="#9a3412" stroke-width="3"/>
  `,

  // 3) 머릿돌 (모퉁이에 앉은 머리 큰 돌 사람)
  meoritdol: `
    <rect width="560" height="280" fill="#f1f5f9"/>
    <polygon points="40,260 280,175 520,260" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
    <line x1="280" y1="20" x2="280" y2="175" stroke="#64748b" stroke-width="3"/>
    <!-- 몸 -->
    <rect x="246" y="138" width="68" height="46" rx="16" fill="#a3e635" stroke="#1e293b" stroke-width="4"/>
    <rect x="252" y="168" width="24" height="34" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <rect x="284" y="168" width="24" height="34" rx="10" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <!-- 바위 머리 -->
    <path d="M220 92 Q225 46 285 48 Q340 50 344 98 Q336 142 280 140 Q222 138 220 92 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="4"/>
    <circle cx="264" cy="98" r="5" fill="#0f172a"/>
    <circle cx="298" cy="98" r="5" fill="#0f172a"/>
    <circle cx="242" cy="74" r="4" fill="#64748b"/>
    <circle cx="318" cy="78" r="5" fill="#64748b"/>
  `,

  // 4) 찬양 ("차가워..." 떨고 있는 양)
  chanyang: `
    <rect width="560" height="280" fill="#e0f2fe"/>
    <!-- 얼음판 & 찬 바람 -->
    <ellipse cx="290" cy="232" rx="145" ry="22" fill="#7dd3fc" stroke="#0284c7" stroke-width="3"/>
    <path d="M70 80 Q120 65 140 85" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
    <path d="M410 75 Q460 55 485 88" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
    <!-- 말풍선 -->
    <ellipse cx="145" cy="88" rx="74" ry="34" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
    <text x="145" y="96" text-anchor="middle" font-size="24" font-weight="900" fill="#0284c7">차가워...</text>
    <!-- 양 몸통 -->
    <path d="M235 168 Q210 130 250 112 Q272 82 314 96 Q356 85 375 124 Q404 148 378 182 Q358 205 310 202 Q256 206 235 168 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <!-- 양 머리 -->
    <ellipse cx="250" cy="142" rx="34" ry="28" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
    <path d="M232 135 L245 142 L232 149" fill="none" stroke="#1e293b" stroke-width="3.5"/>
    <path d="M268 135 L255 142 L268 149" fill="none" stroke="#1e293b" stroke-width="3.5"/>
    <path d="M242 158 Q250 152 258 158" fill="none" stroke="#1e293b" stroke-width="3"/>
    <!-- 다리 -->
    <rect x="262" y="198" width="14" height="32" rx="6" fill="#cbd5e1" stroke="#1e293b" stroke-width="3"/>
    <rect x="332" y="198" width="14" height="32" rx="6" fill="#cbd5e1" stroke="#1e293b" stroke-width="3"/>
    <text x="395" y="122" font-size="28">❄️</text>
    <text x="180" y="205" font-size="26">🥶</text>
  `,

  // 5) 영접 (0 -> 접힌 종이)
  yeongjeop: `
    <rect width="560" height="280" fill="#ffffff"/>
    <rect x="75" y="45" width="145" height="190" rx="8" fill="#f8fafc" stroke="#334155" stroke-width="4"/>
    <ellipse cx="147" cy="140" rx="38" ry="62" fill="none" stroke="#0f172a" stroke-width="18"/>
    <path d="M248 140 L306 140" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
    <polygon points="300,126 326,140 300,154" fill="#ef4444"/>
    <!-- 반으로 접힌 0 카드 -->
    <path d="M355 130 L495 130 L475 205 L375 205 Z" fill="#e2e8f0" stroke="#334155" stroke-width="4"/>
    <path d="M355 130 L495 130 L465 82 L385 82 Z" fill="#ffffff" stroke="#334155" stroke-width="4"/>
    <path d="M398 130 A 28 32 0 0 0 452 130" fill="none" stroke="#0f172a" stroke-width="14"/>
    <path d="M402 128 A 24 20 0 0 1 448 128" fill="none" stroke="#475569" stroke-width="10"/>
  `,

  // 6) 호산나 (쇼핑백 잔뜩 든 선글라스 호랑이 "쟤 또... 샀나?!")
  hosanna: `
    <rect width="560" height="280" fill="#fefce8"/>
    <!-- 호랑이 -->
    <circle cx="215" cy="92" r="46" fill="#fbbf24" stroke="#1e293b" stroke-width="4"/>
    <circle cx="176" cy="58" r="14" fill="#fbbf24" stroke="#1e293b" stroke-width="4"/>
    <circle cx="254" cy="58" r="14" fill="#fbbf24" stroke="#1e293b" stroke-width="4"/>
    <!-- 선글라스 -->
    <rect x="176" y="68" width="34" height="22" rx="6" fill="#0f172a"/>
    <rect x="220" y="68" width="34" height="22" rx="6" fill="#0f172a"/>
    <line x1="210" y1="78" x2="220" y2="78" stroke="#0f172a" stroke-width="4"/>
    <!-- 호랑이 몸 & 쇼핑백 -->
    <rect x="178" y="138" width="74" height="82" rx="18" fill="#38bdf8" stroke="#1e293b" stroke-width="4"/>
    <rect x="115" y="148" width="52" height="62" rx="6" fill="#e2e8f0" stroke="#1e293b" stroke-width="3.5"/>
    <rect x="262" y="142" width="58" height="66" rx="6" fill="#fb7185" stroke="#1e293b" stroke-width="3.5"/>
    <rect x="292" y="162" width="50" height="58" rx="6" fill="#a3e635" stroke="#1e293b" stroke-width="3.5"/>
    <text x="141" y="184" text-anchor="middle" font-size="11" font-weight="800" fill="#1e293b">LUX</text>
    <text x="291" y="180" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">VIP</text>
    <!-- 말풍선 -->
    <ellipse cx="430" cy="118" rx="95" ry="52" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <text x="430" y="108" text-anchor="middle" font-size="22" font-weight="900" fill="#475569">쟤 또...</text>
    <text x="430" y="142" text-anchor="middle" font-size="30" font-weight="900" fill="#dc2626">샀나?!</text>
  `,

  // 7) 예루살렘 (만두 0.00원 + 손가락 "얘로 살래요")
  yerusalem: `
    <rect width="560" height="280" fill="#ecfdf5"/>
    <!-- 찐빵/만두 3개 -->
    <ellipse cx="160" cy="88" rx="45" ry="30" fill="#fef3c7" stroke="#1e293b" stroke-width="3.5"/>
    <ellipse cx="280" cy="88" rx="45" ry="30" fill="#fde68a" stroke="#1e293b" stroke-width="3.5"/>
    <ellipse cx="400" cy="88" rx="45" ry="30" fill="#e0f2fe" stroke="#1e293b" stroke-width="3.5"/>
    <!-- 가격표 ₩0.00 -->
    <rect x="122" y="114" width="76" height="28" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    <rect x="242" y="114" width="76" height="28" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    <rect x="362" y="114" width="76" height="28" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    <text x="160" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">₩0.00</text>
    <text x="280" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">₩0.00</text>
    <text x="400" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">₩0.00</text>
    <!-- 말풍선 & 가리키는 손 -->
    <ellipse cx="220" cy="205" rx="115" ry="38" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <text x="220" y="214" text-anchor="middle" font-size="28" font-weight="900" fill="#0f172a">얘로 살래요</text>
    <text x="395" y="232" font-size="78">👆</text>
  `,

  // 8) 인자 (자 모양으로 만든 I N)
  inja: `
    <rect width="560" height="280" fill="#ffffff"/>
    <!-- I 자 -->
    <rect x="165" y="45" width="44" height="190" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
    <line x1="165" y1="75" x2="180" y2="75" stroke="#475569" stroke-width="3"/>
    <line x1="165" y1="105" x2="185" y2="105" stroke="#475569" stroke-width="3"/>
    <line x1="165" y1="135" x2="180" y2="135" stroke="#475569" stroke-width="3"/>
    <line x1="165" y1="165" x2="185" y2="165" stroke="#475569" stroke-width="3"/>
    <line x1="165" y1="195" x2="180" y2="195" stroke="#475569" stroke-width="3"/>
    <!-- N 자 (세 개의 자 조합) -->
    <rect x="260" y="45" width="40" height="190" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
    <rect x="355" y="45" width="40" height="190" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="4"/>
    <polygon points="278,45 306,45 378,235 350,235" fill="#cbd5e1" stroke="#475569" stroke-width="4"/>
    <text x="455" y="230" font-size="26" font-weight="900" fill="#64748b">📏 자!</text>
  `,

  // 9) 구세주 (9마리 새 + 주인님)
  guseju: `
    <rect width="560" height="280" fill="#fef9c3"/>
    <text x="280" y="46" text-anchor="middle" font-size="28" font-weight="900" fill="#ca8a04">✨ 주인님 ✨</text>
    <!-- 9마리 새 -->
    <text x="115" y="105" font-size="40">🦜</text>
    <text x="180" y="92" font-size="40">🐦</text>
    <text x="255" y="110" font-size="40">🐤</text>
    <text x="325" y="92" font-size="40">🦜</text>
    <text x="395" y="106" font-size="40">🕊️</text>
    <text x="105" y="168" font-size="40">🐦</text>
    <text x="165" y="210" font-size="40">🐥</text>
    <text x="360" y="210" font-size="40">🕊️</text>
    <text x="415" y="165" font-size="40">🐦</text>
    <!-- 중앙 주인님 뒷모습 -->
    <circle cx="280" cy="172" r="34" fill="#d6d3d1" stroke="#1e293b" stroke-width="4"/>
    <path d="M225 262 Q225 212 280 212 Q335 212 335 262 Z" fill="#60a5fa" stroke="#1e293b" stroke-width="4"/>
    <rect x="465" y="24" width="66" height="36" rx="10" fill="#0f172a"/>
    <text x="498" y="49" text-anchor="middle" font-size="18" font-weight="900" fill="#a3e635">9마리</text>
  `,

  // 10) 징조 (비둘기가 징을 치는 그림)
  jingjo: `
    <rect width="560" height="280" fill="#f0fdf4"/>
    <!-- 징 -->
    <line x1="190" y1="30" x2="190" y2="85" stroke="#78350f" stroke-width="6"/>
    <circle cx="190" cy="145" r="70" fill="#d97706" stroke="#1e293b" stroke-width="5"/>
    <circle cx="190" cy="145" r="52" fill="#fbbf24" stroke="#b45309" stroke-width="3"/>
    <text x="190" y="155" text-anchor="middle" font-size="24" font-weight="900" fill="#78350f">쿵!</text>
    <!-- 징채 & 새(조) -->
    <line x1="255" y1="150" x2="325" y2="188" stroke="#78350f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="250" cy="148" r="14" fill="#fef3c7" stroke="#1e293b" stroke-width="3"/>
    <!-- 비둘기 -->
    <ellipse cx="385" cy="165" rx="58" ry="44" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
    <circle cx="355" cy="112" r="28" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
    <polygon points="328,112 308,118 328,124" fill="#f59e0b" stroke="#1e293b" stroke-width="3"/>
    <circle cx="348" cy="108" r="5" fill="#0f172a"/>
  `,

  // 11) 성소 (성 + 소)
  seongso: `
    <rect width="560" height="280" fill="#dcfce7"/>
    <rect x="0" y="185" width="560" height="95" fill="#86efac"/>
    <!-- 성 -->
    <rect x="90" y="95" width="120" height="95" fill="#e2e8f0" stroke="#1e293b" stroke-width="4"/>
    <rect x="70" y="70" width="38" height="120" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
    <rect x="192" y="70" width="38" height="120" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
    <polygon points="66,70 89,36 112,70" fill="#ef4444" stroke="#1e293b" stroke-width="3.5"/>
    <polygon points="188,70 211,36 234,70" fill="#ef4444" stroke="#1e293b" stroke-width="3.5"/>
    <polygon points="126,95 150,50 174,95" fill="#ef4444" stroke="#1e293b" stroke-width="3.5"/>
    <!-- 소 -->
    <text x="315" y="192" font-size="115">🐮</text>
  `,

  // 12) 은총 (은색 총 SILVER)
  eunchong: `
    <rect width="560" height="280" fill="#fefce8"/>
    <circle cx="280" cy="140" r="110" fill="#fde047" opacity="0.45"/>
    <!-- 은색 권총 SVG -->
    <rect x="140" y="88" width="245" height="52" rx="8" fill="#e2e8f0" stroke="#334155" stroke-width="5"/>
    <rect x="335" y="100" width="75" height="24" rx="4" fill="#cbd5e1" stroke="#334155" stroke-width="4"/>
    <polygon points="150,140 218,140 198,232 135,232" fill="#cbd5e1" stroke="#334155" stroke-width="5"/>
    <path d="M225 140 Q245 178 275 140" fill="none" stroke="#334155" stroke-width="5"/>
    <text x="245" y="122" text-anchor="middle" font-size="18" font-weight="900" fill="#475569">SILVER</text>
    <text x="110" y="95" font-size="30">✨</text>
    <text x="415" y="90" font-size="30">✨</text>
    <text x="375" y="210" font-size="30">✨</text>
  `,

  // 13) 제사장 ("제 사장 나오라고 해!")
  jesajang: `
    <rect width="560" height="280" fill="#f1f5f9"/>
    <ellipse cx="185" cy="95" rx="115" ry="50" fill="#ffffff" stroke="#1e293b" stroke-width="4"/>
    <text x="185" y="90" text-anchor="middle" font-size="22" font-weight="900" fill="#0f172a">사장님</text>
    <text x="185" y="120" text-anchor="middle" font-size="20" font-weight="900" fill="#dc2626">나오라고 해!</text>
    <!-- 정장 입은 사장님 -->
    <circle cx="385" cy="95" r="38" fill="#fed7aa" stroke="#1e293b" stroke-width="4"/>
    <path d="M325 245 Q325 150 385 150 Q445 150 445 245 Z" fill="#1e293b"/>
    <polygon points="375,150 395,150 389,215 381,215" fill="#ef4444"/>
    <text x="385" y="268" text-anchor="middle" font-size="18" font-weight="900" fill="#475569">👔 사장님</text>
  `,

  // 14) 모세 (모자 + 새)
  mose: `
    <rect width="560" height="280" fill="#eff6ff"/>
    <text x="165" y="175" text-anchor="middle" font-size="112">🧢</text>
    <text x="280" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="395" y="175" text-anchor="middle" font-size="112">🐦</text>
  `,

  // 15) 노아 (노 + 아기 "아~")
  noa: `
    <rect width="560" height="280" fill="#ecfeff"/>
    <text x="165" y="175" text-anchor="middle" font-size="105">🚣</text>
    <text x="280" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="390" y="180" text-anchor="middle" font-size="95">👶</text>
    <ellipse cx="475" cy="95" rx="45" ry="26" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
    <text x="475" y="103" text-anchor="middle" font-size="24" font-weight="900" fill="#ef4444">아~</text>
  `,

  // 16) 기도 (깃발 + 지도)
  gido: `
    <rect width="560" height="280" fill="#fdf4ff"/>
    <text x="165" y="175" text-anchor="middle" font-size="110">🚩</text>
    <text x="280" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="395" y="175" text-anchor="middle" font-size="110">🗺️</text>
  `,

  // 17) 사도 (숫자 4 + 도넛)
  sado: `
    <rect width="560" height="280" fill="#fff1f2"/>
    <text x="165" y="185" text-anchor="middle" font-size="135" font-weight="900" fill="#7c3aed">4</text>
    <text x="280" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="395" y="175" text-anchor="middle" font-size="110">🍩</text>
  `,

  // 18) 아멘 (아~ 아이스크림 + 라면)
  amen: `
    <rect width="560" height="280" fill="#fefce8"/>
    <text x="155" y="180" text-anchor="middle" font-size="96">🍦</text>
    <ellipse cx="155" cy="65" rx="44" ry="24" fill="#ffffff" stroke="#1e293b" stroke-width="3.5"/>
    <text x="155" y="73" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626">아~</text>
    <text x="280" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="405" y="178" text-anchor="middle" font-size="108">🍜</text>
  `,

  // 19) 창세기 (창문 + 숫자 3 + 깃발)
  changsegi: `
    <rect width="560" height="280" fill="#eef2ff"/>
    <text x="125" y="175" text-anchor="middle" font-size="96">🪟</text>
    <text x="280" y="185" text-anchor="middle" font-size="120" font-weight="900" fill="#2563eb">3</text>
    <text x="435" y="175" text-anchor="middle" font-size="96">🚩</text>
  `,

  // 20) 가나안 ("가 나" + 안경)
  ganaan: `
    <rect width="560" height="280" fill="#f0fdf4"/>
    <rect x="85" y="75" width="155" height="125" rx="18" fill="#ffffff" stroke="#16a34a" stroke-width="5"/>
    <text x="162" y="154" text-anchor="middle" font-size="48" font-weight="900" fill="#0f172a">가 나</text>
    <text x="285" y="160" text-anchor="middle" font-size="42" font-weight="900" fill="#64748b">+</text>
    <text x="410" y="175" text-anchor="middle" font-size="112">👓</text>
  `,
};

export function renderVisualPunSvg(visualId) {
  const body = VISUAL_MAP[visualId] || '';
  return `${WRAP_START}${body}${WRAP_END}`;
}
