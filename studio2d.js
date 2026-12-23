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

// === INTEGRATED PARTITION DESIGNER PRO v175 ===
(function () {

  "use strict";

  const UNIT_TO_MM = { inch: 25.4, mm: 1, ft: 304.8 };

  let zoomLevel = 1;
  let modalZoom = 1.6;

  function getLiveAluFinish() {
    const sel = document.getElementById("pt_alu_color");
    const cust = document.getElementById("pt_alu_custom_color");
    let colName = sel ? sel.value : "Anodized Silver Glossy";
    if (colName === "Custom Color..." && cust && cust.value.trim()) colName = cust.value.trim();
    if (typeof window.getAluVisualPalette === "function") {
      const p = window.getAluVisualPalette(colName);
      const isDark = (colName.toLowerCase().indexOf("black") !== -1 || colName.toLowerCase().indexOf("brown") !== -1 || colName.toLowerCase().indexOf("walnut") !== -1);
      return {
        name: colName,
        c1: p.c2 || "#f8fafc",
        c2: p.c1 || "#cbd5e1",
        c3: p.c3 || "#94a3b8",
        stroke: p.stroke || "#475569",
        inner: p.c3 || "#64748b",
        hi: "#ffffff",
        gasket: p.stroke || "#334155",
        handle: isDark ? "#e2e8f0" : "#334155"
      };
    }
    return FINISHES[state.finish] || FINISHES.silver;
  }

  function getLiveGlassTint() {
    const sel = document.getElementById("pt_g_type");
    const gName = sel ? sel.value : "Clear";
    if (typeof window.getGlassVisualPalette === "function") {
      const gp = window.getGlassVisualPalette(gName);
      return { g1: gp.g1 || "#bae6fd", g2: gp.g2 || "#e0f2fe", g3: gp.shine || "#f5fbff", label: gName };
    }
    return GLASS_TINTS[state.glassTint] || GLASS_TINTS.clear;
  }

  function applyInlineZoom() {
    const host = document.getElementById("ptd_svgHost");
    const btn = document.getElementById("ptd_btnZoom");
    if (host) {
      host.style.width = Math.round(zoomLevel * 100) + "%";
    }
    if (btn) {
      btn.textContent = zoomLevel > 1 ? ("🔍 " + zoomLevel.toFixed(1).replace(".0", "") + "×") : "🔍 Zoom";
      btn.classList.toggle("zoom-on", zoomLevel > 1);
    }
  }

  function openHighZoomModal() {
    const m = document.getElementById("ptd_zoomModal");
    const body = document.getElementById("ptd_zoomBody");
    const host = document.getElementById("ptd_svgHost");
    if (!m || !body || !host) return;
    modalZoom = 1.6;
    body.innerHTML = '<div id="ptd_zoomInner" style="width:' + Math.round(modalZoom * 100) + '%;">' + host.innerHTML + '</div>';
    document.getElementById("ptd_zoomPct").textContent = Math.round(modalZoom * 100) + "%";
    m.classList.add("open");
  }

  function syncFromAppForm() {
    const elH = document.getElementById("pt_h");
    const elW = document.getElementById("pt_w");
    const elU = document.getElementById("pt_unit");
    if (elH) { const hv = parseFloat(elH.value); if (hv > 0 && Math.abs(hv - state.totalH) > 0.01) state.totalH = hv; }
    if (elW) { const wv = parseFloat(elW.value); if (wv > 0 && Math.abs(wv - state.totalW) > 0.01) state.totalW = wv; }
    if (elU) {
      const uMap = elU.value === "Millimeter" ? "mm" : "inch";
      if (uMap !== state.unit) state.unit = uMap;
    }
    const badge = document.getElementById("ptd_liveColorTag");
    if (badge) {
      const f = getLiveAluFinish();
      const g = getLiveGlassTint();
      badge.textContent = f.name + " • " + (g.label || "Clear");
    }
    render();
    applyInlineZoom();
  }

  let idSeq = 1;
  const nextId = () => "n_" + (idSeq++);

  const FINISHES = {
    silver:    { name: "Anodized Silver",  c1: "#f8fafc", c2: "#e2e8f0", c3: "#cbd5e1", stroke: "#64748b", inner: "#94a3b8", hi: "#ffffff", gasket: "#475569", handle: "#334155" },
    black:     { name: "Matte Black",      c1: "#475569", c2: "#1e293b", c3: "#0f172a", stroke: "#020617", inner: "#334155", hi: "#64748b", gasket: "#020617", handle: "#e2e8f0" },
    white:     { name: "Powder White",     c1: "#ffffff", c2: "#f8fafc", c3: "#e2e8f0", stroke: "#64748b", inner: "#94a3b8", hi: "#ffffff", gasket: "#475569", handle: "#334155" },
    bronze:    { name: "Dark Bronze",      c1: "#8c7f75", c2: "#5c534c", c3: "#3d3631", stroke: "#292420", inner: "#6e645c", hi: "#a89c92", gasket: "#1c1917", handle: "#e7e5e4" },
    teak:      { name: "Woodgrain Teak",   c1: "#c67832", c2: "#9a5219", c3: "#6e350d", stroke: "#451a03", inner: "#7c2d12", hi: "#e09a56", gasket: "#292524", handle: "#fef3c7" },
    champagne: { name: "Champagne Gold",   c1: "#f0e1c4", c2: "#d6be92", c3: "#b29768", stroke: "#6e5a37", inner: "#8c7349", hi: "#faf3e3", gasket: "#3f321d", handle: "#3f321d" }
  };

  const GLASS_TINTS = {
    clear:    { g1: "#e6f4fe", g2: "#cfeafa", g3: "#f5fbff" },
    frosted:  { g1: "#f1f5f9", g2: "#e2e8f0", g3: "#f8fafc" },
    tinted:   { g1: "#93c5fd", g2: "#60a5fa", g3: "#bfdbfe" },
    bronze_g: { g1: "#d6c5b3", g2: "#bfa892", g3: "#e7ddd1" }
  };

  function makeLeaf(cellType, extra) {
    return Object.assign({
      id: nextId(),
      kind: "leaf",
      cellType: cellType || "glass",
      slideSys: "18x50 System",
      slideTrack: "2-Track",
      doorType: "Standard Door",
      doorLeaf: "Double",
      doorDesign: "2part",
      doorAcpPct: 40,
      doorSwing: "left",
      fanSize: 12,
      fanSurround: "glass"
    }, extra || {});
  }

  const state = {
    unit: "inch",
    totalH: 84,
    totalW: 108,
    outerTube: '2.5×1.5"',
    bottomTube: "same",
    midTube: "same",
    customOuterTube: '63×38mm',
    customBottomTube: '3×1.75" Box',
    customMidTube: '1.5×1.5" Sq',
    finish: "silver",
    glassTint: "clear",
    showGrid: true,
    showDims: true,
    // Fabricator YES/NO Options
    doorBottomFrame: false, // NO = open floor under door; YES = bottom outer tube under door
    winOuterFrame: true,    // YES = outer partition tube around window; NO = direct track mount
    // Top-Aligned L-Type Window height & Left/Right side
    lTopSide: "left",       // "left" = Door Left + Win Top-Right (Γ); "right" = Win Top-Left + Door Right (┐)
    lWinHeight: 48,
    topShape: "l_top",      // l_top | arch | segment | gable | slant | rect | tri_stair | tri_peak
    archRise: 24,
    archSegs: 4,
    archSpokes: 6,
    // Pure Triangle + Door Inside Triangle settings
    triVertBars: 1,
    triHorizBars: 0,
    triFill: "glass",
    triSide: "right",       // right = tall wall on right (⊿); left = tall wall on left (◺)
    triDoor: "single",      // none | single
    triDoorW: 32,
    triDoorH: 66,
    triDoorAcpPct: 40,
    // Standalone Sunburst 1-Point Radial Arch settings
    sunBars: 3,
    sunHubIn: 3,
    sunFill: "glass",
    activePreset: "sunburst",
    activeTab: "split",
    root: null,
    selectedId: null,
    history: []
  };

  function isPureTriangle() { return state.topShape === "tri_stair" || state.topShape === "tri_peak"; }
  function isSunburst() { return state.topShape === "sunburst"; }
  function isLTop() { return state.topShape === "l_top"; }

  function mirrorTree(node) {
    if (!node) return;
    if (node.kind === "leaf") {
      if (node.cellType === "door") node.doorSwing = node.doorSwing === "right" ? "left" : "right";
      return;
    }
    if (node.dir === "v") {
      const tmp = node.a; node.a = node.b; node.b = tmp;
      node.ratio = 1 - node.ratio;
    }
    mirrorTree(node.a);
    mirrorTree(node.b);
  }

  function buildPreset(key) {
    idSeq = 1;
    state.activePreset = key;
    const conv = (inchVal) => Math.round(inchVal * (UNIT_TO_MM.inch / UNIT_TO_MM[state.unit]) * 100) / 100;

    if (key === "sunburst") {
      state.totalW = conv(72); state.totalH = conv(36);
      state.topShape = "sunburst"; state.sunBars = 3; state.sunHubIn = 3; state.sunFill = "glass";
      const box = makeLeaf("glass"); state.selectedId = box.id; return box;
    }
    if (key === "l_top_dw") {
      state.totalW = conv(108); state.totalH = conv(84);
      state.topShape = "l_top"; state.lTopSide = "left"; state.lWinHeight = conv(48);
      state.doorBottomFrame = false; state.winOuterFrame = true;
      const door = makeLeaf("door", { doorType: "Standard Door", doorLeaf: "Single", doorDesign: "2part", doorAcpPct: 40 });
      const win = makeLeaf("sliding", { slideSys: "18x50 System", slideTrack: "2-Track" });
      state.selectedId = door.id;
      return { id: nextId(), kind: "split", dir: "v", ratio: 0.36, a: door, b: win };
    }
    if (key === "stair_door") {
      state.totalW = conv(120); state.totalH = conv(96);
      state.topShape = "tri_stair"; state.triSide = "right"; state.triDoor = "single";
      state.triDoorW = conv(32); state.triDoorH = conv(66); state.triDoorAcpPct = 40;
      state.triVertBars = 1; state.triHorizBars = 0; state.triFill = "glass";
      const box = makeLeaf("glass"); state.selectedId = box.id; return box;
    }
    if (key === "stair_glass") {
      state.totalW = conv(108); state.totalH = conv(84);
      state.topShape = "tri_stair"; state.triDoor = "none"; state.triVertBars = 0; state.triHorizBars = 0; state.triFill = "glass"; state.triSide = "right";
      const box = makeLeaf("glass"); state.selectedId = box.id; return box;
    }
    if (key === "stair_bars") {
      state.totalW = conv(120); state.totalH = conv(84);
      state.topShape = "tri_stair"; state.triDoor = "none"; state.triVertBars = 2; state.triHorizBars = 0; state.triFill = "glass"; state.triSide = "right";
      const box = makeLeaf("glass"); state.selectedId = box.id; return box;
    }
    if (key === "rect") {
      state.totalW = conv(120); state.totalH = conv(96); state.topShape = "rect";
      const box = makeLeaf("glass"); state.selectedId = box.id; return box;
    }
    if (key === "square") {
      state.totalW = conv(84); state.totalH = conv(84); state.topShape = "rect";
      const tl = makeLeaf("glass"), bl = makeLeaf("acp"), tr = makeLeaf("glass"), br = makeLeaf("acp");
      state.selectedId = tl.id;
      return {
        id: nextId(), kind: "split", dir: "v", ratio: 0.5,
        a: { id: nextId(), kind: "split", dir: "h", ratio: 0.5, a: tl, b: bl },
        b: { id: nextId(), kind: "split", dir: "h", ratio: 0.5, a: tr, b: br }
      };
    }
    if (key === "t_type") {
      state.totalW = conv(108); state.totalH = conv(96); state.topShape = "rect";
      const topT = makeLeaf("glass");
      const botL = makeLeaf("door", { doorType: "Standard Door", doorLeaf: "Single", doorDesign: "2part", doorAcpPct: 40 });
      const botR = makeLeaf("sliding", { slideSys: "18x50 System", slideTrack: "2-Track" });
      state.selectedId = botL.id;
      return { id: nextId(), kind: "split", dir: "h", ratio: 0.24, a: topT, b: { id: nextId(), kind: "split", dir: "v", ratio: 0.42, a: botL, b: botR } };
    }

    // arch_shop
    state.totalW = conv(120); state.totalH = conv(96); state.topShape = "arch"; state.archRise = conv(24); state.archSpokes = 6;
    const leftTop = makeLeaf("sliding", { slideSys: "18x50 System", slideTrack: "2-Track" });
    const leftCol = { id: nextId(), kind: "split", dir: "h", ratio: 0.64, a: leftTop, b: makeLeaf("glass") };
    const midDoor = makeLeaf("door", { doorType: "Standard Door", doorLeaf: "Double", doorDesign: "2part", doorAcpPct: 42 });
    const rightTop = makeLeaf("glass");
    const rightCol = { id: nextId(), kind: "split", dir: "h", ratio: 0.56, a: rightTop, b: makeLeaf("glass") };
    state.selectedId = midDoor.id;
    return { id: nextId(), kind: "split", dir: "v", ratio: 0.30, a: leftCol, b: { id: nextId(), kind: "split", dir: "v", ratio: 0.5714, a: midDoor, b: rightCol } };
  }

  function showToast(msg) {
    const t = document.getElementById("ptd_toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove("show"), 1800);
  }

  function pushHistory() {
    state.history.push(JSON.parse(JSON.stringify({
      root: state.root, selectedId: state.selectedId, topShape: state.topShape,
      archRise: state.archRise, archSegs: state.archSegs, archSpokes: state.archSpokes,
      totalW: state.totalW, totalH: state.totalH, activePreset: state.activePreset,
      lTopSide: state.lTopSide, lWinHeight: state.lWinHeight,
      doorBottomFrame: state.doorBottomFrame, winOuterFrame: state.winOuterFrame,
      triVertBars: state.triVertBars, triHorizBars: state.triHorizBars, triFill: state.triFill,
      triSide: state.triSide, triDoor: state.triDoor, triDoorW: state.triDoorW, triDoorH: state.triDoorH
    })));
    if (state.history.length > 25) state.history.shift();
  }

  function findNode(node, id, parent, side) {
    if (!node) return null;
    if (node.id === id) return { node, parent, side };
    if (node.kind === "split") return findNode(node.a, id, node, "a") || findNode(node.b, id, node, "b");
    return null;
  }
  function firstLeaf(node) {
    if (!node) return null;
    return node.kind === "leaf" ? node : firstLeaf(node.a) || firstLeaf(node.b);
  }
  function fmt(v) {
    const n = Number(v) || 0;
    if (state.unit === "mm") return Math.round(n) + " mm";
    if (state.unit === "ft") return n.toFixed(2) + " ft";
    return (Math.round(n * 10) / 10) + " in";
  }
  function toInch(v) {
    const n = Number(v) || 0;
    if (state.unit === "mm") return n / 25.4;
    if (state.unit === "ft") return n * 12;
    return n;
  }
  function effectiveOuterTube() { return state.outerTube === "custom" ? (state.customOuterTube.trim() || "Custom Frame") : state.outerTube; }
  function effectiveBottomTube() {
    if (state.bottomTube === "same") return effectiveOuterTube();
    if (state.bottomTube === "custom") return state.customBottomTube.trim() || "Custom Bottom";
    return state.bottomTube;
  }
  function effectiveMidTube() {
    if (state.midTube === "same") return effectiveOuterTube();
    if (state.midTube === "custom") return state.customMidTube.trim() || "Custom Bar";
    return state.midTube;
  }

  // Pure Triangle + Optional Door Inside Triangle Geometry
  function computeTriangleData() {
    const W = Math.max(12, Number(state.totalW) || 120);
    const H = Math.max(12, Number(state.totalH) || 96);
    const isPeak = state.topShape === "tri_peak";
    const nV = Math.max(0, Math.min(5, parseInt(state.triVertBars, 10) || 0));
    const nH = Math.max(0, Math.min(3, parseInt(state.triHorizBars, 10) || 0));
    const netSqFt = Math.max(0.5, (0.5 * toInch(W) * toInch(H)) / 144);

    if (isPeak) {
      const halfW = W / 2, slopeLen = Math.sqrt(halfW * halfW + H * H);
      const baseAngle = Math.atan2(H, halfW) * 180 / Math.PI;
      const apexHalf = 90 - baseAngle, apexAngle = apexHalf * 2;
      const vBars = [];
      for (let k = 1; k <= nV; k++) {
        const xPos = (W * k) / (nV + 1);
        const barH = H * (1 - Math.abs(xPos - halfW) / halfW);
        const isCenter = Math.abs(xPos - halfW) < 0.01;
        vBars.push({ idx: k, xPos, len: barH, topCut: isCenter ? `Double ±${baseAngle.toFixed(1)}° Peak` : `${baseAngle.toFixed(1)}° Saw` });
      }
      const hBars = [];
      for (let m = 1; m <= nH; m++) {
        const yFromBot = (H * m) / (nH + 1);
        hBars.push({ idx: m, yFromBot, len: W * (1 - yFromBot / H) });
      }
      return { W, H, isPeak: true, slopeLen, baseAngle, topAngle: apexAngle, apexHalf, vBars, hBars, doorInfo: null, netSqFt };
    } else {
      const slopeLen = Math.sqrt(W * W + H * H);
      const alpha = Math.atan2(H, W) * 180 / Math.PI;
      const beta = 90 - alpha;

      // Optional Door inside the tall side of the Under-Stair Triangle!
      let doorInfo = null;
      if (state.triDoor === "single") {
        const dW = Math.max(W * 0.16, Math.min(W * 0.48, Number(state.triDoorW) || W * 0.28));
        const maxDoorHAtJamb = H * ((W - dW) / W) - 1;
        const dH = Math.max(12, Math.min(maxDoorHAtJamb, Number(state.triDoorH) || maxDoorHAtJamb));
        const jambFullH = H * ((W - dW) / W);
        const dX = state.triSide === "right" ? (W - dW) : 0;
        const jambX = state.triSide === "right" ? (W - dW) : dW;
        doorInfo = { x: dX, w: dW, h: dH, jambX, jambFullH, acpPct: Math.max(15, Math.min(80, Number(state.triDoorAcpPct) || 40)) };
      }

      // Straight vertical bars in the remaining low-side zone (or full width if no door)
      const vBars = [];
      const remStart = doorInfo ? (state.triSide === "right" ? 0 : doorInfo.w) : 0;
      const remW = doorInfo ? (W - doorInfo.w) : W;
      for (let k = 1; k <= nV; k++) {
        const xPos = remStart + (remW * k) / (nV + 1);
        const frac = state.triSide === "right" ? (xPos / W) : (1 - xPos / W);
        vBars.push({ idx: k, xPos, len: H * frac, topCut: `${alpha.toFixed(1)}° Saw` });
      }
      const hBars = [];
      for (let m = 1; m <= nH; m++) {
        const yFromBot = (H * m) / (nH + 1);
        hBars.push({ idx: m, yFromBot, len: W * (1 - yFromBot / H) });
      }
      return { W, H, isPeak: false, slopeLen, alpha, beta, vBars, hBars, doorInfo, netSqFt };
    }
  }

  function computeSunburstData() {
    const W = Math.max(12, Number(state.totalW) || 72);
    const halfW = W / 2;
    const rawH = Math.max(6, Number(state.totalH) || halfW);
    const H = Math.min(rawH, halfW); // True half-circle max height is W/2
    const R = (H * H + halfW * halfW) / (2 * H);
    const yc = H - R; // <= 0; 0 for exact semicircle
    const theta = 2 * Math.asin(Math.min(1, halfW / R));
    const thetaDeg = theta * 180 / Math.PI;
    const arcLen = R * theta;
    const K = Math.max(0, Math.min(12, parseInt(state.sunBars, 10) || 0));
    const stepDeg = K > 0 ? 180 / (K + 1) : 180;
    const hubUnit = (Number(state.sunHubIn) || 0) * (UNIT_TO_MM.inch / UNIT_TO_MM[state.unit]);
    const hubR = Math.min(hubUnit, H * 0.28);

    const spokes = [];
    for (let k = 1; k <= K; k++) {
      const phiDeg = k * stepDeg;
      const phi = phiDeg * Math.PI / 180;
      const sinP = Math.sin(phi), cosP = Math.cos(phi);
      const fullL = yc * sinP + Math.sqrt(Math.max(0, (yc * sinP) * (yc * sinP) + halfW * halfW));
      const cutL = Math.max(2, fullL - hubR);
      const endX = fullL * cosP, endY = fullL * sinP;
      const normAng = Math.atan2(endY - yc, endX) * 180 / Math.PI;
      const outerSaw = Math.abs(phiDeg - normAng);
      const hubSaw = hubR > 0.05 ? 0 : Math.max(1, 90 - stepDeg / 2);
      spokes.push({
        idx: k, phiDeg, fullL, cutL, endX, endY,
        hubCut: hubR > 0.05 ? "90° (On Hub)" : `${hubSaw.toFixed(1)}° V-Tip`,
        outerCut: outerSaw < 0.3 ? "90° Straight" : `${outerSaw.toFixed(1)}° Saw`
      });
    }

    const areaUnit2 = 0.5 * R * R * (theta - Math.sin(theta));
    const unitToIn = UNIT_TO_MM[state.unit] / 25.4;
    const netSqFt = Math.max(0.5, (areaUnit2 * unitToIn * unitToIn) / 144);
    const baseCornerSaw = Math.max(1, 90 - (thetaDeg / 2));
    return { W, H, halfW, R, yc, theta, thetaDeg, arcLen, K, stepDeg, hubR, spokes, netSqFt, baseCornerSaw };
  }

  function computeLayout() {
    if (isPureTriangle()) return { triangle: computeTriangleData() };
    if (isSunburst()) return { sunburst: computeSunburstData() };

    const W = Math.max(12, Number(state.totalW) || 108);
    const H = Math.max(12, Number(state.totalH) || 84);
    const lTop = isLTop();
    const hasTop = state.topShape !== "rect" && !lTop;
    const maxRise = Math.min(H * 0.45, W * 0.48);
    const rise = hasTop ? Math.max(H * 0.08, Math.min(Number(state.archRise) || H * 0.25, maxRise)) : 0;
    const bodyH = hasTop ? Math.max(10, H - rise) : H;

    const leaves = [], bars = [], topCols = [];
    function walk(node, x, y, w, h) {
      if (node.kind === "leaf") { leaves.push({ node, x, y, w, h }); return; }
      const r = Math.max(0.04, Math.min(0.96, Number(node.ratio) || 0.5));
      if (node.dir === "v") {
        const wA = w * r;
        bars.push({ dir: "v", x: x + wA, y, len: h });
        walk(node.a, x, y, wA, h);
        walk(node.b, x + wA, y, w - wA, h);
      } else {
        const hA = h * r;
        bars.push({ dir: "h", x, y: y + hA, len: w });
        walk(node.a, x, y, w, hA);
        walk(node.b, x, y + hA, w, h - hA);
      }
    }

    let lTopInfo = null;
    if (lTop) {
      // TOP-ALIGNED L-TYPE (Γ or ┐): Door goes full H (0..H), Window sits flush at TOP (0..winH), open brick sill below!
      const winH = Math.max(H * 0.28, Math.min(H * 0.88, Number(state.lWinHeight) || H * 0.58));
      const sillH = Math.max(6, H - winH);
      if (state.root.kind === "split" && state.root.dir === "v") {
        const r = Math.max(0.2, Math.min(0.8, Number(state.root.ratio) || 0.36));
        const wA = W * r, wB = W - wA;
        if (state.lTopSide === "left") {
          bars.push({ dir: "v", x: wA, y: 0, len: H, isLMain: true });
          walk(state.root.a, 0, 0, wA, H);       // Left: Full-height Door
          walk(state.root.b, wA, 0, wB, winH);   // Right: Top-flush Window!
          lTopInfo = { side: "left", doorW: wA, winW: wB, doorH: H, winH, sillH };
        } else {
          bars.push({ dir: "v", x: wA, y: 0, len: H, isLMain: true });
          walk(state.root.a, 0, 0, wA, winH);    // Left: Top-flush Window!
          walk(state.root.b, wA, 0, wB, H);      // Right: Full-height Door
          lTopInfo = { side: "right", doorW: wB, winW: wA, doorH: H, winH, sillH };
        }
      } else {
        walk(state.root, 0, 0, W, H);
      }
    } else {
      walk(state.root, 0, hasTop ? rise : 0, W, bodyH);
    }

    // Bottom column spans
    if (lTopInfo) {
      if (lTopInfo.side === "left") {
        const dLeaf = leaves.filter(l => l.x < 0.1).sort((a, b) => b.y - a.y)[0];
        const wLeaf = leaves.filter(l => l.x >= lTopInfo.doorW - 0.1).sort((a, b) => b.y - a.y)[0];
        topCols.push({ x: 0, w: lTopInfo.doorW, label: dLeaf ? shortLabel(dLeaf.node) : "Door" });
        topCols.push({ x: lTopInfo.doorW, w: lTopInfo.winW, label: wLeaf ? shortLabel(wLeaf.node) : "Window" });
      } else {
        const wLeaf = leaves.filter(l => l.x < 0.1).sort((a, b) => b.y - a.y)[0];
        const dLeaf = leaves.filter(l => l.x >= lTopInfo.winW - 0.1).sort((a, b) => b.y - a.y)[0];
        topCols.push({ x: 0, w: lTopInfo.winW, label: wLeaf ? shortLabel(wLeaf.node) : "Window" });
        topCols.push({ x: lTopInfo.winW, w: lTopInfo.doorW, label: dLeaf ? shortLabel(dLeaf.node) : "Door" });
      }
    } else {
      leaves.filter(l => Math.abs((l.y + l.h) - H) < 0.08).sort((a, b) => a.x - b.x)
        .forEach(bl => topCols.push({ x: bl.x, w: bl.w, label: shortLabel(bl.node) }));
    }

    let archInfo = null;
    if (hasTop) {
      const halfW = W / 2;
      const R = (rise * rise + halfW * halfW) / (2 * rise);
      const theta = 2 * Math.asin(Math.min(1, halfW / R));
      const arcLen = R * theta;
      const N = Math.max(3, Math.min(10, parseInt(state.archSegs, 10) || 4));
      const thetaDeg = theta * 180 / Math.PI;
      const segChord = 2 * R * Math.sin(theta / (2 * N));
      const segJointSaw = thetaDeg / (2 * N); // Miter saw tilt on each end of middle segment joints
      const segBaseAngle = (thetaDeg / 2) - (thetaDeg / (2 * N));
      const segBaseSaw = Math.max(1, 90 - segBaseAngle);
      const gableAlpha = Math.atan2(rise, halfW) * 180 / Math.PI; // Peak saw cut tilt
      const gableBeta = 90 - gableAlpha;                           // Base saw cut tilt
      const slantAlpha = Math.atan2(rise, W) * 180 / Math.PI;      // High-wall saw cut tilt
      const slantBeta = 90 - slantAlpha;                           // Low-base saw cut tilt
      archInfo = {
        rise, R, theta, thetaDeg, arcLen, N, segChord,
        segAngle: segJointSaw, segJointSaw, segBaseAngle, segBaseSaw,
        gableSlope: Math.sqrt(halfW * halfW + rise * rise), gableAlpha, gableBeta,
        slantSlope: Math.sqrt(W * W + rise * rise), slantAlpha, slantBeta
      };
    }

    let areaSqIn = toInch(W) * toInch(H);
    if (lTopInfo) areaSqIn -= toInch(lTopInfo.winW) * toInch(lTopInfo.sillH);
    else if (archInfo && (state.topShape === "gable" || state.topShape === "slant")) areaSqIn -= 0.5 * toInch(W) * toInch(rise);
    const netSqFt = Math.max(1, areaSqIn / 144);

    return { W, H, rise, bodyH, leaves, bars, topCols, archInfo, lTopInfo, netSqFt };
  }

  function shortLabel(node) {
    if (node.cellType === "sliding") return "Sliding Window";
    if (node.cellType === "door") return node.doorLeaf === "Double" ? "Double Door" : "Single Door";
    if (node.cellType === "acp") return "ACP Panel";
    if (node.cellType === "jali") return "Mesh Jali";
    if (node.cellType === "louver") return "Louver Vent";
    if (node.cellType === "exhaust") return 'Exhaust ' + (node.fanSize || 12) + '"';
    if (node.cellType === "casement") return "Openable";
    return "Fixed Panel";
  }

  function renderGlassRect(x, y, w, h) {
    if (w < 2 || h < 2) return "";
    let s = `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#glassGrad)" stroke="#64748b" stroke-width="0.65"/>`;
    const mx = x + w * 0.52, my = y + h * 0.44, d = Math.min(w, h) * 0.14;
    if (d > 3) {
      s += `<line x1="${(mx - d).toFixed(1)}" y1="${(my + d).toFixed(1)}" x2="${(mx + d * 0.4).toFixed(1)}" y2="${(my - d * 0.4).toFixed(1)}" stroke="#93c5fd" stroke-width="1" stroke-linecap="round"/>`;
      s += `<line x1="${(mx - d * 0.3).toFixed(1)}" y1="${(my + d * 1.1).toFixed(1)}" x2="${(mx + d * 1.1).toFixed(1)}" y2="${(my - d * 0.3).toFixed(1)}" stroke="#93c5fd" stroke-width="1" stroke-linecap="round"/>`;
    }
    return s;
  }

  function renderMiteredFrame(x, y, w, h, t, fin) {
    if (w < t * 2.2 || h < t * 2.2) {
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="0.95"/>`;
    }
    const x2 = x + w, y2 = y + h;
    let s = `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1"/>`;
    s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + t).toFixed(1)}" y2="${(y + t).toFixed(1)}" stroke="${fin.stroke}" stroke-width="0.65"/>`;
    s += `<line x1="${x2.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x2 - t).toFixed(1)}" y2="${(y + t).toFixed(1)}" stroke="${fin.stroke}" stroke-width="0.65"/>`;
    s += `<line x1="${x.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${(x + t).toFixed(1)}" y2="${(y2 - t).toFixed(1)}" stroke="${fin.stroke}" stroke-width="0.65"/>`;
    s += `<line x1="${x2.toFixed(1)}" y1="${y2.toFixed(1)}" x2="${(x2 - t).toFixed(1)}" y2="${(y2 - t).toFixed(1)}" stroke="${fin.stroke}" stroke-width="0.65"/>`;
    s += `<rect x="${(x + t).toFixed(1)}" y="${(y + t).toFixed(1)}" width="${(w - t * 2).toFixed(1)}" height="${(h - t * 2).toFixed(1)}" fill="none" stroke="${fin.gasket}" stroke-width="0.65"/>`;
    return s;
  }

  function renderDoorGraphics(px, leafY, leafW, leafH, acpFrac, acpValInUnit, fin, isDbl, doorType, doorDesign, doorSwing) {
    let svg = "";
    const cnt = isDbl ? 2 : 1;
    const isFS = doorType === "Floor Spring Door", isTH = doorType === "Top Hung Door";
    const gap = 1.8;
    const eachW = (leafW - (cnt === 2 ? gap : 0)) / cnt;

    for (let p = 0; p < cnt; p++) {
      const lx0 = px + p * (eachW + gap);
      const hingeRight = isDbl ? (p === 1) : (doorSwing === "right");
      const stileT = isFS ? Math.min(2, eachW * 0.07) : Math.min(4.6, eachW * 0.16);
      if (isFS) {
        svg += renderGlassRect(lx0, leafY, eachW, leafH);
        svg += `<rect x="${lx0}" y="${leafY}" width="${eachW}" height="${leafH}" fill="none" stroke="#64748b" stroke-width="1"/>`;
        const lockX = hingeRight ? lx0 + 5 : lx0 + eachW - 5;
        svg += `<line x1="${lockX}" y1="${leafY + leafH * 0.34}" x2="${lockX}" y2="${leafY + leafH * 0.62}" stroke="#334155" stroke-width="2.4" stroke-linecap="round"/>`;
      } else {
        svg += renderMiteredFrame(lx0, leafY, eachW, leafH, stileT, fin);
        const inX = lx0 + stileT + 0.4, inW = Math.max(3, eachW - stileT * 2 - 0.8), inY = leafY + stileT + 0.4, inH = Math.max(6, leafH - stileT * 2 - 0.8);
        if (doorDesign === "2part" && inH > 26) {
          const midRailH = 4.8, botH = Math.max(6, (inH - midRailH) * acpFrac), topH = Math.max(6, inH - midRailH - botH), botY = inY + topH + midRailH;
          svg += renderGlassRect(inX, inY, inW, topH);
          svg += `<rect x="${lx0 + stileT}" y="${inY + topH}" width="${eachW - stileT * 2}" height="${midRailH}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="0.75"/>`;
          svg += `<rect x="${inX}" y="${botY}" width="${inW}" height="${botH}" fill="url(#acpGrad)" stroke="${fin.stroke}" stroke-width="0.7"/>`;
          if (inW > 18 && botH > 14) {
            svg += `<text x="${inX + inW / 2}" y="${botY + botH / 2 + 2.8}" text-anchor="middle" font-size="7.2" font-weight="800" fill="#334155">${inW > 32 ? "ACP " + (Math.round(acpValInUnit * 10) / 10) : "ACP"}</text>`;
          }
        } else if (doorDesign === "full_acp") {
          svg += `<rect x="${inX}" y="${inY}" width="${inW}" height="${inH}" fill="url(#acpGrad)" stroke="${fin.stroke}" stroke-width="0.7"/>`;
        } else {
          svg += renderGlassRect(inX, inY, inW, inH);
        }
        if (!isTH) {
          const hx = hingeRight ? lx0 + eachW - 1.3 : lx0 - 0.7;
          [0.14, 0.50, 0.86].forEach(frac => { svg += `<rect x="${hx.toFixed(1)}" y="${(leafY + leafH * frac - 2.6).toFixed(1)}" width="2" height="5.2" rx="0.7" fill="#64748b"/>`; });
        }
        const lx = hingeRight ? lx0 + 3.2 : lx0 + eachW - 3.2;
        const hy = doorDesign === "2part" ? leafY + stileT + (leafH - stileT * 2) * (1 - acpFrac) : leafY + leafH * 0.52;
        svg += `<rect x="${(lx - 1.4).toFixed(1)}" y="${(hy - 5).toFixed(1)}" width="2.8" height="10" rx="0.9" fill="${fin.handle}"/>`;
        svg += `<line x1="${lx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${(hingeRight ? lx + 5.2 : lx - 5.2).toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${fin.handle}" stroke-width="1.8" stroke-linecap="round"/>`;
      }
      if (!isTH) {
        const hx = hingeRight ? lx0 + eachW : lx0, lx = hingeRight ? lx0 : lx0 + eachW;
        svg += `<polyline points="${hx},${leafY} ${lx},${leafY + leafH / 2} ${hx},${leafY + leafH}" fill="none" stroke="#64748b" stroke-width="0.75" stroke-dasharray="3,2.5" opacity="0.85"/>`;
      }
    }
    return svg;
  }

  function renderTriangleSvg(tri, fin, gt) {
    const vbW = 470, vbH = 370;
    const padL = 52, padR = 52, padT = 36, padB = 54;
    const drawW = vbW - padL - padR, drawH = vbH - padT - padB;
    const scale = Math.min(drawW / tri.W, drawH / tri.H);
    const pxW = tri.W * scale, pxH = tri.H * scale;
    const ox = padL + (drawW - pxW) / 2, oy = padT + (drawH - pxH) / 2;
    const sx = (x) => ox + x * scale;
    const sy = (y) => oy + y * scale;
    const sw = (v) => v * scale;

    let p1, p2, p3;
    if (tri.isPeak) { p1 = [sx(0), sy(tri.H)]; p2 = [sx(tri.W / 2), sy(0)]; p3 = [sx(tri.W), sy(tri.H)]; }
    else if (state.triSide === "right") { p1 = [sx(0), sy(tri.H)]; p2 = [sx(tri.W), sy(0)]; p3 = [sx(tri.W), sy(tri.H)]; }
    else { p1 = [sx(0), sy(0)]; p2 = [sx(tri.W), sy(tri.H)]; p3 = [sx(0), sy(tri.H)]; }

    const ptsStr = `${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} ${p3[0].toFixed(1)},${p3[1].toFixed(1)}`;
    const fillUrl = state.triFill === "acp" ? "url(#acpGrad)" : (state.triFill === "jali" ? "url(#meshPat)" : "url(#glassGrad)");

    let svg = `<svg viewBox="0 0 ${vbW} ${vbH}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none;">
      <defs>
        <pattern id="cadGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#edf2f7" stroke-width="0.6"/></pattern>
        <pattern id="cadGridMajor" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="url(#cadGrid)"/><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#dce5f0" stroke-width="0.8"/></pattern>
        <linearGradient id="aluGradH" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${fin.c1}"/><stop offset="50%" stop-color="${fin.c2}"/><stop offset="100%" stop-color="${fin.c3}"/></linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${gt.g3}"/><stop offset="50%" stop-color="${gt.g1}"/><stop offset="100%" stop-color="${gt.g2}"/></linearGradient>
        <linearGradient id="acpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e5ebf2"/><stop offset="55%" stop-color="#d5dee8"/><stop offset="100%" stop-color="#c3cfd9"/></linearGradient>
        <pattern id="meshPat" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M 5 0 L 0 0 0 5" fill="none" stroke="#475569" stroke-width="0.55" opacity="0.65"/></pattern>
        <clipPath id="triClip"><polygon points="${ptsStr}"/></clipPath>
        <marker id="dimArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1.4 L 10 5 L 0 8.6 z" fill="#2563eb"/></marker>
      </defs>
      <rect width="${vbW}" height="${vbH}" fill="#ffffff"/>`;

    if (state.showGrid) svg += `<rect width="${vbW}" height="${vbH}" fill="url(#cadGridMajor)"/>`;
    svg += `<polygon points="${ptsStr}" fill="${fillUrl}"/>`;

    // Straight Bars + Optional Under-Stair Door clipped inside Triangle
    svg += `<g clip-path="url(#triClip)">`;
    tri.vBars.forEach((b) => {
      const bx = sx(b.xPos), yTop = sy(tri.H - b.len), yBot = sy(tri.H);
      svg += `<line x1="${bx.toFixed(1)}" y1="${yTop.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${yBot.toFixed(1)}" stroke="${fin.stroke}" stroke-width="7.5"/>`;
      svg += `<line x1="${bx.toFixed(1)}" y1="${yTop.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${yBot.toFixed(1)}" stroke="${fin.c1}" stroke-width="4.5"/>`;
    });
    tri.hBars.forEach((b) => {
      const by = sy(tri.H - b.yFromBot);
      svg += `<line x1="${sx(0)}" y1="${by.toFixed(1)}" x2="${sx(tri.W)}" y2="${by.toFixed(1)}" stroke="${fin.stroke}" stroke-width="7.5"/>`;
      svg += `<line x1="${sx(0)}" y1="${by.toFixed(1)}" x2="${sx(tri.W)}" y2="${by.toFixed(1)}" stroke="${fin.c1}" stroke-width="4.5"/>`;
    });

    // Under-Stair Single Door inside the Triangle!
    if (tri.doorInfo) {
      const d = tri.doorInfo;
      const dx = sx(d.x) + 3, dw = Math.max(16, sw(d.w) - 6);
      const dy = sy(tri.H - d.h), dh = Math.max(20, sw(d.h) - (state.doorBottomFrame ? 5 : 1));
      // Vertical full-height jamb tube up to the slope
      const jx = sx(d.jambX);
      svg += `<line x1="${jx.toFixed(1)}" y1="${sy(tri.H - d.jambFullH).toFixed(1)}" x2="${jx.toFixed(1)}" y2="${sy(tri.H).toFixed(1)}" stroke="${fin.stroke}" stroke-width="8"/>`;
      svg += `<line x1="${jx.toFixed(1)}" y1="${sy(tri.H - d.jambFullH).toFixed(1)}" x2="${jx.toFixed(1)}" y2="${sy(tri.H).toFixed(1)}" stroke="${fin.c1}" stroke-width="4.8"/>`;
      // Horizontal door header transom bar
      svg += `<line x1="${sx(d.x).toFixed(1)}" y1="${dy.toFixed(1)}" x2="${sx(d.x + d.w).toFixed(1)}" y2="${dy.toFixed(1)}" stroke="${fin.stroke}" stroke-width="7"/>`;
      svg += `<line x1="${sx(d.x).toFixed(1)}" y1="${dy.toFixed(1)}" x2="${sx(d.x + d.w).toFixed(1)}" y2="${dy.toFixed(1)}" stroke="${fin.c1}" stroke-width="4.2"/>`;
      // Door Shutter Graphics
      svg += renderDoorGraphics(dx, dy + 3.5, dw, dh - 3.5, d.acpPct / 100, d.h * (d.acpPct / 100), fin, false, "Standard Door", "2part");
    }
    svg += `</g>`;

    // Outer Triangle Frame
    svg += `<polygon points="${ptsStr}" fill="none" stroke="${fin.stroke}" stroke-width="8.5" stroke-linejoin="miter"/>`;
    svg += `<polygon points="${ptsStr}" fill="none" stroke="${fin.c1}" stroke-width="5.2" stroke-linejoin="miter"/>`;
    svg += `<polygon points="${ptsStr}" fill="none" stroke="${fin.gasket}" stroke-width="0.9" stroke-linejoin="miter"/>`;

    // If Door Bottom Frame is NO under the stair door, mask out bottom tube under door cleanly!
    if (tri.doorInfo && !state.doorBottomFrame) {
      const d = tri.doorInfo;
      svg += `<rect x="${(sx(d.x) + 4).toFixed(1)}" y="${(sy(tri.H) - 4.5).toFixed(1)}" width="${Math.max(8, sw(d.w) - 8).toFixed(1)}" height="9.5" fill="#ffffff"/>`;
      svg += `<line x1="${(sx(d.x) + 4).toFixed(1)}" y1="${sy(tri.H).toFixed(1)}" x2="${(sx(d.x + d.w) - 4).toFixed(1)}" y2="${sy(tri.H).toFixed(1)}" stroke="#dc2626" stroke-width="1" stroke-dasharray="3,2"/>`;
    }

    if (state.showDims) {
      tri.vBars.forEach((b) => {
        const bx = sx(b.xPos), midY = sy(tri.H - b.len * 0.45);
        svg += `<rect x="${(bx - 18).toFixed(1)}" y="${(midY - 7).toFixed(1)}" width="36" height="13" rx="6" fill="#0f172a" opacity="0.88"/>`;
        svg += `<text x="${bx.toFixed(1)}" y="${(midY + 2.5).toFixed(1)}" text-anchor="middle" font-size="7.2" font-weight="800" fill="#ffffff">${fmt(b.len)}</text>`;
      });

      if (tri.isPeak) {
        svg += `<text x="${sx(0) + 28}" y="${sy(tri.H) - 10}" font-size="8.2" font-weight="900" fill="#b45309">${tri.baseAngle.toFixed(1)}°</text>`;
        svg += `<text x="${sx(tri.W) - 28}" y="${sy(tri.H) - 10}" text-anchor="end" font-size="8.2" font-weight="900" fill="#b45309">${tri.baseAngle.toFixed(1)}°</text>`;
        svg += `<text x="${sx(tri.W / 2)}" y="${sy(0) + 28}" text-anchor="middle" font-size="8.2" font-weight="900" fill="#b45309">${tri.topAngle.toFixed(1)}°</text>`;
      } else {
        const isR = state.triSide === "right";
        svg += `<text x="${isR ? sx(0) + 34 : sx(tri.W) - 34}" y="${sy(tri.H) - 10}" text-anchor="middle" font-size="8.3" font-weight="900" fill="#b45309">${tri.alpha.toFixed(1)}°</text>`;
        svg += `<text x="${isR ? sx(tri.W) - 13 : sx(0) + 13}" y="${sy(0) + 28}" text-anchor="${isR ? "end" : "start"}" font-size="8.3" font-weight="900" fill="#b45309">${tri.beta.toFixed(1)}°</text>`;
        const mx = (p1[0] + p2[0]) / 2 + (isR ? -18 : 18), my = (p1[1] + p2[1]) / 2 - 10;
        svg += `<rect x="${(mx - 42).toFixed(1)}" y="${(my - 9).toFixed(1)}" width="84" height="15" rx="7.5" fill="#fefce8" stroke="#facc15" stroke-width="0.9"/>`;
        svg += `<text x="${mx.toFixed(1)}" y="${(my + 1.5).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="900" fill="#854d0e">Slope: ${fmt(tri.slopeLen)}</text>`;
      }

      const botDimY = oy + pxH + 22;
      svg += `<line x1="${ox}" y1="${botDimY}" x2="${ox + pxW}" y2="${botDimY}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      svg += `<rect x="${ox + pxW / 2 - 30}" y="${botDimY - 7.5}" width="60" height="14" rx="7" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.75"/>`;
      svg += `<text x="${ox + pxW / 2}" y="${botDimY + 2.4}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8">${fmt(tri.W)}</text>`;

      const sideX = (!tri.isPeak && state.triSide === "right") ? (ox + pxW + 19) : (ox - 19);
      svg += `<line x1="${sideX}" y1="${oy}" x2="${sideX}" y2="${oy + pxH}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      const txtX = sideX + (sideX > ox ? 11 : -11);
      svg += `<text x="${txtX}" y="${oy + pxH / 2}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8" transform="rotate(-90 ${txtX} ${oy + pxH / 2})">${fmt(tri.H)}</text>`;
    }

    const botTxt = tri.doorInfo ? `Door Bot: ${state.doorBottomFrame ? "YES" : "NO"}` : `Frame: ${effectiveOuterTube()}`;
    svg += `<text x="10" y="${vbH - 5}" text-anchor="start" font-size="7.2" font-weight="800" fill="#475569">${fin.name} • ${state.triSide === "right" ? "Right-High ⊿" : "Left-High ◺"}</text>`;
    svg += `<text x="${vbW - 10}" y="${vbH - 5}" text-anchor="end" font-size="7.2" font-weight="800" fill="#475569">${botTxt} | Bar: ${effectiveMidTube()}</text>`;
    svg += `</svg>`;
    return svg;
  }

  function renderSunburstSvg(sun, fin, gt) {
    const vbW = 470, vbH = 350;
    const padL = 52, padR = 52, padT = 44, padB = 56;
    const drawW = vbW - padL - padR, drawH = vbH - padT - padB;
    const scale = Math.min(drawW / sun.W, drawH / sun.H);
    const pxW = sun.W * scale, pxH = sun.H * scale;
    const ox = padL + (drawW - pxW) / 2, oy = padT + (drawH - pxH) / 2;
    const cx = ox + pxW / 2, baseY = oy + pxH;
    const rPx = sun.R * scale;
    const xL = ox, xR = ox + pxW;
    const fillUrl = state.sunFill === "acp" ? "url(#acpGrad)" : (state.sunFill === "jali" ? "url(#meshPat)" : "url(#glassGrad)");

    const archPath = `M ${xL.toFixed(1)} ${baseY.toFixed(1)} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 1 ${xR.toFixed(1)} ${baseY.toFixed(1)} Z`;

    let svg = `<svg viewBox="0 0 ${vbW} ${vbH}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none;">
      <defs>
        <pattern id="cadGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#edf2f7" stroke-width="0.6"/></pattern>
        <pattern id="cadGridMajor" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="url(#cadGrid)"/><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#dce5f0" stroke-width="0.8"/></pattern>
        <linearGradient id="aluGradH" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${fin.c1}"/><stop offset="50%" stop-color="${fin.c2}"/><stop offset="100%" stop-color="${fin.c3}"/></linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${gt.g3}"/><stop offset="50%" stop-color="${gt.g1}"/><stop offset="100%" stop-color="${gt.g2}"/></linearGradient>
        <linearGradient id="acpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e5ebf2"/><stop offset="55%" stop-color="#d5dee8"/><stop offset="100%" stop-color="#c3cfd9"/></linearGradient>
        <pattern id="meshPat" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M 5 0 L 0 0 0 5" fill="none" stroke="#475569" stroke-width="0.55" opacity="0.65"/></pattern>
        <clipPath id="sunClip"><path d="${archPath}"/></clipPath>
        <marker id="dimArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1.4 L 10 5 L 0 8.6 z" fill="#2563eb"/></marker>
      </defs>
      <rect width="${vbW}" height="${vbH}" fill="#ffffff"/>`;

    if (state.showGrid) svg += `<rect width="${vbW}" height="${vbH}" fill="url(#cadGridMajor)"/>`;

    svg += `<path d="${archPath}" fill="${fillUrl}"/>`;

    // Radial spokes radiating from ONE single center point (cx, baseY)!
    svg += `<g clip-path="url(#sunClip)">`;
    sun.spokes.forEach((sp) => {
      const tx = cx + sp.endX * scale;
      const ty = baseY - sp.endY * scale;
      svg += `<line x1="${cx.toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${fin.stroke}" stroke-width="7.2"/>`;
      svg += `<line x1="${cx.toFixed(1)}" y1="${baseY.toFixed(1)}" x2="${tx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="${fin.c1}" stroke-width="4.2"/>`;
    });
    const hubPx = sun.hubR > 0.05 ? Math.max(8, sun.hubR * scale) : 6.5;
    svg += `<circle cx="${cx.toFixed(1)}" cy="${baseY.toFixed(1)}" r="${hubPx.toFixed(1)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1.8"/>`;
    svg += `<circle cx="${cx.toFixed(1)}" cy="${baseY.toFixed(1)}" r="${Math.max(2.5, hubPx * 0.4).toFixed(1)}" fill="#1e293b"/>`;
    svg += `</g>`;

    svg += `<path d="${archPath}" fill="none" stroke="${fin.stroke}" stroke-width="8.5" stroke-linejoin="round"/>`;
    svg += `<path d="${archPath}" fill="none" stroke="${fin.c1}" stroke-width="5.2" stroke-linejoin="round"/>`;
    svg += `<path d="${archPath}" fill="none" stroke="${fin.gasket}" stroke-width="0.9" stroke-linejoin="round"/>`;

    if (state.showDims) {
      sun.spokes.forEach((sp, i) => {
        if (sun.K <= 6 || i === 0 || i === Math.floor(sun.K / 2) || i === sun.K - 1) {
          const lx = cx + sp.endX * scale * 0.62;
          const ly = baseY - sp.endY * scale * 0.62;
          svg += `<rect x="${(lx - 21).toFixed(1)}" y="${(ly - 7).toFixed(1)}" width="42" height="13.5" rx="6.5" fill="#0f172a" opacity="0.88"/>`;
          svg += `<text x="${lx.toFixed(1)}" y="${(ly + 2.4).toFixed(1)}" text-anchor="middle" font-size="6.9" font-weight="800" fill="#ffffff">${fmt(sp.cutL)}</text>`;
        }
      });

      const topBadgeY = oy - 22;
      const badgeTxt = `Arc: ${fmt(sun.arcLen)} (R=${fmt(sun.R)}) • ${sun.K} Bars @ ${sun.stepDeg.toFixed(1)}°`;
      const bwB = Math.min(vbW - 24, badgeTxt.length * 4.5 + 16);
      svg += `<rect x="${(cx - bwB / 2).toFixed(1)}" y="${topBadgeY}" width="${bwB.toFixed(1)}" height="15" rx="7.5" fill="#fefce8" stroke="#facc15" stroke-width="0.95"/>`;
      svg += `<text x="${cx.toFixed(1)}" y="${(topBadgeY + 10.2).toFixed(1)}" text-anchor="middle" font-size="7.7" font-weight="900" fill="#854d0e">${badgeTxt}</text>`;

      const botDimY = baseY + 22;
      svg += `<line x1="${xL}" y1="${botDimY}" x2="${xR}" y2="${botDimY}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      svg += `<rect x="${cx - 30}" y="${botDimY - 7.5}" width="60" height="14" rx="7" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.75"/>`;
      svg += `<text x="${cx}" y="${botDimY + 2.4}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8">${fmt(sun.W)}</text>`;

      const leftX = ox - 18;
      svg += `<line x1="${leftX}" y1="${oy}" x2="${leftX}" y2="${baseY}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      svg += `<text x="${leftX - 8}" y="${oy + pxH / 2}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8" transform="rotate(-90 ${leftX - 8} ${oy + pxH / 2})">${fmt(sun.H)}</text>`;
    }

    svg += `<text x="10" y="${vbH - 5}" text-anchor="start" font-size="7.2" font-weight="800" fill="#475569">${fin.name} • Sunburst 1-Point (${sun.K} Bars)</text>`;
    svg += `<text x="${vbW - 10}" y="${vbH - 5}" text-anchor="end" font-size="7.2" font-weight="800" fill="#475569">Hub: ${sun.hubR > 0.05 ? state.sunHubIn + '"' : '0" Point'} | Bar: ${effectiveMidTube()}</text>`;
    svg += `</svg>`;
    return svg;
  }

  function renderSvg() {
    const host = document.getElementById("ptd_svgHost");
    const layout = computeLayout();
    const fin = getLiveAluFinish();
    const gt = getLiveGlassTint();

    if (layout.sunburst) {
      document.getElementById("ptd_hudArea").textContent = layout.sunburst.netSqFt.toFixed(1) + " Sq.Ft";
      host.innerHTML = renderSunburstSvg(layout.sunburst, fin, gt);
      const sunSvg = host.querySelector("svg");
      if (sunSvg) {
        sunSvg.style.cursor = "pointer";
        sunSvg.addEventListener("click", () => {
          const fills = ["glass", "acp", "jali"];
          state.sunFill = fills[(fills.indexOf(state.sunFill) + 1) % fills.length];
          render();
          showToast("Sunburst Fill: " + (state.sunFill === "glass" ? "Fixed Glass" : state.sunFill === "acp" ? "ACP Sheet" : "Mosquito Jali"));
        });
      }
      return;
    }
    if (layout.triangle) {
      document.getElementById("ptd_hudArea").textContent = layout.triangle.netSqFt.toFixed(1) + " Sq.Ft";
      host.innerHTML = renderTriangleSvg(layout.triangle, fin, gt);
      const triSvg = host.querySelector("svg");
      if (triSvg) {
        triSvg.style.cursor = "pointer";
        triSvg.addEventListener("click", () => {
          const fills = ["glass", "acp", "jali"];
          state.triFill = fills[(fills.indexOf(state.triFill) + 1) % fills.length];
          render();
          showToast("Triangle Fill: " + (state.triFill === "glass" ? "Fixed Glass" : state.triFill === "acp" ? "ACP Sheet" : "Mosquito Jali"));
        });
      }
      return;
    }

    const { W, H, rise, bodyH, leaves, topCols, archInfo, lTopInfo, netSqFt } = layout;
    document.getElementById("ptd_hudArea").textContent = netSqFt.toFixed(1) + " Sq.Ft";

    const vbW = 470, vbH = 370;
    const padL = 52, padR = 52, padT = 36, padB = 54;
    const drawW = vbW - padL - padR, drawH = vbH - padT - padB;
    const scale = Math.min(drawW / W, drawH / H);
    const pxW = W * scale, pxH = H * scale;
    const ox = padL + (drawW - pxW) / 2, oy = padT + (drawH - pxH) / 2;
    const sx = (x) => ox + x * scale;
    const sy = (y) => oy + y * scale;
    const sw = (v) => v * scale;

    let svg = `<svg viewBox="0 0 ${vbW} ${vbH}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none; touch-action:manipulation;">
      <defs>
        <pattern id="cadGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#edf2f7" stroke-width="0.6"/></pattern>
        <pattern id="cadGridMajor" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="url(#cadGrid)"/><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#dce5f0" stroke-width="0.8"/></pattern>
        <pattern id="wallHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#cbd5e1" stroke-width="1.2"/></pattern>
        <linearGradient id="aluGradH" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${fin.c1}"/><stop offset="50%" stop-color="${fin.c2}"/><stop offset="100%" stop-color="${fin.c3}"/></linearGradient>
        <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${gt.g3}"/><stop offset="50%" stop-color="${gt.g1}"/><stop offset="100%" stop-color="${gt.g2}"/></linearGradient>
        <linearGradient id="acpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e5ebf2"/><stop offset="55%" stop-color="#d5dee8"/><stop offset="100%" stop-color="#c3cfd9"/></linearGradient>
        <pattern id="meshPat" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M 5 0 L 0 0 0 5" fill="none" stroke="#475569" stroke-width="0.55" opacity="0.65"/></pattern>
        <marker id="dimArr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1.4 L 10 5 L 0 8.6 z" fill="#2563eb"/></marker>
      </defs>
      <rect width="${vbW}" height="${vbH}" fill="#ffffff"/>`;

    if (state.showGrid) svg += `<rect width="${vbW}" height="${vbH}" fill="url(#cadGridMajor)"/>`;

    // Top Head Shape (Arch / Segment / Gable / Slant)
    if (archInfo && rise > 0) {
      const xL = sx(0), xR = sx(W), xM = sx(W / 2), yBase = sy(rise), yTop = sy(0);
      const cy = yBase + (archInfo.R - rise) * scale, rPx = archInfo.R * scale;
      if (state.topShape === "arch") {
        svg += `<path d="M ${xL} ${yBase} A ${rPx} ${rPx} 0 0 1 ${xR} ${yBase} Z" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1.2"/>`;
        const rIn = Math.max(4, rPx - 5.5), yBaseIn = yBase - 4;
        svg += `<path d="M ${xL + 5.5} ${yBaseIn} A ${rIn} ${rIn} 0 0 1 ${xR - 5.5} ${yBaseIn} Z" fill="url(#glassGrad)" stroke="${fin.gasket}" stroke-width="0.75"/>`;
        const panes = parseInt(state.archSpokes, 10) || 0;
        for (let k = 1; k < panes; k++) {
          const ang = -Math.PI / 2 - archInfo.theta / 2 + (archInfo.theta * k) / panes;
          const bx = xL + 8 + ((pxW - 16) * k) / panes;
          svg += `<line x1="${bx.toFixed(1)}" y1="${yBaseIn}" x2="${(xM + rIn * Math.cos(ang)).toFixed(1)}" y2="${(cy + rIn * Math.sin(ang)).toFixed(1)}" stroke="${fin.stroke}" stroke-width="4"/>`;
          svg += `<line x1="${bx.toFixed(1)}" y1="${yBaseIn}" x2="${(xM + rIn * Math.cos(ang)).toFixed(1)}" y2="${(cy + rIn * Math.sin(ang)).toFixed(1)}" stroke="${fin.c1}" stroke-width="2.2"/>`;
        }
        svg += `<text x="${xR - 4}" y="${yTop + 7}" text-anchor="end" font-size="7.8" font-weight="800" fill="#1e3a8a">Arch (R=${fmt(archInfo.R)})</text>`;
      } else if (state.topShape === "segment") {
        const N = archInfo.N, pts = [];
        for (let k = 0; k <= N; k++) {
          const ang = -Math.PI / 2 - archInfo.theta / 2 + (archInfo.theta * k) / N;
          pts.push([xM + rPx * Math.cos(ang), cy + rPx * Math.sin(ang)]);
        }
        const poly = pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        svg += `<polygon points="${poly}" fill="url(#glassGrad)" stroke="${fin.c2}" stroke-width="5.5" stroke-linejoin="round"/>`;
        svg += `<polygon points="${poly}" fill="none" stroke="${fin.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
        // Joint ticks + exact Saw Cut Degree badge on Seg Arch!
        for (let k = 1; k < N; k++) {
          svg += `<circle cx="${pts[k][0].toFixed(1)}" cy="${pts[k][1].toFixed(1)}" r="2.2" fill="#f59e0b" stroke="#78350f" stroke-width="0.7"/>`;
        }
        const segTxt = `N=${N} × ${fmt(archInfo.segChord)} • Cut: ${archInfo.segJointSaw.toFixed(1)}° / Base ${archInfo.segBaseSaw.toFixed(1)}°`;
        const bwSeg = Math.min(pxW - 8, segTxt.length * 4.3 + 14);
        svg += `<rect x="${(xM - bwSeg / 2).toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.55)).toFixed(1)}" width="${bwSeg.toFixed(1)}" height="14" rx="7" fill="#fefce8" stroke="#facc15" stroke-width="0.9"/>`;
        svg += `<text x="${xM.toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.55) + 9.8).toFixed(1)}" text-anchor="middle" font-size="7.2" font-weight="900" fill="#854d0e">${segTxt}</text>`;
      } else if (state.topShape === "gable") {
        svg += `<polygon points="${xL},${yBase} ${xM},${yTop} ${xR},${yBase}" fill="url(#glassGrad)" stroke="${fin.c2}" stroke-width="5.5" stroke-linejoin="round"/>`;
        svg += `<polygon points="${xL},${yBase} ${xM},${yTop} ${xR},${yBase}" fill="none" stroke="${fin.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
        const gTxt = `Slope ${fmt(archInfo.gableSlope)} • Peak ${archInfo.gableAlpha.toFixed(1)}° / Base ${archInfo.gableBeta.toFixed(1)}°`;
        const bwG = Math.min(pxW - 8, gTxt.length * 4.2 + 12);
        svg += `<rect x="${(xM - bwG / 2).toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.52)).toFixed(1)}" width="${bwG.toFixed(1)}" height="14" rx="7" fill="#fefce8" stroke="#facc15" stroke-width="0.9"/>`;
        svg += `<text x="${xM.toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.52) + 9.8).toFixed(1)}" text-anchor="middle" font-size="7.2" font-weight="900" fill="#854d0e">${gTxt}</text>`;
      } else if (state.topShape === "slant") {
        svg += `<polygon points="${xL},${yBase} ${xR},${yTop} ${xR},${yBase}" fill="url(#glassGrad)" stroke="${fin.c2}" stroke-width="5.5" stroke-linejoin="round"/>`;
        svg += `<polygon points="${xL},${yBase} ${xR},${yTop} ${xR},${yBase}" fill="none" stroke="${fin.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`;
        const sTxt = `Slope ${fmt(archInfo.slantSlope)} • High ${archInfo.slantAlpha.toFixed(1)}° / Low ${archInfo.slantBeta.toFixed(1)}°`;
        const bwS = Math.min(pxW - 10, sTxt.length * 4.2 + 12);
        svg += `<rect x="${(xM + pxW * 0.08 - bwS / 2).toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.45)).toFixed(1)}" width="${bwS.toFixed(1)}" height="14" rx="7" fill="#fefce8" stroke="#facc15" stroke-width="0.9"/>`;
        svg += `<text x="${(xM + pxW * 0.08).toFixed(1)}" y="${(yBase - Math.max(18, (yBase - yTop) * 0.45) + 9.8).toFixed(1)}" text-anchor="middle" font-size="7.2" font-weight="900" fill="#854d0e">${sTxt}</text>`;
      }
    }

    // Outer Frame: TOP-ALIGNED L-TYPE (Γ or ┐) OR Standard Rectangle
    if (lTopInfo) {
      const isL = lTopInfo.side === "left";
      // Subtle hatched Wall Sill Area below the top-aligned window
      const wallX = isL ? sx(lTopInfo.doorW) : sx(0);
      const wallW = sw(lTopInfo.winW);
      const wallY = sy(lTopInfo.winH);
      const wallH = sw(lTopInfo.sillH);
      svg += `<rect x="${wallX}" y="${wallY}" width="${wallW}" height="${wallH}" fill="url(#wallHatch)" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="3,2"/>`;
      if (wallW > 46 && wallH > 22) {
        svg += `<text x="${wallX + wallW / 2}" y="${wallY + wallH / 2 + 3}" text-anchor="middle" font-size="8" font-weight="800" fill="#64748b">Wall Sill (${fmt(lTopInfo.sillH)})</text>`;
      }

      // Outer L-Top Aluminium Frame Polygon (Door full height + Window top-flush)
      const doorBoxX = isL ? sx(0) : sx(lTopInfo.winW);
      const doorBoxW = sw(lTopInfo.doorW);
      svg += `<rect x="${doorBoxX}" y="${sy(0)}" width="${doorBoxW}" height="${sw(H)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1.3"/>`;
      // Window Outer Frame: YES (thick outer tube) vs NO (slim direct track!)
      if (state.winOuterFrame) {
        svg += `<rect x="${wallX}" y="${sy(0)}" width="${wallW}" height="${sw(lTopInfo.winH)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1.3"/>`;
      } else {
        svg += `<rect x="${wallX}" y="${sy(0)}" width="${wallW}" height="${sw(lTopInfo.winH)}" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3,2"/>`;
      }
    } else {
      svg += `<rect x="${sx(0)}" y="${sy(archInfo ? rise : 0)}" width="${pxW}" height="${sw(bodyH)}" fill="url(#aluGradH)" stroke="${fin.stroke}" stroke-width="1.25"/>`;
    }

    // Render Every Cell
    leaves.forEach((leaf) => {
      const { node, x, y, w, h } = leaf;
      const isWinNoOuter = node.cellType === "sliding" && !state.winOuterFrame;
      const pad = isWinNoOuter ? 1.5 : 4;
      const cx = sx(x) + pad, cy = sy(y) + pad, cw = Math.max(10, sw(w) - pad * 2);
      const isDoorNoBot = node.cellType === "door" && !state.doorBottomFrame && Math.abs((y + h) - H) < 0.2;
      const ch = Math.max(10, sw(h) - pad - (isDoorNoBot ? 0 : pad));
      const isSel = node.id === state.selectedId;

      svg += `<g data-cell-id="${node.id}" style="cursor:pointer;">`;

      if (node.cellType === "glass") {
        svg += renderGlassRect(cx, cy, cw, ch);
      } else if (node.cellType === "acp") {
        svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="url(#acpGrad)" stroke="${fin.stroke}" stroke-width="0.85"/>`;
        if (cw > 28 && ch > 20) svg += `<text x="${cx + cw / 2}" y="${cy + ch / 2 + 3}" text-anchor="middle" font-size="8.2" font-weight="800" fill="#334155">ACP</text>`;
      } else if (node.cellType === "jali") {
        svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#e2e8f0" stroke="${fin.stroke}" stroke-width="0.9"/>`;
        svg += `<rect x="${cx + 2.5}" y="${cy + 2.5}" width="${Math.max(2, cw - 5)}" height="${Math.max(2, ch - 5)}" fill="url(#meshPat)" stroke="${fin.inner}" stroke-width="0.65"/>`;
      } else if (node.cellType === "louver") {
        svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#cbd5e1" stroke="${fin.stroke}" stroke-width="0.9"/>`;
        const step = Math.max(5.5, Math.min(9, ch / 6));
        for (let ly = cy + step; ly < cy + ch - 2; ly += step) svg += `<line x1="${cx + 2}" y1="${ly}" x2="${cx + cw - 2}" y2="${ly}" stroke="${fin.stroke}" stroke-width="1.2"/>`;
      } else if (node.cellType === "sliding") {
        svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#e2e8f0" stroke="${fin.stroke}" stroke-width="0.9"/>`;
        const tracks = node.slideTrack === "4-Track" ? 4 : node.slideTrack === "3-Track" ? 3 : 2;
        const paneW = (cw - 4) / tracks;
        for (let t = 0; t < tracks; t++) {
          const px = cx + 2 + t * paneW, pw = Math.max(5, paneW + (t < tracks - 1 ? 1.2 : 0)), ph = Math.max(8, ch - 5), py = cy + 2.5;
          svg += renderMiteredFrame(px, py, pw, ph, Math.min(3.8, pw * 0.2), fin);
          const gPad = Math.min(4, pw * 0.22);
          if (pw > gPad * 2 + 3 && ph > gPad * 2 + 3) svg += renderGlassRect(px + gPad, py + gPad, pw - gPad * 2, ph - gPad * 2);
          if (pw > 16 && ph > 22) svg += `<text x="${(px + pw / 2).toFixed(1)}" y="${(py + ph / 2 + 3).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e293b">${t % 2 === 0 ? "→" : "←"}</text>`;
        }
        // Subtle indicator when Window Outer Frame = NO
        if (!state.winOuterFrame && cw > 56 && ch > 28) {
          svg += `<rect x="${cx + cw / 2 - 34}" y="${cy + ch - 15}" width="68" height="12" rx="6" fill="#fef2f2" stroke="#fca5a5" stroke-width="0.6"/>`;
          svg += `<text x="${cx + cw / 2}" y="${cy + ch - 6.5}" text-anchor="middle" font-size="6.5" font-weight="800" fill="#b91c1c">No Outer Frame</text>`;
        }
      } else if (node.cellType === "door") {
        const isTH = node.doorType === "Top Hung Door";
        svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="#e2e8f0" stroke="${fin.stroke}" stroke-width="0.9"/>`;
        if (isTH) svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="4.5" fill="${fin.c3}" stroke="${fin.stroke}" stroke-width="0.75"/>`;
        const acpFrac = Math.max(0.15, Math.min(0.80, (Number(node.doorAcpPct) || 40) / 100));
        svg += renderDoorGraphics(cx + 2, cy + (isTH ? 5 : 2), Math.max(8, cw - 4), Math.max(12, ch - (isTH ? 6.5 : 3)), acpFrac, h * acpFrac, fin, node.doorLeaf === "Double", node.doorType, node.doorDesign, node.doorSwing || "left");
        // When Door Bottom Outer Frame = NO, show clean open floor cutout at bottom of door!
        if (isDoorNoBot) {
          svg += `<rect x="${cx}" y="${(sy(H) - 1.5).toFixed(1)}" width="${cw}" height="4.5" fill="#ffffff"/>`;
          svg += `<line x1="${cx}" y1="${sy(H).toFixed(1)}" x2="${cx + cw}" y2="${sy(H).toFixed(1)}" stroke="#dc2626" stroke-width="1" stroke-dasharray="3,2"/>`;
        }
      } else if (node.cellType === "exhaust") {
        if (node.fanSurround === "acp") {
          svg += `<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="url(#acpGrad)" stroke="${fin.stroke}" stroke-width="0.85"/>`;
        } else {
          svg += renderGlassRect(cx, cy, cw, ch);
        }
        const fBox = Math.max(14, Math.min(cw - 6, ch - 6, Math.max(22, Math.min(cw, ch) * 0.78)));
        const fx = cx + (cw - fBox) / 2, fy = cy + (ch - fBox) / 2;
        svg += renderMiteredFrame(fx, fy, fBox, fBox, Math.min(3.2, fBox * 0.14), fin);
        const rFan = Math.max(5, fBox * 0.34), mx = cx + cw / 2, my = cy + ch / 2;
        svg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${rFan.toFixed(1)}" fill="#f8fafc" stroke="#475569" stroke-width="1.2"/>`;
        for (let b = 0; b < 5; b++) {
          const ang = (b * 72) * Math.PI / 180;
          const bx1 = mx + Math.cos(ang) * (rFan * 0.2), by1 = my + Math.sin(ang) * (rFan * 0.2);
          const bx2 = mx + Math.cos(ang + 0.35) * (rFan * 0.85), by2 = my + Math.sin(ang + 0.35) * (rFan * 0.85);
          const bx3 = mx + Math.cos(ang - 0.12) * (rFan * 0.78), by3 = my + Math.sin(ang - 0.12) * (rFan * 0.78);
          svg += `<polygon points="${bx1.toFixed(1)},${by1.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)} ${bx3.toFixed(1)},${by3.toFixed(1)}" fill="#64748b" opacity="0.85"/>`;
        }
        svg += `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="${Math.max(2.2, rFan * 0.22).toFixed(1)}" fill="#1e293b"/>`;
        if (cw > 34 && ch > 26) {
          svg += `<text x="${mx.toFixed(1)}" y="${(fy + fBox - 2.2).toFixed(1)}" text-anchor="middle" font-size="6.4" font-weight="900" fill="#0f172a">FAN ${node.fanSize || 12}"</text>`;
        }
      } else if (node.cellType === "casement") {
        const t = Math.min(4.2, Math.min(cw, ch) * 0.16);
        svg += renderMiteredFrame(cx, cy, cw, ch, t, fin);
        if (cw > t * 2 + 4 && ch > t * 2 + 4) svg += renderGlassRect(cx + t, cy + t, cw - t * 2, ch - t * 2);
        svg += `<polyline points="${cx},${cy} ${cx + cw},${cy + ch / 2} ${cx},${cy + ch}" fill="none" stroke="#16a34a" stroke-width="0.9" stroke-dasharray="3.5,2.5"/>`;
      }

      if (isSel) {
        svg += `<rect x="${cx - 1}" y="${cy - 1}" width="${cw + 2}" height="${ch + 2}" fill="none" stroke="#2563eb" stroke-width="2.2" rx="1"/>`;
        if (cw > 44 && ch > 26) {
          const dimText = `${Math.round(w * 10) / 10}×${Math.round(h * 10) / 10}`;
          const pillTxt = cw > 76 ? `${shortLabel(node)} • ${dimText}` : dimText;
          const bwPill = Math.min(cw - 8, pillTxt.length * 4.4 + 13);
          svg += `<rect x="${(cx + (cw - bwPill) / 2).toFixed(1)}" y="${(cy + 4).toFixed(1)}" width="${bwPill.toFixed(1)}" height="13.5" rx="6.8" fill="#ffffff" stroke="#93c5fd" stroke-width="0.8" opacity="0.95"/>`;
          svg += `<text x="${(cx + cw / 2).toFixed(1)}" y="${(cy + 13.2).toFixed(1)}" text-anchor="middle" font-size="7.1" font-weight="800" fill="#1e3a8a">${pillTxt}</text>`;
        }
      }
      svg += `</g>`;
    });

    if (state.showDims) {
      const topDimY = oy - 16;
      svg += `<line x1="${ox}" y1="${topDimY}" x2="${ox + pxW}" y2="${topDimY}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      svg += `<rect x="${ox + pxW / 2 - 28}" y="${topDimY - 7.5}" width="56" height="14" rx="7" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.75"/>`;
      svg += `<text x="${ox + pxW / 2}" y="${topDimY + 2.4}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8">${fmt(W)}</text>`;

      const leftDimX = ox - 18;
      svg += `<line x1="${leftDimX}" y1="${oy}" x2="${leftDimX}" y2="${oy + pxH}" stroke="#2563eb" stroke-width="1" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
      svg += `<text x="${leftDimX - 6.5}" y="${oy + pxH / 2}" text-anchor="middle" font-size="8.6" font-weight="800" fill="#1d4ed8" transform="rotate(-90 ${leftDimX - 6.5} ${oy + pxH / 2})">${fmt(H)}</text>`;

      if (lTopInfo) {
        const rightDimX = ox + pxW + 17;
        svg += `<line x1="${rightDimX}" y1="${sy(0)}" x2="${rightDimX}" y2="${sy(lTopInfo.winH)}" stroke="#2563eb" stroke-width="0.95" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
        svg += `<text x="${rightDimX + 10.5}" y="${(sy(0) + sy(lTopInfo.winH)) / 2 + 3}" text-anchor="middle" font-size="8.1" font-weight="800" fill="#0f172a" transform="rotate(-90 ${rightDimX + 10.5} ${(sy(0) + sy(lTopInfo.winH)) / 2})">${fmt(lTopInfo.winH)}</text>`;
        svg += `<line x1="${rightDimX}" y1="${sy(lTopInfo.winH)}" x2="${rightDimX}" y2="${sy(H)}" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="2,2"/>`;
        svg += `<text x="${rightDimX + 10.5}" y="${(sy(lTopInfo.winH) + sy(H)) / 2 + 3}" text-anchor="middle" font-size="7.8" font-weight="700" fill="#64748b" transform="rotate(-90 ${rightDimX + 10.5} ${(sy(lTopInfo.winH) + sy(H)) / 2})">${fmt(lTopInfo.sillH)}</text>`;
      } else if (archInfo && rise > 0) {
        const rightDimX = ox + pxW + 17;
        svg += `<line x1="${rightDimX}" y1="${sy(0)}" x2="${rightDimX}" y2="${sy(rise)}" stroke="#2563eb" stroke-width="0.95" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
        svg += `<text x="${rightDimX + 10.5}" y="${(sy(0) + sy(rise)) / 2 + 3}" text-anchor="middle" font-size="8.1" font-weight="800" fill="#0f172a" transform="rotate(-90 ${rightDimX + 10.5} ${(sy(0) + sy(rise)) / 2})">${fmt(rise)}</text>`;
        svg += `<line x1="${rightDimX}" y1="${sy(rise)}" x2="${rightDimX}" y2="${sy(H)}" stroke="#2563eb" stroke-width="0.95" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
        svg += `<text x="${rightDimX + 10.5}" y="${(sy(rise) + sy(H)) / 2 + 3}" text-anchor="middle" font-size="8.1" font-weight="800" fill="#0f172a" transform="rotate(-90 ${rightDimX + 10.5} ${(sy(rise) + sy(H)) / 2})">${fmt(H - rise)}</text>`;
      }

      const botLabelY = oy + pxH + 12, botDimY = oy + pxH + 24;
      topCols.forEach((col) => {
        const x1 = sx(col.x) + 1.5, x2 = sx(col.x + col.w) - 1.5, mid = (x1 + x2) / 2;
        if (x2 - x1 > 26) {
          svg += `<text x="${mid}" y="${botLabelY}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#334155">${col.label}</text>`;
          svg += `<line x1="${x1}" y1="${botDimY}" x2="${x2}" y2="${botDimY}" stroke="#2563eb" stroke-width="0.95" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>`;
          svg += `<text x="${mid}" y="${botDimY + 10.5}" text-anchor="middle" font-size="8.3" font-weight="900" fill="#0f172a">${fmt(col.w)}</text>`;
        }
      });
    }

    svg += `<text x="10" y="${vbH - 5}" text-anchor="start" font-size="7.1" font-weight="800" fill="#475569">Door Bot: ${state.doorBottomFrame ? "YES" : "NO"} • Win Frame: ${state.winOuterFrame ? "YES" : "NO"}</text>`;
    svg += `<text x="${vbW - 10}" y="${vbH - 5}" text-anchor="end" font-size="7.1" font-weight="800" fill="#475569">Frame: ${effectiveOuterTube()} | Bar: ${effectiveMidTube()}</text>`;
    svg += `</svg>`;

    host.innerHTML = svg;
    const CYCLE_ORDER = [
      { ct: "glass", label: "Fixed Glass" },
      { ct: "acp", label: "ACP Panel" },
      { ct: "sliding", label: "Sliding Window" },
      { ct: "door_single", label: "Single Door" },
      { ct: "door_double", label: "Double Door" },
      { ct: "exhaust", label: "Exhaust Fan" },
      { ct: "jali", label: "Mesh Jali" },
      { ct: "louver", label: "Louver Vent" },
      { ct: "casement", label: "Openable Window" }
    ];
    host.querySelectorAll("[data-cell-id]").forEach((g) => {
      g.addEventListener("click", () => {
        const cid = g.getAttribute("data-cell-id");
        if (state.selectedId === cid) {
          const f = findNode(state.root, cid, null, null);
          if (f && f.node.kind === "leaf") {
            pushHistory();
            const curKey = f.node.cellType === "door" ? (f.node.doorLeaf === "Double" ? "door_double" : "door_single") : f.node.cellType;
            const idx = CYCLE_ORDER.findIndex(x => x.ct === curKey);
            const nxt = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
            if (nxt.ct === "door_single") { f.node.cellType = "door"; f.node.doorLeaf = "Single"; }
            else if (nxt.ct === "door_double") { f.node.cellType = "door"; f.node.doorLeaf = "Double"; }
            else { f.node.cellType = nxt.ct; }
            render();
            showToast("Tap-Switch: " + nxt.label);
            return;
          }
        }
        state.selectedId = cid;
        render();
        showToast("Selected! Tap same box again to switch Glass / Fan / Jali / Door");
      });
    });
  }

  function syncControls() {
    const layout = computeLayout();
    const isTri = isPureTriangle();
    const isSun = isSunburst();

    const _eh = document.getElementById("pt_h"); if (_eh && document.activeElement !== _eh) _eh.value = state.totalH;
    const _ew = document.getElementById("pt_w"); if (_ew && document.activeElement !== _ew) _ew.value = state.totalW;
    document.getElementById("ptd_inpArchRise").value = state.archRise;

    const showCO = state.outerTube === "custom", showCB = state.bottomTube === "custom", showCM = state.midTube === "custom";
    document.getElementById("ptd_customTubeRow").style.display = (showCO || showCB || showCM) ? "flex" : "none";
    document.getElementById("ptd_wrapCustOuter").style.display = showCO ? "flex" : "none";
    document.getElementById("ptd_wrapCustBot").style.display = showCB ? "flex" : "none";
    document.getElementById("ptd_wrapCustMid").style.display = showCM ? "flex" : "none";

    // Sync YES/NO badges
    const bDoor = document.getElementById("ptd_badgeDoorBot");
    bDoor.textContent = state.doorBottomFrame ? "YES" : "NO";
    bDoor.className = "ptd-yn-badge " + (state.doorBottomFrame ? "yes" : "no");
    const bWin = document.getElementById("ptd_badgeWinOuter");
    bWin.textContent = state.winOuterFrame ? "YES" : "NO";
    bWin.className = "ptd-yn-badge " + (state.winOuterFrame ? "yes" : "no");

    document.querySelectorAll("#ptd_mainTabs .ptd-tab").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab));
    ["split", "head", "layouts"].forEach((t) => document.getElementById("ptd_pane-" + t).classList.toggle("active", state.activeTab === t));
    document.querySelectorAll("#ptd_shapeIconGrid .ptd-icon-card").forEach((b) => b.classList.toggle("active", b.getAttribute("data-shape") === state.topShape));
    document.querySelectorAll("#ptd_presetGrid .ptd-icon-card").forEach((b) => b.classList.toggle("active", b.getAttribute("data-preset") === state.activePreset));
    document.querySelectorAll("#ptd_finishSwatches .swatch").forEach((b) => b.classList.toggle("active", b.getAttribute("data-fin") === state.finish));
    document.getElementById("ptd_btnToggleGrid").classList.toggle("active", state.showGrid);
    document.getElementById("ptd_btnToggleDims").classList.toggle("active", state.showDims);

    document.getElementById("ptd_rowArchParams").style.display = (state.topShape === "rect" || isTri || isLTop() || isSun) ? "none" : "flex";
    document.getElementById("ptd_headTriHint").style.display = (isTri || isLTop() || isSun) ? "block" : "none";
    document.getElementById("ptd_selArchSpokes").style.display = state.topShape === "arch" ? "inline-block" : "none";
    document.getElementById("ptd_lblSpokes").style.display = state.topShape === "arch" ? "inline-block" : "none";
    document.getElementById("ptd_selArchSegs").style.display = state.topShape === "segment" ? "inline-block" : "none";

    const headAng = document.getElementById("ptd_headAngleBanner");
    if (layout.archInfo && (state.topShape === "segment" || state.topShape === "gable" || state.topShape === "slant")) {
      const ai = layout.archInfo;
      headAng.style.display = "flex";
      if (state.topShape === "segment") {
        headAng.innerHTML = `<span>Seg N=${ai.N}: ${fmt(ai.segChord)} each</span><span>Mid Saw: ${ai.segJointSaw.toFixed(1)}° • Base: ${ai.segBaseSaw.toFixed(1)}°</span>`;
      } else if (state.topShape === "gable") {
        headAng.innerHTML = `<span>Peak Slope ×2: ${fmt(ai.gableSlope)}</span><span>Peak Cut: ${ai.gableAlpha.toFixed(1)}° • Base: ${ai.gableBeta.toFixed(1)}°</span>`;
      } else {
        headAng.innerHTML = `<span>Slant: ${fmt(ai.slantSlope)}</span><span>High Cut: ${ai.slantAlpha.toFixed(1)}° • Low: ${ai.slantBeta.toFixed(1)}°</span>`;
      }
    } else {
      headAng.style.display = "none";
    }

    document.getElementById("ptd_rectSplitControls").style.display = (isTri || isSun) ? "none" : "block";
    document.getElementById("ptd_triModeControls").style.display = isTri ? "block" : "none";
    document.getElementById("ptd_sunburstControls").style.display = isSun ? "block" : "none";

    if (isSun && layout.sunburst) {
      const sun = layout.sunburst;
      document.getElementById("ptd_lblSunBars").textContent = "Radial Bars: " + sun.K;
      document.getElementById("ptd_rngSunBars").value = sun.K;
      document.getElementById("ptd_selSunBars").value = String(sun.K);
      document.getElementById("ptd_selSunHub").value = String(state.sunHubIn);
      document.getElementById("ptd_selSunFill").value = state.sunFill;
      document.getElementById("ptd_sunAngleSummary").innerHTML = `<span>${sun.K} Bars • Step: ${sun.stepDeg.toFixed(1)}°</span><span>Arc: ${fmt(sun.arcLen)} • R=${fmt(sun.R)}</span>`;
      return;
    }

    if (isTri && layout.triangle) {
      const tri = layout.triangle;
      document.getElementById("ptd_selTriVertBars").value = String(state.triVertBars);
      document.getElementById("ptd_selTriHorizBars").value = String(state.triHorizBars);
      document.getElementById("ptd_selTriFill").value = state.triFill;
      document.getElementById("ptd_selTriDoor").value = state.triDoor;
      document.getElementById("ptd_selTriDoor").style.display = tri.isPeak ? "none" : "inline-block";
      document.getElementById("ptd_rowTriDoorDims").style.display = (!tri.isPeak && state.triDoor === "single") ? "flex" : "none";
      document.getElementById("ptd_inpTriDoorW").value = state.triDoorW;
      document.getElementById("ptd_inpTriDoorH").value = state.triDoorH;
      document.getElementById("ptd_inpTriDoorAcp").value = state.triDoorAcpPct;
      const summary = tri.isPeak
        ? `<span>Slope (×2): ${fmt(tri.slopeLen)}</span><span>Base: ${tri.baseAngle.toFixed(1)}° • Peak: ${tri.topAngle.toFixed(1)}°</span>`
        : `<span>Slope: ${fmt(tri.slopeLen)}</span><span>Angles: ${tri.alpha.toFixed(1)}° / ${tri.beta.toFixed(1)}° / 90°</span>`;
      document.getElementById("ptd_triAngleSummary").innerHTML = summary;
      return;
    }

    // Top-Aligned L-Type Window Height Slider
    const rowWinH = document.getElementById("ptd_rowWinHeight");
    rowWinH.style.display = isLTop() ? "flex" : "none";
    if (isLTop()) {
      const pctH = Math.round((state.lWinHeight / state.totalH) * 100);
      document.getElementById("ptd_rngWinH").value = Math.max(24, Math.min(85, pctH));
      document.getElementById("ptd_inpWinH").value = state.lWinHeight;
      document.getElementById("ptd_lblWinH").textContent = "Win H: " + fmt(state.lWinHeight);
    }

    const found = findNode(state.root, state.selectedId, null, null);
    const cell = found ? found.node : null;
    const parent = found ? found.parent : null;
    const leafGeom = layout.leaves.find(l => l.node.id === state.selectedId);

    document.querySelectorAll("#ptd_cellTypeChips .ptd-chip").forEach((btn) => {
      const ct = btn.getAttribute("data-ct");
      let active = false;
      if (cell) {
        if (ct === "door_single") active = cell.cellType === "door" && cell.doorLeaf === "Single";
        else if (ct === "door_double") active = cell.cellType === "door" && cell.doorLeaf === "Double";
        else active = cell.cellType === ct;
      }
      btn.classList.toggle("active", active);
    });

    const rowRatio = document.getElementById("ptd_rowRatio");
    if (parent) {
      rowRatio.style.display = "flex";
      const pct = Math.round((found.side === "a" ? parent.ratio : 1 - parent.ratio) * 100);
      document.getElementById("ptd_rngRatio").value = Math.max(8, Math.min(92, pct));
      const dimVal = leafGeom ? Math.round((parent.dir === "v" ? leafGeom.w : leafGeom.h) * 10) / 10 : 0;
      document.getElementById("ptd_lblRatio").textContent = parent.dir === "v" ? "Width:" : "Height:";
      const inpSz = document.getElementById("ptd_inpCellSize");
      if (document.activeElement !== inpSz) inpSz.value = dimVal;
    } else {
      rowRatio.style.display = "none";
    }

    const rowSlide = document.getElementById("rowSlideOpts");
    const rowDoor = document.getElementById("ptd_rowDoorOpts");
    const rowDoorH = document.getElementById("ptd_rowDoorHeight");
    const rowDoorAcp = document.getElementById("ptd_rowDoorAcpSize");
    const rowExh = document.getElementById("ptd_rowExhaustOpts");
    rowSlide.style.display = cell && cell.cellType === "sliding" ? "flex" : "none";
    rowDoor.style.display = cell && cell.cellType === "door" ? "flex" : "none";
    rowDoorH.style.display = cell && cell.cellType === "door" ? "flex" : "none";
    rowExh.style.display = cell && cell.cellType === "exhaust" ? "flex" : "none";

    if (cell && cell.cellType === "sliding") {
      document.getElementById("selSlideSys").value = cell.slideSys;
      document.getElementById("selSlideTrack").value = cell.slideTrack;
    }
    if (cell && cell.cellType === "exhaust") {
      document.getElementById("ptd_selFanSize").value = String(cell.fanSize || 12);
      document.getElementById("ptd_selFanSurround").value = cell.fanSurround || "glass";
    }
    if (cell && cell.cellType === "door") {
      document.getElementById("ptd_selDoorType").value = cell.doorType;
      document.getElementById("ptd_selDoorLeaf").value = cell.doorLeaf;
      document.getElementById("ptd_selDoorDesign").value = cell.doorDesign;
      const btnSwing = document.getElementById("ptd_btnDoorSwing");
      btnSwing.style.display = cell.doorLeaf === "Single" ? "inline-flex" : "none";
      btnSwing.textContent = (cell.doorSwing === "right") ? "⇄ Hinge: Right" : "⇄ Hinge: Left";

      const hasTopFix = !!(parent && parent.dir === "h" && found.side === "b");
      const btnTopFix = document.getElementById("ptd_btnDoorTopFix");
      const rngDH = document.getElementById("ptd_rngDoorH");
      const inpDH = document.getElementById("ptd_inpDoorH");
      if (leafGeom) {
        document.getElementById("ptd_lblDoorH").textContent = "Door H: " + fmt(leafGeom.h);
      }
      if (hasTopFix && leafGeom) {
        btnTopFix.textContent = "× Remove Top Fix";
        rngDH.style.display = "inline-block";
        inpDH.style.display = "inline-block";
        const pctD = Math.round((1 - (Number(parent.ratio) || 0.2)) * 100);
        rngDH.value = Math.max(45, Math.min(92, pctD));
        inpDH.value = Math.round(leafGeom.h * 10) / 10;
      } else {
        btnTopFix.textContent = "+ Top Fix";
        rngDH.style.display = "none";
        inpDH.style.display = "none";
      }

      const showAcp = cell.doorDesign === "2part" && cell.doorType !== "Floor Spring Door";
      rowDoorAcp.style.display = showAcp ? "flex" : "none";
      if (showAcp && leafGeom) {
        const pct = Math.max(15, Math.min(80, Math.round(Number(cell.doorAcpPct) || 40)));
        const acpVal = Math.round((leafGeom.h * pct / 100) * 10) / 10;
        document.getElementById("ptd_rngDoorAcp").value = pct;
        document.getElementById("ptd_inpDoorAcp").value = acpVal;
        document.getElementById("ptd_lblDoorAcp").textContent = "Door ACP: " + fmt(acpVal);
      }
    } else {
      rowDoorAcp.style.display = "none";
    }
  }

  function render() {
    renderSvg();
    syncControls();
  }

  function buildCutListHtml() {
    const layout = computeLayout();
    const finName = getLiveAluFinish().name;
    const specBar = `<div class="ptd-row" style="margin-bottom:8px;">
      <span class="ptd-tag">Finish: ${finName}</span>
      <span class="ptd-tag">Door Bottom Outer Frame: ${state.doorBottomFrame ? "YES" : "NO (Open Floor)"}</span>
      <span class="ptd-tag">Window Outer Frame: ${state.winOuterFrame ? "YES" : "NO (Direct Track)"}</span>
    </div>`;

    if (layout.sunburst) {
      const sun = layout.sunburst, alu = [], fills = [];
      alu.push({ part: `Outer Curved Arch Bend (${effectiveOuterTube()}, R=${fmt(sun.R)})`, size: fmt(sun.arcLen), angle: `Roll Bend / Base ${sun.baseCornerSaw.toFixed(1)}°`, qty: 1, lenIn: toInch(sun.arcLen) });
      alu.push({ part: `Bottom Horizontal Base Bar (${effectiveBottomTube()})`, size: fmt(sun.W), angle: `Ends ${sun.baseCornerSaw.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(sun.W) });
      if (sun.hubR > 0.05) {
        const hubArc = Math.PI * sun.hubR;
        alu.push({ part: `Center Half-Ring Hub (${effectiveMidTube()}, R=${state.sunHubIn}")`, size: fmt(hubArc), angle: `Roll Bend`, qty: 1, lenIn: toInch(hubArc) });
      }
      sun.spokes.forEach((sp) => {
        alu.push({
          part: `Radial Bar #${sp.idx} @ ${sp.phiDeg.toFixed(1)}° (${effectiveMidTube()})`,
          size: fmt(sp.cutL),
          angle: `Hub: ${sp.hubCut} / Arch: ${sp.outerCut}`,
          qty: 1,
          lenIn: toInch(sp.cutL)
        });
      });
      fills.push({ part: `Sunburst Fan ${state.sunFill === "acp" ? "ACP" : state.sunFill === "jali" ? "Jali" : "Glass"} Panels`, size: `${sun.K + 1} equal wedges @ ${sun.stepDeg.toFixed(1)}° (Template, ~${sun.netSqFt.toFixed(1)} Sq.Ft)`, qty: sun.K + 1 });

      const totalFt = alu.reduce((s, a) => s + (a.lenIn * a.qty) / 12, 0);
      let html = specBar + `<div class="ptd-kpi-row">
        <div class="ptd-kpi"><div class="kl">ARCH AREA</div><div class="kv">${sun.netSqFt.toFixed(1)} Sq.Ft</div></div>
        <div class="ptd-kpi"><div class="kl">TOTAL ALU</div><div class="kv">${totalFt.toFixed(1)} ft</div></div>
        <div class="ptd-kpi"><div class="kl">12' STICKS</div><div class="kv">${Math.ceil(totalFt / 11.5)} Pcs</div></div>
      </div>`;
      html += `<table class="ptd-table"><thead><tr><th>Sunburst Profile / Radial Bar</th><th>Cut Length</th><th>Saw Angle / Degree</th><th>Qty</th></tr></thead><tbody>`;
      alu.forEach(a => { html += `<tr><td>${a.part}</td><td style="font-weight:800;">${a.size}</td><td><span class="ptd-ang-pill">${a.angle}</span></td><td style="text-align:center;">${a.qty}</td></tr>`; });
      html += `</tbody></table><table class="ptd-table"><thead><tr><th>Glass / Panel</th><th>Cut Info</th><th>Qty</th></tr></thead><tbody>`;
      fills.forEach(f => { html += `<tr><td>${f.part}</td><td style="font-weight:800;">${f.size}</td><td style="text-align:center;">${f.qty}</td></tr>`; });
      return html + `</tbody></table>`;
    }

    if (layout.triangle) {
      const tri = layout.triangle, alu = [], fills = [];
      if (tri.isPeak) {
        alu.push({ part: `Bottom Base Tube (${effectiveBottomTube()})`, size: fmt(tri.W), angle: `Both ${(90 - tri.baseAngle).toFixed(1)}° Saw`, qty: 1, lenIn: toInch(tri.W) });
        alu.push({ part: `Sloped Side Frame (${effectiveOuterTube()})`, size: fmt(tri.slopeLen), angle: `Base ${(90 - tri.baseAngle).toFixed(1)}° / Peak ${tri.baseAngle.toFixed(1)}°`, qty: 2, lenIn: toInch(tri.slopeLen) });
        tri.vBars.forEach(b => alu.push({ part: `Straight Vert Bar #${b.idx} (${effectiveMidTube()})`, size: fmt(b.len), angle: `Bot 90° / Top ${b.topCut}`, qty: 1, lenIn: toInch(b.len) }));
        tri.hBars.forEach(b => alu.push({ part: `Straight Horiz Bar #${b.idx} (${effectiveMidTube()})`, size: fmt(b.len), angle: `Both ${tri.apexHalf.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(b.len) }));
      } else {
        const baseLen = (tri.doorInfo && !state.doorBottomFrame) ? Math.max(4, tri.W - tri.doorInfo.w) : tri.W;
        alu.push({ part: `Bottom Base Tube (${effectiveBottomTube()})${tri.doorInfo && !state.doorBottomFrame ? " [Excl. Door]" : ""}`, size: fmt(baseLen), angle: `Wall 90° / Slope ${(90 - tri.alpha).toFixed(1)}° Saw`, qty: 1, lenIn: toInch(baseLen) });
        alu.push({ part: `Vertical Tall Wall Frame (${effectiveOuterTube()})`, size: fmt(tri.H), angle: `Bot 90° / Top ${tri.alpha.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(tri.H) });
        alu.push({ part: `Sloped Hypotenuse Frame (${effectiveOuterTube()})`, size: fmt(tri.slopeLen), angle: `Bot ${tri.alpha.toFixed(1)}° / Top ${tri.beta.toFixed(1)}°`, qty: 1, lenIn: toInch(tri.slopeLen) });
        if (tri.doorInfo) {
          const d = tri.doorInfo;
          alu.push({ part: `Under-Stair Door Jamb Bar (${effectiveMidTube()})`, size: fmt(d.jambFullH), angle: `Bot 90° / Top ${tri.alpha.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(d.jambFullH) });
          alu.push({ part: `Under-Stair Door Header Bar (${effectiveMidTube()})`, size: fmt(d.w), angle: `90° Straight`, qty: 1, lenIn: toInch(d.w) });
          const shH = Math.max(12, toInch(d.h) - 1.5), shW = Math.max(10, toInch(d.w) - 2);
          alu.push({ part: `Door Stile (Vert)`, size: `${shH.toFixed(1)}"`, angle: `90° / 45°`, qty: 2, lenIn: shH });
          alu.push({ part: `Door Rails (Horiz)`, size: `${Math.max(4, shW - 3.5).toFixed(1)}"`, angle: `90° / 45°`, qty: 3, lenIn: Math.max(4, shW - 3.5) });
          const botH = shH * (d.acpPct / 100);
          fills.push({ part: `Under-Stair Door Top Glass`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(6, shH - botH - 5.5).toFixed(1)}"`, qty: 1 });
          fills.push({ part: `Under-Stair Door Bottom ACP (${d.acpPct}%)`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(4, botH - 3.2).toFixed(1)}"`, qty: 1 });
        }
        tri.vBars.forEach(b => alu.push({ part: `Straight Vert Bar #${b.idx} (${effectiveMidTube()})`, size: fmt(b.len), angle: `Bot 90° / Top ${tri.alpha.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(b.len) }));
        tri.hBars.forEach(b => alu.push({ part: `Straight Horiz Bar #${b.idx} (${effectiveMidTube()})`, size: fmt(b.len), angle: `Wall 90° / Slope ${tri.beta.toFixed(1)}° Saw`, qty: 1, lenIn: toInch(b.len) }));
      }
      if (!tri.doorInfo && tri.vBars.length === 0) {
        fills.push({ part: `Single Full Triangle Glass`, size: `Base ${fmt(Math.max(2, tri.W - 1.5))} × H ${fmt(Math.max(2, tri.H - 1.5))} × Slope ${fmt(Math.max(2, tri.slopeLen - 1.8))}`, qty: 1 });
      } else {
        fills.push({ part: `Sloped Triangle Glass Panels`, size: `Template cut per bay (Area ~${tri.netSqFt.toFixed(1)} Sq.Ft)`, qty: tri.vBars.length + 1 });
      }

      const totalFt = alu.reduce((s, a) => s + (a.lenIn * a.qty) / 12, 0);
      let html = specBar + `<div class="ptd-kpi-row">
        <div class="ptd-kpi"><div class="kl">TRIANGLE AREA</div><div class="kv">${tri.netSqFt.toFixed(1)} Sq.Ft</div></div>
        <div class="ptd-kpi"><div class="kl">TOTAL ALU</div><div class="kv">${totalFt.toFixed(1)} ft</div></div>
        <div class="ptd-kpi"><div class="kl">12' STICKS</div><div class="kv">${Math.ceil(totalFt / 11.5)} Pcs</div></div>
      </div>`;
      html += `<table class="ptd-table"><thead><tr><th>Profile / Straight Bar</th><th>Cut Size</th><th>Saw Angle</th><th>Qty</th></tr></thead><tbody>`;
      alu.forEach(a => { html += `<tr><td>${a.part}</td><td style="font-weight:800;">${a.size}</td><td><span class="ptd-ang-pill">${a.angle}</span></td><td style="text-align:center;">${a.qty}</td></tr>`; });
      html += `</tbody></table><table class="ptd-table"><thead><tr><th>Glass / ACP</th><th>Cut Size</th><th>Qty</th></tr></thead><tbody>`;
      fills.forEach(f => { html += `<tr><td>${f.part}</td><td style="font-weight:800;">${f.size}</td><td style="text-align:center;">${f.qty}</td></tr>`; });
      return html + `</tbody></table>`;
    }

    // Standard / Top-Aligned L-Type / Arch Cutting Sheet
    const { W, H, rise, bodyH, leaves, bars, archInfo, lTopInfo, netSqFt } = layout;
    const alu = [], fills = [];

    if (lTopInfo) {
      alu.push({ part: `Door Outer Vertical Frame (${effectiveOuterTube()})`, size: fmt(lTopInfo.doorH), qty: 2, lenIn: toInch(lTopInfo.doorH) });
      alu.push({ part: `Top Continuous Header Bar (${effectiveOuterTube()})`, size: fmt(state.winOuterFrame ? W : lTopInfo.doorW), qty: 1, lenIn: toInch(state.winOuterFrame ? W : lTopInfo.doorW) });
      if (state.doorBottomFrame) {
        alu.push({ part: `Door Bottom Outer Frame (${effectiveBottomTube()})`, size: fmt(lTopInfo.doorW), qty: 1, lenIn: toInch(lTopInfo.doorW) });
      }
      if (state.winOuterFrame) {
        alu.push({ part: `Window Outer Side Vertical (${effectiveOuterTube()})`, size: fmt(lTopInfo.winH), qty: 1, lenIn: toInch(lTopInfo.winH) });
        alu.push({ part: `Window Bottom Sill Tube (${effectiveBottomTube()})`, size: fmt(lTopInfo.winW), qty: 1, lenIn: toInch(lTopInfo.winW) });
      }
    } else {
      alu.push({ part: `Outer Vertical Frame (${effectiveOuterTube()})`, size: fmt(bodyH), qty: 2, lenIn: toInch(bodyH) });
      // Subtract door widths from bottom base tube if Door Bottom Frame = NO
      let doorBotDeduct = 0;
      if (!state.doorBottomFrame) {
        leaves.filter(l => l.node.cellType === "door" && Math.abs((l.y + l.h) - H) < 0.2).forEach(l => { doorBotDeduct += l.w; });
      }
      const netBotW = Math.max(0, W - doorBotDeduct);
      if (netBotW > 1) {
        alu.push({ part: `Bottom Base Tube (${effectiveBottomTube()})${doorBotDeduct > 0 ? " [Excl. Door]" : ""}`, size: fmt(netBotW), qty: 1, lenIn: toInch(netBotW) });
      }
      if (state.topShape === "rect") {
        alu.push({ part: `Outer Top Frame (${effectiveOuterTube()})`, size: fmt(W), qty: 1, lenIn: toInch(W) });
      } else if (archInfo) {
        alu.push({ part: `Top Transom Bar (${effectiveMidTube()})`, size: fmt(W), qty: 1, lenIn: toInch(W) });
        if (state.topShape === "arch") alu.push({ part: `Half-Round Arch Bend (${effectiveOuterTube()}, R=${fmt(archInfo.R)})`, size: fmt(archInfo.arcLen), angle: `Roll Bend`, qty: 1, lenIn: toInch(archInfo.arcLen) });
        else if (state.topShape === "segment") {
          const midQty = Math.max(0, archInfo.N - 2);
          if (midQty > 0) {
            alu.push({ part: `Seg Arch Middle Pieces (${effectiveOuterTube()}, N=${archInfo.N})`, size: fmt(archInfo.segChord), angle: `Both ${archInfo.segJointSaw.toFixed(1)}° Saw`, qty: midQty, lenIn: toInch(archInfo.segChord) });
          }
          alu.push({ part: `Seg Arch Left/Right End Pcs (${effectiveOuterTube()})`, size: fmt(archInfo.segChord), angle: `Top ${archInfo.segJointSaw.toFixed(1)}° / Base ${archInfo.segBaseSaw.toFixed(1)}°`, qty: 2, lenIn: toInch(archInfo.segChord) });
        }
        else if (state.topShape === "gable") alu.push({ part: `Peak / Gable Sloped Frame (${effectiveOuterTube()})`, size: fmt(archInfo.gableSlope), angle: `Peak ${archInfo.gableAlpha.toFixed(1)}° / Base ${archInfo.gableBeta.toFixed(1)}°`, qty: 2, lenIn: toInch(archInfo.gableSlope) });
        else if (state.topShape === "slant") alu.push({ part: `Slant Top Sloped Frame (${effectiveOuterTube()})`, size: fmt(archInfo.slantSlope), angle: `High ${archInfo.slantAlpha.toFixed(1)}° / Low ${archInfo.slantBeta.toFixed(1)}°`, qty: 1, lenIn: toInch(archInfo.slantSlope) });
        fills.push({ part: `Top ${state.topShape.toUpperCase()} Glass`, size: `${fmt(W)} × ${fmt(rise)} (Template)`, qty: 1 });
      }
    }

    bars.filter(b => !(lTopInfo && b.isLMain)).forEach((b, i) => {
      alu.push({ part: `${b.dir === "v" ? "Vertical Mullion" : "Horizontal Transom"} #${i + 1} (${effectiveMidTube()})`, size: fmt(b.len), qty: 1, lenIn: toInch(b.len) });
    });

    leaves.forEach((l, i) => {
      const wIn = toInch(l.w), hIn = toInch(l.h), tag = `Cell #${i + 1}`;
      if (l.node.cellType === "glass") fills.push({ part: `${tag} Fixed Glass`, size: `${Math.max(2, wIn - 1.5).toFixed(1)}" × ${Math.max(2, hIn - 1.5).toFixed(1)}"`, qty: 1 });
      else if (l.node.cellType === "acp") fills.push({ part: `${tag} ACP Panel`, size: `${Math.max(2, wIn - 1.25).toFixed(1)}" × ${Math.max(2, hIn - 1.25).toFixed(1)}"`, qty: 1 });
      else if (l.node.cellType === "jali") fills.push({ part: `${tag} Mosquito Jali`, size: `${Math.max(2, wIn - 1.5).toFixed(1)}" × ${Math.max(2, hIn - 1.5).toFixed(1)}"`, qty: 1 });
      else if (l.node.cellType === "exhaust") {
        const fs = Number(l.node.fanSize) || 12;
        alu.push({ part: `${tag} Exhaust Fan Sub-Frame (${effectiveMidTube()})`, size: `${fs.toFixed(1)}"`, qty: 4, lenIn: fs });
        fills.push({ part: `${tag} ${l.node.fanSurround === "acp" ? "ACP" : "Glass"} w/ ${fs}" Exhaust Cutout`, size: `${Math.max(2, wIn - 1.5).toFixed(1)}" × ${Math.max(2, hIn - 1.5).toFixed(1)}" (Ø ${fs}" Hole)`, qty: 1 });
      }
      else if (l.node.cellType === "sliding") {
        const tr = l.node.slideTrack === "4-Track" ? 4 : l.node.slideTrack === "3-Track" ? 3 : 2;
        const shH = Math.max(6, hIn - 1.75), shW = Math.max(6, (wIn - 1.25) / tr + 0.75);
        alu.push({ part: `${tag} ${l.node.slideSys} (${l.node.slideTrack}) Handle/Interlock`, size: `${shH.toFixed(1)}"`, qty: tr * 2, lenIn: shH });
        alu.push({ part: `${tag} ${l.node.slideSys} Top/Bot Shutter`, size: `${shW.toFixed(1)}"`, qty: tr * 2, lenIn: shW });
        fills.push({ part: `${tag} Sliding Glass`, size: `${Math.max(4, shW - 2.5).toFixed(1)}" × ${Math.max(4, shH - 2.5).toFixed(1)}"`, qty: tr });
      } else if (l.node.cellType === "door") {
        const cnt = l.node.doorLeaf === "Double" ? 2 : 1;
        const shH = Math.max(12, hIn - (state.doorBottomFrame ? 2.2 : 1.2)), shW = Math.max(10, (wIn - (cnt === 2 ? 2.25 : 2)) / cnt);
        alu.push({ part: `${tag} ${l.node.doorLeaf} ${l.node.doorType} Stile (Vert)`, size: `${shH.toFixed(1)}"`, qty: cnt * 2, lenIn: shH });
        alu.push({ part: `${tag} ${l.node.doorLeaf} ${l.node.doorType} Rails (Horiz)`, size: `${Math.max(4, shW - 3.5).toFixed(1)}"`, qty: cnt * (l.node.doorDesign === "2part" ? 3 : 2), lenIn: Math.max(4, shW - 3.5) });
        if (l.node.doorDesign === "2part") {
          const acpFrac = Math.max(0.15, Math.min(0.80, (Number(l.node.doorAcpPct) || 40) / 100));
          const botH = Math.max(6, shH * acpFrac);
          fills.push({ part: `${tag} Door Top Glass`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(6, shH - botH - 5.5).toFixed(1)}"`, qty: cnt });
          fills.push({ part: `${tag} Door Bottom ACP (${Math.round(acpFrac * 100)}%)`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(4, botH - 3.2).toFixed(1)}"`, qty: cnt });
        } else {
          fills.push({ part: `${tag} Door ${l.node.doorDesign === "full_acp" ? "Full ACP" : "Full Glass"}`, size: `${Math.max(4, shW - 3.8).toFixed(1)}" × ${Math.max(6, shH - 5.5).toFixed(1)}"`, qty: cnt });
        }
      }
    });

    const totalFt = alu.reduce((s, a) => s + (a.lenIn * a.qty) / 12, 0);
    let html = specBar + `<div class="ptd-kpi-row">
      <div class="ptd-kpi"><div class="kl">NET AREA</div><div class="kv">${netSqFt.toFixed(1)} Sq.Ft</div></div>
      <div class="ptd-kpi"><div class="kl">TOTAL ALU</div><div class="kv">${totalFt.toFixed(1)} ft</div></div>
      <div class="ptd-kpi"><div class="kl">12' STICKS</div><div class="kv">${Math.ceil(totalFt / 11.5)} Pcs</div></div>
    </div>`;
    html += `<table class="ptd-table"><thead><tr><th>Aluminium Profile / Part</th><th>Cut Size</th><th>Saw Angle</th><th>Qty</th></tr></thead><tbody>`;
    alu.forEach(a => { html += `<tr><td>${a.part}</td><td style="font-weight:800;">${a.size}</td><td><span class="ptd-ang-pill">${a.angle || "90° Straight"}</span></td><td style="text-align:center;">${a.qty}</td></tr>`; });
    html += `</tbody></table><table class="ptd-table"><thead><tr><th>Glass / ACP / Jali</th><th>Cut Size</th><th>Qty</th></tr></thead><tbody>`;
    fills.forEach(f => { html += `<tr><td>${f.part}</td><td style="font-weight:800;">${f.size}</td><td style="text-align:center;">${f.qty}</td></tr>`; });
    return html + `</tbody></table>`;
  }

  function bindEvents() {
    document.querySelectorAll("#ptd_mainTabs .ptd-tab").forEach((btn) => {
      btn.addEventListener("click", () => { state.activeTab = btn.getAttribute("data-tab"); syncControls(); });
    });

    // 1-Tap YES/NO Frame Toggles
    document.getElementById("ptd_btnDoorBotFrame").addEventListener("click", () => {
      pushHistory();
      state.doorBottomFrame = !state.doorBottomFrame;
      render();
      showToast("Door Bottom Frame: " + (state.doorBottomFrame ? "YES" : "NO (Open Floor)"));
    });
    document.getElementById("ptd_btnWinOuterFrame").addEventListener("click", () => {
      pushHistory();
      state.winOuterFrame = !state.winOuterFrame;
      render();
      showToast("Window Outer Frame: " + (state.winOuterFrame ? "YES" : "NO (Direct Track)"));
    });

    // 1-Tap FLIP LEFT / RIGHT for L-Type, Triangle, AND Any Layout!
    document.getElementById("ptd_btnFlipLR").addEventListener("click", () => {
      pushHistory();
      if (isPureTriangle()) {
        state.triSide = state.triSide === "right" ? "left" : "right";
        showToast("Triangle flipped: " + (state.triSide === "right" ? "Right-High ⊿" : "Left-High ◺"));
      } else if (isLTop()) {
        state.lTopSide = state.lTopSide === "left" ? "right" : "left";
        mirrorTree(state.root);
        showToast("L-Type flipped: " + (state.lTopSide === "left" ? "Door Left (Γ)" : "Door Right (┐)"));
      } else {
        mirrorTree(state.root);
        showToast("Design mirrored Left ↔ Right");
      }
      render();
    });

    // synced via pt_h
    const _nopH = document.getElementById("ptd_inpH"); if (_nopH) _nopH.addEventListener("input", (e) => { const v = Number(e.target.value); if (v > 0) { state.totalH = v; render(); } });
    const _nopW = document.getElementById("ptd_inpW"); if (_nopW) _nopW.addEventListener("input", (e) => { const v = Number(e.target.value); if (v > 0) { state.totalW = v; render(); } });
    const _nopU = document.getElementById("ptd_selUnit"); if (_nopU) _nopU.addEventListener("change", (e) => {
      const nextU = e.target.value, curF = UNIT_TO_MM[state.unit], nextF = UNIT_TO_MM[nextU];
      const scaleVal = (x) => Math.round(((x * curF) / nextF) * 100) / 100;
      state.totalH = scaleVal(state.totalH); state.totalW = scaleVal(state.totalW);
      state.archRise = scaleVal(state.archRise); state.lWinHeight = scaleVal(state.lWinHeight);
      state.triDoorW = scaleVal(state.triDoorW); state.triDoorH = scaleVal(state.triDoorH);
      state.unit = nextU;
      render();
    });
    document.getElementById("ptd_selOuterTube").addEventListener("change", (e) => { state.outerTube = e.target.value; render(); });
    document.getElementById("ptd_selBottomTube").addEventListener("change", (e) => { state.bottomTube = e.target.value; render(); });
    document.getElementById("ptd_selMidTube").addEventListener("change", (e) => { state.midTube = e.target.value; render(); });
    document.getElementById("ptd_inpCustOuter").addEventListener("input", (e) => { state.customOuterTube = e.target.value; render(); });
    document.getElementById("ptd_inpCustBot").addEventListener("input", (e) => { state.customBottomTube = e.target.value; render(); });
    document.getElementById("ptd_inpCustMid").addEventListener("input", (e) => { state.customMidTube = e.target.value; render(); });

    document.querySelectorAll("#ptd_finishSwatches .swatch").forEach((btn) => {
      btn.addEventListener("click", () => { state.finish = btn.getAttribute("data-fin"); render(); showToast("Finish: " + FINISHES[state.finish].name); });
    });
    const _nopG = document.getElementById("ptd_selGlassTint"); if (_nopG) _nopG.addEventListener("change", (e) => { state.glassTint = e.target.value; render(); });
    document.getElementById("ptd_btnToggleGrid").addEventListener("click", () => { state.showGrid = !state.showGrid; render(); });
    document.getElementById("ptd_btnToggleDims").addEventListener("click", () => { state.showDims = !state.showDims; render(); });

    // Top-Aligned L-Window Height slider & input
    document.getElementById("ptd_rngWinH").addEventListener("input", (e) => {
      state.lWinHeight = Math.round((state.totalH * Number(e.target.value) / 100) * 10) / 10;
      render();
    });
    document.getElementById("ptd_inpWinH").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      if (v > 0 && v < state.totalH) { state.lWinHeight = v; render(); }
    });

    // Head / Triangle Visual Icons
    document.querySelectorAll("#ptd_shapeIconGrid .ptd-icon-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        pushHistory();
        const shp = btn.getAttribute("data-shape");
        if (shp === "l_top") {
          state.root = buildPreset("l_top_dw");
        } else if (shp === "sunburst") {
          state.root = buildPreset("sunburst");
          state.activeTab = "split";
        } else {
          state.topShape = shp;
        }
        render();
        showToast("Shape: " + btn.textContent.trim());
      });
    });

    document.getElementById("ptd_inpArchRise").addEventListener("input", (e) => { const v = Number(e.target.value); if (v > 0) { state.archRise = v; render(); } });
    document.getElementById("ptd_selArchSpokes").addEventListener("change", (e) => { state.archSpokes = parseInt(e.target.value, 10) || 0; render(); });
    document.getElementById("ptd_selArchSegs").addEventListener("change", (e) => { state.archSegs = parseInt(e.target.value, 10) || 4; render(); });

    // Triangle Bar & Under-Stair Door Controls
    document.getElementById("ptd_selTriDoor").addEventListener("change", (e) => { state.triDoor = e.target.value; render(); });
    document.getElementById("ptd_selTriVertBars").addEventListener("change", (e) => { state.triVertBars = parseInt(e.target.value, 10) || 0; render(); });
    document.getElementById("ptd_selTriHorizBars").addEventListener("change", (e) => { state.triHorizBars = parseInt(e.target.value, 10) || 0; render(); });
    document.getElementById("ptd_selTriFill").addEventListener("change", (e) => { state.triFill = e.target.value; render(); });
    document.getElementById("ptd_inpTriDoorW").addEventListener("input", (e) => { const v = Number(e.target.value); if (v > 8) { state.triDoorW = v; render(); } });
    document.getElementById("ptd_inpTriDoorH").addEventListener("input", (e) => { const v = Number(e.target.value); if (v > 12) { state.triDoorH = v; render(); } });
    document.getElementById("ptd_inpTriDoorAcp").addEventListener("input", (e) => { const v = Number(e.target.value); if (v >= 15 && v <= 80) { state.triDoorAcpPct = v; render(); } });

    // Standalone Sunburst 1-Point Radial Controls
    document.getElementById("ptd_rngSunBars").addEventListener("input", (e) => { state.sunBars = parseInt(e.target.value, 10) || 0; render(); });
    document.getElementById("ptd_selSunBars").addEventListener("change", (e) => { state.sunBars = parseInt(e.target.value, 10) || 0; render(); });
    document.getElementById("ptd_selSunHub").addEventListener("change", (e) => { state.sunHubIn = Number(e.target.value) || 0; render(); });
    document.getElementById("ptd_selSunFill").addEventListener("change", (e) => { state.sunFill = e.target.value; render(); });

    document.querySelectorAll("#ptd_presetGrid .ptd-icon-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        pushHistory();
        state.root = buildPreset(btn.getAttribute("data-preset"));
        state.activeTab = "split";
        render();
        showToast("Loaded: " + btn.textContent.trim());
      });
    });

    function splitSel(mode) {
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || found.node.kind !== "leaf") return;
      pushHistory();
      let replacement;
      if (mode === "h" || mode === "v") {
        const a = makeLeaf(found.node.cellType, found.node); a.id = nextId();
        replacement = { id: nextId(), kind: "split", dir: mode, ratio: 0.5, a, b: makeLeaf("glass") };
        state.selectedId = a.id;
      } else if (mode === "t") {
        const bl = makeLeaf(found.node.cellType, found.node); bl.id = nextId();
        replacement = { id: nextId(), kind: "split", dir: "h", ratio: 0.28, a: makeLeaf("glass"), b: { id: nextId(), kind: "split", dir: "v", ratio: 0.5, a: bl, b: makeLeaf("glass") } };
        state.selectedId = bl.id;
      } else if (mode === "l") {
        const left = makeLeaf(found.node.cellType, found.node); left.id = nextId();
        const rt = makeLeaf("glass");
        replacement = { id: nextId(), kind: "split", dir: "v", ratio: 0.42, a: left, b: { id: nextId(), kind: "split", dir: "h", ratio: 0.62, a: rt, b: makeLeaf("acp") } };
        state.selectedId = rt.id;
      }
      if (!found.parent) state.root = replacement; else found.parent[found.side] = replacement;
      state.activePreset = "custom";
      render();
    }
    function buildEqualSplits(dir, count, firstTemplate) {
      if (count <= 1) {
        const lf = makeLeaf(firstTemplate ? firstTemplate.cellType : "glass", firstTemplate || {});
        lf.id = nextId();
        return lf;
      }
      const head = makeLeaf(firstTemplate ? firstTemplate.cellType : "glass", firstTemplate || {});
      head.id = nextId();
      return {
        id: nextId(),
        kind: "split",
        dir,
        ratio: 1 / count,
        a: head,
        b: buildEqualSplits(dir, count - 1, null)
      };
    }

    function applyEqualSplit(n) {
      const count = Math.max(2, Math.min(12, parseInt(n, 10) || 2));
      const dir = document.getElementById("ptd_selEqDir").value || "v";
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || found.node.kind !== "leaf") return;
      pushHistory();
      const chain = buildEqualSplits(dir, count, found.node);
      if (!found.parent) state.root = chain; else found.parent[found.side] = chain;
      state.selectedId = firstLeaf(chain).id;
      state.activePreset = "custom";
      render();
      showToast(`Split into ${count} equal ${dir === "v" ? "columns" : "rows"}!`);
    }
    document.querySelectorAll(".ptd-eq-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyEqualSplit(btn.getAttribute("data-eq")));
    });
    document.getElementById("ptd_btnEqCustom").addEventListener("click", () => {
      applyEqualSplit(document.getElementById("ptd_inpEqCustom").value);
    });

    document.getElementById("ptd_btnSplitH").addEventListener("click", () => splitSel("h"));
    document.getElementById("ptd_btnSplitV").addEventListener("click", () => splitSel("v"));
    document.getElementById("ptd_btnSplitT").addEventListener("click", () => splitSel("t"));
    document.getElementById("ptd_btnSplitL").addEventListener("click", () => splitSel("l"));

    document.getElementById("ptd_btnDeleteBar").addEventListener("click", () => {
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || !found.parent) { showToast("Base frame cannot be deleted"); return; }
      pushHistory();
      const pFound = findNode(state.root, found.parent.id, null, null);
      const sibling = found.side === "a" ? found.parent.b : found.parent.a;
      if (!pFound || !pFound.parent) state.root = sibling; else pFound.parent[pFound.side] = sibling;
      state.selectedId = firstLeaf(sibling).id;
      render();
    });

    document.querySelectorAll("#ptd_cellTypeChips .ptd-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = findNode(state.root, state.selectedId, null, null);
        if (!found || found.node.kind !== "leaf") return;
        pushHistory();
        const ct = btn.getAttribute("data-ct");
        if (ct === "door_single") { found.node.cellType = "door"; found.node.doorLeaf = "Single"; }
        else if (ct === "door_double") { found.node.cellType = "door"; found.node.doorLeaf = "Double"; }
        else found.node.cellType = ct;
        render();
      });
    });

    document.getElementById("ptd_rngRatio").addEventListener("input", (e) => {
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || !found.parent) return;
      const p = Number(e.target.value) / 100;
      found.parent.ratio = found.side === "a" ? p : 1 - p;
      render();
    });

    document.getElementById("ptd_inpCellSize").addEventListener("input", (e) => {
      const v = Number(e.target.value);
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || !found.parent || !(v > 0)) return;
      const layout = computeLayout();
      const geom = layout.leaves ? layout.leaves.find(l => l.node.id === state.selectedId) : null;
      if (!geom) return;
      const curSpan = found.parent.dir === "v" ? geom.w : geom.h;
      const curFrac = found.side === "a" ? found.parent.ratio : (1 - found.parent.ratio);
      const parentTotal = curSpan / Math.max(0.05, curFrac);
      if (v < parentTotal * 0.94 && v > parentTotal * 0.06) {
        const nextFrac = v / parentTotal;
        found.parent.ratio = found.side === "a" ? nextFrac : (1 - nextFrac);
        render();
      }
    });

    document.getElementById("ptd_btnEqualize").addEventListener("click", () => {
      const found = findNode(state.root, state.selectedId, null, null);
      if (!found || !found.parent) return;
      pushHistory();
      const targetDir = found.parent.dir;
      // Climb to the top of the contiguous same-direction split chain
      let top = found.parent;
      while (true) {
        const pf = findNode(state.root, top.id, null, null);
        if (pf && pf.parent && pf.parent.dir === targetDir) top = pf.parent;
        else break;
      }
      // Count leaves in each subtree along targetDir and set exact proportional ratios
      function countDir(node) {
        if (node.kind === "leaf" || node.dir !== targetDir) return 1;
        return countDir(node.a) + countDir(node.b);
      }
      function balanceDir(node) {
        if (node.kind === "leaf" || node.dir !== targetDir) return;
        const cA = countDir(node.a), cB = countDir(node.b);
        node.ratio = cA / (cA + cB);
        balanceDir(node.a);
        balanceDir(node.b);
      }
      balanceDir(top);
      render();
      showToast("All " + (targetDir === "v" ? "columns" : "rows") + " equalized!");
    });
    document.getElementById("ptd_rngDoorAcp").addEventListener("input", (e) => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (f && f.node.cellType === "door") { f.node.doorAcpPct = Number(e.target.value); render(); }
    });
    document.getElementById("ptd_inpDoorAcp").addEventListener("input", (e) => {
      const v = Number(e.target.value), f = findNode(state.root, state.selectedId, null, null);
      const layout = computeLayout();
      const geom = layout.leaves ? layout.leaves.find(l => l.node.id === state.selectedId) : null;
      if (f && f.node.cellType === "door" && geom && v > 0) {
        f.node.doorAcpPct = Math.max(15, Math.min(80, (v / geom.h) * 100));
        render();
      }
    });

    document.getElementById("selSlideSys").addEventListener("change", (e) => { const f = findNode(state.root, state.selectedId, null, null); if (f) { f.node.slideSys = e.target.value; render(); } });
    document.getElementById("selSlideTrack").addEventListener("change", (e) => { const f = findNode(state.root, state.selectedId, null, null); if (f) { f.node.slideTrack = e.target.value; render(); } });
    document.getElementById("ptd_selDoorType").addEventListener("change", (e) => { const f = findNode(state.root, state.selectedId, null, null); if (f) { f.node.doorType = e.target.value; render(); } });
    document.getElementById("ptd_selDoorLeaf").addEventListener("change", (e) => { const f = findNode(state.root, state.selectedId, null, null); if (f) { f.node.doorLeaf = e.target.value; render(); } });
    document.getElementById("ptd_selDoorDesign").addEventListener("change", (e) => { const f = findNode(state.root, state.selectedId, null, null); if (f) { f.node.doorDesign = e.target.value; render(); } });

    document.getElementById("ptd_btnDoorSwing").addEventListener("click", () => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (!f || f.node.cellType !== "door") return;
      pushHistory();
      f.node.doorSwing = f.node.doorSwing === "right" ? "left" : "right";
      render();
      showToast("Door Hinge: " + (f.node.doorSwing === "right" ? "Right Side" : "Left Side"));
    });

    document.getElementById("ptd_btnDoorTopFix").addEventListener("click", () => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (!f || f.node.cellType !== "door") return;
      pushHistory();
      const hasTopFix = !!(f.parent && f.parent.dir === "h" && f.side === "b");
      if (hasTopFix) {
        const pFound = findNode(state.root, f.parent.id, null, null);
        if (!pFound || !pFound.parent) state.root = f.node; else pFound.parent[pFound.side] = f.node;
        state.selectedId = f.node.id;
        render();
        showToast("Top Fix removed — Door is full height");
      } else {
        const topFix = makeLeaf("glass");
        const replacement = { id: nextId(), kind: "split", dir: "h", ratio: 0.18, a: topFix, b: f.node };
        if (!f.parent) state.root = replacement; else f.parent[f.side] = replacement;
        state.selectedId = f.node.id;
        render();
        showToast("Top Fix added above Door! Tap top box to switch Glass / Exhaust Fan / Jali");
      }
    });

    document.getElementById("ptd_rngDoorH").addEventListener("input", (e) => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (f && f.parent && f.parent.dir === "h" && f.side === "b") {
        f.parent.ratio = Math.max(0.08, Math.min(0.55, 1 - Number(e.target.value) / 100));
        render();
      }
    });

    document.getElementById("ptd_inpDoorH").addEventListener("input", (e) => {
      const v = Number(e.target.value), f = findNode(state.root, state.selectedId, null, null);
      if (!f || !f.parent || f.parent.dir !== "h" || f.side !== "b" || !(v > 0)) return;
      const layout = computeLayout();
      const geom = layout.leaves ? layout.leaves.find(l => l.node.id === state.selectedId) : null;
      const sib = layout.leaves ? layout.leaves.find(l => l.node.id === f.parent.a.id) : null;
      const colH = (geom ? geom.h : 0) + (sib ? sib.h : 0);
      if (colH > 0 && v < colH) {
        f.parent.ratio = Math.max(0.08, Math.min(0.55, 1 - v / colH));
        render();
      }
    });

    document.getElementById("ptd_selFanSize").addEventListener("change", (e) => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (f && f.node.cellType === "exhaust") { f.node.fanSize = Number(e.target.value) || 12; render(); }
    });
    document.getElementById("ptd_selFanSurround").addEventListener("change", (e) => {
      const f = findNode(state.root, state.selectedId, null, null);
      if (f && f.node.cellType === "exhaust") { f.node.fanSurround = e.target.value; render(); }
    });

    document.getElementById("ptd_btnUndo").addEventListener("click", () => {
      if (!state.history.length) { showToast("Nothing to undo"); return; }
      Object.assign(state, state.history.pop());
      render();
    });
    const _btnRst = document.getElementById("ptd_btnReset"); if (_btnRst) _btnRst.addEventListener("click", () => {
      pushHistory();
      state.root = buildPreset("l_top_dw");
      state.activeTab = "split";
      render();
      showToast("Layout reset");
    });

    function openCutModal() {
      document.getElementById("ptd_cutModalBody").innerHTML = buildCutListHtml();
      document.getElementById("ptd_cutModal").classList.add("open");
    }
    document.getElementById("ptd_btnCalcCuts").addEventListener("click", openCutModal);
    document.getElementById("ptd_btnTopCut").addEventListener("click", openCutModal);
    document.getElementById("ptd_btnCloseModal").addEventListener("click", () => { document.getElementById("ptd_cutModal").classList.remove("open"); });
    document.getElementById("ptd_btnPrintSheet").addEventListener("click", () => { window.print(); });
  }

  

  function mountPtDesignerPro() {
    const mount = document.getElementById("ptDesignerMount");
    if (!mount || mount.getAttribute("data-ptd-mounted") === "1") return;
    mount.setAttribute("data-ptd-mounted", "1");
    mount.innerHTML = '\n<div class="ptd-wrap">\n  <div class="ptd-card">\n    <div class="ptd-hdr">\n      <div>\n        <div class="ptd-sub">SMART WORKER PRO • PARTITION</div>\n        <div class="ptd-title">Partition Layout &amp; Cutting Designer</div>\n      </div>\n      <div style="display:flex; gap:5px;">\n        <button type="button" class="ptd-pill" id="ptd_btnUndo">Undo</button>\n        <button type="button" class="ptd-pill green" id="ptd_btnTopCut">Cut / Angles</button>\n      </div>\n    </div>\n\n    <div class="ptd-tube-grid">\n      <div class="ptd-field">\n        <label for="ptd_selOuterTube">Outer Frame</label>\n        <select id="ptd_selOuterTube">\n          <option value=\'2.5×1.5"\' selected>2.5×1.5"</option>\n          <option value=\'2×1"\'>2×1" Tube</option>\n          <option value=\'1.75×1.75"\'>1.75×1.75"</option>\n          <option value=\'3×1.5"\'>3×1.5" Hvy</option>\n          <option value=\'4×1.75"\'>4×1.75" Jmb</option>\n          <option value="custom">Custom...</option>\n        </select>\n      </div>\n      <div class="ptd-field">\n        <label for="ptd_selBottomTube">Bottom Tube</label>\n        <select id="ptd_selBottomTube">\n          <option value="same" selected>Same</option>\n          <option value=\'3×1.5"\'>3×1.5" Hvy</option>\n          <option value=\'4×1.75"\'>4×1.75" Jmb</option>\n          <option value=\'2.5×1.5"\'>2.5×1.5"</option>\n          <option value=\'2×1"\'>2×1" Tube</option>\n          <option value="custom">Custom...</option>\n        </select>\n      </div>\n      <div class="ptd-field">\n        <label for="ptd_selMidTube">Middle Bar</label>\n        <select id="ptd_selMidTube">\n          <option value="same" selected>Same</option>\n          <option value=\'1.75×1.75"\'>1.75×1.75"</option>\n          <option value=\'2×1"\'>2×1" Tube</option>\n          <option value=\'2.5×1.5"\'>2.5×1.5"</option>\n          <option value="18×50">18×50 Mul</option>\n          <option value="custom">Custom...</option>\n        </select>\n      </div>\n    </div>\n\n    <div id="ptd_customTubeRow" style="display:none; gap:6px; margin-top:6px; flex-wrap:wrap;">\n      <div class="ptd-field" id="ptd_wrapCustOuter" style="display:none; flex:1; min-width:92px;">\n        <label for="ptd_inpCustOuter">Custom Outer</label>\n        <input type="text" id="ptd_inpCustOuter" value=\'63×38mm\' placeholder="e.g. 63×38mm">\n      </div>\n      <div class="ptd-field" id="ptd_wrapCustBot" style="display:none; flex:1; min-width:92px;">\n        <label for="ptd_inpCustBot">Custom Bottom</label>\n        <input type="text" id="ptd_inpCustBot" value=\'3×1.75" Box\' placeholder="e.g. 3×1.75 Box">\n      </div>\n      <div class="ptd-field" id="ptd_wrapCustMid" style="display:none; flex:1; min-width:92px;">\n        <label for="ptd_inpCustMid">Custom Mid Bar</label>\n        <input type="text" id="ptd_inpCustMid" value=\'1.5×1.5" Sq\' placeholder="e.g. 1.5×1.5 Sq">\n      </div>\n    </div>\n  </div>\n\n  <div class="ptd-canvas-card">\n    <div class="ptd-hud">\n      <div class="ptd-hud-group">\n        <span class="ptd-tag" id="ptd_hudArea">80.0 Sq.Ft</span>\n        <span class="ptd-tag" id="ptd_liveColorTag" style="background:#f0fdf4; color:#166534; border-color:#bbf7d0; max-width:130px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Silver • Clear</span>\n      </div>\n      <div class="ptd-hud-group">\n        <button type="button" class="ptd-btn flip" id="ptd_btnZoom" title="Tap to Zoom 1x / 1.5x / 2x / 2.5x">🔍 Zoom</button>\n        <button type="button" class="ptd-btn flip" id="ptd_btnHighZoom" title="Open Full-Screen High Zoom">⤢ High Zoom</button>\n        <button type="button" class="ptd-btn flip" id="ptd_btnFlipLR" title="Mirror Left / Right">⇄ Flip</button>\n        <button type="button" class="ptd-btn active" id="ptd_btnToggleGrid">Grid</button>\n        <button type="button" class="ptd-btn active" id="ptd_btnToggleDims">Dims</button>\n      </div>\n    </div>\n    <div class="ptd-svg-host">\n      <div class="ptd-svg-inner" id="ptd_svgHost"></div>\n    </div>\n  </div>\n\n  <div class="ptd-card">\n    <div class="ptd-tabs" id="ptd_mainTabs">\n      <button type="button" class="ptd-tab active" data-tab="split">Split &amp; Fill</button>\n      <button type="button" class="ptd-tab" data-tab="head">Head / Triangle</button>\n      <button type="button" class="ptd-tab" data-tab="layouts">Quick Layouts</button>\n    </div>\n\n    <div class="ptd-yn-bar">\n      <button type="button" class="ptd-yn-pill" id="ptd_btnDoorBotFrame">\n        <span>Door Bot Frame</span>\n        <span class="ptd-yn-badge no" id="ptd_badgeDoorBot">NO</span>\n      </button>\n      <button type="button" class="ptd-yn-pill" id="ptd_btnWinOuterFrame">\n        <span>Win Outer Frame</span>\n        <span class="ptd-yn-badge yes" id="ptd_badgeWinOuter">YES</span>\n      </button>\n    </div>\n\n    <!-- TAB 1: SPLIT & FILL -->\n    <div class="ptd-pane active" id="ptd_pane-split">\n      <div id="ptd_rectSplitControls">\n        <div class="ptd-grid-5">\n          <button type="button" class="ptd-tool" id="ptd_btnSplitH">\n            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><line x1="3" y1="12" x2="21" y2="12"/></svg>\n            <span>Horiz</span>\n          </button>\n          <button type="button" class="ptd-tool" id="ptd_btnSplitV">\n            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><line x1="12" y1="4" x2="12" y2="20"/></svg>\n            <span>Vert</span>\n          </button>\n          <button type="button" class="ptd-tool" id="ptd_btnSplitT">\n            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="12" y1="10" x2="12" y2="20"/></svg>\n            <span>T-Split</span>\n          </button>\n          <button type="button" class="ptd-tool" id="ptd_btnSplitL">\n            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1"/><line x1="11" y1="4" x2="11" y2="20"/><line x1="11" y1="13" x2="21" y2="13"/></svg>\n            <span>L-Split</span>\n          </button>\n          <button type="button" class="ptd-tool danger" id="ptd_btnDeleteBar">\n            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>\n            <span>Del Bar</span>\n          </button>\n        </div>\n\n        <div class="ptd-eq-bar">\n          <span style="font-size:0.61rem; font-weight:800; color:#334155;">Equal:</span>\n          <select id="ptd_selEqDir" style="padding:3px 4px; font-size:0.63rem; font-weight:800; border:1px solid #cbd5e1; border-radius:6px; background:#fff;">\n            <option value="v" selected>Vert</option>\n            <option value="h">Horiz</option>\n          </select>\n          <button type="button" class="ptd-btn flip ptd-eq-btn" data-eq="2" style="flex:1;">÷2</button>\n          <button type="button" class="ptd-btn flip ptd-eq-btn" data-eq="3" style="flex:1;">÷3</button>\n          <button type="button" class="ptd-btn flip ptd-eq-btn" data-eq="4" style="flex:1;">÷4</button>\n          <button type="button" class="ptd-btn flip ptd-eq-btn" data-eq="5" style="flex:1;">÷5</button>\n          <button type="button" class="ptd-btn flip ptd-eq-btn" data-eq="6" style="flex:1;">÷6</button>\n          <input type="number" id="ptd_inpEqCustom" value="7" min="2" max="12" style="width:34px; padding:3px 2px; font-size:0.65rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; text-align:center;">\n          <button type="button" class="ptd-btn" id="ptd_btnEqCustom" style="background:#2563eb; color:#fff; border-color:#2563eb;">Go</button>\n        </div>\n\n        <div class="ptd-chips" id="ptd_cellTypeChips">\n          <button type="button" class="ptd-chip" data-ct="glass">Fixed Glass</button>\n          <button type="button" class="ptd-chip" data-ct="acp">ACP</button>\n          <button type="button" class="ptd-chip" data-ct="sliding">Sliding</button>\n          <button type="button" class="ptd-chip" data-ct="door_single">Single Door</button>\n          <button type="button" class="ptd-chip" data-ct="door_double">Double Door</button>\n          <button type="button" class="ptd-chip" data-ct="exhaust">Exhaust Fan</button>\n          <button type="button" class="ptd-chip" data-ct="jali">Jali</button>\n          <button type="button" class="ptd-chip" data-ct="louver">Louver</button>\n          <button type="button" class="ptd-chip" data-ct="casement">Openable</button>\n        </div>\n\n        <div class="ptd-sub">\n          <div class="ptd-acp-box" id="ptd_rowWinHeight" style="display:none;">\n            <span id="ptd_lblWinH" style="font-size:0.66rem; font-weight:800; color:#1e3a8a; min-width:80px;">Win H: 48 in</span>\n            <input type="range" id="ptd_rngWinH" min="24" max="85" value="57" style="flex:1; accent-color:#2563eb;">\n            <input type="number" id="ptd_inpWinH" value="48" step="any" style="width:50px; padding:3px 4px; font-size:0.7rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff;">\n          </div>\n\n          <div class="ptd-row" id="ptd_rowDoorOpts" style="display:none;">\n            <select id="ptd_selDoorType" style="flex:1.25;">\n              <option value="Standard Door" selected>Standard Door</option>\n              <option value="Floor Spring Door">Floor Spring Door</option>\n              <option value="Top Hung Door">Top Hung Door</option>\n              <option value="27mm/40mm System Door">27mm/40mm System</option>\n            </select>\n            <select id="ptd_selDoorLeaf" style="flex:0.75;">\n              <option value="Single">Single</option>\n              <option value="Double" selected>Double</option>\n            </select>\n            <select id="ptd_selDoorDesign" style="flex:0.95;">\n              <option value="2part" selected>Glass + ACP</option>\n              <option value="full_glass">Full Glass</option>\n              <option value="full_acp">Full ACP</option>\n            </select>\n          </div>\n\n          <div class="ptd-acp-box" id="ptd_rowDoorHeight" style="display:none;">\n            <span id="ptd_lblDoorH" style="font-size:0.66rem; font-weight:800; color:#1e3a8a; min-width:74px;">Door H: 84 in</span>\n            <input type="range" id="ptd_rngDoorH" min="45" max="92" value="80" style="flex:1; min-width:64px; accent-color:#2563eb; display:none;">\n            <input type="number" id="ptd_inpDoorH" value="72" step="any" style="width:48px; padding:3px 4px; font-size:0.7rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff; display:none;">\n            <button type="button" class="ptd-btn flip" id="ptd_btnDoorSwing">⇄ Hinge: Left</button>\n            <button type="button" class="ptd-btn flip" id="ptd_btnDoorTopFix" style="background:#dbeafe; border-color:#60a5fa; color:#1e40af;">+ Top Fix</button>\n          </div>\n\n          <div class="ptd-acp-box" id="ptd_rowDoorAcpSize" style="display:none;">\n            <span id="ptd_lblDoorAcp" style="font-size:0.66rem; font-weight:800; color:#1e3a8a; min-width:82px;">Door ACP: 30 in</span>\n            <input type="range" id="ptd_rngDoorAcp" min="15" max="80" value="40" style="flex:1; accent-color:#2563eb;">\n            <input type="number" id="ptd_inpDoorAcp" value="30" step="any" style="width:50px; padding:3px 4px; font-size:0.7rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff;">\n          </div>\n\n          <div class="ptd-row" id="ptd_rowExhaustOpts" style="display:none;">\n            <label style="font-size:0.66rem; font-weight:800; color:#1e3a8a;">Fan Cutout:</label>\n            <select id="ptd_selFanSize" style="flex:1;">\n              <option value="8">8" × 8" Fan</option>\n              <option value="10">10" × 10" Fan</option>\n              <option value="12" selected>12" × 12" Fan</option>\n              <option value="14">14" × 14" Fan</option>\n              <option value="16">16" × 16" Fan</option>\n            </select>\n            <select id="ptd_selFanSurround" style="flex:1;">\n              <option value="glass" selected>Glass Surround</option>\n              <option value="acp">ACP Surround</option>\n            </select>\n          </div>\n\n          <div class="ptd-row" id="ptd_rowSlideOpts" style="display:none;">\n            <select id="ptd_selSlideSys" style="flex:1.4;">\n              <option value="18x40 System">18x40 System</option>\n              <option value="18x50 System" selected>18x50 System</option>\n              <option value="18x60 System">18x60 System</option>\n              <option value="25x50 System">25x50 System</option>\n              <option value="25x65 System">25x65 System</option>\n              <option value="Door Sliding Master">Door Sliding Master</option>\n            </select>\n            <select id="ptd_selSlideTrack" style="flex:1;">\n              <option value="2-Track" selected>2-Track</option>\n              <option value="3-Track">3-Track</option>\n              <option value="4-Track">4-Track</option>\n            </select>\n          </div>\n\n          <div class="ptd-row" id="ptd_rowRatio">\n            <span id="ptd_lblRatio" style="font-size:0.66rem; font-weight:800; color:#1e3a8a; min-width:48px;">Width:</span>\n            <input type="number" id="ptd_inpCellSize" value="40" step="any" style="width:52px; font-weight:800; border-color:#93c5fd; background:#eff6ff; color:#1e3a8a;">\n            <input type="range" id="ptd_rngRatio" min="8" max="92" value="33" style="flex:1; min-width:60px; accent-color:#2563eb;">\n            <button type="button" class="ptd-btn flip" id="ptd_btnEqualize">= Equal</button>\n          </div>\n        </div>\n      </div>\n\n      <div id="ptd_triModeControls" style="display:none;">\n        <div class="ptd-sub">\n          <div class="ptd-angle-banner" id="ptd_triAngleSummary"></div>\n          <div class="ptd-row">\n            <label style="font-size:0.66rem; font-weight:800; color:#1e3a8a;">Stair Door:</label>\n            <select id="ptd_selTriDoor" style="flex:1.15;">\n              <option value="none">None (Glass/Bars Only)</option>\n              <option value="single" selected>Single Door Inside ⊿</option>\n            </select>\n            <label style="font-size:0.66rem; font-weight:800;">Vert Bars:</label>\n            <select id="ptd_selTriVertBars" style="flex:0.85;">\n              <option value="0">0 (Single)</option>\n              <option value="1" selected>1 Bar</option>\n              <option value="2">2 Bars</option>\n              <option value="3">3 Bars</option>\n              <option value="4">4 Bars</option>\n            </select>\n          </div>\n          <div class="ptd-row">\n            <label style="font-size:0.66rem; font-weight:800;">Horiz Bars:</label>\n            <select id="ptd_selTriHorizBars" style="flex:0.9;">\n              <option value="0" selected>0 (None)</option>\n              <option value="1">1 Horiz Bar</option>\n              <option value="2">2 Horiz Bars</option>\n            </select>\n            <label style="font-size:0.66rem; font-weight:800;">Fill:</label>\n            <select id="ptd_selTriFill" style="flex:1;">\n              <option value="glass" selected>Fixed Glass</option>\n              <option value="acp">ACP Sheet</option>\n              <option value="jali">Mosquito Jali</option>\n            </select>\n          </div>\n          <div class="ptd-acp-box" id="ptd_rowTriDoorDims" style="display:none;">\n            <span style="font-size:0.65rem; font-weight:800; color:#1e3a8a;">Door W:</span>\n            <input type="number" id="ptd_inpTriDoorW" value="32" step="any" style="width:46px; padding:3px; font-size:0.68rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff;">\n            <span style="font-size:0.65rem; font-weight:800; color:#1e3a8a;">H:</span>\n            <input type="number" id="ptd_inpTriDoorH" value="66" step="any" style="width:46px; padding:3px; font-size:0.68rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff;">\n            <span style="font-size:0.65rem; font-weight:800; color:#1e3a8a;">ACP%:</span>\n            <input type="number" id="ptd_inpTriDoorAcp" value="40" min="15" max="80" style="width:42px; padding:3px; font-size:0.68rem; font-weight:800; border:1px solid #93c5fd; border-radius:6px; background:#fff;">\n          </div>\n        </div>\n      </div>\n\n      <div id="ptd_sunburstControls" style="display:none;">\n        <div class="ptd-sub">\n          <div class="ptd-angle-banner" id="ptd_sunAngleSummary"></div>\n          <div class="ptd-acp-box">\n            <span id="ptd_lblSunBars" style="font-size:0.67rem; font-weight:800; color:#1e3a8a; min-width:82px;">Radial Bars: 3</span>\n            <input type="range" id="ptd_rngSunBars" min="0" max="12" value="3" style="flex:1; accent-color:#2563eb;">\n            <select id="ptd_selSunBars" style="width:72px;">\n              <option value="0">0 (Open)</option><option value="1">1 Bar</option><option value="2">2 Bars</option>\n              <option value="3" selected>3 Bars</option><option value="4">4 Bars</option><option value="5">5 Bars</option>\n              <option value="6">6 Bars</option><option value="7">7 Bars</option><option value="8">8 Bars</option>\n              <option value="9">9 Bars</option><option value="10">10 Bars</option><option value="12">12 Bars</option>\n            </select>\n          </div>\n          <div class="ptd-row">\n            <label style="font-size:0.66rem; font-weight:800;">Center Hub:</label>\n            <select id="ptd_selSunHub" style="flex:1;">\n              <option value="0">Point Meet (0")</option>\n              <option value="3" selected>3" Center Ring</option>\n              <option value="4">4" Center Ring</option>\n              <option value="6">6" Center Ring</option>\n            </select>\n            <label style="font-size:0.66rem; font-weight:800;">Fill:</label>\n            <select id="ptd_selSunFill" style="flex:1;">\n              <option value="glass" selected>Fixed Glass</option>\n              <option value="acp">ACP Sheet</option>\n              <option value="jali">Mosquito Jali</option>\n            </select>\n          </div>\n        </div>\n      </div>\n    </div>\n\n    <!-- TAB 2: HEAD / TRIANGLE / SUNBURST -->\n    <div class="ptd-pane" id="ptd_pane-head">\n      <div class="ptd-icon-grid" id="ptd_shapeIconGrid">\n        <button type="button" class="ptd-icon-card" data-shape="l_top">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 H29 V13 H14 V20 H3 Z" fill="#e0f2fe"/><line x1="14" y1="3" x2="14" y2="20"/></svg>\n          <span>L-Top (Γ)</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="arch">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10 Q16 1 29 10 V20 H3 Z" fill="#e0f2fe"/><line x1="3" y1="10" x2="29" y2="10"/></svg>\n          <span>Round Arch</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="segment">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 L9 4 L23 4 L29 11 V20 H3 Z" fill="#e0f2fe"/><line x1="3" y1="11" x2="29" y2="11"/></svg>\n          <span>Seg Arch</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="gable">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 L16 2 L29 11 V20 H3 Z" fill="#e0f2fe"/><line x1="3" y1="11" x2="29" y2="11"/></svg>\n          <span>Peak Top</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="slant">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11 L29 3 V20 H3 Z" fill="#e0f2fe"/><line x1="3" y1="11" x2="29" y2="11"/></svg>\n          <span>Slant Top</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="tri_stair">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="3,19 29,19 29,3" fill="#e0f2fe"/><line x1="18" y1="10" x2="18" y2="19" stroke-dasharray="2 1"/></svg>\n          <span>Stair ⊿</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="tri_peak">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="3,19 16,3 29,19" fill="#e0f2fe"/><line x1="16" y1="3" x2="16" y2="19" stroke-dasharray="2 1"/></svg>\n          <span>Triangle △</span>\n        </button>\n        <button type="button" class="ptd-icon-card" data-shape="sunburst">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 19 A13 13 0 0 1 29 19 Z" fill="#e0f2fe"/><line x1="16" y1="19" x2="16" y2="6"/><line x1="16" y1="19" x2="7" y2="10"/><line x1="16" y1="19" x2="25" y2="10"/><circle cx="16" cy="19" r="2.2" fill="#2563eb"/></svg>\n          <span>Sunburst ☀</span>\n        </button>\n        <button type="button" class="ptd-icon-card active" data-shape="rect">\n          <svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="26" height="16" rx="1" fill="#e0f2fe"/></svg>\n          <span>Flat Rect</span>\n        </button>\n      </div>\n      <div class="ptd-sub" id="ptd_headParamPanel">\n        <div class="ptd-row" id="ptd_rowArchParams">\n          <label for="ptd_inpArchRise" id="ptd_lblRise" style="font-size:0.67rem; font-weight:800; color:#1e3a8a;">Rise:</label>\n          <input type="number" id="ptd_inpArchRise" value="24" step="any" style="width:54px;">\n          <label for="ptd_selArchSpokes" id="ptd_lblSpokes" style="font-size:0.67rem; font-weight:800;">Arch Bars:</label>\n          <select id="ptd_selArchSpokes" style="flex:1;">\n            <option value="0">0 (Open Glass)</option><option value="3">3 Radial Bars</option><option value="4">4 Radial Bars</option>\n            <option value="5">5 Radial Bars</option><option value="6" selected>6 Radial Bars</option><option value="8">8 Radial Bars</option>\n            <option value="10">10 Radial Bars</option><option value="12">12 Radial Bars</option>\n          </select>\n          <select id="ptd_selArchSegs" style="display:none;">\n            <option value="3">N=3</option><option value="4" selected>N=4</option><option value="5">N=5</option><option value="6">N=6</option><option value="8">N=8</option>\n          </select>\n        </div>\n        <div class="ptd-angle-banner" id="ptd_headAngleBanner" style="display:none;"></div>\n        <div id="ptd_headTriHint" style="display:none; font-size:0.66rem; font-weight:700; color:#1e3a8a;">\n          Tap <strong>⇄ Flip</strong> above to mirror Left/Right, or open <strong>Split &amp; Fill</strong> for Door, Radial Bars &amp; Straight Bars.\n        </div>\n      </div>\n    </div>\n\n    <!-- TAB 3: QUICK LAYOUTS -->\n    <div class="ptd-pane" id="ptd_pane-layouts">\n      <div class="ptd-icon-grid" id="ptd_presetGrid">\n        <button type="button" class="ptd-icon-card" data-preset="l_top_dw"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3 H29 V13 H14 V20 H3 Z" fill="#e0f2fe"/><line x1="14" y1="3" x2="14" y2="20"/></svg><span>L-Top D+W</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="t_type"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="26" height="16" rx="1" fill="#e0f2fe"/><line x1="3" y1="9" x2="29" y2="9"/><line x1="16" y1="9" x2="16" y2="19"/></svg><span>T-Type</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="arch_shop"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 9 Q16 1 29 9 V19 H3 Z" fill="#e0f2fe"/><line x1="3" y1="9" x2="29" y2="9"/><line x1="11" y1="9" x2="11" y2="19"/><line x1="21" y1="9" x2="21" y2="19"/></svg><span>Arch Shop</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="stair_door"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="3,19 29,19 29,3" fill="#e0f2fe"/><rect x="19" y="9" width="8" height="10" fill="#cbd5e1"/></svg><span>Stair+Door</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="stair_glass"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="3,19 29,19 29,3" fill="#e0f2fe"/></svg><span>Stair Glass</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="stair_bars"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="3,19 29,19 29,3" fill="#e0f2fe"/><line x1="12" y1="13.5" x2="12" y2="19"/><line x1="20" y1="8.5" x2="20" y2="19"/></svg><span>Stair+Bars</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="sunburst"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 19 A13 13 0 0 1 29 19 Z" fill="#e0f2fe"/><line x1="16" y1="19" x2="16" y2="6"/><line x1="16" y1="19" x2="7" y2="10"/><line x1="16" y1="19" x2="25" y2="10"/><circle cx="16" cy="19" r="2.2" fill="#2563eb"/></svg><span>Sunburst ☀</span></button>\n        <button type="button" class="ptd-icon-card" data-preset="rect"><svg viewBox="0 0 32 22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="26" height="14" rx="1" fill="#e0f2fe"/></svg><span>Rectangle</span></button>\n      </div>\n    </div>\n\n    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:4px;">\n      <button type="button" id="ptd_btnCalcCuts" style="border:none; border-radius:9px; padding:9px 8px; font-size:0.74rem; font-weight:900; background:#0f172a; color:#fff; cursor:pointer;">Cut List &amp; Angles</button>\n      <button type="button" id="ptd_btnReset" style="border:none; border-radius:9px; padding:9px 8px; font-size:0.74rem; font-weight:900; background:#2563eb; color:#fff; cursor:pointer;">Reset Layout</button>\n    </div>\n  </div>\n</div>\n\n<!-- Cutting & Angle Modal -->\n<div class="ptd-modal" id="ptd_cutModal">\n  <div class="ptd-modal-sheet">\n    <div class="ptd-modal-hdr">\n      <div style="font-size:0.86rem; font-weight:900; color:#0f172a;">Cutting, Angles &amp; Material Sheet</div>\n      <div style="display:flex; gap:5px;">\n        <button type="button" class="ptd-pill green" id="ptd_btnPrintSheet">Print / PDF</button>\n        <button type="button" class="ptd-pill" id="ptd_btnCloseModal">Close</button>\n      </div>\n    </div>\n    <div class="ptd-modal-body" id="ptd_cutModalBody"></div>\n  </div>\n</div>\n\n<!-- High-Zoom Full-Screen Inspection Modal -->\n<div class="ptd-modal" id="ptd_zoomModal">\n  <div class="ptd-modal-sheet" style="max-width:98vw; max-height:95vh;">\n    <div class="ptd-modal-hdr">\n      <div style="font-size:0.82rem; font-weight:900; color:#0f172a;">High Zoom View (<span id="ptd_zoomPct">160%</span>)</div>\n      <div style="display:flex; gap:5px;">\n        <button type="button" class="ptd-pill" id="ptd_zOut">−</button>\n        <button type="button" class="ptd-pill" id="ptd_zReset">100%</button>\n        <button type="button" class="ptd-pill" id="ptd_zIn">+</button>\n        <button type="button" class="ptd-pill green" id="ptd_zClose">Close</button>\n      </div>\n    </div>\n    <div class="ptd-modal-body" id="ptd_zoomBody" style="background:#ffffff; padding:6px;"></div>\n  </div>\n</div>\n\n<div class="ptd-toast" id="ptd_toast"></div>\n';

    // Default to 3 equal bays (matching 120 x 96 default form)
    state.totalW = parseFloat((document.getElementById("pt_w") || {}).value) || 120;
    state.totalH = parseFloat((document.getElementById("pt_h") || {}).value) || 96;
    state.topShape = "rect";
    const b1 = makeLeaf("glass"), b2 = makeLeaf("glass"), b3 = makeLeaf("glass");
    state.root = { id: nextId(), kind: "split", dir: "v", ratio: 1 / 3, a: b1, b: { id: nextId(), kind: "split", dir: "v", ratio: 0.5, a: b2, b: b3 } };
    state.selectedId = b1.id;

    bindEvents();

    // Wire Zoom & High-Zoom controls
    const btnZ = document.getElementById("ptd_btnZoom");
    if (btnZ) {
      btnZ.addEventListener("click", () => {
        zoomLevel = zoomLevel < 1.4 ? 1.5 : zoomLevel < 1.9 ? 2.0 : zoomLevel < 2.4 ? 2.5 : 1.0;
        applyInlineZoom();
        showToast("Zoom: " + Math.round(zoomLevel * 100) + "%");
      });
    }
    const btnHZ = document.getElementById("ptd_btnHighZoom");
    if (btnHZ) btnHZ.addEventListener("click", openHighZoomModal);
    const zIn = document.getElementById("ptd_zIn"), zOut = document.getElementById("ptd_zOut"), zRst = document.getElementById("ptd_zReset"), zCls = document.getElementById("ptd_zClose");
    function setModalZ(val) {
      modalZoom = Math.max(1.0, Math.min(3.5, val));
      const inner = document.getElementById("ptd_zoomInner");
      if (inner) inner.style.width = Math.round(modalZoom * 100) + "%";
      document.getElementById("ptd_zoomPct").textContent = Math.round(modalZoom * 100) + "%";
    }
    if (zIn) zIn.addEventListener("click", () => setModalZ(modalZoom + 0.4));
    if (zOut) zOut.addEventListener("click", () => setModalZ(modalZoom - 0.4));
    if (zRst) zRst.addEventListener("click", () => setModalZ(1.0));
    if (zCls) zCls.addEventListener("click", () => document.getElementById("ptd_zoomModal").classList.remove("open"));

    // Live sync with Smart Worker Pro's existing Alu Color, Custom Color, Glass Type, H, W, Unit!
    ["pt_h", "pt_w", "pt_unit", "pt_alu_color", "pt_alu_custom_color", "pt_g_type", "pt_g_thick", "pt_alu_thick"].forEach((fid) => {
      const el = document.getElementById(fid);
      if (el) {
        el.addEventListener("change", syncFromAppForm);
        el.addEventListener("input", syncFromAppForm);
      }
    });

    // Hook global renderPtCadDesigner & renderLiveColorGlassPreview('pt')
    window.renderPtCadDesigner = function () { syncFromAppForm(); };
    if (typeof window.renderLiveColorGlassPreview === "function" && !window._ptdWrappedLivePrev) {
      const origLive = window.renderLiveColorGlassPreview;
      window._ptdWrappedLivePrev = true;
      window.renderLiveColorGlassPreview = function (prefix) {
        try { origLive.apply(this, arguments); } catch (e) {}
        if (prefix === "pt") syncFromAppForm();
      };
    }

    syncFromAppForm();
  }

  window.PtDesignerPro = { mount: mountPtDesignerPro, sync: syncFromAppForm };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountPtDesignerPro);
  } else {
    mountPtDesignerPro();
  }

})();
