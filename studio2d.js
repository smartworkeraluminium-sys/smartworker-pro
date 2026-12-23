// =========================================================================
// SMART WORKER PRO v174 - MODULE 6: studio2d.js
// Brand-Free Interactive 2D Aluminium CAD Studio (Recursive Split, Arch/Round,
// Partition + Sliding + Door Combined Designer, Live Cut List & PDF)
// =========================================================================

(function () {
  "use strict";

  const UNIT_TO_MM = { mm: 1, inch: 25.4, ft: 304.8 };

  const SLIDING_SYSTEMS = [
    "18x40 System",
    "18x50 System",
    "18x60 System",
    "25x50 System",
    "25x65 System",
    "Door Sliding Master"
  ];

  const DOOR_TYPES = [
    "Standard Door",
    "Floor Spring Door",
    "Top Hung Door",
    "27mm/40mm Series System Door"
  ];

  const TUBE_PROFILES = [
    '2.5" x 1.5" Tube',
    '2" x 1" Tube',
    '1.75" x 1.75" Tube',
    '3" x 1.5" Heavy Tube',
    '4" x 1.75" Jumbo Tube'
  ];

  let _idSeq = 1;
  function nextId() {
    return "c_" + (_idSeq++);
  }

  function makeLeaf(type, extra) {
    return Object.assign(
      {
        id: nextId(),
        kind: "leaf",
        cellType: type || "glass", // glass | acp | jali | sliding | door | casement
        slideSys: "18x50 System",
        slideTrack: "2-Track",
        doorType: "Standard Door",
        doorLeaf: "Double", // Single | Double
        doorDesign: "2part", // full_glass | 2part | full_acp
        doorBotH: 30, // inches (stored in current unit or inch)
        casementDir: "left" // left | right | tophung
      },
      extra || {}
    );
  }

  // Recursive binary tree state for the main rectangular body
  const state = {
    unit: "inch", // inch | mm | ft
    totalW: 120,
    totalH: 96,
    tubeProfile: '2.5" x 1.5" Tube',
    aluColor: "Silver",
    glassThick: "5 mm",
    topShape: "rect", // rect | arch | segment | gable | slant
    archRise: 24, // height of top shape in current unit (when != rect)
    archSegments: 4, // N segments for segment arch
    slantDir: "right", // left | right
    root: null,
    selectedId: null,
    history: [],
    railOpen: true
  };

  function defaultTree() {
    _idSeq = 1;
    const leftCell = makeLeaf("sliding", { slideSys: "18x50 System", slideTrack: "2-Track" });
    const midCell = makeLeaf("door", { doorType: "Standard Door", doorLeaf: "Double", doorDesign: "2part" });
    const rightTop = makeLeaf("glass");
    const rightBot = makeLeaf("acp");
    const rightSplit = {
      id: nextId(),
      kind: "split",
      dir: "h", // horizontal bar -> top / bottom
      ratio: 0.65,
      a: rightTop,
      b: rightBot
    };
    const rightPair = {
      id: nextId(),
      kind: "split",
      dir: "v", // vertical bar -> left / right
      ratio: 0.57,
      a: midCell,
      b: rightSplit
    };
    const root = {
      id: nextId(),
      kind: "split",
      dir: "v",
      ratio: 0.3,
      a: leftCell,
      b: rightPair
    };
    state.selectedId = rightTop.id;
    return root;
  }

  function cloneTree(node) {
    return JSON.parse(JSON.stringify(node));
  }

  function pushHistory() {
    state.history.push({
      root: cloneTree(state.root),
      selectedId: state.selectedId,
      topShape: state.topShape,
      archRise: state.archRise,
      archSegments: state.archSegments,
      totalW: state.totalW,
      totalH: state.totalH
    });
    if (state.history.length > 25) state.history.shift();
  }

  function findNodeAndParent(node, id, parent, side) {
    if (!node) return null;
    if (node.id === id) return { node, parent, side };
    if (node.kind === "split") {
      return (
        findNodeAndParent(node.a, id, node, "a") ||
        findNodeAndParent(node.b, id, node, "b")
      );
    }
    return null;
  }

  function findFirstLeaf(node) {
    if (!node) return null;
    if (node.kind === "leaf") return node;
    return findFirstLeaf(node.a) || findFirstLeaf(node.b);
  }

  function fmtDim(val) {
    const num = Number(val) || 0;
    if (state.unit === "mm") return Math.round(num) + " mm";
    if (state.unit === "ft") return num.toFixed(2) + " ft";
    return (Math.round(num * 10) / 10) + '"';
  }

  function toInches(val) {
    const n = Number(val) || 0;
    if (state.unit === "mm") return n / 25.4;
    if (state.unit === "ft") return n * 12;
    return n;
  }

  function toMm(val) {
    return (Number(val) || 0) * (UNIT_TO_MM[state.unit] || 25.4);
  }

  function fromMm(mmVal) {
    return mmVal / (UNIT_TO_MM[state.unit] || 25.4);
  }

  // Compute bounding rectangles for every leaf and bar in unit coordinates
  function computeLayout() {
    const W = Math.max(12, Number(state.totalW) || 120);
    const H = Math.max(12, Number(state.totalH) || 96);
    const hasTop = state.topShape !== "rect";
    const maxRise = Math.min(H * 0.48, W * 0.5);
    const rise = hasTop ? Math.max(toUnitMin(6), Math.min(Number(state.archRise) || (H * 0.25), maxRise)) : 0;
    const bodyH = Math.max(toUnitMin(12), H - rise);

    const leaves = [];
    const bars = []; // { dir: 'h'|'v', x, y, len }

    function walk(node, x, y, w, h) {
      if (!node) return;
      if (node.kind === "leaf") {
        leaves.push({ node, x, y, w, h });
        return;
      }
      const r = Math.max(0.12, Math.min(0.88, Number(node.ratio) || 0.5));
      if (node.dir === "v") {
        const wA = w * r;
        const wB = w - wA;
        bars.push({ dir: "v", x: x + wA, y: y, len: h, splitId: node.id });
        walk(node.a, x, y, wA, h);
        walk(node.b, x + wA, y, wB, h);
      } else {
        const hA = h * r;
        const hB = h - hA;
        bars.push({ dir: "h", x: x, y: y + hA, len: w, splitId: node.id });
        walk(node.a, x, y, w, hA);
        walk(node.b, x, y + hA, w, hB);
      }
    }

    walk(state.root, 0, rise, W, bodyH);

    // Compute arch/top geometry
    let archInfo = null;
    if (hasTop) {
      // Circular arc through (-W/2, 0), (0, rise), (W/2, 0):
      // R = (rise^2 + (W/2)^2) / (2 * rise)
      const halfW = W / 2;
      const R = (rise * rise + halfW * halfW) / (2 * rise);
      const theta = 2 * Math.asin(Math.min(1, halfW / R)); // radians
      const arcLen = R * theta;
      const N = Math.max(2, Math.min(12, parseInt(state.archSegments, 10) || 4));
      const segChord = 2 * R * Math.sin(theta / (2 * N));
      const segAngleDeg = (theta * 180 / Math.PI) / (2 * N);
      const gableSlope = Math.sqrt(halfW * halfW + rise * rise);
      const slantSlope = Math.sqrt(W * W + rise * rise);
      archInfo = {
        rise,
        R,
        theta,
        arcLen,
        N,
        segChord,
        segAngleDeg,
        gableSlope,
        slantSlope
      };
    }

    return { W, H, rise, bodyH, leaves, bars, archInfo };
  }

  function toUnitMin(inches) {
    if (state.unit === "mm") return inches * 25.4;
    if (state.unit === "ft") return inches / 12;
    return inches;
  }

  function getAluHex() {
    const map = {
      Silver: "#94a3b8",
      White: "#e2e8f0",
      Black: "#334155",
      Brown: "#78350f",
      Champagne: "#d6b88d",
      Wooden: "#9a5b25"
    };
    return map[state.aluColor] || "#94a3b8";
  }

  function renderSvg() {
    const host = document.getElementById("sw2d_svg_host");
    if (!host) return;

    const layout = computeLayout();
    const { W, H, rise, bodyH, leaves, bars, archInfo } = layout;

    const vbW = 420;
    const vbH = 380;
    const padL = 56;
    const padR = 48;
    const padT = 46;
    const padB = 46;
    const drawW = vbW - padL - padR;
    const drawH = vbH - padT - padB;
    const scale = Math.min(drawW / W, drawH / H);
    const pxW = W * scale;
    const pxH = H * scale;
    const ox = padL + (drawW - pxW) / 2;
    const oy = padT + (drawH - pxH) / 2;

    const sx = (x) => ox + x * scale;
    const sy = (y) => oy + y * scale;
    const sw = (v) => v * scale;

    const frameColor = getAluHex();
    const frameStroke = "#1e293b";
    const frameT = Math.max(4, Math.min(8, pxW * 0.022));

    let svg = `<svg viewBox="0 0 ${vbW} ${vbH}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none; touch-action:manipulation;">`;

    // Subtle CAD grid background
    svg += `<defs>
      <pattern id="sw2dGrid" width="16" height="16" patternUnits="userSpaceOnUse">
        <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#e2e8f0" stroke-width="0.7"/>
      </pattern>
      <marker id="sw2dArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="${vbW}" height="${vbH}" fill="#f8fafc"/>
    <rect x="0" y="0" width="${vbW}" height="${vbH}" fill="url(#sw2dGrid)"/>`;

    // 1. Render Top Shape (Arch / Segment / Gable / Slant)
    if (archInfo && rise > 0) {
      const yBase = sy(rise);
      const xL = sx(0);
      const xR = sx(W);
      const xM = sx(W / 2);
      const yTop = sy(0);

      if (state.topShape === "arch") {
        const rPx = archInfo.R * scale;
        const dPath = `M ${xL} ${yBase} A ${rPx} ${rPx} 0 0 1 ${xR} ${yBase} Z`;
        svg += `<path d="${dPath}" fill="#dbeafe" stroke="${frameColor}" stroke-width="${frameT + 2}" stroke-linejoin="round"/>`;
        svg += `<path d="${dPath}" fill="none" stroke="${frameStroke}" stroke-width="1.2"/>`;
        // Center radius dashed line + R label
        svg += `<line x1="${xM}" y1="${yTop + 2}" x2="${xM}" y2="${yBase}" stroke="#2563eb" stroke-width="1" stroke-dasharray="3,2"/>`;
        svg += `<text x="${xM + 4}" y="${(yTop + yBase) / 2 + 3}" font-size="9" font-weight="700" fill="#1e3a8a">R=${fmtDim(archInfo.R)}</text>`;
      } else if (state.topShape === "segment") {
        const N = archInfo.N;
        const halfTheta = archInfo.theta / 2;
        const cy = yBase + (archInfo.R - rise) * scale;
        const rPx = archInfo.R * scale;
        const pts = [];
        for (let k = 0; k <= N; k++) {
          const ang = -Math.PI / 2 - halfTheta + (archInfo.theta * k) / N;
          const px = xM + rPx * Math.cos(ang);
          const py = cy + rPx * Math.sin(ang);
          pts.push([px, py]);
        }
        const polyStr = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        svg += `<polygon points="${polyStr}" fill="#dbeafe" stroke="${frameColor}" stroke-width="${frameT + 2}" stroke-linejoin="round"/>`;
        svg += `<polygon points="${polyStr}" fill="none" stroke="${frameStroke}" stroke-width="1.2"/>`;
        svg += `<line x1="${xM}" y1="${yTop + 3}" x2="${xM}" y2="${yBase}" stroke="#2563eb" stroke-width="1" stroke-dasharray="3,2"/>`;
        svg += `<text x="${xM - 34}" y="${(yTop + yBase) / 2 + 4}" font-size="9.5" font-weight="800" fill="#0f172a">N=${N}</text>`;
        svg += `<text x="${xM + 5}" y="${(yTop + yBase) / 2 + 4}" font-size="9" font-weight="700" fill="#1e3a8a">R=${fmtDim(archInfo.R)}</text>`;
      } else if (state.topShape === "gable") {
        const polyStr = `${xL},${yBase} ${xM},${yTop} ${xR},${yBase}`;
        svg += `<polygon points="${polyStr}" fill="#dbeafe" stroke="${frameColor}" stroke-width="${frameT + 2}" stroke-linejoin="round"/>`;
        svg += `<polygon points="${polyStr}" fill="none" stroke="${frameStroke}" stroke-width="1.2"/>`;
        svg += `<text x="${xM}" y="${(yTop + yBase) / 2 + 6}" text-anchor="middle" font-size="9" font-weight="700" fill="#1e3a8a">Gable</text>`;
      } else if (state.topShape === "slant") {
        const polyStr =
          state.slantDir === "left"
            ? `${xL},${yTop} ${xR},${yBase} ${xL},${yBase}`
            : `${xL},${yBase} ${xR},${yTop} ${xR},${yBase}`;
        svg += `<polygon points="${polyStr}" fill="#dbeafe" stroke="${frameColor}" stroke-width="${frameT + 2}" stroke-linejoin="round"/>`;
        svg += `<polygon points="${polyStr}" fill="none" stroke="${frameStroke}" stroke-width="1.2"/>`;
      }
    }

    // 2. Render Main Body Outer Frame background
    svg += `<rect x="${sx(0)}" y="${sy(rise)}" width="${pxW}" height="${sw(bodyH)}" fill="${frameColor}" stroke="${frameStroke}" stroke-width="1.4" rx="1"/>`;

    // 3. Render Each Leaf Cell
    leaves.forEach((leaf) => {
      const { node, x, y, w, h } = leaf;
      const cx = sx(x) + 3;
      const cy = sy(y) + 3;
      const cw = Math.max(8, sw(w) - 6);
      const ch = Math.max(8, sw(h) - 6);
      const isSel = node.id === state.selectedId;

      let fill = "#e0f2fe";
      if (node.cellType === "acp") fill = "#cbd5e1";
      else if (node.cellType === "jali") fill = "#f1f5f9";
      else if (node.cellType === "sliding") fill = "#ecfeff";
      else if (node.cellType === "door") fill = "#eff6ff";
      else if (node.cellType === "casement") fill = "#f0fdf4";

      svg += `<g onclick="sw2dSelectCell('${node.id}')" style="cursor:pointer;">`;
      svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="${fill}" stroke="${isSel ? "#2563eb" : "#475569"}" stroke-width="${isSel ? 2.6 : 1.1}"/>`;

      // Type-specific CAD details
      if (node.cellType === "glass") {
        svg += `<line x1="${cx + cw * 0.25}" y1="${cy + ch * 0.25}" x2="${cx + cw * 0.42}" y2="${cy + ch * 0.14}" stroke="#60a5fa" stroke-width="1"/>`;
        svg += `<line x1="${cx + cw * 0.30}" y1="${cy + ch * 0.32}" x2="${cx + cw * 0.49}" y2="${cy + ch * 0.20}" stroke="#60a5fa" stroke-width="1"/>`;
      } else if (node.cellType === "acp") {
        svg += `<rect x="${cx + 3}" y="${cy + 3}" width="${Math.max(2, cw - 6)}" height="${Math.max(2, ch - 6)}" fill="none" stroke="#64748b" stroke-width="0.8" stroke-dasharray="3,2"/>`;
      } else if (node.cellType === "jali") {
        for (let gx = cx + 6; gx < cx + cw; gx += 7) {
          svg += `<line x1="${gx}" y1="${cy}" x2="${gx}" y2="${cy + ch}" stroke="#94a3b8" stroke-width="0.5"/>`;
        }
        for (let gy = cy + 6; gy < cy + ch; gy += 7) {
          svg += `<line x1="${cx}" y1="${gy}" x2="${cx + cw}" y2="${gy}" stroke="#94a3b8" stroke-width="0.5"/>`;
        }
      } else if (node.cellType === "sliding") {
        const tracks = node.slideTrack === "4-Track" ? 4 : node.slideTrack === "3-Track" ? 3 : 2;
        const paneW = cw / tracks;
        for (let t = 0; t < tracks; t++) {
          const px = cx + t * paneW + 2;
          const pw = Math.max(4, paneW - 4);
          svg += `<rect x="${px}" y="${cy + 3}" width="${pw}" height="${Math.max(4, ch - 6)}" fill="none" stroke="#0284c7" stroke-width="1.2"/>`;
          const midY = cy + ch / 2;
          const arrowDir = t % 2 === 0 ? "→" : "←";
          if (pw > 14) {
            svg += `<text x="${px + pw / 2}" y="${midY + 3}" text-anchor="middle" font-size="10" font-weight="800" fill="#0369a1">${arrowDir}</text>`;
          }
        }
      } else if (node.cellType === "door") {
        const isDouble = node.doorLeaf === "Double";
        const panels = isDouble ? 2 : 1;
        const pw = cw / panels;
        for (let p = 0; p < panels; p++) {
          const px = cx + p * pw + 2;
          const wIn = Math.max(4, pw - 4);
          const hIn = Math.max(4, ch - 4);
          svg += `<rect x="${px}" y="${cy + 2}" width="${wIn}" height="${hIn}" fill="none" stroke="#1d4ed8" stroke-width="1.3"/>`;
          // 2-part split line if 2part
          if (node.doorDesign === "2part" && hIn > 24) {
            const splitY = cy + 2 + hIn * 0.65;
            svg += `<rect x="${px + 1}" y="${splitY}" width="${Math.max(2, wIn - 2)}" height="${Math.max(2, cy + 2 + hIn - splitY - 1)}" fill="#cbd5e1" opacity="0.65"/>`;
            svg += `<line x1="${px}" y1="${splitY}" x2="${px + wIn}" y2="${splitY}" stroke="#1d4ed8" stroke-width="1.2"/>`;
          }
          // Hinge opening dashed triangle
          const hingeX = p === 0 ? px : px + wIn;
          const latchX = p === 0 ? px + wIn : px;
          svg += `<polyline points="${hingeX},${cy + 2} ${latchX},${cy + 2 + hIn / 2} ${hingeX},${cy + 2 + hIn}" fill="none" stroke="#2563eb" stroke-width="0.9" stroke-dasharray="3,2"/>`;
          // Handle dot
          const handleX = p === 0 ? latchX - 4 : latchX + 4;
          svg += `<line x1="${handleX}" y1="${cy + hIn * 0.45}" x2="${handleX}" y2="${cy + hIn * 0.56}" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>`;
        }
      } else if (node.cellType === "casement") {
        if (node.casementDir === "tophung") {
          svg += `<polyline points="${cx},${cy} ${cx + cw / 2},${cy + ch} ${cx + cw},${cy}" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="3,2"/>`;
        } else if (node.casementDir === "right") {
          svg += `<polyline points="${cx + cw},${cy} ${cx},${cy + ch / 2} ${cx + cw},${cy + ch}" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="3,2"/>`;
        } else {
          svg += `<polyline points="${cx},${cy} ${cx + cw},${cy + ch / 2} ${cx},${cy + ch}" fill="none" stroke="#16a34a" stroke-width="1" stroke-dasharray="3,2"/>`;
        }
      }

      // Label inside cell
      const labelMap = {
        glass: "Glass",
        acp: "ACP",
        jali: "Jali",
        sliding: node.slideTrack,
        door: node.doorLeaf === "Double" ? "2-Door" : "Door",
        casement: "Open"
      };
      if (cw > 28 && ch > 22) {
        svg += `<text x="${cx + cw / 2}" y="${cy + ch / 2 - (ch > 36 ? 3 : -3)}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0f172a">${labelMap[node.cellType] || ""}</text>`;
        if (ch > 36) {
          svg += `<text x="${cx + cw / 2}" y="${cy + ch / 2 + 9}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#334155">${fmtDim(w)}×${fmtDim(h)}</text>`;
        }
      }

      if (isSel) {
        // Corner selection handles
        const hs = 4;
        [
          [cx, cy],
          [cx + cw - hs, cy],
          [cx, cy + ch - hs],
          [cx + cw - hs, cy + ch - hs]
        ].forEach(([hx, hy]) => {
          svg += `<rect x="${hx}" y="${hy}" width="${hs}" height="${hs}" fill="#2563eb"/>`;
        });
      }

      svg += `</g>`;
    });

    // 4. Architectural Dimension Arrows
    // Top Total Width
    const dimTopY = oy - 18;
    svg += `<line x1="${ox}" y1="${dimTopY}" x2="${ox + pxW}" y2="${dimTopY}" stroke="#2563eb" stroke-width="1.1" marker-start="url(#sw2dArrow)" marker-end="url(#sw2dArrow)"/>`;
    svg += `<rect x="${ox + pxW / 2 - 26}" y="${dimTopY - 8}" width="52" height="14" rx="4" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.8"/>`;
    svg += `<text x="${ox + pxW / 2}" y="${dimTopY + 2}" text-anchor="middle" font-size="9" font-weight="800" fill="#1d4ed8">${fmtDim(W)}</text>`;

    // Left Total Height
    const dimLeftX = ox - 20;
    svg += `<line x1="${dimLeftX}" y1="${oy}" x2="${dimLeftX}" y2="${oy + pxH}" stroke="#2563eb" stroke-width="1.1" marker-start="url(#sw2dArrow)" marker-end="url(#sw2dArrow)"/>`;
    svg += `<text x="${dimLeftX - 5}" y="${oy + pxH / 2}" text-anchor="middle" font-size="9" font-weight="800" fill="#1d4ed8" transform="rotate(-90 ${dimLeftX - 5} ${oy + pxH / 2})">${fmtDim(H)}</text>`;

    // Right Arch Rise vs Body Height (when arch/top shape active)
    if (archInfo && rise > 0) {
      const dimRightX = ox + pxW + 18;
      svg += `<line x1="${dimRightX}" y1="${sy(0)}" x2="${dimRightX}" y2="${sy(rise)}" stroke="#0284c7" stroke-width="1" marker-start="url(#sw2dArrow)" marker-end="url(#sw2dArrow)"/>`;
      svg += `<text x="${dimRightX + 10}" y="${(sy(0) + sy(rise)) / 2 + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#0369a1" transform="rotate(-90 ${dimRightX + 10} ${(sy(0) + sy(rise)) / 2})">${fmtDim(rise)}</text>`;
      svg += `<line x1="${dimRightX}" y1="${sy(rise)}" x2="${dimRightX}" y2="${sy(H)}" stroke="#0284c7" stroke-width="1" marker-start="url(#sw2dArrow)" marker-end="url(#sw2dArrow)"/>`;
      svg += `<text x="${dimRightX + 10}" y="${(sy(rise) + sy(H)) / 2 + 3}" text-anchor="middle" font-size="8" font-weight="700" fill="#0369a1" transform="rotate(-90 ${dimRightX + 10} ${(sy(rise) + sy(H)) / 2})">${fmtDim(bodyH)}</text>`;
    }

    svg += `</svg>`;
    host.innerHTML = svg;
  }

  function syncInspectorUI() {
    const unitBtn = document.getElementById("sw2d_unit_toggle_btn");
    if (unitBtn) unitBtn.textContent = "Unit: " + (state.unit === "inch" ? "Inch" : state.unit === "mm" ? "mm" : "Feet");

    const wEl = document.getElementById("sw2d_total_w");
    const hEl = document.getElementById("sw2d_total_h");
    if (wEl && document.activeElement !== wEl) wEl.value = Math.round(state.totalW * 100) / 100;
    if (hEl && document.activeElement !== hEl) hEl.value = Math.round(state.totalH * 100) / 100;

    // Arch controls visibility
    const archBox = document.getElementById("sw2d_arch_controls");
    if (archBox) {
      archBox.style.display = state.topShape === "rect" ? "none" : "flex";
    }
    const segWrap = document.getElementById("sw2d_seg_wrap");
    if (segWrap) {
      segWrap.style.display = state.topShape === "segment" ? "flex" : "none";
    }
    const riseEl = document.getElementById("sw2d_arch_rise");
    if (riseEl && document.activeElement !== riseEl) riseEl.value = Math.round(state.archRise * 10) / 10;
    const segEl = document.getElementById("sw2d_arch_segs");
    if (segEl) segEl.value = state.archSegments;

    // Highlight active shape button
    ["rect", "arch", "segment", "gable", "slant"].forEach((sh) => {
      const b = document.getElementById("sw2d_sh_" + sh);
      if (b) b.classList.toggle("active", state.topShape === sh);
    });

    // Selected cell properties
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    const cell = found ? found.node : null;
    const parent = found ? found.parent : null;

    // Highlight cell type buttons
    ["glass", "acp", "jali", "sliding", "door", "casement"].forEach((ct) => {
      const b = document.getElementById("sw2d_ct_" + ct);
      if (b) b.classList.toggle("active", !!cell && cell.cellType === ct);
    });

    // Sub-options for Sliding / Door / Casement
    const slideOpts = document.getElementById("sw2d_slide_opts");
    const doorOpts = document.getElementById("sw2d_door_opts");
    const ratioWrap = document.getElementById("sw2d_ratio_wrap");
    if (slideOpts) slideOpts.style.display = cell && cell.cellType === "sliding" ? "flex" : "none";
    if (doorOpts) doorOpts.style.display = cell && cell.cellType === "door" ? "flex" : "none";
    if (ratioWrap) ratioWrap.style.display = parent ? "flex" : "none";

    if (cell && cell.cellType === "sliding") {
      const sSys = document.getElementById("sw2d_slide_sys");
      const sTrk = document.getElementById("sw2d_slide_track");
      if (sSys) sSys.value = cell.slideSys;
      if (sTrk) sTrk.value = cell.slideTrack;
    }
    if (cell && cell.cellType === "door") {
      const dType = document.getElementById("sw2d_door_type");
      const dLeaf = document.getElementById("sw2d_door_leaf");
      const dDes = document.getElementById("sw2d_door_design");
      if (dType) dType.value = cell.doorType;
      if (dLeaf) dLeaf.value = cell.doorLeaf;
      if (dDes) dDes.value = cell.doorDesign;
    }
    if (parent) {
      const rInput = document.getElementById("sw2d_split_ratio");
      const rLbl = document.getElementById("sw2d_ratio_lbl");
      const pct = Math.round((found.side === "a" ? parent.ratio : 1 - parent.ratio) * 100);
      if (rInput) rInput.value = pct;
      if (rLbl) rLbl.textContent = (parent.dir === "v" ? "Width: " : "Height: ") + pct + "%";
    }

    // Rail open/close state
    const rail = document.getElementById("sw2d_left_rail");
    const railBtn = document.getElementById("sw2d_rail_toggle");
    if (rail) rail.classList.toggle("collapsed", !state.railOpen);
    if (railBtn) railBtn.innerHTML = state.railOpen ? '<i class="fa-solid fa-chevron-left"></i> Tools' : '<i class="fa-solid fa-sliders"></i> Tools';
  }

  function renderAll() {
    if (!state.root) state.root = defaultTree();
    renderSvg();
    syncInspectorUI();
  }

  // =========================================================================
  // FABRICATION CUTTING & MATERIAL ENGINE
  // =========================================================================
  function computeCutList() {
    const layout = computeLayout();
    const { W, H, rise, bodyH, leaves, bars, archInfo } = layout;

    const aluCuts = [];
    const glassCuts = [];
    const acpCuts = [];
    const jaliCuts = [];
    const hardware = [];

    // 1. Outer Frame (Tube)
    aluCuts.push({ part: `Outer Frame Vertical (${state.tubeProfile})`, size: fmtDim(bodyH), qty: 2, lenIn: toInches(bodyH) });
    aluCuts.push({ part: `Outer Frame Bottom (${state.tubeProfile})`, size: fmtDim(W), qty: 1, lenIn: toInches(W) });
    if (state.topShape === "rect") {
      aluCuts.push({ part: `Outer Frame Top (${state.tubeProfile})`, size: fmtDim(W), qty: 1, lenIn: toInches(W) });
    } else if (archInfo) {
      aluCuts.push({ part: `Transom Base Bar (${state.tubeProfile})`, size: fmtDim(W), qty: 1, lenIn: toInches(W) });
      if (state.topShape === "arch") {
        aluCuts.push({
          part: `Curved Half-Round Arch Bend (R=${fmtDim(archInfo.R)})`,
          size: fmtDim(archInfo.arcLen),
          qty: 1,
          lenIn: toInches(archInfo.arcLen)
        });
      } else if (state.topShape === "segment") {
        aluCuts.push({
          part: `Segment Arch Pieces (N=${archInfo.N}, Miter ${archInfo.segAngleDeg.toFixed(1)}°)`,
          size: fmtDim(archInfo.segChord),
          qty: archInfo.N,
          lenIn: toInches(archInfo.segChord)
        });
      } else if (state.topShape === "gable") {
        aluCuts.push({ part: `Gable Sloped Top Frame`, size: fmtDim(archInfo.gableSlope), qty: 2, lenIn: toInches(archInfo.gableSlope) });
      } else if (state.topShape === "slant") {
        aluCuts.push({ part: `Slant Top Frame`, size: fmtDim(archInfo.slantSlope), qty: 1, lenIn: toInches(archInfo.slantSlope) });
        aluCuts.push({ part: `Slant Side Riser`, size: fmtDim(rise), qty: 1, lenIn: toInches(rise) });
      }
      const archAreaSqft = (toInches(W) * toInches(rise) * 0.72) / 144;
      glassCuts.push({
        part: `Top ${state.topShape.toUpperCase()} Glass (${state.glassThick})`,
        size: `${fmtDim(W)} × ${fmtDim(rise)} (Template)`,
        qty: 1,
        sqft: archAreaSqft
      });
    }

    // 2. Internal Mullion / Transom Bars
    bars.forEach((b, idx) => {
      aluCuts.push({
        part: b.dir === "v" ? `Vertical Mullion #${idx + 1}` : `Horizontal Transom #${idx + 1}`,
        size: fmtDim(b.len),
        qty: 1,
        lenIn: toInches(b.len)
      });
    });

    // 3. Per-Cell Module Deductions (Partition / Sliding / Door / Casement)
    leaves.forEach((leaf, idx) => {
      const { node, w, h } = leaf;
      const wIn = toInches(w);
      const hIn = toInches(h);
      const cellTag = `Cell #${idx + 1}`;

      if (node.cellType === "glass") {
        const gw = Math.max(2, wIn - 1.5);
        const gh = Math.max(2, hIn - 1.5);
        glassCuts.push({
          part: `${cellTag} Fixed Glass (${state.glassThick})`,
          size: `${gw.toFixed(1)}" × ${gh.toFixed(1)}"`,
          qty: 1,
          sqft: (gw * gh) / 144
        });
      } else if (node.cellType === "acp") {
        const aw = Math.max(2, wIn - 1.25);
        const ah = Math.max(2, hIn - 1.25);
        acpCuts.push({
          part: `${cellTag} ACP Board Panel`,
          size: `${aw.toFixed(1)}" × ${ah.toFixed(1)}"`,
          qty: 1,
          sqft: (aw * ah) / 144
        });
      } else if (node.cellType === "jali") {
        const jw = Math.max(2, wIn - 1.5);
        const jh = Math.max(2, hIn - 1.5);
        jaliCuts.push({
          part: `${cellTag} Mosquito Mesh / Jali`,
          size: `${jw.toFixed(1)}" × ${jh.toFixed(1)}"`,
          qty: 1,
          sqft: (jw * jh) / 144
        });
      } else if (node.cellType === "sliding") {
        const tracks = node.slideTrack === "4-Track" ? 4 : node.slideTrack === "3-Track" ? 3 : 2;
        const sys = node.slideSys || "18x50 System";
        const isHeavy = sys.includes("25x") || sys.includes("Master");
        const hDed = isHeavy ? 2.0 : 1.75;
        const sashH = Math.max(6, hIn - hDed);
        const sashW = Math.max(6, (wIn - 1.25) / tracks + (isHeavy ? 1.0 : 0.75));
        aluCuts.push({ part: `${cellTag} ${sys} ${node.slideTrack} Outer Top/Bot`, size: `${wIn.toFixed(1)}"`, qty: 2, lenIn: wIn });
        aluCuts.push({ part: `${cellTag} ${sys} Outer Side`, size: `${hIn.toFixed(1)}"`, qty: 2, lenIn: hIn });
        aluCuts.push({ part: `${cellTag} ${sys} Handle & Interlock`, size: `${sashH.toFixed(1)}"`, qty: tracks * 2, lenIn: sashH });
        aluCuts.push({ part: `${cellTag} ${sys} Top/Bottom Shutter`, size: `${sashW.toFixed(1)}"`, qty: tracks * 2, lenIn: sashW });
        const gw = Math.max(4, sashW - (isHeavy ? 3.2 : 2.5));
        const gh = Math.max(4, sashH - (isHeavy ? 3.2 : 2.5));
        glassCuts.push({
          part: `${cellTag} Sliding Glass (${sys})`,
          size: `${gw.toFixed(1)}" × ${gh.toFixed(1)}"`,
          qty: tracks,
          sqft: (gw * gh * tracks) / 144
        });
        hardware.push(`${cellTag} (${sys}): ${tracks * 2} Rollers, ${tracks} Star Locks, Wool Pile`);
      } else if (node.cellType === "door") {
        const leavesCnt = node.doorLeaf === "Double" ? 2 : 1;
        const dType = node.doorType || "Standard Door";
        const shH = Math.max(12, hIn - 1.75);
        const shW = Math.max(10, (wIn - (leavesCnt === 2 ? 2.25 : 2.0)) / leavesCnt);
        aluCuts.push({ part: `${cellTag} ${dType} Shutter Stile (Vertical)`, size: `${shH.toFixed(1)}"`, qty: leavesCnt * 2, lenIn: shH });
        aluCuts.push({ part: `${cellTag} ${dType} Top/Mid/Bot Rails`, size: `${(shW - 3.5).toFixed(1)}"`, qty: leavesCnt * (node.doorDesign === "2part" ? 3 : 2), lenIn: Math.max(4, shW - 3.5) });
        if (node.doorDesign === "2part") {
          const botH = Math.min(shH * 0.45, 30);
          const topH = Math.max(8, shH - botH - 6);
          glassCuts.push({ part: `${cellTag} Door Top Glass`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${topH.toFixed(1)}"`, qty: leavesCnt, sqft: (Math.max(4, shW - 3.8) * topH * leavesCnt) / 144 });
          acpCuts.push({ part: `${cellTag} Door Bottom ACP`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(4, botH - 3.5).toFixed(1)}"`, qty: leavesCnt, sqft: (Math.max(4, shW - 3.8) * Math.max(4, botH - 3.5) * leavesCnt) / 144 });
        } else if (node.doorDesign === "full_acp") {
          acpCuts.push({ part: `${cellTag} Door Full ACP`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(6, shH - 5.5).toFixed(1)}"`, qty: leavesCnt, sqft: (Math.max(4, shW - 3.8) * Math.max(6, shH - 5.5) * leavesCnt) / 144 });
        } else {
          glassCuts.push({ part: `${cellTag} Door Full Glass`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(6, shH - 5.5).toFixed(1)}"`, qty: leavesCnt, sqft: (Math.max(4, shW - 3.8) * Math.max(6, shH - 5.5) * leavesCnt) / 144 });
        }
        hardware.push(`${cellTag} (${dType}): ${leavesCnt === 2 ? "6 Heavy Hinges, Tower Bolt" : "3 Heavy Hinges"}, Mortise Handle Lock${dType.includes("Floor Spring") ? ", Floor Spring Machine" : ""}`);
      } else if (node.cellType === "casement") {
        const shH = Math.max(6, hIn - 1.5);
        const shW = Math.max(6, wIn - 1.5);
        aluCuts.push({ part: `${cellTag} Casement Shutter Vertical`, size: `${shH.toFixed(1)}"`, qty: 2, lenIn: shH });
        aluCuts.push({ part: `${cellTag} Casement Shutter Horizontal`, size: `${shW.toFixed(1)}"`, qty: 2, lenIn: shW });
        const gw = Math.max(4, shW - 2.5);
        const gh = Math.max(4, shH - 2.5);
        glassCuts.push({ part: `${cellTag} Casement Glass`, size: `${gw.toFixed(1)}" × ${gh.toFixed(1)}"`, qty: 1, sqft: (gw * gh) / 144 });
        hardware.push(`${cellTag} (Casement): 1 Pair Friction Stay, 1 Handle`);
      }
    });

    const totalAluFeet = aluCuts.reduce((acc, c) => acc + (c.lenIn * c.qty) / 12, 0);
    const sticks12 = Math.ceil(totalAluFeet / 11.5);
    const sticks16 = Math.ceil(totalAluFeet / 15.5);
    const totalGlassSqft = glassCuts.reduce((a, c) => a + (c.sqft || 0), 0);
    const totalAcpSqft = acpCuts.reduce((a, c) => a + (c.sqft || 0), 0);
    const totalAreaSqft = (toInches(W) * toInches(H)) / 144;

    return {
      layout,
      aluCuts,
      glassCuts,
      acpCuts,
      jaliCuts,
      hardware,
      totalAluFeet,
      sticks12,
      sticks16,
      totalGlassSqft,
      totalAcpSqft,
      totalAreaSqft
    };
  }

  function renderMaterialModal() {
    const body = document.getElementById("sw2d_mat_body");
    if (!body) return;
    const res = computeCutList();

    let html = `
      <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:12px;">
        <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.65rem; font-weight:700; color:#1e40af;">TOTAL AREA</div>
          <div style="font-size:0.95rem; font-weight:800; color:#0f172a;">${res.totalAreaSqft.toFixed(1)} Sq.Ft</div>
        </div>
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.65rem; font-weight:700; color:#166534;">ALU LENGTH</div>
          <div style="font-size:0.95rem; font-weight:800; color:#0f172a;">${res.totalAluFeet.toFixed(1)} ft</div>
          <div style="font-size:0.6rem; color:#15803d;">${res.sticks12}×12' / ${res.sticks16}×16'</div>
        </div>
        <div style="background:#fefce8; border:1px solid #fef08a; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.65rem; font-weight:700; color:#854d0e;">GLASS / ACP</div>
          <div style="font-size:0.9rem; font-weight:800; color:#0f172a;">${res.totalGlassSqft.toFixed(1)} / ${res.totalAcpSqft.toFixed(1)}</div>
          <div style="font-size:0.6rem; color:#a16207;">Sq.Ft</div>
        </div>
      </div>`;

    if (res.layout.archInfo) {
      const a = res.layout.archInfo;
      html += `<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:9px; margin-bottom:10px; font-size:0.75rem; color:#0f172a;">
        <b>Top Shape (${state.topShape.toUpperCase()}):</b> Rise = ${fmtDim(a.rise)}, Radius R = ${fmtDim(a.R)}, Arc Length = ${fmtDim(a.arcLen)}
        ${state.topShape === "segment" ? ` • <b>${a.N} Segments</b> × ${fmtDim(a.segChord)} (Cut Angle: ${a.segAngleDeg.toFixed(1)}°)` : ""}
      </div>`;
    }

    html += `<div style="font-size:0.78rem; font-weight:800; color:#1e293b; margin:8px 0 4px;">Aluminium Cutting List</div>
      <table style="width:100%; border-collapse:collapse; font-size:0.72rem; margin-bottom:10px;">
        <tr style="background:#f1f5f9;"><th style="text-align:left; padding:5px; border:1px solid #cbd5e1;">Profile / Part</th><th style="padding:5px; border:1px solid #cbd5e1;">Cut Size</th><th style="padding:5px; border:1px solid #cbd5e1;">Qty</th></tr>`;
    res.aluCuts.forEach((c) => {
      html += `<tr><td style="padding:5px; border:1px solid #e2e8f0;">${c.part}</td><td style="padding:5px; border:1px solid #e2e8f0; text-align:center; font-weight:700;">${c.size}</td><td style="padding:5px; border:1px solid #e2e8f0; text-align:center;">${c.qty}</td></tr>`;
    });
    html += `</table>`;

    if (res.glassCuts.length || res.acpCuts.length || res.jaliCuts.length) {
      html += `<div style="font-size:0.78rem; font-weight:800; color:#1e293b; margin:8px 0 4px;">Glass, ACP &amp; Jali Sizes</div>
        <table style="width:100%; border-collapse:collapse; font-size:0.72rem; margin-bottom:10px;">
          <tr style="background:#f1f5f9;"><th style="text-align:left; padding:5px; border:1px solid #cbd5e1;">Item</th><th style="padding:5px; border:1px solid #cbd5e1;">Size</th><th style="padding:5px; border:1px solid #cbd5e1;">Qty</th></tr>`;
      res.glassCuts.concat(res.acpCuts, res.jaliCuts).forEach((g) => {
        html += `<tr><td style="padding:5px; border:1px solid #e2e8f0;">${g.part}</td><td style="padding:5px; border:1px solid #e2e8f0; text-align:center; font-weight:700;">${g.size}</td><td style="padding:5px; border:1px solid #e2e8f0; text-align:center;">${g.qty}</td></tr>`;
      });
      html += `</table>`;
    }

    if (res.hardware.length) {
      html += `<div style="font-size:0.78rem; font-weight:800; color:#1e293b; margin:8px 0 4px;">Hardware Summary</div>
        <ul style="margin:0; padding-left:16px; font-size:0.72rem; color:#334155;">` +
        res.hardware.map((hw) => `<li>${hw}</li>`).join("") +
        `</ul>`;
    }

    body.innerHTML = html;
  }

  // =========================================================================
  // PUBLIC INTERACTIVE HANDLERS (Exposed on window)
  // =========================================================================
  window.openStudio2D = function (mode) {
    if (!state.root) state.root = defaultTree();
    if (typeof openScreen === "function") {
      openScreen("cad_studio", "2D ALUMINIUM STUDIO");
    }
    renderAll();
  };

  window.sw2dToggleRail = function () {
    state.railOpen = !state.railOpen;
    syncInspectorUI();
  };

  window.sw2dSelectCell = function (id) {
    state.selectedId = id;
    renderAll();
  };

  window.sw2dSplitSelected = function (dir) {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || found.node.kind !== "leaf") return;
    pushHistory();
    const cur = found.node;
    const newA = makeLeaf(cur.cellType, {
      slideSys: cur.slideSys,
      slideTrack: cur.slideTrack,
      doorType: cur.doorType,
      doorLeaf: cur.doorLeaf,
      doorDesign: cur.doorDesign
    });
    const newB = makeLeaf("glass");
    const splitNode = {
      id: nextId(),
      kind: "split",
      dir: dir === "h" ? "h" : "v",
      ratio: 0.5,
      a: newA,
      b: newB
    };
    if (!found.parent) {
      state.root = splitNode;
    } else {
      found.parent[found.side] = splitNode;
    }
    state.selectedId = newA.id;
    renderAll();
  };

  window.sw2dSplitGrid2x2 = function () {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || found.node.kind !== "leaf") return;
    pushHistory();
    const tl = makeLeaf("glass");
    const tr = makeLeaf("glass");
    const bl = makeLeaf("glass");
    const br = makeLeaf("glass");
    const grid = {
      id: nextId(),
      kind: "split",
      dir: "h",
      ratio: 0.5,
      a: { id: nextId(), kind: "split", dir: "v", ratio: 0.5, a: tl, b: tr },
      b: { id: nextId(), kind: "split", dir: "v", ratio: 0.5, a: bl, b: br }
    };
    if (!found.parent) state.root = grid;
    else found.parent[found.side] = grid;
    state.selectedId = tl.id;
    renderAll();
  };

  window.sw2dDeleteBar = function () {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || !found.parent) {
      alert("This is the base outer frame—nothing to merge.");
      return;
    }
    pushHistory();
    const parentFound = findNodeAndParent(state.root, found.parent.id, null, null);
    const sibling = found.side === "a" ? found.parent.b : found.parent.a;
    if (!parentFound || !parentFound.parent) {
      state.root = sibling;
    } else {
      parentFound.parent[parentFound.side] = sibling;
    }
    const first = findFirstLeaf(sibling);
    state.selectedId = first ? first.id : null;
    renderAll();
  };

  window.sw2dSetShape = function (shape) {
    pushHistory();
    state.topShape = shape;
    if (shape !== "rect" && (!state.archRise || state.archRise <= 0)) {
      state.archRise = Math.round(state.totalH * 0.25 * 10) / 10;
    }
    renderAll();
  };

  window.sw2dSetCellType = function (ct) {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || found.node.kind !== "leaf") return;
    pushHistory();
    found.node.cellType = ct;
    renderAll();
  };

  window.sw2dUpdateCellProp = function (prop, val) {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || found.node.kind !== "leaf") return;
    found.node[prop] = val;
    renderAll();
  };

  window.sw2dUpdateSplitRatio = function (pctVal) {
    const found = findNodeAndParent(state.root, state.selectedId, null, null);
    if (!found || !found.parent) return;
    const p = Math.max(15, Math.min(85, Number(pctVal) || 50)) / 100;
    found.parent.ratio = found.side === "a" ? p : 1 - p;
    renderAll();
  };

  window.sw2dUpdateDims = function () {
    const wEl = document.getElementById("sw2d_total_w");
    const hEl = document.getElementById("sw2d_total_h");
    const rEl = document.getElementById("sw2d_arch_rise");
    const sEl = document.getElementById("sw2d_arch_segs");
    const tEl = document.getElementById("sw2d_tube_profile");
    const cEl = document.getElementById("sw2d_alu_color");
    if (wEl && Number(wEl.value) > 0) state.totalW = Number(wEl.value);
    if (hEl && Number(hEl.value) > 0) state.totalH = Number(hEl.value);
    if (rEl && Number(rEl.value) > 0) state.archRise = Number(rEl.value);
    if (sEl && Number(sEl.value) >= 2) state.archSegments = parseInt(sEl.value, 10);
    if (tEl) state.tubeProfile = tEl.value;
    if (cEl) state.aluColor = cEl.value;
    renderAll();
  };

  window.sw2dToggleUnit = function () {
    const order = ["inch", "mm", "ft"];
    const curIdx = order.indexOf(state.unit);
    const nextUnit = order[(curIdx + 1) % order.length];
    const wMm = toMm(state.totalW);
    const hMm = toMm(state.totalH);
    const rMm = toMm(state.archRise);
    state.unit = nextUnit;
    state.totalW = Math.round(fromMm(wMm) * 100) / 100;
    state.totalH = Math.round(fromMm(hMm) * 100) / 100;
    state.archRise = Math.round(fromMm(rMm) * 100) / 100;
    renderAll();
  };

  window.sw2dUndo = function () {
    if (!state.history.length) return;
    const prev = state.history.pop();
    state.root = prev.root;
    state.selectedId = prev.selectedId;
    state.topShape = prev.topShape;
    state.archRise = prev.archRise;
    state.archSegments = prev.archSegments;
    state.totalW = prev.totalW;
    state.totalH = prev.totalH;
    renderAll();
  };

  window.sw2dResetStudio = function () {
    pushHistory();
    state.topShape = "rect";
    state.root = makeLeaf("glass");
    state.selectedId = state.root.id;
    renderAll();
  };

  window.sw2dLoadPreset = function (preset) {
    pushHistory();
    if (preset === "combo_arch") {
      state.topShape = "arch";
      state.archRise = state.unit === "mm" ? 600 : state.unit === "ft" ? 2 : 24;
      state.root = defaultTree();
    } else if (preset === "seg_arch") {
      state.topShape = "segment";
      state.archSegments = 4;
      state.archRise = state.unit === "mm" ? 500 : state.unit === "ft" ? 1.7 : 20;
      state.root = makeLeaf("glass");
      state.selectedId = state.root.id;
    } else {
      state.topShape = "rect";
      state.root = defaultTree();
    }
    renderAll();
  };

  window.sw2dToggleMaterialList = function (forceShow) {
    const modal = document.getElementById("sw2d_mat_modal");
    if (!modal) return;
    const show = typeof forceShow === "boolean" ? forceShow : modal.style.display !== "flex";
    if (show) {
      renderMaterialModal();
      modal.style.display = "flex";
    } else {
      modal.style.display = "none";
    }
  };

  window.sw2dAddToBill = function () {
    const res = computeCutList();
    if (typeof billItems !== "undefined" && Array.isArray(billItems)) {
      billItems.push({
        name: `2D Aluminium Partition/Unit (${fmtDim(res.layout.W)} × ${fmtDim(res.layout.H)}, ${state.topShape})`,
        qty: 1,
        sqft: Number(res.totalAreaSqft.toFixed(2)),
        rate: 380,
        total: Math.round(res.totalAreaSqft * 380)
      });
      if (typeof renderBill === "function") renderBill();
      if (typeof openScreen === "function") openScreen("quotation", "PRO QUOTATION");
      alert("2D Aluminium Design added to Pro Quotation!");
    } else {
      alert(`Total Area: ${res.totalAreaSqft.toFixed(2)} Sq.Ft | Alu: ${res.totalAluFeet.toFixed(1)} ft`);
    }
  };

  window.sw2dExportPdf = function () {
    try {
      const { jsPDF } = window.jspdf || {};
      if (!jsPDF) {
        alert("PDF library not loaded. Please check internet connection.");
        return;
      }
      const res = computeCutList();
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Brand-Free Header
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 210, 22, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont(undefined, "bold");
      doc.text("2D ALUMINIUM FABRICATION & CUTTING SHEET", 14, 11);
      doc.setFontSize(8.5);
      doc.setFont(undefined, "normal");
      doc.text(`Size: ${fmtDim(res.layout.W)} x ${fmtDim(res.layout.H)}  |  Profile: ${state.tubeProfile}  |  Area: ${res.totalAreaSqft.toFixed(2)} Sq.Ft`, 14, 17);

      // Summary Row
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.setFont(undefined, "bold");
      let y = 30;
      doc.text(`Total Aluminium: ${res.totalAluFeet.toFixed(1)} ft (${res.sticks12} x 12ft / ${res.sticks16} x 16ft)   |   Glass: ${res.totalGlassSqft.toFixed(1)} Sq.Ft   |   ACP: ${res.totalAcpSqft.toFixed(1)} Sq.Ft`, 14, y);
      y += 6;

      if (res.layout.archInfo) {
        const a = res.layout.archInfo;
        doc.setFontSize(9);
        doc.setFont(undefined, "normal");
        doc.text(`Top Shape (${state.topShape.toUpperCase()}): Rise ${fmtDim(a.rise)} | Radius R=${fmtDim(a.R)} | Arc Len=${fmtDim(a.arcLen)}${state.topShape === "segment" ? ` | N=${a.N} x ${fmtDim(a.segChord)} (${a.segAngleDeg.toFixed(1)} deg)` : ""}`, 14, y);
        y += 6;
      }

      // Aluminium Table
      if (typeof doc.autoTable === "function") {
        doc.autoTable({
          startY: y + 2,
          head: [["Aluminium Profile / Component", "Cut Size", "Qty"]],
          body: res.aluCuts.map((c) => [c.part, c.size, String(c.qty)]),
          theme: "grid",
          headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 9 },
          styles: { fontSize: 8.5, cellPadding: 2.2 }
        });
        y = doc.lastAutoTable.finalY + 8;

        const fillRows = res.glassCuts.concat(res.acpCuts, res.jaliCuts).map((g) => [g.part, g.size, String(g.qty)]);
        if (fillRows.length) {
          doc.autoTable({
            startY: y,
            head: [["Glass / ACP / Jali Panel", "Cut Size", "Qty"]],
            body: fillRows,
            theme: "grid",
            headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 9 },
            styles: { fontSize: 8.5, cellPadding: 2.2 }
          });
        }
      }

      doc.save("Aluminium_2D_Cutting_Sheet.pdf");
    } catch (err) {
      alert("PDF export error: " + (err && err.message ? err.message : err));
    }
  };

  // Compatibility shims so no legacy reference ever throws
  window.sw2dSwitchCategory = function () { renderAll(); };
  window.sw2dOnProfileChange = function () { window.sw2dUpdateDims(); };
  window.sw2dRenderAll = renderAll;
  window.sw2dSyncHeaderLabel = function () {};
  window.sw2dOpenAddDrawer = function () { state.railOpen = true; syncInspectorUI(); };
  window.sw2dCloseAddDrawer = function () { state.railOpen = false; syncInspectorUI(); };
  window.sw2dOpenAlignModal = function () {};
  window.sw2dOpenResizeSelected = function () {};
  window.sw2dDeleteSelected = function () { window.sw2dDeleteBar(); };
  window.sw2dCloseModal = function () { window.sw2dToggleMaterialList(false); };

  document.addEventListener("DOMContentLoaded", function () {
    state.root = defaultTree();
  });
})();
