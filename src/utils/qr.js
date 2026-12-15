/**
 * 순수 JavaScript QR Code SVG 생성기 (외부 API/CDN 의존성 없음)
 * - Byte 모드 (UTF-8), Error Correction Level L, Version 1~6 자동 선택
 * - 최대 약 134바이트 URL 지원 (GitHub Pages / Netlify 참가 링크 완벽 대응)
 */

const QR_VERSIONS_L = [
  null,
  { size: 21, totalCodewords: 26, ecPerBlock: 7, blocks: 1, dataCap: 19 },
  { size: 25, totalCodewords: 44, ecPerBlock: 10, blocks: 1, dataCap: 34 },
  { size: 29, totalCodewords: 70, ecPerBlock: 15, blocks: 1, dataCap: 55 },
  { size: 33, totalCodewords: 100, ecPerBlock: 20, blocks: 1, dataCap: 80 },
  { size: 37, totalCodewords: 134, ecPerBlock: 26, blocks: 1, dataCap: 108 },
  { size: 41, totalCodewords: 172, ecPerBlock: 18, blocks: 2, dataCap: 136 },
];

const ALIGNMENT_POSITIONS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
};

// GF(256) 테이블 (primitive poly 0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEC(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Array(data.length + ecLen).fill(0);
  for (let i = 0; i < data.length; i += 1) res[i] = data[i];
  for (let i = 0; i < data.length; i += 1) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function utf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(str));
  }
  const out = [];
  for (let i = 0; i < str.length; i += 1) {
    out.push(str.charCodeAt(i) & 0xff);
  }
  return out;
}

function encodeDataBits(bytes, versionSpec) {
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode: Byte (0100), Length: 8 bits (for versions 1..9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = versionSpec.dataCap * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  pushBits(0, terminatorLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) val = (val << 1) | bits[i + j];
    codewords.push(val);
  }
  const pads = [0xec, 0x11];
  let p = 0;
  while (codewords.length < versionSpec.dataCap) {
    codewords.push(pads[p % 2]);
    p += 1;
  }

  // Interleave blocks (Version 1-5: 1 block, Version 6: 2 equal blocks of 68 data + 18 ec)
  const blockCount = versionSpec.blocks;
  const dataPerBlock = versionSpec.dataCap / blockCount;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < blockCount; b += 1) {
    const slice = codewords.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEC(slice, versionSpec.ecPerBlock));
  }

  const finalBytes = [];
  for (let i = 0; i < dataPerBlock; i += 1) {
    for (let b = 0; b < blockCount; b += 1) finalBytes.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < versionSpec.ecPerBlock; i += 1) {
    for (let b = 0; b < blockCount; b += 1) finalBytes.push(ecBlocks[b][i]);
  }

  const finalBits = [];
  for (const byte of finalBytes) {
    for (let i = 7; i >= 0; i -= 1) finalBits.push((byte >> i) & 1);
  }
  // Remainder bits (versions 2..6 need 7 remainder bits)
  if (versionSpec.size >= 25) {
    for (let i = 0; i < 7; i += 1) finalBits.push(0);
  }
  return finalBits;
}

function buildMatrix(version, dataBits) {
  const spec = QR_VERSIONS_L[version];
  const n = spec.size;
  const matrix = Array.from({ length: n }, () => Array(n).fill(null));
  const reserved = Array.from({ length: n }, () => Array(n).fill(false));

  const setFixed = (r, c, val) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      matrix[r][c] = val;
      reserved[r][c] = true;
    }
  };

  const drawFinder = (top, left) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFixed(rr, cc, inOuter && (isBorder || isCore) ? 1 : 0);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    setFixed(6, i, i % 2 === 0 ? 1 : 0);
    setFixed(i, 6, i % 2 === 0 ? 1 : 0);
  }

  // Dark module
  setFixed(4 * version + 9, 8, 1);

  // Alignment patterns
  const pos = ALIGNMENT_POSITIONS[version] || [];
  for (const rCenter of pos) {
    for (const cCenter of pos) {
      if (reserved[rCenter][cCenter]) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const val = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
          setFixed(rCenter + dr, cCenter + dc, val);
        }
      }
    }
  }

  // Reserve format info cells
  for (let i = 0; i < 9; i += 1) {
    if (!reserved[8][i]) reserved[8][i] = true;
    if (!reserved[i][8]) reserved[i][8] = true;
  }
  for (let i = n - 8; i < n; i += 1) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }

  // Place data bits (zig-zag upward/downward)
  let bitIdx = 0;
  let dirUp = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < n; step += 1) {
      const row = dirUp ? n - 1 - step : step;
      for (let offset = 0; offset < 2; offset += 1) {
        const c = col - offset;
        if (!reserved[row][c]) {
          matrix[row][c] = bitIdx < dataBits.length ? dataBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    dirUp = !dirUp;
  }

  // Apply Mask 0: (row + col) % 2 === 0
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (!reserved[r][c] && (r + c) % 2 === 0) {
        matrix[r][c] ^= 1;
      }
    }
  }

  // Format bits for EC Level L (01) + Mask 0 (000) -> 01000 -> BCH -> 111011111000100
  const formatBits = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
  const fCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const fCoords2 = [
    [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
    [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
  ];
  for (let i = 0; i < 15; i += 1) {
    const [r1, c1] = fCoords1[i];
    const [r2, c2] = fCoords2[i];
    matrix[r1][c1] = formatBits[i];
    matrix[r2][c2] = formatBits[i];
  }

  return matrix;
}

export function generateQrSvg(text) {
  const bytes = utf8Bytes(String(text || ''));
  let chosenVersion = 1;
  for (let v = 1; v <= 6; v += 1) {
    if (bytes.length + 2 <= QR_VERSIONS_L[v].dataCap) {
      chosenVersion = v;
      break;
    }
    chosenVersion = v;
  }

  // 134바이트 초과 시 안전하게 축약
  const safeBytes = bytes.slice(0, QR_VERSIONS_L[chosenVersion].dataCap - 2);
  const dataBits = encodeDataBits(safeBytes, QR_VERSIONS_L[chosenVersion]);
  const matrix = buildMatrix(chosenVersion, dataBits);
  const n = matrix.length;
  const quiet = 2;
  const total = n + quiet * 2;

  let rects = '';
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (matrix[r][c] === 1) {
        rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="#090714"/>`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="참가 QR 코드"><rect width="${total}" height="${total}" fill="#ffffff"/>${rects}</svg>`;
}
