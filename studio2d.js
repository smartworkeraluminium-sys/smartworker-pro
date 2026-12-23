// =========================================================================
// SMART WORKER PRO v172 - MODULE 6: studio2d.js
// Unified 2D Design Studio (sw2d*)
// =========================================================================

// =========================================================================
// v170 UNIFIED 2D DESIGN STUDIO ENGINE (Brand-Free • 3 Locked Categories)
// Multi-Unit Join / Stack • Recursive Splits • Mullion & Unit Alignment •
// Arches / Segmented Arches / Circles / Slopes • Direct Dimension Editing •
// "+ Add Design" Drawer • Formula-Connected Material List • Brand-Free PDF
// =========================================================================
(function () {
  var _nextNodeId = 100;
  function genId() { _nextNodeId += 1; return _nextNodeId; }

  // Strictly Locked 3-Category Catalog (ZERO Cross-Category Mixing)
  var CAT_CONFIG = {
    partition: {
      name: 'Partition Studio',
      lockText: 'Locked: Partition Studio (Standard Doors + Sliding • No Euro Doors)',
      cutRule: '90° Straight Cut',
      defaultColor: 'Anodized Silver',
      profiles: [
        { id: 'PT_25_1840', label: '2.5"×1.5" Tube + 18×40 Sliding (90°)', tubeFaceIn: 1.5, slideSys: '18x40', hMinusIn: 1.625, w2ModIn: -6.0, w3ModIn: -8.0, ghMinusIn: 2.75, gwModIn: 0.625 },
        { id: 'PT_25_1850', label: '2.5"×1.5" Tube + 18×50 Sliding (90°)', tubeFaceIn: 1.5, slideSys: '18x50', hMinusIn: 1.75,  w2ModIn: -7.0, w3ModIn: -9.5, ghMinusIn: 3.0,  gwModIn: 0.75 },
        { id: 'PT_20_1840', label: '2"×1" Light Tube + 18×40 Sliding (90°)', tubeFaceIn: 1.0, slideSys: '18x40', hMinusIn: 1.625, w2ModIn: -6.0, w3ModIn: -8.0, ghMinusIn: 2.75, gwModIn: 0.625 },
        { id: 'PT_30_2550', label: '3"×1.5" Heavy Tube + 25×50 Sliding (90°)', tubeFaceIn: 1.5, slideSys: '25x50', hMinusIn: 1.125, w2ModIn: -7.5, w3ModIn: -9.25, ghMinusIn: 4.125, gwModIn: 0.75 },
        { id: 'PT_40_2550', label: '4"×1.75" Jumbo Tube + 25×50 Sliding (90°)', tubeFaceIn: 1.75, slideSys: '25x50', hMinusIn: 1.125, w2ModIn: -7.5, w3ModIn: -9.25, ghMinusIn: 4.125, gwModIn: 0.75 }
      ],
      blocks: [
        { type: 'PT_FIX_GLASS', label: 'Fixed Glass', desc: 'Partition clear/tinted glass', badge: 'FIX GLASS', kind: 'glass' },
        { type: 'PT_ACP',       label: 'ACP Board', desc: '4×8 ACP composite panel', badge: 'ACP BOARD', kind: 'acp' },
        { type: 'PT_JALI',      label: 'Jali / Mesh', desc: 'Mosquito / SS Jali panel', badge: 'JALI MESH', kind: 'jali' },
        { type: 'PT_SLIDE_2T',  label: '2T Sliding Window', desc: '2-Track 2-Shutter sliding', badge: '2T SLIDE', kind: 'slide', tracks: 2 },
        { type: 'PT_SLIDE_3T',  label: '3T Sliding + Jali', desc: '3-Track 2-Glass + 1-Jali', badge: '3T+JALI', kind: 'slide', tracks: 3 },
        { type: 'PT_DOOR_1',    label: 'Single Std Door', desc: '90° Standard single door', badge: 'STD DOOR', kind: 'door', leaves: 1 },
        { type: 'PT_DOOR_2',    label: 'Double Std Door', desc: '90° Standard double door', badge: 'DBL DOOR', kind: 'door', leaves: 2 },
        { type: 'PT_DOOR_FS',   label: 'Floor Spring Door', desc: 'Heavy pivot / floor spring', badge: 'F-SPRING', kind: 'door', leaves: 1 },
        { type: 'PT_DOOR_TH',   label: 'Top Hung Door', desc: 'Top sliding track door', badge: 'TOP HUNG', kind: 'door', leaves: 1 },
        { type: 'PT_HALF_WALL', label: 'Half Wall (Minus)', desc: 'Brick wall deduction area', badge: 'WALL (-)', kind: 'wall' }
      ]
    },
    euro: {
      name: 'Euro Series Studio',
      lockText: 'Locked: Euro Series Only (Euro / Domal Sliding, Casement & Euro Doors)',
      cutRule: '45° Miter / Euro Groove',
      defaultColor: 'Powder Coated Black',
      profiles: [
        { id: 'EURO_DOMAL_STD',    label: 'Euro / Domal 27×65 (Standard Heavy)', mode: 'domal_std', outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 115, fixGlass: 7 },
        { id: 'EURO_DOMAL_THIN',   label: 'Euro / Domal Market Thin (H -2 3/8")', mode: 'domal_thin', outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 115, fixGlass: 7 },
        { id: 'EURO_DOMAL_CUSTOM', label: 'Euro / Domal Custom Saved Preset', mode: 'domal_custom', outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 115, fixGlass: 7 },
        { id: 'EURO_40',           label: 'Euro 40 Casement Series (B=24.8mm)', mode: 'casement', outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 115, fixGlass: 7 },
        { id: 'EURO_42',           label: 'Euro 42 Casement Series (B=27.0mm)', mode: 'casement', outerB: 27.0, mullionB: 27.0, overlap: 16, zGlass: 101, fixGlass: 7 },
        { id: 'EURO_45',           label: 'Euro 45 Casement Series (B=28.0mm)', mode: 'casement', outerB: 28.0, mullionB: 28.0, overlap: 16, zGlass: 115, fixGlass: 7 },
        { id: 'EURO_50',           label: 'Euro 50 Casement Series (B=24.6mm)', mode: 'casement', outerB: 24.6, mullionB: 24.6, overlap: 16, zGlass: 109, fixGlass: 7 }
      ],
      blocks: [
        { type: 'EU_FIX_GLASS',  label: 'Euro Fixed Glass', desc: 'Fixed Euro glazing (-7mm)', badge: 'EURO FIX', kind: 'glass' },
        { type: 'EU_SLIDE_2T',   label: 'Euro 2T Sliding', desc: '2-Track 2-Sash Euro/Domal', badge: 'EU 2T', kind: 'slide', tracks: 2 },
        { type: 'EU_SLIDE_3T',   label: 'Euro 3T + Jali', desc: '3-Track 2-Glass + 1-Jali', badge: 'EU 3T+J', kind: 'slide', tracks: 3 },
        { type: 'EU_SLIDE_4T',   label: 'Euro 4T Sliding', desc: '4-Track 4-Sash / Center Open', badge: 'EU 4T', kind: 'slide', tracks: 4 },
        { type: 'EU_OPEN_L',     label: 'Euro Open Left', desc: 'Left-hinged Euro Z-sash', badge: 'OPEN L', kind: 'casement', swing: 'L' },
        { type: 'EU_OPEN_R',     label: 'Euro Open Right', desc: 'Right-hinged Euro Z-sash', badge: 'OPEN R', kind: 'casement', swing: 'R' },
        { type: 'EU_FRENCH',     label: 'Euro French Double', desc: 'Flying mullion (4mm gap)', badge: 'FRENCH', kind: 'casement', swing: 'F' },
        { type: 'EU_TOP_HUNG',   label: 'Euro Top Hung', desc: 'Awning / top-hung vent', badge: 'TOP HUNG', kind: 'casement', swing: 'T' },
        { type: 'EU_DOOR_1',     label: 'Euro Single Door', desc: 'Heavy Euro system door', badge: 'EU DOOR', kind: 'door', leaves: 1 },
        { type: 'EU_DOOR_2',     label: 'Euro Double Door', desc: 'Heavy Euro double door', badge: 'EU DBL', kind: 'door', leaves: 2 },
        { type: 'EU_JALI',       label: 'Euro Jali Sash', desc: 'Mosquito net Euro shutter', badge: 'EU JALI', kind: 'jali' }
      ]
    },
    upvc: {
      name: 'uPVC Series Studio',
      lockText: 'Locked: uPVC Sections Only (+5/+6mm Welding & GI Steel)',
      cutRule: '45° Welded + GI Steel',
      defaultColor: 'uPVC Classic White',
      profiles: [
        { id: 'UPVC_60_CASE', label: 'uPVC 60mm Casement (B=35, Weld +6mm)', outerB: 35, mullionB: 35, frameF: 50, sashS: 78, beadH: 18, overlap: 16, weld: 6, fixGlass: 7, giMinus: 120 },
        { id: 'UPVC_70_CASE', label: 'uPVC 70mm Premium (B=40, Weld +6mm)', outerB: 40, mullionB: 40, frameF: 52, sashS: 80, beadH: 19, overlap: 16, weld: 6, fixGlass: 7, giMinus: 120 },
        { id: 'UPVC_80_25T',  label: 'uPVC 80mm 2.5T Sliding (F=50, S=66, +6mm)', outerB: 35, mullionB: 35, frameF: 50, sashS: 66, beadH: 16, overlap: 16, weld: 6, fixGlass: 7, giMinus: 120 },
        { id: 'UPVC_92_2T',   label: 'uPVC 92mm 2T Sliding (F=50, S=59, +5mm)', outerB: 35, mullionB: 35, frameF: 50, sashS: 59, beadH: 16, overlap: 16, weld: 5, fixGlass: 7, giMinus: 120 },
        { id: 'UPVC_99_3T',   label: 'uPVC 99mm 3T Sliding (F=50, S=66, +6mm)', outerB: 35, mullionB: 35, frameF: 50, sashS: 66, beadH: 16, overlap: 16, weld: 6, fixGlass: 7, giMinus: 120 },
        { id: 'UPVC_112_3T',  label: 'uPVC 112mm Heavy 3T (F=52, S=86, +6mm)', outerB: 40, mullionB: 40, frameF: 52, sashS: 86, beadH: 19, overlap: 16, weld: 6, fixGlass: 7, giMinus: 120 }
      ],
      blocks: [
        { type: 'UP_FIX_GLASS', label: 'uPVC Fixed Glass', desc: 'Welded fixed glass (-7mm)', badge: 'uPVC FIX', kind: 'glass' },
        { type: 'UP_SLIDE_2T',  label: 'uPVC 2T Sliding', desc: '2-Track 2-Glass + GI steel', badge: 'uPVC 2T', kind: 'slide', tracks: 2 },
        { type: 'UP_SLIDE_25T', label: 'uPVC 2.5T + Jali', desc: '2.5-Track 2-Glass + 1-Jali', badge: 'uPVC 2.5T', kind: 'slide', tracks: 3 },
        { type: 'UP_SLIDE_3T',  label: 'uPVC 3T + Jali', desc: '3-Track 2-Glass + 1-Jali', badge: 'uPVC 3T', kind: 'slide', tracks: 3 },
        { type: 'UP_CASE_L',    label: 'uPVC Open Left', desc: 'Left-hinged uPVC sash', badge: 'OPEN L', kind: 'casement', swing: 'L' },
        { type: 'UP_CASE_R',    label: 'uPVC Open Right', desc: 'Right-hinged uPVC sash', badge: 'OPEN R', kind: 'casement', swing: 'R' },
        { type: 'UP_TILT_TURN', label: 'uPVC Tilt & Turn', desc: 'Dual tilt + inward turn', badge: 'TILT/TURN', kind: 'casement', swing: 'TT' },
        { type: 'UP_FRENCH',    label: 'uPVC French Window', desc: 'Double sash flying mullion', badge: 'FRENCH', kind: 'casement', swing: 'F' },
        { type: 'UP_DOOR_1',    label: 'uPVC Single Door', desc: '98mm door sash + GI', badge: 'uPVC DOOR', kind: 'door', leaves: 1 },
        { type: 'UP_DOOR_2',    label: 'uPVC Double Door', desc: 'French double door + GI', badge: 'uPVC DBL', kind: 'door', leaves: 2 },
        { type: 'UP_VENT',      label: 'uPVC Ventilator', desc: 'Top-hung exhaust / vent', badge: 'VENT', kind: 'casement', swing: 'T' },
        { type: 'UP_ACP',       label: 'uPVC / ACP Panel', desc: 'Solid insulated panel', badge: 'uPVC PANEL', kind: 'acp' }
      ]
    }
  };

  var SHAPES_LIST = [
    { id: 'rect',       label: 'Rectangle', desc: 'Standard 4-corner frame' },
    { id: 'arch',       label: 'Smooth Arch', desc: 'Curved semicircular top' },
    { id: 'seg_arch',   label: 'Segmented Arch', desc: '4 / 5 / 7 / 9 straight segments' },
    { id: 'seg_circle', label: 'Segmented Circle', desc: '6 / 8 / 9 / 12 polygon circle' },
    { id: 'slope_l',    label: 'Slope Top (Left)', desc: 'Angled roof slope left' },
    { id: 'slope_r',    label: 'Slope Top (Right)', desc: 'Angled roof slope right' },
    { id: 'gable',      label: 'Gable / Peak Top', desc: 'Triangle peak top frame' }
  ];

  // State Management
  var state = {
    category: 'partition',
    unit: 'mm',
    profileId: 'PT_25_1840',
    units: [],
    selUnitIdx: 0,
    selNodeId: 0,
    history: [],
    matOpen: false
  };

  function makeDefaultUnits(cat) {
    if (cat === 'partition') {
      var u1a = genId(), u1b = genId(), u1c = genId(), u1r = genId(), u1s = genId();
      var u2a = genId(), u2b = genId(), u2r = genId();
      return [
        {
          id: genId(), name: 'Partition + Window', wMm: 1800, hMm: 2400, align: 'bottom', customOffsetMm: 0,
          shape: 'rect', segments: 6, archRiseMm: 350,
          tree: {
            id: u1r, kind: 'SPLIT', dir: 'H', ratio: 0.20,
            a: { id: u1a, kind: 'LEAF', type: 'PT_FIX_GLASS' },
            b: {
              id: u1s, kind: 'SPLIT', dir: 'H', ratio: 0.62,
              a: { id: u1b, kind: 'LEAF', type: 'PT_SLIDE_2T' },
              b: { id: u1c, kind: 'LEAF', type: 'PT_ACP' }
            }
          }
        },
        {
          id: genId(), name: 'Door Unit', wMm: 950, hMm: 2400, align: 'bottom', customOffsetMm: 0,
          shape: 'rect', segments: 6, archRiseMm: 350,
          tree: {
            id: u2r, kind: 'SPLIT', dir: 'H', ratio: 0.16,
            a: { id: u2a, kind: 'LEAF', type: 'PT_FIX_GLASS' },
            b: { id: u2b, kind: 'LEAF', type: 'PT_DOOR_1' }
          }
        }
      ];
    } else if (cat === 'euro') {
      var e1a = genId(), e1b = genId(), e1r = genId();
      var e2a = genId();
      return [
        {
          id: genId(), name: 'Euro Window', wMm: 1500, hMm: 1500, align: 'middle', customOffsetMm: 0,
          shape: 'rect', segments: 5, archRiseMm: 350,
          tree: {
            id: e1r, kind: 'SPLIT', dir: 'V', ratio: 0.5,
            a: { id: e1a, kind: 'LEAF', type: 'EU_OPEN_L' },
            b: { id: e1b, kind: 'LEAF', type: 'EU_SLIDE_2T' }
          }
        },
        {
          id: genId(), name: 'Euro Door', wMm: 950, hMm: 2100, align: 'bottom', customOffsetMm: 0,
          shape: 'rect', segments: 5, archRiseMm: 350,
          tree: { id: e2a, kind: 'LEAF', type: 'EU_DOOR_1' }
        }
      ];
    } else {
      var p1a = genId(), p1b = genId(), p1r = genId();
      var p2a = genId();
      return [
        {
          id: genId(), name: 'uPVC Window', wMm: 1500, hMm: 1400, align: 'middle', customOffsetMm: 0,
          shape: 'rect', segments: 6, archRiseMm: 350,
          tree: {
            id: p1r, kind: 'SPLIT', dir: 'V', ratio: 0.5,
            a: { id: p1a, kind: 'LEAF', type: 'UP_CASE_L' },
            b: { id: p1b, kind: 'LEAF', type: 'UP_SLIDE_25T' }
          }
        },
        {
          id: genId(), name: 'uPVC Door', wMm: 920, hMm: 2100, align: 'bottom', customOffsetMm: 0,
          shape: 'rect', segments: 6, archRiseMm: 350,
          tree: { id: p2a, kind: 'LEAF', type: 'UP_DOOR_1' }
        }
      ];
    }
  }

  function firstLeaf(node) {
    if (!node) return null;
    if (node.kind === 'LEAF') return node;
    return firstLeaf(node.a) || firstLeaf(node.b);
  }

  function findNode(node, id, parent, branch) {
    if (!node) return null;
    if (node.id === id) return { node: node, parent: parent, branch: branch };
    if (node.kind === 'SPLIT') {
      return findNode(node.a, id, node, 'a') || findNode(node.b, id, node, 'b');
    }
    return null;
  }

  function getBlockDef(type) {
    var cfg = CAT_CONFIG[state.category];
    if (!cfg) return { type: type, label: type, badge: type, kind: 'glass' };
    for (var i = 0; i < cfg.blocks.length; i++) {
      if (cfg.blocks[i].type === type) return cfg.blocks[i];
    }
    return cfg.blocks[0];
  }

  function getActiveProfile() {
    var cfg = CAT_CONFIG[state.category];
    for (var i = 0; i < cfg.profiles.length; i++) {
      if (cfg.profiles[i].id === state.profileId) return cfg.profiles[i];
    }
    return cfg.profiles[0];
  }

  function saveUndo() {
    state.history.push(JSON.stringify({
      category: state.category,
      profileId: state.profileId,
      units: state.units,
      selUnitIdx: state.selUnitIdx,
      selNodeId: state.selNodeId
    }));
    if (state.history.length > 25) state.history.shift();
  }

  function fmtDim(mmVal) {
    var v = Math.max(0, Number(mmVal) || 0);
    if (state.unit === 'in') {
      var inch = v / 25.4;
      return (typeof toFractionInch === 'function') ? toFractionInch(inch) : (inch.toFixed(1) + '"');
    }
    return Math.round(v) + ' mm';
  }

  function parseUserDimToMm(raw) {
    var val = (typeof safeEval === 'function') ? safeEval(raw) : parseFloat(raw);
    if (!val || val <= 0) return 0;
    return state.unit === 'in' ? (val * 25.4) : val;
  }

  function formatInputVal(mmVal) {
    if (state.unit === 'in') {
      return Number((mmVal / 25.4).toFixed(2));
    }
    return Math.round(mmVal);
  }

  // Compute bounding geometry of all joined units (in mm, Y=0 is top of tallest unit)
  function computeAssemblyLayout() {
    var maxH = 0;
    state.units.forEach(function (u) { if (u.hMm > maxH) maxH = u.hMm; });
    if (maxH <= 0) maxH = 2100;

    var curX = 0;
    var laidUnits = state.units.map(function (u, uIdx) {
      var yTop = 0;
      if (u.align === 'top') yTop = 0;
      else if (u.align === 'middle') yTop = (maxH - u.hMm) / 2;
      else if (u.align === 'custom') {
        var offFromBot = Math.max(0, Math.min(maxH - u.hMm, Number(u.customOffsetMm) || 0));
        yTop = (maxH - u.hMm) - offFromBot;
      } else {
        yTop = maxH - u.hMm; // bottom (floor aligned)
      }

      var leaves = [];
      var splits = [];
      function walk(node, rx, ry, rw, rh) {
        if (!node) return;
        if (node.kind === 'LEAF') {
          leaves.push({ id: node.id, node: node, uIdx: uIdx, x: rx, y: ry, w: rw, h: rh, type: node.type });
          return;
        }
        var r = Math.min(0.88, Math.max(0.12, Number(node.ratio) || 0.5));
        if (node.dir === 'V') {
          var wA = rw * r;
          splits.push({ id: node.id, node: node, uIdx: uIdx, dir: 'V', x: rx + wA, y: ry, len: rh });
          walk(node.a, rx, ry, wA, rh);
          walk(node.b, rx + wA, ry, rw - wA, rh);
        } else {
          var hA = rh * r;
          splits.push({ id: node.id, node: node, uIdx: uIdx, dir: 'H', x: rx, y: ry + hA, len: rw });
          walk(node.a, rx, ry, rw, hA);
          walk(node.b, rx, ry + hA, rw, rh - hA);
        }
      }
      walk(u.tree, curX, yTop, u.wMm, u.hMm);
      var res = { unit: u, uIdx: uIdx, x: curX, y: yTop, w: u.wMm, h: u.hMm, leaves: leaves, splits: splits };
      curX += u.wMm;
      return res;
    });

    return { totalW: curX, totalH: maxH, units: laidUnits };
  }

  // Generate SVG path for outer frame shapes (Rect, Smooth Arch, Segmented Arch, Segmented Circle, Slopes, Gable)
  function buildUnitClipPath(u, sx, sy, sw, sh) {
    var rise = Math.min(sh * 0.45, Math.max(18, ((u.archRiseMm || 350) / Math.max(1, u.hMm)) * sh));
    if (u.shape === 'arch') {
      return 'M ' + sx + ',' + (sy + sh) + ' L ' + sx + ',' + (sy + rise) +
             ' Q ' + (sx + sw / 2) + ',' + (sy - rise * 0.45) + ' ' + (sx + sw) + ',' + (sy + rise) +
             ' L ' + (sx + sw) + ',' + (sy + sh) + ' Z';
    }
    if (u.shape === 'seg_arch') {
      var n = Math.max(3, Math.min(12, parseInt(u.segments, 10) || 5));
      var cx = sx + sw / 2, rx = sw / 2, ry = rise;
      var pts = ['M ' + sx + ',' + (sy + sh), 'L ' + sx + ',' + (sy + rise)];
      for (var i = 1; i <= n; i++) {
        var ang = Math.PI - (Math.PI * i / n);
        var px = cx + rx * Math.cos(ang);
        var py = (sy + rise) - ry * Math.sin(ang);
        pts.push('L ' + px.toFixed(1) + ',' + py.toFixed(1));
      }
      pts.push('L ' + (sx + sw) + ',' + (sy + sh), 'Z');
      return pts.join(' ');
    }
    if (u.shape === 'seg_circle') {
      var nc = Math.max(6, Math.min(16, parseInt(u.segments, 10) || 8));
      var ccx = sx + sw / 2, ccy = sy + sh / 2, crx = sw / 2, cry = sh / 2;
      var cpts = [];
      for (var j = 0; j < nc; j++) {
        var a2 = (Math.PI * 2 * j / nc) - Math.PI / 2;
        var p2x = ccx + crx * Math.cos(a2);
        var p2y = ccy + cry * Math.sin(a2);
        cpts.push((j === 0 ? 'M ' : 'L ') + p2x.toFixed(1) + ',' + p2y.toFixed(1));
      }
      cpts.push('Z');
      return cpts.join(' ');
    }
    if (u.shape === 'slope_l') {
      return 'M ' + sx + ',' + (sy + sh) + ' L ' + sx + ',' + (sy + rise) + ' L ' + (sx + sw) + ',' + sy + ' L ' + (sx + sw) + ',' + (sy + sh) + ' Z';
    }
    if (u.shape === 'slope_r') {
      return 'M ' + sx + ',' + (sy + sh) + ' L ' + sx + ',' + sy + ' L ' + (sx + sw) + ',' + (sy + rise) + ' L ' + (sx + sw) + ',' + (sy + sh) + ' Z';
    }
    if (u.shape === 'gable') {
      return 'M ' + sx + ',' + (sy + sh) + ' L ' + sx + ',' + (sy + rise) + ' L ' + (sx + sw / 2) + ',' + sy + ' L ' + (sx + sw) + ',' + (sy + rise) + ' L ' + (sx + sw) + ',' + (sy + sh) + ' Z';
    }
    return 'M ' + sx + ',' + sy + ' L ' + (sx + sw) + ',' + sy + ' L ' + (sx + sw) + ',' + (sy + sh) + ' L ' + sx + ',' + (sy + sh) + ' Z';
  }

  function getFrameStyleColors() {
    var c = (document.getElementById('sw2d_color_select') ? document.getElementById('sw2d_color_select').value : 'Powder Coated Black').toLowerCase();
    if (c.indexOf('white') !== -1) return { fill: '#f8fafc', stroke: '#475569' };
    if (c.indexOf('silver') !== -1) return { fill: '#cbd5e1', stroke: '#475569' };
    if (c.indexOf('champagne') !== -1) return { fill: '#d6c7a1', stroke: '#6b532e' };
    if (c.indexOf('teak') !== -1 || c.indexOf('oak') !== -1) return { fill: '#9a5a2c', stroke: '#4a250c' };
    if (c.indexOf('brown') !== -1) return { fill: '#5c3317', stroke: '#2c1506' };
    if (c.indexOf('grey') !== -1 || c.indexOf('anthracite') !== -1) return { fill: '#475569', stroke: '#0f172a' };
    return { fill: '#1e293b', stroke: '#020617' };
  }

  function getGlassFillColor() {
    var g = (document.getElementById('sw2d_glass_select') ? document.getElementById('sw2d_glass_select').value : '5 mm Clear').toLowerCase();
    if (g.indexOf('black') !== -1) return '#64748b';
    if (g.indexOf('blue') !== -1) return '#7dd3fc';
    if (g.indexOf('one way') !== -1) return '#93c5fd';
    if (g.indexOf('frosted') !== -1) return '#e2e8f0';
    return '#bae6fd';
  }

  // Render crisp interactive 2D SVG Blueprint (Used both on-screen & inside PDF export!)
  function buildStudioSvg(forPdf) {
    var layout = computeAssemblyLayout();
    var vbW = 360, vbH = 260;
    var padL = 42, padR = 20, padT = 32, padB = 34;
    var drawW = vbW - padL - padR;
    var drawH = vbH - padT - padB;
    var scale = Math.min(drawW / Math.max(1, layout.totalW), drawH / Math.max(1, layout.totalH));
    var usedW = layout.totalW * scale;
    var usedH = layout.totalH * scale;
    var ox = padL + (drawW - usedW) / 2;
    var oy = padT + (drawH - usedH) / 2;

    var fCol = getFrameStyleColors();
    var gFill = getGlassFillColor();

    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + vbW + ' ' + vbH + '" width="' + (forPdf ? 900 : '100%') + '" ' + (forPdf ? ('height="' + Math.round(900 * vbH / vbW) + '"') : '') + ' style="background:#ffffff; border-radius:8px;">';
    svg += '<defs>';
    svg += '<pattern id="sw2dGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M 12 0 L 0 0 0 12" fill="none" stroke="#f1f5f9" stroke-width="0.7"/></pattern>';
    svg += '<pattern id="sw2dJali" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ecfdf5"/><path d="M0 0L6 6M6 0L0 6" stroke="#059669" stroke-width="0.7"/></pattern>';
    svg += '<pattern id="sw2dBrick" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#e7e5e4"/><path d="M0 3H10M5 0V3M0 3V6M10 3V6" stroke="#a8a29e" stroke-width="0.6"/></pattern>';
    layout.units.forEach(function (lu) {
      var ux = ox + lu.x * scale, uy = oy + lu.y * scale, uw = lu.w * scale, uh = lu.h * scale;
      svg += '<clipPath id="sw2dClip_' + lu.unit.id + '"><path d="' + buildUnitClipPath(lu.unit, ux, uy, uw, uh) + '"/></clipPath>';
    });
    svg += '</defs>';
    svg += '<rect x="0" y="0" width="' + vbW + '" height="' + vbH + '" fill="url(#sw2dGrid)"/>';

    // Top Overall Width Dimension Line (Clickable!)
    var topY = oy - 14;
    svg += '<line x1="' + ox + '" y1="' + topY + '" x2="' + (ox + usedW) + '" y2="' + topY + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<line x1="' + ox + '" y1="' + (topY - 4) + '" x2="' + ox + '" y2="' + (topY + 4) + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<line x1="' + (ox + usedW) + '" y1="' + (topY - 4) + '" x2="' + (ox + usedW) + '" y2="' + (topY + 4) + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<g ' + (forPdf ? '' : 'onclick="sw2dEditOverallDim(\'W\')" style="cursor:pointer;"') + '>';
    svg += '<rect x="' + (ox + usedW / 2 - 36) + '" y="' + (topY - 8) + '" width="72" height="14" rx="4" fill="#eff6ff" stroke="#38bdf8" stroke-width="0.9"/>';
    svg += '<text x="' + (ox + usedW / 2) + '" y="' + (topY + 2) + '" font-size="7.5" font-weight="800" fill="#0369a1" text-anchor="middle">W: ' + fmtDim(layout.totalW) + '</text>';
    svg += '</g>';

    // Left Overall Height Dimension Line (Clickable!)
    var leftX = ox - 16;
    svg += '<line x1="' + leftX + '" y1="' + oy + '" x2="' + leftX + '" y2="' + (oy + usedH) + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<line x1="' + (leftX - 4) + '" y1="' + oy + '" x2="' + (leftX + 4) + '" y2="' + oy + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<line x1="' + (leftX - 4) + '" y1="' + (oy + usedH) + '" x2="' + (leftX + 4) + '" y2="' + (oy + usedH) + '" stroke="#0284c7" stroke-width="1.1"/>';
    svg += '<g ' + (forPdf ? '' : 'onclick="sw2dEditOverallDim(\'H\')" style="cursor:pointer;"') + '>';
    svg += '<text x="' + (leftX - 5) + '" y="' + (oy + usedH / 2) + '" font-size="7.5" font-weight="800" fill="#0369a1" text-anchor="middle" transform="rotate(-90 ' + (leftX - 5) + ' ' + (oy + usedH / 2) + ')">H: ' + fmtDim(layout.totalH) + '</text>';
    svg += '</g>';

    // Render Each Joined Unit
    layout.units.forEach(function (lu) {
      var ux = ox + lu.x * scale, uy = oy + lu.y * scale, uw = lu.w * scale, uh = lu.h * scale;
      var clipPathD = buildUnitClipPath(lu.unit, ux, uy, uw, uh);

      // Outer Frame Shape
      svg += '<path d="' + clipPathD + '" fill="' + fCol.fill + '" stroke="' + fCol.stroke + '" stroke-width="2.2"/>';

      // Inner Clipped Group
      svg += '<g clip-path="url(#sw2dClip_' + lu.unit.id + ')">';
      var pad = 4.5;
      lu.leaves.forEach(function (lf) {
        var bx = ox + lf.x * scale + pad / 2;
        var by = oy + lf.y * scale + pad / 2;
        var bw = Math.max(6, lf.w * scale - pad);
        var bh = Math.max(6, lf.h * scale - pad);
        var def = getBlockDef(lf.type);
        var isSel = (!forPdf && lu.uIdx === state.selUnitIdx && lf.id === state.selNodeId);

        svg += '<g ' + (forPdf ? '' : ('onclick="sw2dSelectLeaf(' + lu.uIdx + ',' + lf.id + ')" style="cursor:pointer;"')) + '>';

        // Background Fill by Kind
        if (def.kind === 'acp') {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="#cbd5e1" stroke="' + fCol.stroke + '" stroke-width="0.9"/>';
        } else if (def.kind === 'jali') {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="url(#sw2dJali)" stroke="#059669" stroke-width="1"/>';
        } else if (def.kind === 'wall') {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="url(#sw2dBrick)" stroke="#78716c" stroke-width="1"/>';
        } else if (def.kind === 'slide') {
          var tr = def.tracks || 2;
          var paneW = bw / tr;
          for (var t = 0; t < tr; t++) {
            var px = bx + t * paneW;
            var isJaliPane = (tr === 3 && t === 2 && def.badge.indexOf('J') !== -1);
            svg += '<rect x="' + px + '" y="' + by + '" width="' + paneW + '" height="' + bh + '" fill="' + (isJaliPane ? 'url(#sw2dJali)' : gFill) + '" stroke="' + fCol.stroke + '" stroke-width="1.1"/>';
            svg += '<text x="' + (px + paneW / 2) + '" y="' + (by + bh * 0.55) + '" font-size="8" font-weight="800" fill="#0f172a" fill-opacity="0.65" text-anchor="middle">' + (t % 2 === 0 ? '→' : '←') + '</text>';
          }
        } else if (def.kind === 'door') {
          var lvs = def.leaves || 1;
          var lw = bw / lvs;
          for (var dl = 0; dl < lvs; dl++) {
            var dx = bx + dl * lw;
            svg += '<rect x="' + dx + '" y="' + by + '" width="' + lw + '" height="' + bh + '" fill="' + fCol.fill + '" stroke="' + fCol.stroke + '" stroke-width="1.2"/>';
            var topH = bh * 0.58;
            var botH = bh - topH - 9;
            if (lw > 12 && topH > 10) {
              svg += '<rect x="' + (dx + 4) + '" y="' + (by + 4) + '" width="' + (lw - 8) + '" height="' + topH + '" fill="' + gFill + '" stroke="' + fCol.stroke + '" stroke-width="0.7"/>';
              if (botH > 8) svg += '<rect x="' + (dx + 4) + '" y="' + (by + 6 + topH) + '" width="' + (lw - 8) + '" height="' + botH + '" fill="#cbd5e1" stroke="' + fCol.stroke + '" stroke-width="0.7"/>';
            }
            var hx = (dl === 0 && lvs === 2) ? (dx + lw - 4) : (dx + 2.5);
            svg += '<rect x="' + hx + '" y="' + (by + bh * 0.48) + '" width="2.2" height="10" rx="1" fill="#fbbf24"/>';
          }
        } else if (def.kind === 'casement') {
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="' + fCol.fill + '" stroke="' + fCol.stroke + '" stroke-width="1"/>';
          svg += '<rect x="' + (bx + 3) + '" y="' + (by + 3) + '" width="' + Math.max(4, bw - 6) + '" height="' + Math.max(4, bh - 6) + '" fill="' + gFill + '" stroke="' + fCol.stroke + '" stroke-width="0.8"/>';
          if (def.swing === 'L') {
            svg += '<polyline points="' + (bx + 3) + ',' + (by + 3) + ' ' + (bx + bw - 3) + ',' + (by + bh / 2) + ' ' + (bx + 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="3,2"/>';
          } else if (def.swing === 'R') {
            svg += '<polyline points="' + (bx + bw - 3) + ',' + (by + 3) + ' ' + (bx + 3) + ',' + (by + bh / 2) + ' ' + (bx + bw - 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="3,2"/>';
          } else if (def.swing === 'T') {
            svg += '<polyline points="' + (bx + 3) + ',' + (by + 3) + ' ' + (bx + bw / 2) + ',' + (by + bh - 3) + ' ' + (bx + bw - 3) + ',' + (by + 3) + '" fill="none" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="3,2"/>';
          } else if (def.swing === 'F') {
            svg += '<line x1="' + (bx + bw / 2) + '" y1="' + by + '" x2="' + (bx + bw / 2) + '" y2="' + (by + bh) + '" stroke="' + fCol.stroke + '" stroke-width="1.5"/>';
            svg += '<polyline points="' + (bx + 3) + ',' + (by + 3) + ' ' + (bx + bw / 2 - 2) + ',' + (by + bh / 2) + ' ' + (bx + 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="3,2"/>';
            svg += '<polyline points="' + (bx + bw - 3) + ',' + (by + 3) + ' ' + (bx + bw / 2 + 2) + ',' + (by + bh / 2) + ' ' + (bx + bw - 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="3,2"/>';
          } else if (def.swing === 'TT') {
            svg += '<polyline points="' + (bx + 3) + ',' + (by + 3) + ' ' + (bx + bw - 3) + ',' + (by + bh / 2) + ' ' + (bx + 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0f172a" stroke-width="0.8" stroke-dasharray="3,2"/>';
            svg += '<polyline points="' + (bx + 3) + ',' + (by + bh - 3) + ' ' + (bx + bw / 2) + ',' + (by + 3) + ' ' + (bx + bw - 3) + ',' + (by + bh - 3) + '" fill="none" stroke="#0284c7" stroke-width="0.8" stroke-dasharray="2,2"/>';
          }
        } else {
          // Fixed Glass
          svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" fill="' + gFill + '" stroke="' + fCol.stroke + '" stroke-width="0.9"/>';
          svg += '<line x1="' + (bx + 4) + '" y1="' + (by + bh - 4) + '" x2="' + (bx + bw - 4) + '" y2="' + (by + 4) + '" stroke="#ffffff" stroke-width="1.4" stroke-opacity="0.6"/>';
        }

        // Selection Highlight Border
        if (isSel) {
          svg += '<rect x="' + (bx + 1) + '" y="' + (by + 1) + '" width="' + Math.max(4, bw - 2) + '" height="' + Math.max(4, bh - 2) + '" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-dasharray="4,2"/>';
        }

        // Compact Pill Label inside Box
        if (bw >= 24 && bh >= 16) {
          var lblTxt = def.badge;
          var dimTxt = fmtDim(lf.w) + '×' + fmtDim(lf.h);
          var pillW = Math.min(bw - 4, Math.max(26, lblTxt.length * 4.2 + 8));
          svg += '<rect x="' + (bx + bw / 2 - pillW / 2) + '" y="' + (by + bh / 2 - 7) + '" width="' + pillW + '" height="11" rx="2.5" fill="rgba(255,255,255,0.9)" stroke="#cbd5e1" stroke-width="0.5"/>';
          svg += '<text x="' + (bx + bw / 2) + '" y="' + (by + bh / 2 + 1) + '" font-size="5.6" font-weight="800" fill="#0f172a" text-anchor="middle">' + lblTxt + '</text>';
          if (bh >= 28 && bw >= 36) {
            svg += '<text x="' + (bx + bw / 2) + '" y="' + (by + bh / 2 + 10) + '" font-size="5.2" font-weight="700" fill="#0369a1" text-anchor="middle">' + dimTxt + '</text>';
          }
        }
        svg += '</g>';
      });

      // Draw Mullions / Transoms cleanly
      lu.splits.forEach(function (sp) {
        if (sp.dir === 'V') {
          var mx = ox + sp.x * scale;
          svg += '<rect x="' + (mx - 1.8) + '" y="' + (oy + sp.y * scale) + '" width="3.6" height="' + (sp.len * scale) + '" fill="' + fCol.fill + '" stroke="' + fCol.stroke + '" stroke-width="0.6"/>';
        } else {
          var my = oy + sp.y * scale;
          svg += '<rect x="' + (ox + sp.x * scale) + '" y="' + (my - 1.8) + '" width="' + (sp.len * scale) + '" height="3.6" fill="' + fCol.fill + '" stroke="' + fCol.stroke + '" stroke-width="0.6"/>';
        }
      });

      svg += '</g>'; // end clipPath group

      // Re-stroke outer silhouette crisp on top
      svg += '<path d="' + clipPathD + '" fill="none" stroke="' + fCol.stroke + '" stroke-width="2.2"/>';

      // Bottom Clickable Unit Width Dimension Pill
      var botY = oy + usedH + 15;
      svg += '<line x1="' + ux + '" y1="' + (botY - 6) + '" x2="' + (ux + uw) + '" y2="' + (botY - 6) + '" stroke="#475569" stroke-width="0.9"/>';
      svg += '<g ' + (forPdf ? '' : ('onclick="sw2dEditUnitDim(' + lu.uIdx + ')" style="cursor:pointer;"')) + '>';
      svg += '<rect x="' + (ux + uw / 2 - 30) + '" y="' + (botY - 12) + '" width="60" height="12" rx="3" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.7"/>';
      svg += '<text x="' + (ux + uw / 2) + '" y="' + (botY - 3.5) + '" font-size="6.4" font-weight="800" fill="#0f172a" text-anchor="middle">U' + (lu.uIdx + 1) + ': ' + fmtDim(lu.w) + '</text>';
      svg += '</g>';
    });

    svg += '</svg>';
    return svg;
  }

  // =========================================================================
  // FORMULA-CONNECTED MATERIAL & CUTTING LIST ENGINE (ZERO FORMULA CHANGES)
  // =========================================================================
  function sw2dComputeMaterials() {
    var layout = computeAssemblyLayout();
    var prof = getActiveProfile();
    var glassSpec = document.getElementById('sw2d_glass_select') ? document.getElementById('sw2d_glass_select').value : '5 mm Clear';
    var frameColor = document.getElementById('sw2d_color_select') ? document.getElementById('sw2d_color_select').value : 'Powder Coated Black';

    var rows = []; // { group, item, size, qty, total }
    var barBuckets = {};
    var acpPieces = [];
    var totalGlassPcs = 0, totalGlassSqFt = 0, totalAcpSqFt = 0, totalJaliSqFt = 0, totalWallMinusSqFt = 0;
    var hwCounts = {};

    function addBar(secName, lenIn) {
      if (!barBuckets[secName]) barBuckets[secName] = [];
      if (lenIn > 0) barBuckets[secName].push(lenIn);
    }
    function addHw(name, qty) {
      hwCounts[name] = (hwCounts[name] || 0) + qty;
    }

    // Active Euro/Domal deduction lookup directly from existing app functions
    var dmDed = { h_mm: 68, w2_mm: -13, w3_mm: 52, gh_mm: 104, gw_mm: 104 };
    if (state.category === 'euro') {
      if (prof.mode === 'domal_thin' && typeof DOMAL_MARKET_THIN_MM !== 'undefined') {
        dmDed = Object.assign({}, DOMAL_MARKET_THIN_MM);
      } else if (prof.mode === 'domal_custom' && typeof loadDomalSavedCustomPreset === 'function' && loadDomalSavedCustomPreset()) {
        dmDed = loadDomalSavedCustomPreset();
      } else if (typeof getDomalStandardMmFromUI === 'function') {
        dmDed = getDomalStandardMmFromUI();
      }
    }

    var isUpvc = (state.category === 'upvc');
    var weld = isUpvc ? (prof.weld || 6) : 0;
    var giMinus = isUpvc ? (prof.giMinus || 120) : 0;
    var frameFaceMm = state.category === 'partition' ? (prof.tubeFaceIn * 25.4) : (isUpvc ? (prof.outerB || 35) : (prof.outerB || 24.8));
    var totalClipFt = 0;

    layout.units.forEach(function (lu) {
      var uTag = 'Unit ' + (lu.uIdx + 1);
      var outH = lu.h + weld;
      var outW = lu.w + weld;
      var secOuter = state.category === 'partition' ? ('Partition Frame (' + prof.label.split('+')[0].trim() + ')')
                    : (isUpvc ? ('uPVC Outer Frame (' + prof.label.split('(')[0].trim() + ')') : ('Euro Outer Frame (' + prof.label.split('(')[0].trim() + ')'));

      rows.push({ group: '1. Outer Frames & Mullions', item: uTag + ' Outer Vertical', size: fmtDim(outH) + (weld ? ' (+' + weld + 'mm weld)' : ''), qty: '2 Pcs', total: fmtDim(outH * 2) });
      rows.push({ group: '1. Outer Frames & Mullions', item: uTag + ' Outer Horizontal', size: fmtDim(outW) + (weld ? ' (+' + weld + 'mm weld)' : ''), qty: '2 Pcs', total: fmtDim(outW * 2) });
      addBar(secOuter, outH / 25.4); addBar(secOuter, outH / 25.4);
      addBar(secOuter, outW / 25.4); addBar(secOuter, outW / 25.4);

      if (isUpvc) {
        var giV = Math.max(100, lu.h - giMinus), giH = Math.max(100, lu.w - giMinus);
        rows.push({ group: '1. Outer Frames & Mullions', item: uTag + ' GI Steel (Outer)', size: fmtDim(giV) + ' (2) / ' + fmtDim(giH) + ' (2)', qty: '4 Pcs', total: fmtDim(giV * 2 + giH * 2) });
        addBar('uPVC GI Reinforcement (6m)', giV / 25.4); addBar('uPVC GI Reinforcement (6m)', giV / 25.4);
        addBar('uPVC GI Reinforcement (6m)', giH / 25.4); addBar('uPVC GI Reinforcement (6m)', giH / 25.4);
      }

      if (lu.unit.shape !== 'rect') {
        rows.push({ group: '1. Outer Frames & Mullions', item: uTag + ' Special Shape (' + lu.unit.shape.toUpperCase() + ')', size: (lu.unit.shape.indexOf('seg') === 0 ? (lu.unit.segments + ' Segments') : ('Rise ' + fmtDim(lu.unit.archRiseMm || 350))), qty: '1 Frame', total: 'Profile Formed' });
      }

      // Mullions & Transoms
      lu.splits.forEach(function (sp, sIdx) {
        var cutLen = Math.max(50, sp.len - (frameFaceMm * (state.category === 'partition' ? 1 : 2)));
        var mName = sp.dir === 'V' ? (uTag + ' Vertical Mullion #' + (sIdx + 1)) : (uTag + ' Horizontal Transom #' + (sIdx + 1));
        rows.push({ group: '1. Outer Frames & Mullions', item: mName, size: fmtDim(cutLen), qty: '1 Pc', total: fmtDim(cutLen) });
        addBar(state.category === 'partition' ? 'Partition Divider Tube' : (isUpvc ? 'uPVC Mullion / Transom' : 'Euro Mullion / Transom'), cutLen / 25.4);
      });

      // Coupler if joined to another unit
      if (lu.uIdx > 0) {
        var joinH = Math.min(lu.h, layout.units[lu.uIdx - 1].h);
        rows.push({ group: '1. Outer Frames & Mullions', item: 'Unit Coupler / Joiner (' + (lu.uIdx) + '-' + (lu.uIdx + 1) + ')', size: fmtDim(joinH), qty: '1 Pc', total: fmtDim(joinH) });
        addHw('Unit Coupler / H-Joiner Screws', 6);
      }

      // Each Box / Leaf Calculation using App's Existing Formulas
      lu.leaves.forEach(function (lf, lIdx) {
        var def = getBlockDef(lf.type);
        var bTag = uTag + ' Box ' + (lIdx + 1);
        var clearW = Math.max(100, lf.w - frameFaceMm);
        var clearH = Math.max(100, lf.h - frameFaceMm);

        if (def.kind === 'wall') {
          var wSq = ((lf.w / 25.4) * (lf.h / 25.4)) / 144;
          totalWallMinusSqFt += wSq;
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' — Half Wall Deduction', size: fmtDim(lf.w) + ' × ' + fmtDim(lf.h), qty: 'Minus', total: '-' + wSq.toFixed(2) + ' Sq.Ft' });
          return;
        }

        if (def.kind === 'glass') {
          var gDed = state.category === 'partition' ? 3.175 : (prof.fixGlass || 7);
          var gh = Math.max(50, clearH - gDed), gw = Math.max(50, clearW - gDed);
          var sq = ((gh / 25.4) * (gw / 25.4)) / 144;
          totalGlassPcs += 1; totalGlassSqFt += sq;
          totalClipFt += (2 * (clearH + clearW)) / 304.8;
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Fixed Glass (' + glassSpec + ')', size: fmtDim(gh) + ' × ' + fmtDim(gw), qty: '1 Pc', total: sq.toFixed(2) + ' Sq.Ft' });
          return;
        }

        if (def.kind === 'acp') {
          var acpH = Math.max(50, clearH - 3.175), acpW = Math.max(50, clearW - 3.175);
          var acpSq = ((acpH / 25.4) * (acpW / 25.4)) / 144;
          totalAcpSqFt += acpSq;
          totalClipFt += (2 * (clearH + clearW)) / 304.8;
          acpPieces.push({ h_in: acpH / 25.4, w_in: acpW / 25.4, qty: 1 });
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' ACP / Solid Panel', size: fmtDim(acpH) + ' × ' + fmtDim(acpW), qty: '1 Pc', total: acpSq.toFixed(2) + ' Sq.Ft' });
          return;
        }

        if (def.kind === 'jali') {
          var jH = Math.max(50, clearH - 6), jW = Math.max(50, clearW - 6);
          var jSq = ((jH / 25.4) * (jW / 25.4)) / 144;
          totalJaliSqFt += jSq;
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Jali / Mesh Panel', size: fmtDim(jH) + ' × ' + fmtDim(jW), qty: '1 Pc', total: jSq.toFixed(2) + ' Sq.Ft' });
          return;
        }

        if (def.kind === 'slide') {
          var tr = def.tracks || 2;
          var hasJali = (def.badge.indexOf('J') !== -1 || def.type === 'UP_SLIDE_25T' || def.type === 'UP_SLIDE_3T');
          var glassPcs = hasJali ? 2 : tr;
          var shutCount = hasJali ? 3 : tr;
          var sH = 0, sW = 0, gH = 0, gW = 0;

          if (state.category === 'partition') {
            // Exact Sliding formula from calculateSliding()
            var hIn = clearH / 25.4, wIn = clearW / 25.4;
            var wMod = (tr === 2 || hasJali) ? prof.w2ModIn : prof.w3ModIn;
            var div = hasJali ? 2 : tr;
            var tbIn = (wIn + wMod) / div;
            var hanIn = hIn - prof.hMinusIn;
            sH = hanIn * 25.4; sW = tbIn * 25.4;
            gH = Math.max(4, hanIn - prof.ghMinusIn) * 25.4;
            gW = Math.max(4, tbIn + prof.gwModIn) * 25.4;
            addHw('Sliding Rollers / Bearings', shutCount * 2);
            addHw('Star Lock', shutCount >= 3 ? 2 : 1);
            addHw('T-L Attachment Section (90°)', 1);
          } else if (state.category === 'euro') {
            // Exact Euro/Domal formula from calculateDomal()
            var divE = hasJali ? 2 : tr;
            var wModE = (divE === 2) ? dmDed.w2_mm : (divE === 3 ? dmDed.w3_mm : (dmDed.w3_mm + (dmDed.w3_mm - dmDed.w2_mm)));
            sH = Math.max(100, clearH - dmDed.h_mm);
            sW = Math.max(100, (clearW + wModE) / divE);
            gH = Math.max(50, sH - dmDed.gh_mm);
            gW = Math.max(50, sW - dmDed.gw_mm);
            addHw('Euro / Domal Heavy Rollers', shutCount * 2);
            addHw('Euro Touch / Star Lock', shutCount >= 3 ? 2 : 1);
            addHw('Euro L-Cleat Corner Angles', shutCount * 4);
          } else {
            // Exact uPVC Sliding formula
            var fF = prof.frameF || 50, sS = prof.sashS || 66, bH = prof.beadH || 16;
            var divU = hasJali ? 2 : tr;
            var sHfin = Math.max(100, clearH - (2 * fF) + 16);
            var sWfin = Math.max(100, ((clearW - (2 * fF)) + ((divU - 1) * sS) + 16) / divU);
            sH = sHfin + weld; sW = sWfin + weld;
            var gDedU = (2 * (sS - bH)) + (prof.fixGlass || 7);
            gH = Math.max(50, sHfin - gDedU); gW = Math.max(50, sWfin - gDedU);
            addHw('uPVC Sliding Rollers', shutCount * 2);
            addHw('uPVC Multi-Point Touch Lock', shutCount >= 3 ? 2 : 1);
          }

          rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' Sliding Sash (' + def.label + ')', size: fmtDim(sH) + ' H × ' + fmtDim(sW) + ' W', qty: shutCount + ' Shutters', total: (shutCount * 2) + 'V + ' + (shutCount * 2) + 'H' });
          for (var sc = 0; sc < shutCount * 2; sc++) {
            addBar(state.category.toUpperCase() + ' Sliding Sash', sH / 25.4);
            addBar(state.category.toUpperCase() + ' Sliding Sash', sW / 25.4);
          }
          var sSq = ((gH / 25.4) * (gW / 25.4) * glassPcs) / 144;
          totalGlassPcs += glassPcs; totalGlassSqFt += sSq;
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Sliding Glass (' + glassSpec + ')', size: fmtDim(gH) + ' × ' + fmtDim(gW), qty: glassPcs + ' Pcs', total: sSq.toFixed(2) + ' Sq.Ft' });
          if (hasJali) {
            var jmSq = ((gH / 25.4) * (gW / 25.4)) / 144;
            totalJaliSqFt += jmSq;
            rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Sliding Mosquito Jali', size: fmtDim(gH) + ' × ' + fmtDim(gW), qty: '1 Pc', total: jmSq.toFixed(2) + ' Sq.Ft' });
          }
          return;
        }

        if (def.kind === 'casement') {
          var isFr = (def.swing === 'F');
          var cnt = isFr ? 2 : 1;
          var ov = prof.overlap || 16;
          var sashHFin = Math.max(100, clearH + ov);
          var sashWFin = isFr ? Math.max(100, (clearW + ov - 4) / 2) : Math.max(100, clearW + ov);
          var sashH = sashHFin + weld, sashW = sashWFin + weld;
          var gMinusC = isUpvc ? ((2 * ((prof.sashS || 78) - (prof.beadH || 18))) + (prof.fixGlass || 7)) : (prof.zGlass || 115);
          var cgH = Math.max(50, sashHFin - gMinusC), cgW = Math.max(50, sashWFin - gMinusC);
          var cSq = ((cgH / 25.4) * (cgW / 25.4) * cnt) / 144;
          totalGlassPcs += cnt; totalGlassSqFt += cSq;
          rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' Casement Sash (' + def.label + ')', size: fmtDim(sashH) + ' H × ' + fmtDim(sashW) + ' W', qty: cnt + ' Sash', total: (cnt * 2) + 'V + ' + (cnt * 2) + 'H' });
          for (var ci = 0; ci < cnt * 2; ci++) {
            addBar(isUpvc ? 'uPVC Casement Z-Sash' : 'Euro Casement Z-Sash', sashH / 25.4);
            addBar(isUpvc ? 'uPVC Casement Z-Sash' : 'Euro Casement Z-Sash', sashW / 25.4);
          }
          if (isFr) {
            rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' Flying / French Mullion', size: fmtDim(sashHFin), qty: '1 Pc', total: fmtDim(sashHFin) });
            addBar(isUpvc ? 'uPVC Flying Mullion' : 'Euro Flying Mullion', sashHFin / 25.4);
          }
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Casement Glass (' + glassSpec + ')', size: fmtDim(cgH) + ' × ' + fmtDim(cgW), qty: cnt + ' Pcs', total: cSq.toFixed(2) + ' Sq.Ft' });
          addHw('Friction Stays / Hinges', cnt * 2);
          addHw('Casement Handle + Espag Lock', cnt);
          return;
        }

        if (def.kind === 'door') {
          var lvs = def.leaves || 1;
          var dH = 0, dW = 0, dgH = 0, dgW = 0;
          if (state.category === 'partition') {
            // Exact Standard Door formula from calculateDoor() (90° cut, No Euro Doors)
            var hInD = clearH / 25.4, wInD = clearW / 25.4;
            var dvIn = Math.max(24, hInD - 0.5);
            var lwIn = (lvs === 2) ? Math.max(12, (wInD - 0.5) / 2) : Math.max(14, wInD - 0.375);
            var railWIn = Math.max(6, lwIn - 3.5); // 2 * 1.75" vertical stiles
            dH = dvIn * 25.4; dW = railWIn * 25.4;
            var openHIn = Math.max(10, dvIn - 2.5 - 4.0 - 2.5);
            var topGlassIn = Math.max(6, openHIn - 30.0) + 0.75;
            var botAcpIn = Math.min(30.0, openHIn * 0.45) + 0.75;
            var panWIn = railWIn + 0.75;
            dgH = topGlassIn * 25.4; dgW = panWIn * 25.4;
            var daSq = (botAcpIn * panWIn * lvs) / 144;
            totalAcpSqFt += daSq;
            acpPieces.push({ h_in: botAcpIn, w_in: panWIn, qty: lvs });
            rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' Standard Door Stiles & Rails (90°)', size: 'Stiles ' + fmtDim(dH) + ' | Rails ' + fmtDim(dW), qty: lvs + ' Leaf', total: (lvs * 2) + 'V + ' + (lvs * 3) + 'H' });
            rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Door Bottom ACP Panel', size: fmtDim(botAcpIn * 25.4) + ' × ' + fmtDim(panWIn * 25.4), qty: lvs + ' Pcs', total: daSq.toFixed(2) + ' Sq.Ft' });
            addHw(def.type === 'PT_DOOR_FS' ? 'Heavy Floor Spring Set' : (def.type === 'PT_DOOR_TH' ? '4-Wheel Top Hung Roller Set' : 'Heavy SS Butt Hinges (5")'), def.type === 'PT_DOOR_1' || def.type === 'PT_DOOR_2' ? lvs * 3 : lvs);
            addHw('Door Mortise Lock + Handle Set', 1);
          } else if (state.category === 'euro') {
            var eH = Math.max(400, clearH - 12);
            var eW = (lvs === 2) ? Math.max(250, (clearW - 8) / 2) : Math.max(300, clearW - 6);
            dH = eH; dW = eW;
            dgH = Math.max(100, eH - 165); dgW = Math.max(100, eW - 165);
            rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' Euro System Door Sash', size: fmtDim(dH) + ' H × ' + fmtDim(dW) + ' W', qty: lvs + ' Leaf', total: (lvs * 2) + 'V + ' + (lvs * 2) + 'H' });
            addHw('Euro Heavy 3D Door Hinges', lvs * 3);
            addHw('Euro Multi-Point Door Lock + Handle', 1);
          } else {
            var uHfin = Math.max(400, clearH + (prof.overlap || 16) - 10);
            var uWfin = (lvs === 2) ? Math.max(250, (clearW + (prof.overlap || 16) - 4) / 2) : Math.max(300, clearW + (prof.overlap || 16));
            dH = uHfin + weld; dW = uWfin + weld;
            dgH = Math.max(100, uHfin - 165); dgW = Math.max(100, uWfin - 165);
            rows.push({ group: '2. Shutters, Sashes & Doors', item: bTag + ' uPVC Door Sash (+' + weld + 'mm weld)', size: fmtDim(dH) + ' H × ' + fmtDim(dW) + ' W', qty: lvs + ' Leaf', total: (lvs * 2) + 'V + ' + (lvs * 2) + 'H' });
            addHw('uPVC 3D Heavy Door Hinges', lvs * 3);
            addHw('uPVC Multi-Point Door Lock + Handle', 1);
          }
          for (var di = 0; di < lvs * 2; di++) {
            addBar(state.category.toUpperCase() + ' Door Sash', dH / 25.4);
            addBar(state.category.toUpperCase() + ' Door Sash', dW / 25.4);
          }
          var dSq = ((dgH / 25.4) * (dgW / 25.4) * lvs) / 144;
          totalGlassPcs += lvs; totalGlassSqFt += dSq;
          rows.push({ group: '3. Glass, Panels & Deductions', item: bTag + ' Door Glass (' + glassSpec + ')', size: fmtDim(dgH) + ' × ' + fmtDim(dgW), qty: lvs + ' Pcs', total: dSq.toFixed(2) + ' Sq.Ft' });
        }
      });
    });

    // Bar Optimization Summary using existing optimizeCuttingPlan()
    var allowedBarLens = isUpvc ? [234.25] : (state.category === 'euro' ? [144] : [180, 192, 144]);
    Object.keys(barBuckets).forEach(function (secName) {
      var pcs = barBuckets[secName];
      if (!pcs || !pcs.length) return;
      var plan = (typeof optimizeCuttingPlan === 'function') ? optimizeCuttingPlan(pcs, allowedBarLens) : null;
      var bars = plan && plan.bins ? plan.bins.length : Math.ceil(pcs.reduce(function (a, b) { return a + b; }, 0) / 144);
      var barLenTxt = isUpvc ? (secName.indexOf('GI') !== -1 ? '6.0 m' : '5.95 m') : ((plan && plan.len ? Math.floor(plan.len / 12) : 12) + ' ft');
      rows.push({ group: '4. Profile Bars & Sheet Purchase', item: secName, size: pcs.length + ' Cut Pieces', qty: bars + ' Bars', total: bars + ' × ' + barLenTxt });
    });

    if (totalClipFt > 0.5) {
      var clipBars = Math.ceil((totalClipFt * 1.08) / 12);
      rows.push({ group: '4. Profile Bars & Sheet Purchase', item: 'Glazing Clip / Beading (12 ft)', size: totalClipFt.toFixed(1) + ' R.Ft', qty: clipBars + ' Bars', total: clipBars + ' × 12 ft' });
    }
    if (totalAcpSqFt > 0.1) {
      var sheetsEst = Math.max(0.5, Math.ceil((totalAcpSqFt / 32) * 2) / 2);
      rows.push({ group: '4. Profile Bars & Sheet Purchase', item: '4×8 ACP Board Requirement', size: totalAcpSqFt.toFixed(2) + ' Sq.Ft Net', qty: sheetsEst + ' Sheet(s)', total: '4\'×8\' Board' });
    }

    // Hardware & Consumables
    var perimFt = ((layout.totalW + layout.totalH) * 2) / 304.8;
    addHw('Wall Fasteners / Screws', Math.max(8, Math.ceil(perimFt / 1.5)));
    addHw('Silicone Sealant Tube', Math.max(1, Math.ceil(perimFt / 25)));
    Object.keys(hwCounts).forEach(function (hwName) {
      rows.push({ group: '5. Hardware & Fittings', item: hwName, size: 'Standard Fitting', qty: hwCounts[hwName] + ' Pcs', total: hwCounts[hwName] + ' Pcs' });
    });

    var grossSqFt = ((layout.totalW / 25.4) * (layout.totalH / 25.4)) / 144;
    var netSqFt = Math.max(0, grossSqFt - totalWallMinusSqFt);
    return {
      layout: layout,
      rows: rows,
      totalGlassPcs: totalGlassPcs,
      totalGlassSqFt: totalGlassSqFt,
      totalAcpSqFt: totalAcpSqFt,
      totalJaliSqFt: totalJaliSqFt,
      grossSqFt: grossSqFt,
      netSqFt: netSqFt,
      glassSpec: glassSpec,
      frameColor: frameColor,
      profileLabel: prof.label
    };
  }

  // =========================================================================
  // UI RENDERING & "+ ADD DESIGN" DRAWER
  // =========================================================================
  function populateProfileDropdown() {
    var sel = document.getElementById('sw2d_profile_select');
    if (!sel) return;
    var cfg = CAT_CONFIG[state.category];
    sel.innerHTML = cfg.profiles.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === state.profileId ? ' selected' : '') + '>' + escapeHtml(p.label) + '</option>';
    }).join('');
  }

  function renderMaterialTable(matData) {
    var wrap = document.getElementById('sw2d_mat_table_wrap');
    if (!wrap) return;
    var html = '<table class="sw2d-mat-table"><thead><tr><th>Item</th><th>Size / Spec</th><th>Qty</th><th>Total</th></tr></thead><tbody>';
    var lastGrp = '';
    matData.rows.forEach(function (r) {
      if (r.group !== lastGrp) {
        lastGrp = r.group;
        html += '<tr class="sw2d-mat-group-row"><td colspan="4">' + escapeHtml(r.group) + '</td></tr>';
      }
      html += '<tr><td>' + escapeHtml(r.item) + '</td><td>' + escapeHtml(r.size) + '</td><td>' + escapeHtml(r.qty) + '</td><td><b>' + escapeHtml(r.total) + '</b></td></tr>';
    });
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  window.sw2dRenderAll = function () {
    var cfg = CAT_CONFIG[state.category];
    if (!state.units || !state.units.length) {
      state.units = makeDefaultUnits(state.category);
      state.selUnitIdx = 0;
      var fl = firstLeaf(state.units[0].tree);
      state.selNodeId = fl ? fl.id : 0;
    }

    // Active Category Tabs
    ['partition', 'euro', 'upvc'].forEach(function (k) {
      var tab = document.getElementById('sw2d_tab_' + k);
      if (tab) tab.className = 'sw2d-cat-tab' + (state.category === k ? ' active' : '');
    });

    var lockBadge = document.getElementById('sw2d_lock_badge');
    if (lockBadge) lockBadge.textContent = cfg.lockText;
    var ruleBadge = document.getElementById('sw2d_cut_rule_badge');
    if (ruleBadge) ruleBadge.textContent = cfg.cutRule;
    var unitBtn = document.getElementById('sw2d_unit_toggle_btn');
    if (unitBtn) unitBtn.textContent = state.unit === 'mm' ? 'Unit: mm' : 'Unit: Inch';

    // Render SVG Canvas
    var stage = document.getElementById('sw2d_svg_stage');
    if (stage) stage.innerHTML = buildStudioSvg(false);

    // Compute live materials & KPIs
    var mat = sw2dComputeMaterials();
    var kpiOv = document.getElementById('sw2d_kpi_overall');
    if (kpiOv) kpiOv.textContent = fmtDim(mat.layout.totalW) + ' × ' + fmtDim(mat.layout.totalH);
    var kpiCnt = document.getElementById('sw2d_kpi_counts');
    if (kpiCnt) kpiCnt.textContent = state.units.length + ' Unit(s) • ' + mat.totalGlassPcs + ' Glass';
    var kpiArea = document.getElementById('sw2d_kpi_area');
    if (kpiArea) kpiArea.textContent = mat.netSqFt.toFixed(1) + ' Sq.Ft';

    // Selected Box Info
    var selLu = mat.layout.units[state.selUnitIdx] || mat.layout.units[0];
    var selLf = selLu ? selLu.leaves.find(function (l) { return l.id === state.selNodeId; }) || selLu.leaves[0] : null;
    if (selLf) {
      state.selNodeId = selLf.id;
      var def = getBlockDef(selLf.type);
      var sInfo = document.getElementById('sw2d_selected_info');
      var sSize = document.getElementById('sw2d_selected_size');
      if (sInfo) sInfo.textContent = 'Selected: Unit ' + (selLu.uIdx + 1) + ' • ' + def.label;
      if (sSize) sSize.textContent = fmtDim(selLf.w) + ' × ' + fmtDim(selLf.h);
    }

    if (state.matOpen) renderMaterialTable(mat);
  };

  window.sw2dSyncHeaderLabel = function () {
    var p = document.getElementById('sw2d_party_input') ? document.getElementById('sw2d_party_input').value.trim() : '';
    var sub = document.getElementById('sw2d_header_sub');
    if (sub) sub.textContent = (p ? (p + ' • ') : '') + CAT_CONFIG[state.category].name + ' • Live Formulas';
  };

  window.openStudio2D = function (cat) {
    var targetCat = (cat === 'euro' || cat === 'upvc' || cat === 'partition') ? cat : state.category;
    if (typeof openScreen === 'function') {
      openScreen('cad_studio', '2D DESIGN STUDIO');
    }
    sw2dSwitchCategory(targetCat, true);
  };

  window.sw2dSwitchCategory = function (cat, silent) {
    if (!CAT_CONFIG[cat]) return;
    if (state.category !== cat || !state.units.length) {
      state.category = cat;
      state.profileId = CAT_CONFIG[cat].profiles[0].id;
      state.units = makeDefaultUnits(cat);
      state.selUnitIdx = 0;
      var fl = firstLeaf(state.units[0].tree);
      state.selNodeId = fl ? fl.id : 0;
      state.history = [];
      var colSel = document.getElementById('sw2d_color_select');
      if (colSel && CAT_CONFIG[cat].defaultColor) colSel.value = CAT_CONFIG[cat].defaultColor;
    }
    populateProfileDropdown();
    sw2dSyncHeaderLabel();
    sw2dRenderAll();
    if (!silent && typeof showAppToast === 'function') {
      showAppToast('Switched to ' + CAT_CONFIG[cat].name + ' (Strictly Locked)');
    }
  };

  window.sw2dOnProfileChange = function () {
    var sel = document.getElementById('sw2d_profile_select');
    if (sel) state.profileId = sel.value;
    sw2dRenderAll();
  };

  window.sw2dToggleUnit = function () {
    state.unit = (state.unit === 'mm') ? 'in' : 'mm';
    sw2dRenderAll();
  };

  window.sw2dUndo = function () {
    if (!state.history.length) {
      alert('Nothing to undo.');
      return;
    }
    var prev = JSON.parse(state.history.pop());
    state.category = prev.category;
    state.profileId = prev.profileId;
    state.units = prev.units;
    state.selUnitIdx = prev.selUnitIdx;
    state.selNodeId = prev.selNodeId;
    populateProfileDropdown();
    sw2dRenderAll();
  };

  window.sw2dResetStudio = function () {
    saveUndo();
    state.units = makeDefaultUnits(state.category);
    state.selUnitIdx = 0;
    var fl = firstLeaf(state.units[0].tree);
    state.selNodeId = fl ? fl.id : 0;
    sw2dRenderAll();
  };

  window.sw2dSelectLeaf = function (uIdx, nodeId) {
    state.selUnitIdx = uIdx;
    state.selNodeId = nodeId;
    sw2dRenderAll();
  };

  // ================= "+ ADD DESIGN" BOTTOM-SHEET DRAWER =================
  window.sw2dOpenAddDrawer = function () {
    var cfg = CAT_CONFIG[state.category];
    var titleEl = document.getElementById('sw2d_drawer_title');
    var bodyEl = document.getElementById('sw2d_drawer_body');
    var drawer = document.getElementById('sw2d_add_drawer');
    if (!bodyEl || !drawer) return;

    if (titleEl) titleEl.textContent = 'Add Design — ' + cfg.name;
    var curUnit = state.units[state.selUnitIdx] || state.units[0];

    var html = '';
    // Section 1: Join / Stack Multi-Unit Blocks
    html += '<div class="sw2d-drawer-sec-title">1. Join / Stack Multiple Units</div>';
    html += '<div class="sw2d-drawer-grid">';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dJoinUnitRight(\'window\')"><span class="sw2d-tile-name">+ Join Window Right</span><span class="sw2d-tile-desc">Add side-by-side unit</span></button>';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dJoinUnitRight(\'door\')"><span class="sw2d-tile-name">+ Join Door Right</span><span class="sw2d-tile-desc">' + (state.category === 'partition' ? 'Standard 90° Door' : (state.category === 'euro' ? 'Euro Door' : 'uPVC Door')) + '</span></button>';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dSplitSelected(\'V\', 2)"><span class="sw2d-tile-name">Split Vertical (|)</span><span class="sw2d-tile-desc">Add vertical mullion</span></button>';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dSplitSelected(\'H\', 2)"><span class="sw2d-tile-name">Split Horizontal (—)</span><span class="sw2d-tile-desc">Stack transom / top box</span></button>';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dSplitSelected(\'V\', 3)"><span class="sw2d-tile-name">Split 3 Columns</span><span class="sw2d-tile-desc">Divide box into 3 bays</span></button>';
    html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dSplitSelected(\'H\', 3)"><span class="sw2d-tile-name">Split 3 Rows</span><span class="sw2d-tile-desc">Top + Middle + Bottom</span></button>';
    html += '</div>';

    // Section 2: Strictly Locked Design Blocks for Active Category
    html += '<div class="sw2d-drawer-sec-title">2. Set Selected Box Type (' + escapeHtml(cfg.name) + ' Only)</div>';
    html += '<div class="sw2d-drawer-grid">';
    cfg.blocks.forEach(function (b) {
      html += '<button type="button" class="sw2d-tile-btn" onclick="sw2dAssignBlock(\'' + b.type + '\')">' +
              '<span class="sw2d-tile-name">' + escapeHtml(b.label) + '</span>' +
              '<span class="sw2d-tile-desc">' + escapeHtml(b.desc) + '</span></button>';
    });
    html += '</div>';

    // Section 3: Frame Shapes & Segmented Arches/Circles (Video 2)
    html += '<div class="sw2d-drawer-sec-title">3. Unit Shape (Arch / Segmented / Slope)</div>';
    html += '<div class="sw2d-drawer-grid-3">';
    SHAPES_LIST.forEach(function (sh) {
      var act = (curUnit && curUnit.shape === sh.id) ? ' active' : '';
      html += '<button type="button" class="sw2d-tile-btn' + act + '" onclick="sw2dSetUnitShape(\'' + sh.id + '\')">' +
              '<span class="sw2d-tile-name">' + escapeHtml(sh.label) + '</span>' +
              '<span class="sw2d-tile-desc">' + escapeHtml(sh.desc) + '</span></button>';
    });
    html += '</div>';

    if (curUnit && (curUnit.shape === 'seg_arch' || curUnit.shape === 'seg_circle')) {
      html += '<div style="margin-top:8px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:9px; padding:8px; display:flex; align-items:center; justify-content:space-between; gap:8px;">';
      html += '<span style="font-size:0.72rem; font-weight:800; color:#1e3a8a;">Segment Count (4–12):</span>';
      html += '<div style="display:flex; gap:4px;">';
      [4, 5, 6, 8, 9, 12].forEach(function (n) {
        var on = (curUnit.segments === n);
        html += '<button type="button" onclick="sw2dSetUnitSegments(' + n + ')" style="padding:4px 8px; border-radius:6px; border:1px solid #93c5fd; font-size:0.7rem; font-weight:800; cursor:pointer; background:' + (on ? '#0284c7' : '#fff') + '; color:' + (on ? '#fff' : '#0f172a') + ';">' + n + '</button>';
      });
      html += '</div></div>';
    }

    bodyEl.innerHTML = html;
    drawer.classList.add('open');
  };

  window.sw2dCloseAddDrawer = function () {
    var drawer = document.getElementById('sw2d_add_drawer');
    if (drawer) drawer.classList.remove('open');
  };

  window.sw2dAssignBlock = function (blockType) {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var f = findNode(u.tree, state.selNodeId, null, null);
    if (!f || f.node.kind !== 'LEAF') return;
    saveUndo();
    f.node.type = blockType;
    sw2dCloseAddDrawer();
    sw2dRenderAll();
  };

  window.sw2dSplitSelected = function (dir, count) {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var f = findNode(u.tree, state.selNodeId, null, null);
    if (!f || f.node.kind !== 'LEAF') return;
    saveUndo();
    var oldType = f.node.type;
    if (count === 3) {
      var id1 = genId(), id2 = genId(), id3 = genId(), subId = genId();
      f.node.kind = 'SPLIT';
      f.node.dir = dir;
      f.node.ratio = 0.333;
      f.node.a = { id: id1, kind: 'LEAF', type: oldType };
      f.node.b = { id: subId, kind: 'SPLIT', dir: dir, ratio: 0.5, a: { id: id2, kind: 'LEAF', type: oldType }, b: { id: id3, kind: 'LEAF', type: oldType } };
      delete f.node.type;
      state.selNodeId = id1;
    } else {
      var idA = genId(), idB = genId();
      f.node.kind = 'SPLIT';
      f.node.dir = dir;
      f.node.ratio = 0.5;
      f.node.a = { id: idA, kind: 'LEAF', type: oldType };
      f.node.b = { id: idB, kind: 'LEAF', type: oldType };
      delete f.node.type;
      state.selNodeId = idA;
    }
    sw2dCloseAddDrawer();
    sw2dRenderAll();
  };

  window.sw2dJoinUnitRight = function (kind) {
    if (state.units.length >= 6) {
      alert('Maximum 6 side-by-side units reached. You can split inside any unit for more sections.');
      return;
    }
    saveUndo();
    var cat = state.category;
    var newLeafId = genId();
    var defaultType = (cat === 'partition')
      ? (kind === 'door' ? 'PT_DOOR_1' : 'PT_SLIDE_2T')
      : (cat === 'euro' ? (kind === 'door' ? 'EU_DOOR_1' : 'EU_SLIDE_2T')
      : (kind === 'door' ? 'UP_DOOR_1' : 'UP_SLIDE_25T'));
    var baseH = state.units.length ? state.units[0].hMm : 2100;
    var newUnit = {
      id: genId(),
      name: kind === 'door' ? 'Door Unit' : 'Joined Unit',
      wMm: kind === 'door' ? 950 : 1200,
      hMm: kind === 'door' ? Math.max(2100, baseH) : Math.min(1500, baseH),
      align: kind === 'door' ? 'bottom' : 'middle',
      customOffsetMm: 0,
      shape: 'rect',
      segments: 6,
      archRiseMm: 350,
      tree: { id: newLeafId, kind: 'LEAF', type: defaultType }
    };
    state.units.push(newUnit);
    state.selUnitIdx = state.units.length - 1;
    state.selNodeId = newLeafId;
    sw2dCloseAddDrawer();
    sw2dRenderAll();
  };

  window.sw2dSetUnitShape = function (shapeId) {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    saveUndo();
    u.shape = shapeId;
    if (shapeId === 'seg_arch' && (!u.segments || u.segments < 4)) u.segments = 5;
    if (shapeId === 'seg_circle' && (!u.segments || u.segments < 6)) u.segments = 8;
    sw2dCloseAddDrawer();
    sw2dRenderAll();
  };

  window.sw2dSetUnitSegments = function (n) {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    saveUndo();
    u.segments = n;
    sw2dCloseAddDrawer();
    sw2dRenderAll();
  };

  window.sw2dDeleteSelected = function () {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var f = findNode(u.tree, state.selNodeId, null, null);
    if (f && f.parent) {
      saveUndo();
      var sib = (f.branch === 'a') ? f.parent.b : f.parent.a;
      f.parent.kind = sib.kind;
      if (sib.kind === 'LEAF') {
        f.parent.type = sib.type;
        delete f.parent.dir; delete f.parent.ratio; delete f.parent.a; delete f.parent.b;
        state.selNodeId = f.parent.id;
      } else {
        f.parent.dir = sib.dir; f.parent.ratio = sib.ratio; f.parent.a = sib.a; f.parent.b = sib.b;
        var fl = firstLeaf(f.parent);
        state.selNodeId = fl ? fl.id : f.parent.id;
      }
      sw2dRenderAll();
      return;
    }
    if (state.units.length > 1) {
      saveUndo();
      state.units.splice(state.selUnitIdx, 1);
      state.selUnitIdx = Math.max(0, state.selUnitIdx - 1);
      var fl2 = firstLeaf(state.units[state.selUnitIdx].tree);
      state.selNodeId = fl2 ? fl2.id : 0;
      sw2dRenderAll();
    } else {
      alert('Cannot delete the only remaining frame. Use Reset to restore default.');
    }
  };

  // ================= DIRECT DIMENSION EDITING & MULLION/UNIT ALIGNMENT =================
  function openModal(title, html) {
    var t = document.getElementById('sw2d_modal_title');
    var c = document.getElementById('sw2d_modal_content');
    var m = document.getElementById('sw2d_edit_modal');
    if (!m || !c) return;
    if (t) t.textContent = title;
    c.innerHTML = html;
    m.classList.add('open');
  }
  window.sw2dCloseModal = function () {
    var m = document.getElementById('sw2d_edit_modal');
    if (m) m.classList.remove('open');
  };

  window.sw2dEditOverallDim = function (axis) {
    var layout = computeAssemblyLayout();
    var uLbl = state.unit === 'in' ? 'Inches' : 'mm';
    var cur = axis === 'W' ? formatInputVal(layout.totalW) : formatInputVal(layout.totalH);
    openModal(axis === 'W' ? 'Edit Overall Width (' + uLbl + ')' : 'Edit Overall Height (' + uLbl + ')',
      '<div class="sw2d-field" style="margin-bottom:10px;"><label>New ' + (axis === 'W' ? 'Total Width' : 'Total Height') + ' (' + uLbl + '):</label>' +
      '<input type="number" id="sw2d_mod_val" value="' + cur + '" step="any"></div>' +
      '<button type="button" class="sw2d-btn-primary" style="width:100%;" onclick="sw2dApplyOverallDim(\'' + axis + '\')">Apply Size</button>'
    );
  };

  window.sw2dApplyOverallDim = function (axis) {
    var valMm = parseUserDimToMm(document.getElementById('sw2d_mod_val') ? document.getElementById('sw2d_mod_val').value : '0');
    if (valMm < 200) { alert('Please enter a valid dimension.'); return; }
    saveUndo();
    var layout = computeAssemblyLayout();
    if (axis === 'W') {
      var ratio = valMm / Math.max(1, layout.totalW);
      state.units.forEach(function (u) { u.wMm = Math.max(250, Math.round(u.wMm * ratio)); });
    } else {
      var hRatio = valMm / Math.max(1, layout.totalH);
      state.units.forEach(function (u) { u.hMm = Math.max(250, Math.round(u.hMm * hRatio)); });
    }
    sw2dCloseModal();
    sw2dRenderAll();
  };

  window.sw2dEditUnitDim = function (uIdx) {
    var u = state.units[uIdx];
    if (!u) return;
    state.selUnitIdx = uIdx;
    var uLbl = state.unit === 'in' ? 'Inches' : 'mm';
    openModal('Edit Unit ' + (uIdx + 1) + ' Size (' + uLbl + ')',
      '<div class="sw2d-field" style="margin-bottom:8px;"><label>Unit Width (' + uLbl + '):</label><input type="number" id="sw2d_mod_uw" value="' + formatInputVal(u.wMm) + '" step="any"></div>' +
      '<div class="sw2d-field" style="margin-bottom:10px;"><label>Unit Height (' + uLbl + '):</label><input type="number" id="sw2d_mod_uh" value="' + formatInputVal(u.hMm) + '" step="any"></div>' +
      '<button type="button" class="sw2d-btn-primary" style="width:100%;" onclick="sw2dApplyUnitDim(' + uIdx + ')">Apply Unit Size</button>'
    );
  };

  window.sw2dApplyUnitDim = function (uIdx) {
    var u = state.units[uIdx];
    if (!u) return;
    var nw = parseUserDimToMm(document.getElementById('sw2d_mod_uw') ? document.getElementById('sw2d_mod_uw').value : '0');
    var nh = parseUserDimToMm(document.getElementById('sw2d_mod_uh') ? document.getElementById('sw2d_mod_uh').value : '0');
    if (nw < 200 || nh < 200) { alert('Enter valid Width & Height.'); return; }
    saveUndo();
    u.wMm = Math.round(nw);
    u.hMm = Math.round(nh);
    sw2dCloseModal();
    sw2dRenderAll();
  };

  window.sw2dOpenResizeSelected = function () {
    var layout = computeAssemblyLayout();
    var lu = layout.units[state.selUnitIdx];
    if (!lu) return;
    var lf = lu.leaves.find(function (l) { return l.id === state.selNodeId; });
    var f = findNode(lu.unit.tree, state.selNodeId, null, null);
    var uLbl = state.unit === 'in' ? 'Inches' : 'mm';

    if (f && f.parent && lf) {
      var isV = (f.parent.dir === 'V');
      var curSpan = isV ? lf.w : lf.h;
      openModal('Resize Selected Box (' + uLbl + ')',
        '<div class="sw2d-field" style="margin-bottom:8px;"><label>Selected Box ' + (isV ? 'Width' : 'Height') + ' (' + uLbl + '):</label>' +
        '<input type="number" id="sw2d_mod_boxval" value="' + formatInputVal(curSpan) + '" step="any"></div>' +
        '<button type="button" class="sw2d-btn-primary" style="width:100%; margin-bottom:7px;" onclick="sw2dApplyBoxResize()">Apply Box Size</button>' +
        '<button type="button" class="sw2d-btn-sec" style="width:100%;" onclick="sw2dEditUnitDim(' + state.selUnitIdx + ')">Edit Full Unit ' + (state.selUnitIdx + 1) + ' W × H</button>'
      );
    } else {
      sw2dEditUnitDim(state.selUnitIdx);
    }
  };

  window.sw2dApplyBoxResize = function () {
    var layout = computeAssemblyLayout();
    var lu = layout.units[state.selUnitIdx];
    if (!lu) return;
    var lf = lu.leaves.find(function (l) { return l.id === state.selNodeId; });
    var f = findNode(lu.unit.tree, state.selNodeId, null, null);
    if (!lf || !f || !f.parent) return;
    var nv = parseUserDimToMm(document.getElementById('sw2d_mod_boxval') ? document.getElementById('sw2d_mod_boxval').value : '0');
    if (nv < 100) { alert('Size too small.'); return; }
    var isV = (f.parent.dir === 'V');
    var parentSpan = isV ? (lf.w / (f.branch === 'a' ? f.parent.ratio : (1 - f.parent.ratio)))
                         : (lf.h / (f.branch === 'a' ? f.parent.ratio : (1 - f.parent.ratio)));
    var newRatio = (f.branch === 'a') ? (nv / parentSpan) : (1 - (nv / parentSpan));
    saveUndo();
    f.parent.ratio = Math.min(0.88, Math.max(0.12, newRatio));
    sw2dCloseModal();
    sw2dRenderAll();
  };

  // Alignment Modal: Unit Vertical Alignment (Video 3) + Cross-Unit Mullion Alignment (Video 1)
  window.sw2dOpenAlignModal = function () {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var uLbl = state.unit === 'in' ? 'Inches' : 'mm';
    var html = '<div style="font-size:0.7rem; font-weight:800; color:#475569; margin-bottom:6px;">1. Unit ' + (state.selUnitIdx + 1) + ' Vertical Position:</div>';
    html += '<div style="display:grid; grid-template-columns:repeat(3,1fr); gap:5px; margin-bottom:9px;">';
    [['bottom', 'Bottom'], ['middle', 'Middle'], ['top', 'Top']].forEach(function (al) {
      var act = (u.align === al[0]);
      html += '<button type="button" onclick="sw2dSetUnitAlign(\'' + al[0] + '\')" style="padding:7px 4px; border-radius:8px; border:1px solid #cbd5e1; font-size:0.72rem; font-weight:800; cursor:pointer; background:' + (act ? '#0284c7' : '#f8fafc') + '; color:' + (act ? '#fff' : '#0f172a') + ';">' + al[1] + '</button>';
    });
    html += '</div>';
    html += '<div class="sw2d-field" style="margin-bottom:10px;"><label>Custom Offset From Floor (' + uLbl + '):</label>' +
            '<div style="display:flex; gap:5px;"><input type="number" id="sw2d_custom_off" value="' + formatInputVal(u.customOffsetMm || 0) + '" step="any">' +
            '<button type="button" class="sw2d-btn-sec" style="white-space:nowrap; padding:6px 10px;" onclick="sw2dApplyCustomOffset()">Set Offset</button></div></div>';
    html += '<div style="font-size:0.7rem; font-weight:800; color:#475569; margin-bottom:6px; border-top:1px solid #e2e8f0; padding-top:8px;">2. Mullion / Transom Alignment:</div>';
    html += '<button type="button" class="sw2d-btn-primary" style="width:100%; margin-bottom:6px;" onclick="sw2dAlignTransomsAcrossUnits()">Align Horizontal Transoms Across All Units</button>';
    html += '<button type="button" class="sw2d-btn-sec" style="width:100%;" onclick="sw2dCenterSelectedSplit()">Center Selected Mullion / Transom (50/50)</button>';
    openModal('Align Units & Mullions', html);
  };

  window.sw2dSetUnitAlign = function (mode) {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    saveUndo();
    u.align = mode;
    sw2dCloseModal();
    sw2dRenderAll();
  };

  window.sw2dApplyCustomOffset = function () {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var mm = parseUserDimToMm(document.getElementById('sw2d_custom_off') ? document.getElementById('sw2d_custom_off').value : '0');
    saveUndo();
    u.align = 'custom';
    u.customOffsetMm = Math.max(0, Math.round(mm));
    sw2dCloseModal();
    sw2dRenderAll();
  };

  window.sw2dAlignTransomsAcrossUnits = function () {
    var layout = computeAssemblyLayout();
    var refLu = layout.units[state.selUnitIdx];
    if (!refLu) return;
    var refH = refLu.splits.find(function (s) { return s.dir === 'H'; });
    var targetY = refH ? refH.y : (refLu.y + refLu.h * 0.25);
    saveUndo();
    layout.units.forEach(function (lu) {
      var hSplit = lu.splits.find(function (s) { return s.dir === 'H'; });
      if (hSplit && lu.unit.tree.kind === 'SPLIT' && lu.unit.tree.dir === 'H') {
        var r = (targetY - lu.y) / Math.max(1, lu.h);
        if (r > 0.12 && r < 0.88) lu.unit.tree.ratio = r;
      }
    });
    sw2dCloseModal();
    sw2dRenderAll();
    if (typeof showAppToast === 'function') showAppToast('Horizontal transoms aligned cleanly across units!');
  };

  window.sw2dCenterSelectedSplit = function () {
    var u = state.units[state.selUnitIdx];
    if (!u) return;
    var f = findNode(u.tree, state.selNodeId, null, null);
    if (f && f.parent) {
      saveUndo();
      f.parent.ratio = 0.5;
      sw2dCloseModal();
      sw2dRenderAll();
    } else {
      alert('Select a split box first.');
    }
  };

  // ================= MATERIAL LIST PANEL TOGGLE =================
  window.sw2dToggleMaterialList = function (forceState) {
    var panel = document.getElementById('sw2d_mat_panel');
    var btn = document.getElementById('sw2d_mat_toggle_btn');
    if (!panel) return;
    state.matOpen = (typeof forceState === 'boolean') ? forceState : !state.matOpen;
    if (state.matOpen) {
      panel.classList.add('open');
      if (btn) btn.textContent = 'Hide List';
      renderMaterialTable(sw2dComputeMaterials());
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      panel.classList.remove('open');
      if (btn) btn.textContent = 'Material List';
    }
  };

  // ================= ONE-CLICK BRAND-FREE PDF EXPORT (DRAWING + MATERIAL LIST) =================
  window.sw2dExportPdf = function () {
    if (typeof isAppActivated === 'function' && !isAppActivated()) {
      alert('PRO activation is required to generate PDF documents.');
      if (typeof openScreen === 'function') openScreen('activation', 'PRO UPGRADE & PLANS');
      return;
    }
    var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    if (!jsPDF) {
      alert('PDF library is loading, please try again in a moment.');
      return;
    }

    var mat = sw2dComputeMaterials();
    var cfg = CAT_CONFIG[state.category];
    var party = document.getElementById('sw2d_party_input') ? document.getElementById('sw2d_party_input').value.trim() : '';
    var svgStr = buildStudioSvg(true);

    function finishPdf(pngDataUrl) {
      var doc = new jsPDF('p', 'mm', 'a4');
      var today = new Date().toLocaleDateString('en-GB');
      var subTitle = cfg.name + ' | ' + fmtDim(mat.layout.totalW) + ' W x ' + fmtDim(mat.layout.totalH) + ' H';

      if (typeof drawDocHeaderWithLogo === 'function') {
        drawDocHeaderWithLogo(doc, '2D DESIGN DRAWING & MATERIAL LIST', subTitle, [15, 23, 42]);
      } else {
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, 210, 28, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(255, 255, 255);
        doc.text('2D DESIGN DRAWING & MATERIAL LIST', 14, 16);
      }

      // Summary Metadata Bar
      var y = 34;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(14, y, 182, 16, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      doc.text('CATEGORY: ' + cfg.name.toUpperCase() + (party ? ('   |   TAG: ' + party) : '') + '   |   DATE: ' + today, 17, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(51, 65, 85);
      doc.text('Profile: ' + mat.profileLabel + '   |   Color: ' + mat.frameColor + '   |   Glass: ' + mat.glassSpec, 17, y + 10.5);
      doc.text('Overall Size: ' + fmtDim(mat.layout.totalW) + ' W x ' + fmtDim(mat.layout.totalH) + ' H   |   Net Area: ' + mat.netSqFt.toFixed(2) + ' Sq.Ft   |   Total Glass: ' + mat.totalGlassPcs + ' Pcs (' + mat.totalGlassSqFt.toFixed(2) + ' Sq.Ft)', 17, y + 14.8);
      y += 20;

      // Embed 2D Drawing Image
      var drawBoxH = 82;
      doc.setDrawColor(203, 213, 225);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(14, y, 182, drawBoxH, 2, 2, 'FD');
      if (pngDataUrl) {
        try {
          doc.addImage(pngDataUrl, 'PNG', 18, y + 2, 174, drawBoxH - 4);
        } catch (e) {}
      } else {
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text('2D Layout: ' + state.units.length + ' Joined Unit(s) — ' + fmtDim(mat.layout.totalW) + ' W x ' + fmtDim(mat.layout.totalH) + ' H', 105, y + drawBoxH / 2, { align: 'center' });
      }
      y += drawBoxH + 6;

      // Complete Material & Cutting List Table
      var bodyRows = [];
      var lastG = '';
      mat.rows.forEach(function (r) {
        if (r.group !== lastG) {
          lastG = r.group;
          bodyRows.push([{ content: r.group, colSpan: 4, styles: { fillColor: [239, 246, 255], textColor: [30, 58, 138], fontStyle: 'bold', fontSize: 7.5 } }]);
        }
        bodyRows.push([r.item, r.size, r.qty, r.total]);
      });

      doc.autoTable({
        startY: y,
        head: [['Material / Component', 'Cut Size / Specification', 'Quantity', 'Total / Purchase']],
        body: bodyRows,
        theme: 'grid',
        margin: { left: 14, right: 14 },
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.6, textColor: [15, 23, 42], cellPadding: 2.2 },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 60 },
          1: { cellWidth: 62 },
          2: { halign: 'center', cellWidth: 26 },
          3: { halign: 'center', fontStyle: 'bold', textColor: [3, 105, 161], cellWidth: 34 }
        }
      });

      var safeName = '2D_Design_' + state.category.toUpperCase() + '_' + Date.now() + '.pdf';
      doc.save(safeName);
    }

    // Convert live SVG to crisp PNG using offscreen Canvas
    try {
      var img = new Image();
      var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      img.onload = function () {
        try {
          var cvs = document.createElement('canvas');
          cvs.width = 1080;
          cvs.height = 780;
          var ctx = cvs.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cvs.width, cvs.height);
          ctx.drawImage(img, 0, 0, cvs.width, cvs.height);
          var png = cvs.toDataURL('image/png');
          URL.revokeObjectURL(url);
          finishPdf(png);
        } catch (err) {
          URL.revokeObjectURL(url);
          finishPdf(null);
        }
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        finishPdf(null);
      };
      img.src = url;
    } catch (e) {
      finishPdf(null);
    }
  };

  // ================= SEND COMBINED DESIGN TO PRO QUOTATION / BILL =================
  window.sw2dAddToBill = function () {
    var mat = sw2dComputeMaterials();
    var cfg = CAT_CONFIG[state.category];
    var party = document.getElementById('sw2d_party_input') ? document.getElementById('sw2d_party_input').value.trim() : '';
    var gParts = mat.glassSpec.split(' ');
    var gThick = (gParts[0] || '5') + ' ' + (gParts[1] || 'mm');
    var gType = gParts.slice(2).join(' ') || 'Clear';
    var hFt = Number(((mat.layout.totalH / 25.4) / 12).toFixed(2));
    var wFt = Number(((mat.layout.totalW / 25.4) / 12).toFixed(2));
    var itemType = state.category === 'upvc' ? 'uPVC Casement Window'
                  : (state.category === 'euro' ? 'Domal 27x65 (2-Track)' : 'Partition 2.5x1.5 (Glass + ACP)');
    var rate = (typeof calculateSuggestedRate === 'function')
      ? calculateSuggestedRate(itemType, '1.5 mm', mat.frameColor, gThick, gType, gType.indexOf('Toughened') !== -1)
      : 420;

    if (typeof billItems !== 'undefined' && Array.isArray(billItems)) {
      billItems.push({
        type: cfg.name + ' (' + mat.profileLabel.split('(')[0].trim() + ')',
        location: party || '2D Combined Unit',
        color: mat.frameColor,
        thickness: state.category === 'upvc' ? 'uPVC' : '1.5 mm',
        glass_thick: gThick,
        glass_type: gType,
        toughened: gType.indexOf('Toughened') !== -1,
        h: hFt,
        w: wFt,
        unit: 'ft',
        qty: 1,
        rate: rate,
        area: mat.netSqFt,
        price: mat.netSqFt * rate
      });
      if (typeof refreshQueueText === 'function') refreshQueueText();
      if (typeof autoCalcAdvance === 'function') autoCalcAdvance();
      if (typeof openScreen === 'function') openScreen('quotation', 'PRO QUOTATION');
    }
  };

  // Backward-compatible redirects for any legacy calls to renderCadStudio / upvc_cad_studio
  window.renderCadStudio = function () { sw2dRenderAll(); };
  window.renderUpvcCadStudio = function () { sw2dSwitchCategory('upvc', true); };

  if (typeof window.openScreen === 'function') {
    var _origOpenSw2d = window.openScreen;
    window.openScreen = function (name, title) {
      if (name === 'upvc_cad_studio') {
        var r1 = _origOpenSw2d.call(this, 'cad_studio', '2D DESIGN STUDIO');
        setTimeout(function () { sw2dSwitchCategory('upvc', true); }, 20);
        return r1;
      }
      var r = _origOpenSw2d.apply(this, arguments);
      if (name === 'cad_studio') {
        setTimeout(function () { populateProfileDropdown(); sw2dRenderAll(); }, 20);
      }
      return r;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      populateProfileDropdown();
      sw2dRenderAll();
    }, 100);
  });
})();

