/**
 * Self-contained QR Code Generator (Byte mode, ECC Level L, Versions 1-10)
 * Zero external libraries or network calls.
 */
(function (window) {
  "use strict";

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGenPoly(ecLen) {
    let g = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], GF_EXP[i]);
      }
      g = next;
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const res = new Array(data.length + ecLen).fill(0);
    for (let i = 0; i < data.length; i++) res[i] = data[i];
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version table for ECC-L: [totalDataBytes, ecBytesPerBlock, numBlocks, alignmentCenters]
  const VERSIONS = {
    1:  [19,  7,  1, []],
    2:  [34,  10, 1, [6, 18]],
    3:  [55,  15, 1, [6, 22]],
    4:  [80,  20, 1, [6, 26]],
    5:  [108, 26, 1, [6, 30]],
    6:  [136, 18, 2, [6, 34]],
    7:  [156, 20, 2, [6, 22, 38]],
    8:  [194, 24, 2, [6, 24, 42]],
    9:  [232, 30, 2, [6, 26, 46]],
    10: [274, 18, 4, [6, 28, 50]],
  };

  function encodeMatrix(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    while (ver <= 10 && bytes.length + 3 > VERSIONS[ver][0]) ver++;
    if (ver > 10) ver = 10;

    const [totalData, ecPerBlock, numBlocks, align] = VERSIONS[ver];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, ver < 10 ? 8 : 16);
    bytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, totalData * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }
    const padBytes = [0xec, 0x11];
    let pi = 0;
    while (dataBytes.length < totalData) {
      dataBytes.push(padBytes[pi % 2]);
      pi++;
    }

    // Split into blocks & compute EC
    const baseSize = Math.floor(totalData / numBlocks);
    const extra = totalData % numBlocks;
    const blocks = [];
    const ecs = [];
    let offset = 0;
    for (let b = 0; b < numBlocks; b++) {
      const sz = baseSize + (b >= numBlocks - extra ? 1 : 0);
      const blk = dataBytes.slice(offset, offset + sz);
      offset += sz;
      blocks.push(blk);
      ecs.push(rsEncode(blk, ecPerBlock));
    }

    const finalBytes = [];
    const maxBlk = Math.max(...blocks.map((b) => b.length));
    for (let i = 0; i < maxBlk; i++) {
      for (let b = 0; b < numBlocks; b++) if (i < blocks[b].length) finalBytes.push(blocks[b][i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < numBlocks; b++) finalBytes.push(ecs[b][i]);
    }

    const size = ver * 4 + 17;
    const grid = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    function setMod(r, c, v, isFixed = true) {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      grid[r][c] = v ? 1 : 0;
      if (isFixed) fixed[r][c] = 1;
    }

    function placeFinder(r0, c0) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inB = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const on = inB && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(r0 + r, c0 + c, on);
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    for (const ar of align) {
      for (const ac of align) {
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
            setMod(ar + dr, ac + dc, on);
          }
        }
      }
    }

    // Reserve format & dark module
    setMod(size - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (!fixed[8][i]) setMod(8, i, 0);
      if (!fixed[i][8]) setMod(i, 8, 0);
    }
    for (let i = 0; i < 8; i++) {
      if (!fixed[8][size - 1 - i]) setMod(8, size - 1 - i, 0);
      if (!fixed[size - 1 - i][8]) setMod(size - 1 - i, 8, 0);
    }

    // Place data bits
    const allBits = [];
    finalBytes.forEach((b) => {
      for (let i = 7; i >= 0; i--) allBits.push((b >> i) & 1);
    });
    let bitIdx = 0;
    let dir = -1;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const row = dir === -1 ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const cc = col - dc;
          if (!fixed[row][cc]) {
            const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            // Mask 0: (row + cc) % 2 === 0
            grid[row][cc] = bit ^ (((row + cc) % 2 === 0) ? 1 : 0);
          }
        }
      }
      dir = -dir;
    }

    // Format info for ECC-L (01) + Mask 0 (000) -> 01000 -> BCH = 111011111000100
    const fmtBits = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
    for (let i = 0; i < 6; i++) setMod(8, i, fmtBits[i]);
    setMod(8, 7, fmtBits[6]);
    setMod(8, 8, fmtBits[7]);
    setMod(7, 8, fmtBits[8]);
    for (let i = 9; i < 15; i++) setMod(14 - i, 8, fmtBits[i]);
    for (let i = 0; i < 8; i++) setMod(8, size - 1 - i, fmtBits[14 - i]);
    for (let i = 0; i < 7; i++) setMod(size - 1 - i, 8, fmtBits[i]);

    return grid;
  }

  function toSvg(text, pxSize = 220, opts = {}) {
    const fg = opts.fgColor || "#0F172A";
    const logoUrl = opts.logoUrl || "";
    const grid = encodeMatrix(text);
    const n = grid.length;
    const quiet = 3;
    const total = n + quiet * 2;
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="${fg}"/>`;
        }
      }
    }
    let centerLogo = "";
    if (logoUrl) {
      const box = Math.round(total * 0.22);
      const xy = Math.round((total - box) / 2);
      centerLogo = `<rect x="${xy - 1}" y="${xy - 1}" width="${box + 2}" height="${box + 2}" rx="2" fill="#FFFFFF"/><image href="${logoUrl}" x="${xy}" y="${xy}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#FFFFFF"/>${rects}${centerLogo}</svg>`;
  }

  function downloadPng(text, filename = "card-qr.png", pxSize = 512, opts = {}) {
    const fg = opts.fgColor || "#0F172A";
    const grid = encodeMatrix(text);
    const n = grid.length;
    const quiet = 3;
    const total = n + quiet * 2;
    const scale = Math.max(4, Math.floor(pxSize / total));
    const canvas = document.createElement("canvas");
    canvas.width = total * scale;
    canvas.height = total * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = fg;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }
    const finish = () => {
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = filename;
      a.click();
    };
    if (opts.logoUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const box = Math.round(canvas.width * 0.2);
        const xy = Math.round((canvas.width - box) / 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(xy - 6, xy - 6, box + 12, box + 12);
        ctx.drawImage(img, xy, xy, box, box);
        finish();
      };
      img.onerror = finish;
      img.src = opts.logoUrl;
    } else {
      finish();
    }
  }

  function downloadSvg(text, filename = "card-qr.svg", opts = {}) {
    const svg = toSvg(text, 512, opts);
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  function printSheet(text, title = "Digital Card QR", opts = {}) {
    const svg = toSvg(text, 280, opts);
    const w = window.open("", "_blank", "width=520,height=640");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>${title}</title><style>body{font-family:system-ui,sans-serif;text-align:center;padding:48px 24px;color:#0F172A;}h1{font-size:22px;margin:0 0 8px;}p{color:#4B5563;font-size:13px;margin:0 0 24px;}.qr{display:inline-block;padding:18px;border:1px solid #E5E9EF;border-radius:16px;}.url{margin-top:16px;font-family:monospace;font-size:12px;color:#475569;}</style></head><body><h1>${title}</h1><p>Scan with your phone camera to open the digital card</p><div class="qr">${svg}</div><div class="url">${text}</div><script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
  }

  window.CardQR = { toSvg, downloadPng, downloadSvg, printSheet };
})(window);
