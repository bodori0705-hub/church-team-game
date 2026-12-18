/**
 * #40 네온 숨은그림찾기 전용 SVG 장면 생성기
 * - 600x420 캔버스 위에 3x3(1~9번) 구역과 테마별 방해 오브젝트 + 숨겨진 타깃 오브젝트를 배치합니다.
 * - highlightCell(1~9) 전달 시 정답 발표 화면에서 해당 구역을 사이버 라임으로 강조 표시합니다.
 */

const SCENES = {
  hp1: {
    bg: '#0d2219',
    accent: '#22c55e',
    target: { cell: 7, emoji: '🍎', size: 28, opacity: 0.92 },
    deco: ['🌲', '🌿', '🍀', '🌳', '🌸', '🍃', '🌱', '🌼', '🍄', '🦋', '🍅', '🌺'],
    count: 26,
  },
  hp2: {
    bg: '#0b102c',
    accent: '#fbbf24',
    target: { cell: 3, emoji: '🐑', size: 27, opacity: 0.92 },
    deco: ['⭐', '🌟', '✨', '☁️', '🌙', '💫', '❄️', '🦉', '⛰️', '🌲', '🐇', '🐩'],
    count: 26,
  },
  hp3: {
    bg: '#092238',
    accent: '#38bdf8',
    target: { cell: 5, emoji: '🐟', size: 28, opacity: 0.9 },
    deco: ['🌊', '🐚', '🦀', '🐙', '🫧', '⚓', '⛵', '🪨', '🪸', '🐡', '🦐', '💧'],
    count: 28,
  },
  hp4: {
    bg: '#1f160c',
    accent: '#f59e0b',
    target: { cell: 9, emoji: '🕊️', size: 27, opacity: 0.92 },
    deco: ['🦁', '🐘', '🦒', '🦓', '🐒', '🦜', '🐻', '🐇', '🐼', '🦊', '🪵', '🌈'],
    count: 28,
  },
  hp5: {
    bg: '#151c0e',
    accent: '#a3e635',
    target: { cell: 2, emoji: '🎵', size: 28, opacity: 0.92 },
    deco: ['🐑', '🌾', '🌻', '🌼', '🦋', '🐝', '🌿', '☁️', '☀️', '🪨', '🌷', '🍃'],
    count: 28,
  },
  hp6: {
    bg: '#241226',
    accent: '#fb7185',
    target: { cell: 6, emoji: '👑', size: 25, opacity: 0.9 },
    deco: ['🍇', '🥖', '🏺', '🧺', '💍', '🪙', '🍊', '🍋', '🍯', '🧣', '🔔', '🎁'],
    count: 34,
  },
  hp7: {
    bg: '#1e162e',
    accent: '#fbbf24',
    target: { cell: 4, emoji: '🕯️', size: 25, opacity: 0.9 },
    deco: ['🏆', '🥇', '💍', '🏺', '🪔', '✨', '🔱', '🪙', '🌟', '⚱️', '📜', '🎖️'],
    count: 34,
  },
  hp8: {
    bg: '#14172b',
    accent: '#a855f7',
    target: { cell: 8, emoji: '🔑', size: 24, opacity: 0.9 },
    deco: ['📚', '📖', '📜', '🪶', '✒️', '🕰️', '🔎', '📎', '📌', '✏️', '🗂️', '🕯️'],
    count: 36,
  },
  hp9: {
    bg: '#26190d',
    accent: '#f97316',
    target: { cell: 1, emoji: '🏺', size: 24, opacity: 0.9 },
    deco: ['🌴', '🌵', '🐪', '☀️', '🪨', '💧', '🏜️', '🪵', '🥥', '🐍', '🦂', '⛺'],
    count: 36,
  },
  hp10: {
    bg: '#0e1326',
    accent: '#22d3ee',
    target: { cell: 5, emoji: '💎', size: 22, opacity: 0.88 },
    deco: ['🗺️', '🧭', '🪙', '🔮', '💠', '🔷', '🔹', '⭐', '✨', '❄️', '🪩', '💍', '🌟'],
    count: 44,
  },
};

