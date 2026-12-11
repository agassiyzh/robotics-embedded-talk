/* ==========================================================================
   MINIMAL ZERO-DEPENDENCY QR CODE SVG GENERATOR (Byte Mode, ECC Level L/M)
   Supports QR Versions 1..10 (up to 213 bytes at ECC-M)
   ========================================================================== */

(function (global) {
  // GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const out = new Uint8Array(data.length + ecLen);
    out.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = out[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          out[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return out.slice(data.length);
  }

  // Version table for ECC Level M: [version, totalDataBytes, ecBytesPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, alignCoords]
  const VERSIONS_M = [
    null,
    { v: 1, cap: 16, ec: 10, g1: [1, 16], g2: [0, 0], align: [] },
    { v: 2, cap: 28, ec: 16, g1: [1, 28], g2: [0, 0], align: [6, 18] },
    { v: 3, cap: 44, ec: 26, g1: [1, 44], g2: [0, 0], align: [6, 22] },
    { v: 4, cap: 64, ec: 18, g1: [2, 32], g2: [0, 0], align: [6, 26] },
    { v: 5, cap: 86, ec: 24, g1: [2, 43], g2: [0, 0], align: [6, 30] },
    { v: 6, cap: 108, ec: 16, g1: [4, 27], g2: [0, 0], align: [6, 34] },
    { v: 7, cap: 124, ec: 18, g1: [4, 31], g2: [0, 0], align: [6, 22, 38] },
    { v: 8, cap: 154, ec: 22, g1: [2, 38], g2: [2, 39], align: [6, 24, 42] },
    { v: 9, cap: 182, ec: 22, g1: [3, 36], g2: [2, 37], align: [6, 26, 46] },
    { v: 10, cap: 216, ec: 26, g1: [4, 43], g2: [1, 44], align: [6, 28, 50] }
  ];

  // Precomputed 15-bit format info for ECC Level M (00) + mask 0..7 (BCH + XOR 0x5412)
  const FORMAT_INFO_M = [
    0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0
  ];

  // Precomputed 18-bit version info for versions 7..10
  const VERSION_INFO = {
    7: 0x07c94,
    8: 0x085bc,
    9: 0x09a99,
    10: 0x0a4d3
  };

  function encodeUTF8(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function buildCodewords(bytes, spec) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    // Byte mode indicator (0100)
    pushBits(0b0100, 4);
    // Character count (8 bits for v1..9, 16 bits for v10+)
    pushBits(bytes.length, spec.v <= 9 ? 8 : 16);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = spec.cap * 8;
    // Terminator (up to 4 zeros)
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let val = 0;
      for (let j = 0; j < 8; j++) val = (val << 1) | bits[i + j];
      data.push(val);
    }

    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (data.length < spec.cap) {
      data.push(padBytes[pIdx++ % 2]);
    }

    // Split into blocks & compute Reed-Solomon EC
    const blocks = [];
    let offset = 0;
    for (let i = 0; i < spec.g1[0]; i++) {
      const slice = data.slice(offset, offset + spec.g1[1]);
      offset += spec.g1[1];
      blocks.push({ d: slice, e: Array.from(rsEncode(slice, spec.ec)) });
    }
    for (let i = 0; i < spec.g2[0]; i++) {
      const slice = data.slice(offset, offset + spec.g2[1]);
      offset += spec.g2[1];
      blocks.push({ d: slice, e: Array.from(rsEncode(slice, spec.ec)) });
    }

    // Interleave data codewords, then EC codewords
    const finalBytes = [];
    const maxDataLen = Math.max(spec.g1[1], spec.g2[1]);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of blocks) {
        if (i < blk.d.length) finalBytes.push(blk.d[i]);
      }
    }
    for (let i = 0; i < spec.ec; i++) {
      for (const blk of blocks) {
        finalBytes.push(blk.e[i]);
      }
    }

    const finalBits = [];
    for (const b of finalBytes) {
      for (let i = 7; i >= 0; i--) finalBits.push((b >>> i) & 1);
    }
    return finalBits;
  }

  function makeMatrix(spec) {
    const size = spec.v * 4 + 17;
    const mod = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    function setFunc(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    }

    // Finder patterns + separators
    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const dark =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, dark);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const coords = spec.align;
    for (let i = 0; i < coords.length; i++) {
      for (let j = 0; j < coords.length; j++) {
        const cr = coords[i];
        const cc = coords[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Dark module
    setFunc(size - 8, 8, true);

    // Reserve format info cells
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, false);
      if (i < 7) setFunc(size - 1 - i, 8, false);
    }

    // Version info for v >= 7
    if (spec.v >= 7) {
      const vBits = VERSION_INFO[spec.v];
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    return { size, mod, isFunc };
  }

  function applyFormat(mod, size, maskId) {
    const bits = FORMAT_INFO_M[maskId];
    // Bit 14 is MSB -> placed at (8,0) and (size-1, 8)
    const getBit = (idx) => ((bits >>> idx) & 1);
    const coords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const coords2 = [
      [size - 1, 8], [size - 2, 8], [size - 3, 8], [size - 4, 8],
      [size - 5, 8], [size - 6, 8], [size - 7, 8], [8, size - 8],
      [8, size - 7], [8, size - 6], [8, size - 5], [8, size - 4],
      [8, size - 3], [8, size - 2], [8, size - 1]
    ];
    for (let i = 0; i < 15; i++) {
      const b = getBit(14 - i);
      mod[coords1[i][0]][coords1[i][1]] = b;
      mod[coords2[i][0]][coords2[i][1]] = b;
    }
  }

  function maskFn(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function penaltyScore(mod, size) {
    let score = 0;
    // Rule 1: runs of 5+
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mod[r][c] === mod[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mod[r][c] === mod[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mod[r][c];
        if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    return score;
  }

  function generateMatrix(text) {
    const bytes = encodeUTF8(text);
    let spec = null;
    for (let v = 1; v < VERSIONS_M.length; v++) {
      const overhead = v <= 9 ? 2 : 3; // 4-bit mode + 8/16-bit len + 4-bit term -> <=2 or 3 bytes
      if (bytes.length + overhead <= VERSIONS_M[v].cap) {
        spec = VERSIONS_M[v];
        break;
      }
    }
    if (!spec) throw new Error("QR payload too long: " + bytes.length);

    const bits = buildCodewords(bytes, spec);
    const { size, mod: baseMod, isFunc } = makeMatrix(spec);

    // Place data bits in zigzag
    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (!isFunc[r][c]) {
            baseMod[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // Try all 8 masks and pick lowest penalty
    let bestMod = null;
    let bestScore = Infinity;
    for (let maskId = 0; maskId < 8; maskId++) {
      const m = baseMod.map((row) => Int8Array.from(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn(maskId, r, c)) {
            m[r][c] ^= 1;
          }
        }
      }
      applyFormat(m, size, maskId);
      const s = penaltyScore(m, size);
      if (s < bestScore) {
        bestScore = s;
        bestMod = m;
      }
    }
    return { size, mod: bestMod };
  }

  function toSVG(text, pixelSize = 220) {
    const { size, mod } = generateMatrix(text);
    const quiet = 3;
    const total = size + quiet * 2;
    let paths = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mod[r][c] === 1) {
          paths += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges" role="img" aria-label="iPad 遥控二维码">
      <rect width="${total}" height="${total}" fill="#ffffff"/>
      <path d="${paths}" fill="#0f172a"/>
    </svg>`;
  }

  global.SimpleQR = { generateMatrix, toSVG };
})(window);
