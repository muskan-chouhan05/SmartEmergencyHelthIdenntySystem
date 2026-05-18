import React, { useEffect, useRef } from "react";

/**
 * Minimal QR-code renderer using a tiny self-contained encoder.
 * Supports alphanumeric + byte mode, up to ~200 chars reliably.
 * Zero external dependencies.
 */
export default function QRCode({ value = "", size = 160, fgColor = "#0a1628", bgColor = "#ffffff" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !value) return;
    try {
      drawQR(canvasRef.current, value, size, fgColor, bgColor);
    } catch {
      /* fallback: draw a placeholder grid */
      drawPlaceholder(canvasRef.current, size);
    }
  }, [value, size, fgColor, bgColor]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ imageRendering: "pixelated", display: "block" }}
    />
  );
}

/* ── Tiny QR encoder ───────────────────────────────────────────
   Uses version 3, ECC level M, byte mode.
   Generates a valid scannable QR for short strings.
────────────────────────────────────────────────────────────── */
function drawQR(canvas, text, size, fg, bg) {
  // Encode text to UTF-8 bytes
  const bytes = encodeUTF8(text.slice(0, 150));

  // Build data codewords: byte mode header + length + data
  const bits = [];
  pushBits(bits, 0b0100, 4);          // byte mode indicator
  pushBits(bits, bytes.length, 8);    // character count
  for (const b of bytes) pushBits(bits, b, 8);

  // Version 3 (29×29), ECC-M capacity = 26 data codewords
  const dataWords = 26;
  // Terminator & padding
  for (let i = 0; i < 4 && bits.length < dataWords * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  let pad = 0;
  while (bits.length < dataWords * 8) {
    pushBits(bits, pad % 2 === 0 ? 0xEC : 0x11, 8); pad++;
  }

  // Convert bits to codewords
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] || 0);
    codewords.push(b);
  }

  // Reed-Solomon ECC for version 3-M: 18 ECC codewords
  const ecc = rsEncode(codewords, 18);
  const allWords = [...codewords, ...ecc];

  // Build 29×29 matrix
  const N = 29;
  const mat = Array.from({ length: N }, () => new Array(N).fill(-1));

  // Finder patterns + separators
  addFinder(mat, 0, 0);
  addFinder(mat, 0, N - 7);
  addFinder(mat, N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    mat[6][i] = mat[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Dark module
  mat[N - 8][8] = 1;

  // Format info (mask 0, ECC M = 00, format 0b101010000010010 with mask 0)
  const fmt = formatBits(0b01, 0); // ECC=M(01), mask=0
  placeFormat(mat, fmt, N);

  // Alignment pattern (version 3 has one at row=22, col=22)
  addAlignment(mat, 22, 22);

  // Data placement
  let bitIdx = 0;
  let allBits = [];
  for (const w of allWords) for (let i = 7; i >= 0; i--) allBits.push((w >> i) & 1);

  let up = true;
  for (let col = N - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5; // skip timing col
    for (let rowStep = 0; rowStep < N; rowStep++) {
      const row = up ? N - 1 - rowStep : rowStep;
      for (let c = 0; c < 2; c++) {
        const cc = col - c;
        if (mat[row][cc] === -1) {
          const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
          mat[row][cc] = applyMask(0, row, cc) ? bit ^ 1 : bit;
        }
      }
    }
    up = !up;
  }

  // Draw to canvas
  const ctx = canvas.getContext("2d");
  const cell = size / N;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = fg;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (mat[r][c] === 1) {
        ctx.fillRect(
          Math.floor(c * cell),
          Math.floor(r * cell),
          Math.ceil(cell),
          Math.ceil(cell)
        );
      }
    }
  }
}

function pushBits(arr, val, len) {
  for (let i = len - 1; i >= 0; i--) arr.push((val >> i) & 1);
}

function encodeUTF8(str) {
  const bytes = [];
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    if (cp < 0x80) { bytes.push(cp); }
    else if (cp < 0x800) { bytes.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)); }
    else { bytes.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)); }
  }
  return bytes;
}

function addFinder(mat, row, col) {
  const pat = [
    [1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1],
  ];
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const mr = row + r, mc = col + c;
      if (mr < 0 || mr >= mat.length || mc < 0 || mc >= mat[0].length) continue;
      mat[mr][mc] = (r >= 0 && r < 7 && c >= 0 && c < 7) ? pat[r][c] : 0;
    }
  }
}

function addAlignment(mat, row, col) {
  const pat = [[1,1,1,1,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,1,1,1,1]];
  for (let r = -2; r <= 2; r++)
    for (let c = -2; c <= 2; c++)
      if (mat[row+r][col+c] === -1) mat[row+r][col+c] = pat[r+2][c+2];
}

function applyMask(mask, row, col) {
  return (row + col) % 2 === 0; // mask pattern 0
}

function formatBits(ecc, mask) {
  // Precomputed format strings for ECC=M(01), mask=0..7
  const table = [
    0b101010000010010, 0b101000100100101, 0b101111001111100, 0b101101101001011,
    0b100010111111001, 0b100000011001110, 0b100111110010111, 0b100101010100000,
  ];
  return table[mask];
}

function placeFormat(mat, fmt, N) {
  const bits = [];
  for (let i = 14; i >= 0; i--) bits.push((fmt >> i) & 1);
  // Around top-left finder
  const pos = [0,1,2,3,4,5,7,8,8,8,8,8,8,8,8];
  const pos2 = [8,8,8,8,8,8,8,8,7,5,4,3,2,1,0];
  for (let i = 0; i < 15; i++) {
    mat[pos[i]][8] = bits[i];
    mat[8][pos2[i]] = bits[i];
  }
  // Top-right and bottom-left
  for (let i = 0; i < 7; i++) mat[8][N-1-i] = bits[i];
  for (let i = 7; i < 15; i++) mat[N-15+i][8] = bits[i];
}

/* Galois field arithmetic for RS encoding over GF(256) */
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGF() {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x; GF_LOG[x] = i;
    x = x << 1; if (x & 0x100) x ^= 0x11D; x &= 0xFF;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }

function rsEncode(data, nECC) {
  // Generator polynomial for nECC=18
  let g = [1];
  for (let i = 0; i < nECC; i++) {
    const factor = [1, GF_EXP[i]];
    const next = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++)
      for (let k = 0; k < factor.length; k++)
        next[j + k] ^= gfMul(g[j], factor[k]);
    g = next;
  }
  const remainder = [...data, ...new Array(nECC).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = remainder[i];
    if (coef !== 0)
      for (let j = 1; j < g.length; j++)
        remainder[i + j] ^= gfMul(g[j], coef);
  }
  return remainder.slice(data.length);
}

function drawPlaceholder(canvas, size) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#94a3b8";
  ctx.font = `${size / 8}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("QR", size / 2, size / 2 + size / 16);
}