function deterministicRand(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function renderHiddenPictureSvg(sceneId, { highlightCell = null, showGridNumbers = true } = {}) {
  const scene = SCENES[sceneId] || SCENES.hp1;
  const W = 600;
  const H = 420;
  const cellW = W / 3;
  const cellH = H / 3;

  // 시드 기반 결정론적 오브젝트 배치 (Host와 Player 모두 동일 좌표)
  const numericSeed = sceneId.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  const rand = deterministicRand(numericSeed);

  const items = [];
  const tCell = scene.target.cell;
  const tRow = Math.floor((tCell - 1) / 3);
  const tCol = (tCell - 1) % 3;
  const tx = tCol * cellW + 46 + rand() * (cellW - 92);
  const ty = tRow * cellH + 54 + rand() * (cellH - 88);

  // 방해 오브젝트 생성 (타깃과 너무 겹치지 않도록 거리 체크)
  for (let i = 0; i < scene.count; i += 1) {
    const emoji = scene.deco[i % scene.deco.length];
    let x = 28 + rand() * (W - 56);
    let y = 38 + rand() * (H - 64);
    if (Math.hypot(x - tx, y - ty) < 34) {
      x = (x + 120) % (W - 40);
    }
    const sz = Math.round(24 + rand() * 14);
    const rot = Math.round((rand() - 0.5) * 32);
    items.push(
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${sz}" text-anchor="middle" dominant-baseline="central" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})" opacity="0.88">${emoji}</text>`
    );
  }

  // 타깃 오브젝트 삽입 (중간 레이어에 섞어 난이도 조절)
  const insertAt = Math.floor(items.length * 0.65);
  const tRot = Math.round((rand() - 0.5) * 24);
  const targetEl = `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${scene.target.size}" text-anchor="middle" dominant-baseline="central" transform="rotate(${tRot} ${tx.toFixed(1)} ${ty.toFixed(1)})" opacity="${scene.target.opacity}">${scene.target.emoji}</text>`;
  items.splice(insertAt, 0, targetEl);

  // 정답 발표용 강조 박스
  let highlightSvg = '';
  if (highlightCell >= 1 && highlightCell <= 9) {
    const hr = Math.floor((highlightCell - 1) / 3);
    const hc = (highlightCell - 1) % 3;
    highlightSvg = `
      <rect x="${hc * cellW + 4}" y="${hr * cellH + 4}" width="${cellW - 8}" height="${cellH - 8}" rx="12" fill="rgba(163,230,53,0.18)" stroke="#a3e635" stroke-width="5"/>
      <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="26" fill="none" stroke="#fbbf24" stroke-width="4"/>
    `;
  }

  // 3x3 구역 가이드선 및 번호
  let gridSvg = '';
  if (showGridNumbers) {
    gridSvg += `
      <g stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="6,5">
        <line x1="${cellW}" y1="0" x2="${cellW}" y2="${H}"/>
        <line x1="${cellW * 2}" y1="0" x2="${cellW * 2}" y2="${H}"/>
        <line x1="0" y1="${cellH}" x2="${W}" y2="${cellH}"/>
        <line x1="0" y1="${cellH * 2}" x2="${W}" y2="${cellH * 2}"/>
      </g>
    `;
    for (let n = 1; n <= 9; n += 1) {
      const r = Math.floor((n - 1) / 3);
      const c = (n - 1) % 3;
      const bx = c * cellW + 10;
      const by = r * cellH + 10;
      gridSvg += `
        <rect x="${bx}" y="${by}" width="26" height="24" rx="7" fill="rgba(7,5,17,0.75)" stroke="rgba(255,255,255,0.35)" stroke-width="1.2"/>
        <text x="${bx + 13}" y="${by + 16}" text-anchor="middle" font-size="14" font-weight="900" fill="#a3e635">${n}</text>
      `;
    }
  }

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:100%; max-width:600px; height:auto; border-radius:16px; border:2px solid ${scene.accent}66; background:${scene.bg}; display:block; margin:0 auto;">
      <rect width="${W}" height="${H}" fill="${scene.bg}"/>
      <circle cx="${W * 0.25}" cy="${H * 0.3}" r="140" fill="${scene.accent}" opacity="0.08"/>
      <circle cx="${W * 0.78}" cy="${H * 0.72}" r="160" fill="#a855f7" opacity="0.08"/>
      ${items.join('')}
      ${gridSvg}
      ${highlightSvg}
    </svg>
  `;
}
