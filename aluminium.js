// =========================================================================
// SMART WORKER PRO v172 - MODULE 3: aluminium.js
// Domal, Sliding, Casement, Door, Partition, Ceiling & Live 2D Color/Glass Preview
// =========================================================================

// =========================================================================
// 1. LIVE CUSTOMER 2D ALUMINIUM COLOR & GLASS SHADE VISUALIZER (v69)
// =========================================================================
function getAluVisualPalette(aluColorStr) {
  var s = String(aluColorStr || 'Powder Coated Black').toLowerCase();
  if (s.indexOf('golden') !== -1 || s.indexOf('gold') !== -1) {
    return { c1: '#f59e0b', c2: '#fde68a', c3: '#b45309', stroke: '#78350f', name: aluColorStr };
  }
  if (s.indexOf('champagne') !== -1) {
    return { c1: '#d6c7a1', c2: '#f5ebd6', c3: '#9c8858', stroke: '#5c4d2c', name: aluColorStr };
  }
  if (s.indexOf('wooden') !== -1 && s.indexOf('walnut') !== -1) {
    return { c1: '#5c2c16', c2: '#7c3f23', c3: '#3e1c0c', stroke: '#271006', name: aluColorStr };
  }
  if (s.indexOf('wooden') !== -1 || s.indexOf('teak') !== -1) {
    return { c1: '#9a5226', c2: '#c2713d', c3: '#6e3614', stroke: '#431e08', name: aluColorStr };
  }
  if (s.indexOf('white') !== -1) {
    return { c1: '#f8fafc', c2: '#ffffff', c3: '#cbd5e1', stroke: '#64748b', name: aluColorStr };
  }
  if (s.indexOf('ivory') !== -1 || s.indexOf('cream') !== -1) {
    return { c1: '#fef9c3', c2: '#fefce8', c3: '#fde047', stroke: '#a16207', name: aluColorStr };
  }
  if (s.indexOf('brown') !== -1) {
    return { c1: '#451a03', c2: '#78350f', c3: '#290f02', stroke: '#1c0a00', name: aluColorStr };
  }
  if (s.indexOf('grey') !== -1 || s.indexOf('charcoal') !== -1) {
    return { c1: '#475569', c2: '#64748b', c3: '#334155', stroke: '#0f172a', name: aluColorStr };
  }
  if (s.indexOf('red') !== -1) {
    return { c1: '#b91c1c', c2: '#ef4444', c3: '#7f1d1d', stroke: '#450a0a', name: aluColorStr };
  }
  if (s.indexOf('blue') !== -1) {
    return { c1: '#1d4ed8', c2: '#3b82f6', c3: '#1e3a8a', stroke: '#172554', name: aluColorStr };
  }
  if (s.indexOf('green') !== -1) {
    return { c1: '#15803d', c2: '#22c55e', c3: '#14532d', stroke: '#052e16', name: aluColorStr };
  }
  if (s.indexOf('silver') !== -1 || s.indexOf('natural') !== -1) {
    return { c1: '#cbd5e1', c2: '#f1f5f9', c3: '#94a3b8', stroke: '#475569', name: aluColorStr };
  }
  // Default: Jet Black / Anodized Black
  return { c1: '#1e293b', c2: '#334155', c3: '#0f172a', stroke: '#020617', name: aluColorStr };
}

function getGlassVisualPalette(glassTypeStr) {
  var g = String(glassTypeStr || 'Clear').toLowerCase();
  if (g.indexOf('black') !== -1) {
    return { g1: '#1e293b', g2: '#475569', op: '0.82', shine: '#94a3b8', label: glassTypeStr };
  }
  if (g.indexOf('one way blue') !== -1) {
    return { g1: '#0284c7', g2: '#38bdf8', op: '0.92', shine: '#e0f2fe', label: glassTypeStr };
  }
  if (g.indexOf('blue') !== -1) {
    return { g1: '#0369a1', g2: '#7dd3fc', op: '0.78', shine: '#e0f2fe', label: glassTypeStr };
  }
  if (g.indexOf('one way brown') !== -1 || g.indexOf('brown') !== -1) {
    return { g1: '#78350f', g2: '#d97706', op: '0.82', shine: '#fef3c7', label: glassTypeStr };
  }
  if (g.indexOf('one way green') !== -1 || g.indexOf('green') !== -1) {
    return { g1: '#047857', g2: '#34d399', op: '0.82', shine: '#d1fae5', label: glassTypeStr };
  }
  if (g.indexOf('one way gold') !== -1 || g.indexOf('gold') !== -1) {
    return { g1: '#b45309', g2: '#fbbf24', op: '0.90', shine: '#fef9c3', label: glassTypeStr };
  }
  if (g.indexOf('one way silver') !== -1 || g.indexOf('reflective') !== -1) {
    return { g1: '#64748b', g2: '#e2e8f0', op: '0.92', shine: '#ffffff', label: glassTypeStr };
  }
  if (g.indexOf('grey') !== -1) {
    return { g1: '#475569', g2: '#94a3b8', op: '0.78', shine: '#f1f5f9', label: glassTypeStr };
  }
  if (g.indexOf('frosted') !== -1 || g.indexOf('pinhead') !== -1 || g.indexOf('bajri') !== -1) {
    return { g1: '#e2e8f0', g2: '#f8fafc', op: '0.94', shine: '#ffffff', frosted: true, label: glassTypeStr };
  }
  if (g.indexOf('extra clear') !== -1) {
    return { g1: '#e0f2fe', g2: '#f8fafc', op: '0.55', shine: '#ffffff', label: glassTypeStr };
  }
  // Default Clear Glass
  return { g1: '#bae6fd', g2: '#e0f2fe', op: '0.68', shine: '#ffffff', label: glassTypeStr };
}

// =========================================================================
// CUSTOM CASEMENT INTERACTIVE SECTION DESIGNER (ANY POSITION FIX/OPEN/JALI/ACP)
// =========================================================================
var cc_top_sections = ['OPEN'];
var cc_bot_sections = [];
var csmCurrentPrefix = 'cc';
var csmCurrentZoom = 1.0;

function getCasementSecStyle(secType) {
  if (secType === 'OPEN') return { bg: '#0284c7', fg: '#fff', lbl: 'OPEN', full: 'Open Sash (Glass)' };
  if (secType === 'JALI_OPEN') return { bg: '#16a34a', fg: '#fff', lbl: 'JALI (O)', full: 'Open Jali Sash' };
  if (secType === 'JALI_FIX') return { bg: '#0d9488', fg: '#fff', lbl: 'JALI (F)', full: 'Fix Jali / Mesh' };
  if (secType === 'ACP') return { bg: '#ea580c', fg: '#fff', lbl: 'ACP', full: 'Fix ACP Board' };
  return { bg: '#475569', fg: '#fff', lbl: 'FIX', full: 'Fix Glass' };
}

function nextCasementSecType(curr) {
  var order = ['FIX', 'OPEN', 'JALI_OPEN', 'JALI_FIX', 'ACP'];
  var idx = order.indexOf(curr);
  return order[(idx + 1) % order.length];
}

function syncCasementSectionsFromInputs() {
  var topCols = Math.max(1, Math.min(8, parseInt(document.getElementById('cc_top_cols')?.value) || 1));
  var topOpen = Math.max(0, Math.min(topCols, parseInt(document.getElementById('cc_top_open')?.value) || 0));
  var botCols = Math.max(0, Math.min(8, parseInt(document.getElementById('cc_bot_cols')?.value) || 0));
  var botOpen = Math.max(0, Math.min(botCols, parseInt(document.getElementById('cc_bot_open')?.value) || 0));

  cc_top_sections = [];
  for (var i = 0; i < topCols; i++) {
    // Smart default: if 4 cols & 2 open, place open in middle; otherwise first topOpen
    if (topCols >= 3 && topOpen > 0 && topOpen < topCols) {
      var leftFix = Math.floor((topCols - topOpen) / 2);
      cc_top_sections.push((i >= leftFix && i < leftFix + topOpen) ? 'OPEN' : 'FIX');
    } else {
      cc_top_sections.push(i < topOpen ? 'OPEN' : 'FIX');
    }
  }
  cc_bot_sections = [];
  for (var j = 0; j < botCols; j++) {
    if (botCols >= 3 && botOpen > 0 && botOpen < botCols) {
      var leftBFix = Math.floor((botCols - botOpen) / 2);
      cc_bot_sections.push((j >= leftBFix && j < leftBFix + botOpen) ? 'OPEN' : 'FIX');
    } else {
      cc_bot_sections.push(j < botOpen ? 'OPEN' : 'FIX');
    }
  }
  renderCasementSectionDesigner();
  renderLiveColorGlassPreview('cc');
}

function ensureCasementSectionsCount() {
  var topCols = Math.max(1, Math.min(8, parseInt(document.getElementById('cc_top_cols')?.value) || 1));
  var botCols = Math.max(0, Math.min(8, parseInt(document.getElementById('cc_bot_cols')?.value) || 0));
  while (cc_top_sections.length < topCols) cc_top_sections.push('FIX');
  if (cc_top_sections.length > topCols) cc_top_sections = cc_top_sections.slice(0, topCols);
  while (cc_bot_sections.length < botCols) cc_bot_sections.push('FIX');
  if (cc_bot_sections.length > botCols) cc_bot_sections = cc_bot_sections.slice(0, botCols);
}

function toggleCasementSection(rowName, idx) {
  ensureCasementSectionsCount();
  if (rowName === 'top' && cc_top_sections[idx] !== undefined) {
    cc_top_sections[idx] = nextCasementSecType(cc_top_sections[idx]);
    var openCount = cc_top_sections.filter(s => s === 'OPEN' || s === 'JALI_OPEN').length;
    if (document.getElementById('cc_top_open')) document.getElementById('cc_top_open').value = String(openCount);
  } else if (rowName === 'bot' && cc_bot_sections[idx] !== undefined) {
    cc_bot_sections[idx] = nextCasementSecType(cc_bot_sections[idx]);
    var bOpenCount = cc_bot_sections.filter(s => s === 'OPEN' || s === 'JALI_OPEN').length;
    if (document.getElementById('cc_bot_open')) document.getElementById('cc_bot_open').value = String(bOpenCount);
  }
  renderCasementSectionDesigner();
  renderLiveColorGlassPreview('cc');
  var modal = document.getElementById('customerShowroomModal');
  if (modal && modal.style.display === 'flex' && csmCurrentPrefix === 'cc') {
    openCustomerShowroomModal('cc');
  }
}

function applyCasementPreset(mode) {
  ensureCasementSectionsCount();
  var n = cc_top_sections.length;
  var nb = cc_bot_sections.length;
  if (mode === 'mid_open') {
    var openN = Math.max(1, n >= 3 ? n - 2 : 1);
    var leftFix = Math.floor((n - openN) / 2);
    cc_top_sections = cc_top_sections.map((_, i) => (i >= leftFix && i < leftFix + openN) ? 'OPEN' : 'FIX');
    cc_bot_sections = cc_bot_sections.map(() => 'FIX');
  } else if (mode === 'sides_open') {
    cc_top_sections = cc_top_sections.map((_, i) => (i === 0 || i === n - 1) ? 'OPEN' : 'FIX');
    cc_bot_sections = cc_bot_sections.map(() => 'FIX');
  } else if (mode === 'all_jali') {
    cc_top_sections = cc_top_sections.map(() => 'JALI_OPEN');
    cc_bot_sections = cc_bot_sections.map(() => 'JALI_FIX');
  }
  if (document.getElementById('cc_top_open')) {
    document.getElementById('cc_top_open').value = String(cc_top_sections.filter(s => s === 'OPEN' || s === 'JALI_OPEN').length);
  }
  if (document.getElementById('cc_bot_open')) {
    document.getElementById('cc_bot_open').value = String(cc_bot_sections.filter(s => s === 'OPEN' || s === 'JALI_OPEN').length);
  }
  renderCasementSectionDesigner();
  renderLiveColorGlassPreview('cc');
}

function renderCasementSectionDesigner() {
  var box = document.getElementById('cc_section_grid_controls');
  if (!box) return;
  ensureCasementSectionsCount();
  var html = '<div style="display:grid; grid-template-columns:repeat(' + cc_top_sections.length + ', 1fr); gap:4px;">';
  cc_top_sections.forEach(function(sec, idx) {
    var st = getCasementSecStyle(sec);
    html += '<button type="button" onclick="toggleCasementSection(\'top\',' + idx + ')" style="background:' + st.bg + '; color:' + st.fg + '; border:none; border-radius:6px; padding:6px 2px; font-size:0.68rem; font-weight:800; cursor:pointer;">T' + (idx + 1) + ': ' + st.lbl + '</button>';
  });
  html += '</div>';
  if (cc_bot_sections.length > 0) {
    html += '<div style="display:grid; grid-template-columns:repeat(' + cc_bot_sections.length + ', 1fr); gap:4px;">';
    cc_bot_sections.forEach(function(sec, idx) {
      var st = getCasementSecStyle(sec);
      html += '<button type="button" onclick="toggleCasementSection(\'bot\',' + idx + ')" style="background:' + st.bg + '; color:' + st.fg + '; border:none; border-radius:6px; padding:6px 2px; font-size:0.68rem; font-weight:800; cursor:pointer;">B' + (idx + 1) + ': ' + st.lbl + '</button>';
    });
    html += '</div>';
  }
  box.innerHTML = html;
}

function buildWindowDoorSvgPreview(prefix, svgWidth, svgHeight, isFullScreen) {
  svgWidth = svgWidth || 360;
  svgHeight = svgHeight || 220;

  var aluColor = getModuleAluColor(prefix);
  var aluThick = getModuleAluThick(prefix);
  var gTypeEl = document.getElementById(prefix + '_g_type');
  var gThickEl = document.getElementById(prefix + '_g_thick');
  var gType = gTypeEl ? gTypeEl.value : 'Clear';
  var gThick = gThickEl ? gThickEl.value : '5 mm';

  var aluPal = getAluVisualPalette(aluColor);
  var glsPal = getGlassVisualPalette(gType);
  var globalIsJali = gType.toLowerCase().indexOf('jali') !== -1 || gType.toLowerCase().indexOf('mesh') !== -1;

  var uid = prefix + '_' + Math.floor(Math.random() * 10000);
  var svgStyle = isFullScreen
    ? 'width:100%; height:100%; max-height:100%; display:block; margin:0 auto;'
    : ('max-height:' + svgHeight + 'px; display:block; margin:0 auto;');
  var isCcTall = (prefix === 'cc');
  var vbH = isCcTall ? 360 : 220;
  var svg = '<svg viewBox="0 0 360 ' + vbH + '" preserveAspectRatio="xMidYMid meet" width="100%" style="' + svgStyle + '">';
  svg += '<defs>';
  svg += '<linearGradient id="aluGrad_' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%">';
  svg += '<stop offset="0%" stop-color="' + aluPal.c1 + '"/>';
  svg += '<stop offset="50%" stop-color="' + aluPal.c2 + '"/>';
  svg += '<stop offset="100%" stop-color="' + aluPal.c3 + '"/>';
  svg += '</linearGradient>';
  svg += '<linearGradient id="glsGrad_' + uid + '" x1="0%" y1="0%" x2="100%" y2="100%">';
  svg += '<stop offset="0%" stop-color="' + glsPal.g1 + '" stop-opacity="' + glsPal.op + '"/>';
  svg += '<stop offset="55%" stop-color="' + glsPal.g2 + '" stop-opacity="' + glsPal.op + '"/>';
  svg += '<stop offset="100%" stop-color="' + glsPal.g1 + '" stop-opacity="' + glsPal.op + '"/>';
  svg += '</linearGradient>';
  svg += '<pattern id="jaliMesh_' + uid + '" width="8" height="8" patternUnits="userSpaceOnUse">';
  svg += '<rect width="8" height="8" fill="#ecfdf5"/>';
  svg += '<path d="M 0 0 L 8 8 M 8 0 L 0 8" stroke="#065f46" stroke-width="1.05" stroke-opacity="0.8"/>';
  svg += '<path d="M 4 0 L 4 8 M 0 4 L 8 4" stroke="#10b981" stroke-width="0.5" stroke-opacity="0.55"/>';
  svg += '</pattern>';
  svg += '</defs>';

  var drawPanelFill = function(x, y, w, h, matType, badgeTxt, clickAttr) {
    var out = '<g ' + (clickAttr || '') + ' style="' + (clickAttr ? 'cursor:pointer;' : '') + '">';
    if (matType === 'WINDOW') {
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.3"/>';
      var gx = x + 5, gy = y + 5, gw = Math.max(4, w - 10), gh = Math.max(4, h - 10);
      out += '<rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" fill="url(#glsGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="0.9"/>';
      out += '<polyline points="' + gx + ',' + gy + ' ' + (gx + gw) + ',' + (gy + gh / 2) + ' ' + gx + ',' + (gy + gh) + '" fill="none" stroke="#ffffff" stroke-width="1.1" stroke-dasharray="3,2" stroke-opacity="0.85"/>';
      out += '<rect x="' + (x + w - 4.5) + '" y="' + (y + h / 2 - 5) + '" width="2.2" height="10" rx="1" fill="#fbbf24" stroke="#78350f" stroke-width="0.5"/>';
      if (gw >= 22) {
        out += '<text x="' + (x + w / 2) + '" y="' + (y + h - 7) + '" font-size="6.5" font-weight="bold" fill="#5b21b6" text-anchor="middle">WIN</text>';
      }
    } else if (matType === 'ACP') {
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#94a3b8" stroke="' + aluPal.stroke + '" stroke-width="1"/>';
      out += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 3.5) + '" font-size="9" font-weight="bold" fill="#0f172a" text-anchor="middle">' + (badgeTxt || 'ACP') + '</text>';
    } else if (matType === 'JALI' || (matType === 'GLASS' && globalIsJali)) {
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#jaliMesh_' + uid + ')" stroke="#059669" stroke-width="1.3"/>';
      var bw = Math.min(w - 4, 34);
      if (bw >= 18) {
        out += '<rect x="' + (x + w / 2 - bw / 2) + '" y="' + (y + h / 2 - 6) + '" width="' + bw + '" height="12" rx="3" fill="#ffffff" fill-opacity="0.88"/>';
        out += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 3) + '" font-size="7.5" font-weight="bold" fill="#065f46" text-anchor="middle">' + (badgeTxt || 'JALI') + '</text>';
      }
    } else {
      out += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#glsGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1"/>';
      out += '<line x1="' + (x + 6) + '" y1="' + (y + h - 6) + '" x2="' + (x + w - 6) + '" y2="' + (y + 6) + '" stroke="' + glsPal.shine + '" stroke-width="2" stroke-opacity="0.6"/>';
      if (badgeTxt) {
        out += '<text x="' + (x + w / 2) + '" y="' + (y + h - 6) + '" font-size="7" font-weight="bold" fill="#0f172a" fill-opacity="0.7" text-anchor="middle">' + badgeTxt + '</text>';
      }
    }
    out += '</g>';
    return out;
  };

  var isDoor = (prefix === 'dr') || (prefix === 'q' && document.getElementById('q_type') && document.getElementById('q_type').value.indexOf('Door') !== -1 && document.getElementById('q_type').value.indexOf('Partition') === -1);
  var isPart = (prefix === 'pt') || (prefix === 'q' && document.getElementById('q_type') && document.getElementById('q_type').value.indexOf('Partition') !== -1);
  var isCasement = (prefix === 'cc');

  if (isDoor) {
    var palla = (document.getElementById('dr_palla') && document.getElementById('dr_palla').value === '1') ? 1 : 2;
    var numParts = (prefix === 'dr' && document.getElementById('dr_rows')) ? Math.max(1, Math.min(6, parseInt(document.getElementById('dr_rows').value) || 2)) : 2;
    if (prefix === 'dr' && typeof ensureDrRowConfigsCount === 'function') ensureDrRowConfigsCount(numParts);

    // Resolve PROPORTIONAL heights for each Door part!
    var raw_dh = safeEval(document.getElementById('dr_h') ? document.getElementById('dr_h').value : '84') || 84;
    var is_d_mm = document.getElementById('dr_unit') && document.getElementById('dr_unit').value.indexOf('Millimeter') !== -1;
    var d_h_in = is_d_mm ? (raw_dh / 25.4) : raw_dh;
    var top_h = parseFloat(document.getElementById('dr_top_h')?.value) || 2.5;
    var bot_h = parseFloat(document.getElementById('dr_bot_h')?.value) || 4.0;
    var mid_h = parseFloat(document.getElementById('dr_mid_h')?.value) || 2.5;
    var total_open_h = Math.max(12, d_h_in - 1.75 - top_h - bot_h - ((numParts - 1) * mid_h));
    var resolvedH = (typeof resolveRowHeightsGeneric === 'function' && prefix === 'dr')
      ? resolveRowHeightsGeneric(dr_row_configs, total_open_h, numParts)
      : Array(numParts).fill(total_open_h / numParts);
    var sumResH = resolvedH.reduce((a, b) => a + b, 0) || 1;

    var dx = palla === 1 ? 115 : 65;
    var dw = palla === 1 ? 130 : 230;
    var dh = 200;
    var dy = 10;

    svg += '<rect x="' + dx + '" y="' + dy + '" width="' + dw + '" height="' + dh + '" rx="3" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="2.4"/>';
    var leafW = (dw - 16) / palla;
    for (var l = 0; l < palla; l++) {
      var lx = dx + 8 + (l * leafW);
      var ly = dy + 8;
      var lh = dh - 16;
      svg += '<rect x="' + lx + '" y="' + ly + '" width="' + leafW + '" height="' + lh + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.6"/>';

      var innerX = lx + 8;
      var innerW = leafW - 16;
      var availH = lh - 16;
      var railGap = 5;
      var totalGaps = (numParts - 1) * railGap;
      var drawAvailH = availH - totalGaps;
      var curY = ly + 8;

      for (var r = 0; r < numParts; r++) {
        var cfgIdx = numParts - 1 - r;
        var matType = (prefix === 'dr' && typeof dr_row_configs !== 'undefined' && dr_row_configs[cfgIdx])
          ? dr_row_configs[cfgIdx].mat
          : (r === numParts - 1 && numParts > 1 ? 'ACP' : 'GLASS');
        var partH = Math.max(14, (resolvedH[cfgIdx] / sumResH) * drawAvailH);
        var clickH = (prefix === 'dr') ? ('onclick="toggleDrRowMaterial(' + cfgIdx + ')"') : '';
        svg += drawPanelFill(innerX, curY, innerW, partH, matType, matType === 'JALI' ? 'JALI' : (matType === 'ACP' ? 'ACP' : ''), clickH);
        curY += partH + railGap;
      }

      var hx = (l === 0 && palla === 2) ? (lx + leafW - 6) : (lx + 3.5);
      svg += '<rect x="' + hx + '" y="' + (ly + lh * 0.46) + '" width="3.2" height="20" rx="1.6" fill="#fbbf24" stroke="#78350f" stroke-width="0.6"/>';
    }
  } else if (isCasement) {
    ensureCasementSectionsCount();
    var topCols = cc_top_sections.length;
    var botCols = cc_bot_sections.length;

    var rawCh = (typeof safeEval === 'function' && document.getElementById('cc_h')) ? safeEval(document.getElementById('cc_h').value) : 0;
    var rawCw = (typeof safeEval === 'function' && document.getElementById('cc_w')) ? safeEval(document.getElementById('cc_w').value) : 0;
    var rawBotH = (typeof safeEval === 'function' && document.getElementById('cc_bot_h')) ? safeEval(document.getElementById('cc_bot_h').value) : 0;
    var isCcMm = document.getElementById('cc_unit') && document.getElementById('cc_unit').value.indexOf('Millimeter') !== -1;
    var chIn = rawCh > 0 ? (isCcMm ? rawCh / 25.4 : rawCh) : 60;
    var cwIn = rawCw > 0 ? (isCcMm ? rawCw / 25.4 : rawCw) : 54;
    var cBotIn = rawBotH > 0 ? (isCcMm ? rawBotH / 25.4 : rawBotH) : 0;
    var dispCc = function(vIn) {
      if (isCcMm) return Math.round(vIn * 25.4) + ' mm';
      return (typeof toFractionInch === 'function') ? toFractionInch(vIn) : (vIn.toFixed(1) + '"');
    };

    // Taller, grand CAD proportions inside 360x360 canvas
    var maxDrawW = 296, maxDrawH = 304;
    var ratio = cwIn / Math.max(12, chIn);
    var ww, wh;
    if (ratio >= 1.15) {
      ww = maxDrawW;
      wh = Math.max(216, Math.min(maxDrawH, Math.round(maxDrawW / ratio)));
    } else {
      wh = maxDrawH;
      ww = Math.max(198, Math.min(maxDrawW, Math.round(maxDrawH * ratio)));
    }
    var wx = Math.round((360 - ww) / 2) + 8;
    var wy = Math.round((360 - wh) / 2) + 10;

    // CAD Dimension Lines (Top Total Width & Left Total Height)
    svg += '<line x1="' + wx + '" y1="' + (wy - 11) + '" x2="' + (wx + ww) + '" y2="' + (wy - 11) + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<line x1="' + wx + '" y1="' + (wy - 15) + '" x2="' + wx + '" y2="' + (wy - 7) + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<line x1="' + (wx + ww) + '" y1="' + (wy - 15) + '" x2="' + (wx + ww) + '" y2="' + (wy - 7) + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<rect x="' + (wx + ww / 2 - 34) + '" y="' + (wy - 20) + '" width="68" height="14" rx="3" fill="#eff6ff" stroke="#93c5fd" stroke-width="0.8"/>';
    svg += '<text x="' + (wx + ww / 2) + '" y="' + (wy - 10) + '" font-size="8.5" font-weight="bold" fill="#0369a1" text-anchor="middle">W: ' + dispCc(cwIn) + '</text>';

    svg += '<line x1="' + (wx - 12) + '" y1="' + wy + '" x2="' + (wx - 12) + '" y2="' + (wy + wh) + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<line x1="' + (wx - 16) + '" y1="' + wy + '" x2="' + (wx - 8) + '" y2="' + wy + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<line x1="' + (wx - 16) + '" y1="' + (wy + wh) + '" x2="' + (wx - 8) + '" y2="' + (wy + wh) + '" stroke="#0284c7" stroke-width="1.2"/>';
    svg += '<text x="' + (wx - 16) + '" y="' + (wy + wh / 2) + '" font-size="8.5" font-weight="bold" fill="#0369a1" text-anchor="middle" transform="rotate(-90 ' + (wx - 16) + ',' + (wy + wh / 2) + ')">H: ' + dispCc(chIn) + '</text>';

    svg += '<rect x="' + wx + '" y="' + wy + '" width="' + ww + '" height="' + wh + '" rx="4" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="2.6"/>';

    var innerX = wx + 9, innerY = wy + 9, innerW = ww - 18, innerH = wh - 18;
    svg += '<rect x="' + innerX + '" y="' + innerY + '" width="' + innerW + '" height="' + innerH + '" fill="#0f172a"/>';

    var hasBottom = (botCols > 0);
    var transomH = hasBottom ? 7 : 0;
    var topRatio = (typeof cc_cad_top_pct === 'number' && cc_cad_top_pct >= 30 && cc_cad_top_pct <= 85) ? (cc_cad_top_pct / 100) : 0.65;
    if (hasBottom && cBotIn > 0 && cBotIn < chIn - 4) {
      topRatio = Math.max(0.25, Math.min(0.85, (chIn - cBotIn) / chIn));
    }
    var topH = hasBottom ? Math.round((innerH - transomH) * topRatio) : innerH;
    var botH = hasBottom ? (innerH - transomH - topH) : 0;
    var topRealH = hasBottom ? (cBotIn > 0 && cBotIn < chIn ? (chIn - cBotIn) : (chIn * topRatio)) : chIn;
    var botRealH = hasBottom ? Math.max(1, chIn - topRealH) : 0;

    var drawCasementRow = function(rowName, rowY, rowH, secArr, rowRealH) {
      var colsCount = secArr.length;
      var gap = 5.5;
      var secW = (innerW - ((colsCount - 1) * gap)) / colsCount;
      var panelRealW = cwIn / Math.max(1, colsCount);
      for (var c = 0; c < colsCount; c++) {
        var sx = innerX + c * (secW + gap);
        if (c > 0) {
          svg += '<rect x="' + (sx - gap) + '" y="' + rowY + '" width="' + gap + '" height="' + rowH + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="0.8"/>';
        }
        var secType = secArr[c];
        var clickAttr = 'onclick="toggleCasementSection(\'' + rowName + '\',' + c + ')"';
        var isOpen = (secType === 'OPEN' || secType === 'JALI_OPEN');
        var matType = (secType === 'JALI_OPEN' || secType === 'JALI_FIX') ? 'JALI' : (secType === 'ACP' ? 'ACP' : 'GLASS');

        if (isOpen) {
          svg += '<g ' + clickAttr + ' style="cursor:pointer;">';
          svg += '<rect x="' + (sx + 1) + '" y="' + (rowY + 1) + '" width="' + (secW - 2) + '" height="' + (rowH - 2) + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.5"/>';
          var gx = sx + 6.5, gy = rowY + 6.5, gw = Math.max(6, secW - 13), gh = Math.max(6, rowH - 13);
          svg += drawPanelFill(gx, gy, gw, gh, matType, matType === 'JALI' ? 'JALI (OPEN)' : 'OPEN', '');
          svg += '<polyline points="' + gx + ',' + gy + ' ' + (gx + gw) + ',' + (gy + gh / 2) + ' ' + gx + ',' + (gy + gh) + '" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-dasharray="4,2.5" stroke-opacity="0.88"/>';
          svg += '<rect x="' + (sx + secW - 5.5) + '" y="' + (rowY + rowH / 2 - 9) + '" width="3" height="18" rx="1.4" fill="#fbbf24" stroke="#78350f" stroke-width="0.7"/>';
          svg += '</g>';
        } else {
          svg += drawPanelFill(sx + 1, rowY + 1, secW - 2, rowH - 2, matType, matType === 'JALI' ? 'JALI (FIX)' : (matType === 'ACP' ? 'ACP' : 'FIX'), clickAttr);
        }
        if (secW >= 36 && rowH >= 32) {
          svg += '<text x="' + (sx + secW / 2) + '" y="' + (rowY + 16) + '" font-size="6.8" font-weight="bold" fill="#0f172a" fill-opacity="0.82" text-anchor="middle" style="pointer-events:none;">' + dispCc(panelRealW) + ' × ' + dispCc(rowRealH) + '</text>';
        }
      }
    };

    drawCasementRow('top', innerY, topH, cc_top_sections, topRealH);
    if (hasBottom) {
      svg += '<rect x="' + innerX + '" y="' + (innerY + topH) + '" width="' + innerW + '" height="' + transomH + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1"/>';
      drawCasementRow('bot', innerY + topH + transomH, botH, cc_bot_sections, botRealH);
    }
  } else if (isPart) {
    var ptCols = (prefix === 'pt' && document.getElementById('pt_cols')) ? Math.max(1, Math.min(10, parseInt(document.getElementById('pt_cols').value) || 3)) : 3;
    var ptRows = (prefix === 'pt' && document.getElementById('pt_rows')) ? Math.max(1, Math.min(8, parseInt(document.getElementById('pt_rows').value) || 3)) : 3;
    if (prefix === 'pt' && typeof ensurePtRowConfigsCount === 'function') ensurePtRowConfigsCount(ptRows);
    if (prefix === 'pt' && typeof ensurePtColConfigsCount === 'function') ensurePtColConfigsCount(ptCols);

    var raw_ph = safeEval(document.getElementById('pt_h') ? document.getElementById('pt_h').value : '96') || 96;
    var raw_pw = safeEval(document.getElementById('pt_w') ? document.getElementById('pt_w').value : '120') || 120;
    var is_pmm = document.getElementById('pt_unit') && document.getElementById('pt_unit').value.indexOf('Millimeter') !== -1;
    var p_h_in = is_pmm ? (raw_ph / 25.4) : raw_ph;
    var p_w_in = is_pmm ? (raw_pw / 25.4) : raw_pw;
    var halfWallHIn = parseFloat(document.getElementById('pt_halfwall_h')?.value) || 36;
    var doorHIn = parseFloat(document.getElementById('pt_dh')?.value) || 84;
    var t_face = parseFloat(document.getElementById('pt_tube_face')?.value) || 1.5;
    var b_face = parseFloat(document.getElementById('pt_bot_face')?.value) || 1.5;

    var pt_open_h = Math.max(12, p_h_in - b_face - (ptRows * t_face));
    var ptResH = (prefix === 'pt' && typeof resolvePartitionRowHeights === 'function')
      ? resolvePartitionRowHeights(pt_open_h, ptRows, 30)
      : Array(ptRows).fill(pt_open_h / ptRows);
    var sumPtH = ptResH.reduce((a, b) => a + b, 0) || 1;

    var pt_open_w = Math.max(24, p_w_in - ((ptCols + 1) * t_face));
    var colWidthsIn = (prefix === 'pt' && typeof resolvePartitionColWidths === 'function')
      ? resolvePartitionColWidths(pt_open_w, ptCols)
      : Array(ptCols).fill(pt_open_w / ptCols);
    var sumColW = colWidthsIn.reduce((a, b) => a + b, 0) || 1;

    var wx = 14, wy = 10, ww = 332, wh = 200;
    svg += '<rect x="' + wx + '" y="' + wy + '" width="' + ww + '" height="' + wh + '" rx="4" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="2.4"/>';
    var innerX = wx + 6, innerY = wy + 6, innerW = ww - 12, innerH = wh - 12;
    svg += '<rect x="' + innerX + '" y="' + innerY + '" width="' + innerW + '" height="' + innerH + '" fill="url(#aluGrad_' + uid + ')"/>';

    var gapX = 5, gapY = 4;
    var availW = innerW - ((ptCols - 1) * gapX);
    var curX = innerX;

    var drawWindowInRect = function(rx, ry, rw, rh, wMode) {
      var o = '<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.2"/>';
      if (wMode === 'HOPEN') {
        var wLw = (rw - 6 - 3) / 2;
        for (var wl = 0; wl < 2; wl++) {
          var wlx = rx + 3 + wl * (wLw + 3);
          o += drawPanelFill(wlx, ry + 3, wLw, rh - 6, 'GLASS', 'H-OPEN');
          o += '<polyline points="' + wlx + ',' + (ry + 3) + ' ' + (wlx + wLw) + ',' + (ry + rh / 2) + ' ' + wlx + ',' + (ry + rh - 3) + '" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="3,2"/>';
          o += '<rect x="' + (wlx + wLw - 3.5) + '" y="' + (ry + rh / 2 - 5) + '" width="2" height="10" rx="1" fill="#fbbf24"/>';
        }
      } else {
        var trk = (wMode === 'SLIDE3') ? 3 : 2;
        var sw = (rw - 6 - ((trk - 1) * 2)) / trk;
        for (var wt = 0; wt < trk; wt++) {
          var wtx = rx + 3 + wt * (sw + 2);
          var isJ = (wMode === 'SLIDE3' && wt === trk - 1);
          o += drawPanelFill(wtx, ry + 3, sw, rh - 6, isJ ? 'JALI' : 'GLASS', isJ ? 'JALI' : (trk + 'T'));
        }
      }
      return o;
    };

    for (var c = 0; c < ptCols; c++) {
      var bayW = Math.max(24, (colWidthsIn[c] / sumColW) * availW);
      var bayType = (prefix === 'pt' && pt_col_configs[c]) ? pt_col_configs[c].type : 'PARTITION';

      if (bayType.indexOf('DOOR_') === 0) {
        var dPalla = (bayType.indexOf('DOOR_2') === 0) ? 2 : 1;
        var doorRatio = Math.min(0.88, Math.max(0.65, doorHIn / Math.max(doorHIn + 8, p_h_in)));
        var transomH = Math.max(14, innerH * (1 - doorRatio) - 4);
        var doorY = innerY + transomH + 4;
        var doorH = innerH - transomH - 4;
        svg += drawPanelFill(curX, innerY, bayW, transomH, 'GLASS', 'TOP');
        svg += '<rect x="' + curX + '" y="' + doorY + '" width="' + bayW + '" height="' + doorH + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.3"/>';

        var leafW = (bayW - 6 - ((dPalla - 1) * 3)) / dPalla;
        var dParts = ['GLASS', 'ACP'], dRats = [0.62, 0.38];
        if (bayType.indexOf('JGA') !== -1) { dParts = ['JALI', 'GLASS', 'ACP']; dRats = [0.24, 0.44, 0.32]; }
        else if (bayType.indexOf('JALI') !== -1) { dParts = ['JALI']; dRats = [1.0]; }

        for (var dl = 0; dl < dPalla; dl++) {
          var dlx = curX + 3 + dl * (leafW + 3);
          var dly = doorY + 3, dlh = doorH - 6;
          svg += '<rect x="' + dlx + '" y="' + dly + '" width="' + leafW + '" height="' + dlh + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1"/>';
          var py = dly + 4, pAv = dlh - 8 - ((dParts.length - 1) * 3);
          for (var dp = 0; dp < dParts.length; dp++) {
            var ph = pAv * dRats[dp];
            svg += drawPanelFill(dlx + 4, py, leafW - 8, ph, dParts[dp], dParts[dp] === 'GLASS' ? 'DOOR' : dParts[dp]);
            py += ph + 3;
          }
          var hx = (dl === 0 && dPalla === 2) ? (dlx + leafW - 4.5) : (dlx + 2.5);
          svg += '<rect x="' + hx + '" y="' + (dly + dlh * 0.46) + '" width="2.2" height="14" rx="1" fill="#fbbf24"/>';
        }
      } else if (bayType.indexOf('HW_') === 0) {
        // Half Wall (Brick / Concrete Wall at bottom) + Glass or Window on top!
        var hwRatio = Math.min(0.55, Math.max(0.25, halfWallHIn / Math.max(60, p_h_in)));
        var wallH = Math.round(innerH * hwRatio);
        var topAvailH = innerH - wallH - 4;
        var wallY = innerY + topAvailH + 4;

        // Draw Brick/Concrete Half Wall at bottom
        svg += '<rect x="' + curX + '" y="' + wallY + '" width="' + bayW + '" height="' + wallH + '" fill="#d6d3d1" stroke="#78716c" stroke-width="1.2"/>';
        for (var wyL = wallY + 9; wyL < wallY + wallH - 3; wyL += 9) {
          svg += '<line x1="' + curX + '" y1="' + wyL + '" x2="' + (curX + bayW) + '" y2="' + wyL + '" stroke="#a8a29e" stroke-width="0.7"/>';
        }
        svg += '<rect x="' + (curX + bayW / 2 - 26) + '" y="' + (wallY + wallH / 2 - 6) + '" width="52" height="12" rx="2" fill="#ffffff" fill-opacity="0.85"/>';
        svg += '<text x="' + (curX + bayW / 2) + '" y="' + (wallY + wallH / 2 + 2.5) + '" font-size="6.8" font-weight="bold" fill="#44403c" text-anchor="middle">HALF WALL</text>';

        // Top section above Half Wall
        if (bayType === 'HW_GLASS') {
          svg += drawPanelFill(curX, innerY, bayW, topAvailH, 'GLASS', 'GLASS');
        } else if (bayType === 'HW_SLIDE_2T') {
          svg += drawWindowInRect(curX, innerY, bayW, topAvailH, 'SLIDE2');
        } else if (bayType === 'HW_SLIDE_3T') {
          svg += drawWindowInRect(curX, innerY, bayW, topAvailH, 'SLIDE3');
        } else {
          svg += drawWindowInRect(curX, innerY, bayW, topAvailH, 'HOPEN');
        }
      } else if (bayType.indexOf('WIN_') === 0) {
        var topH = Math.round(innerH * 0.18), botH = Math.round(innerH * 0.28), midH = innerH - topH - botH - 8;
        svg += drawPanelFill(curX, innerY, bayW, topH, 'GLASS', '');
        var wMode = (bayType === 'WIN_SLIDE_3T') ? 'SLIDE3' : (bayType === 'WIN_SLIDE_2T' ? 'SLIDE2' : 'HOPEN');
        svg += drawWindowInRect(curX, innerY + topH + 4, bayW, midH, wMode);
        svg += drawPanelFill(curX, innerY + topH + midH + 8, bayW, botH, 'ACP', 'ACP');
      } else {
        // Standard Partition Column (Proportional Rows: Glass / ACP / Jali)
        var drawPtAvailH = innerH - ((ptRows - 1) * gapY);
        var curY = innerY;
        for (var r = 0; r < ptRows; r++) {
          var cfgIdx = ptRows - 1 - r;
          var cellH = Math.max(12, (ptResH[cfgIdx] / sumPtH) * drawPtAvailH);
          var matType = (prefix === 'pt' && pt_cell_overrides[cfgIdx + '_' + c])
            ? pt_cell_overrides[cfgIdx + '_' + c]
            : ((prefix === 'pt' && typeof pt_row_configs !== 'undefined' && pt_row_configs[cfgIdx]) ? pt_row_configs[cfgIdx].mat : 'GLASS');
          var clickP = (prefix === 'pt') ? ('onclick="togglePtCellMaterial(' + cfgIdx + ',' + c + ')"') : '';
          svg += drawPanelFill(curX, curY, bayW, cellH, matType, matType === 'JALI' ? 'JALI' : (matType === 'ACP' ? 'ACP' : ''), clickP);
          curY += cellH + gapY;
        }
      }
      curX += bayW + gapX;
    }  } else {
    var numCols = 2;
    if (prefix === 'dm' && document.getElementById('dm_type')) {
      var dt = document.getElementById('dm_type').value;
      numCols = dt.indexOf('4-Track') !== -1 || dt.indexOf('Center') !== -1 ? 4 : (dt.indexOf('3-Track') !== -1 ? 3 : 2);
    } else if (prefix === 'sl' && document.getElementById('sl_type')) {
      var st = document.getElementById('sl_type').value;
      numCols = st.indexOf('4-Track') !== -1 || st.indexOf('Center') !== -1 ? 4 : (st.indexOf('3-Track') !== -1 ? 3 : 2);
    }

    var wx = 20, wy = 10, ww = 320, wh = 200;
    svg += '<rect x="' + wx + '" y="' + wy + '" width="' + ww + '" height="' + wh + '" rx="4" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="2.4"/>';
    svg += '<rect x="' + (wx + 8) + '" y="' + (wy + 8) + '" width="' + (ww - 16) + '" height="' + (wh - 16) + '" fill="#0f172a" stroke="' + aluPal.stroke + '" stroke-width="1"/>';

    var paneW = (ww - 16) / numCols;
    for (var c = 0; c < numCols; c++) {
      var px = wx + 8 + (c * paneW);
      var py = wy + 8;
      var ph = wh - 16;
      svg += '<rect x="' + (px + 1) + '" y="' + (py + 1) + '" width="' + (paneW - 2) + '" height="' + (ph - 2) + '" fill="url(#aluGrad_' + uid + ')" stroke="' + aluPal.stroke + '" stroke-width="1.3"/>';
      var isJaliTrack = (gType.toLowerCase().indexOf('glass + jali') !== -1 && c === numCols - 1);
      svg += drawPanelFill(px + 7, py + 7, paneW - 14, ph - 14, isJaliTrack ? 'JALI' : 'GLASS', isJaliTrack ? 'JALI' : '');
      svg += '<rect x="' + (px + paneW - 9.5) + '" y="' + (py + ph * 0.42) + '" width="2.8" height="20" rx="1.4" fill="#e2e8f0" stroke="#334155" stroke-width="0.6"/>';
      svg += '<text x="' + (px + paneW / 2) + '" y="' + (py + ph / 2 + 4) + '" font-size="13" font-weight="bold" fill="#ffffff" fill-opacity="0.75" text-anchor="middle">⇄</text>';
    }
  }

  svg += '</svg>';
  return { svg: svg, aluColor: aluColor, aluThick: aluThick, gType: gType, gThick: gThick };
}

function renderLiveColorGlassPreview(prefix) {
  if (prefix === 'pt' && typeof renderPtCadDesigner === 'function') { renderPtCadDesigner(); }
  var box = document.getElementById(prefix + '_color_preview_box');
  if (!box) return;
  var info = buildWindowDoorSvgPreview(prefix, 360, 205, false);

  var html = '<div style="background:linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%); border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 10px;">';
  html += '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; flex-wrap:wrap; gap:4px;">';
  html += '<span style="font-size:0.74rem; font-weight:800; color:#0f172a;"><i class="fa-solid fa-palette" style="color:#0284c7;"></i> LIVE COLOR & GLASS PREVIEW</span>';
  html += '<button type="button" onclick="openCustomerShowroomModal(\'' + prefix + '\')" style="background:#0284c7; color:#fff; border:none; padding:5px 10px; border-radius:6px; font-size:0.72rem; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:4px;"><i class="fa-solid fa-expand"></i> Full-Screen View</button>';
  html += '</div>';
  html += info.svg;
  html += '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.71rem; font-weight:700; color:#334155; margin-top:6px; border-top:1px solid #e2e8f0; padding-top:4px;">';
  html += '<span><b style="color:#0f766e;">Alu:</b> ' + info.aluThick + ' ' + info.aluColor + '</span>';
  html += '<span><b style="color:#0284c7;">Glass/Mesh:</b> ' + info.gThick + ' ' + info.gType + '</span>';
  html += '</div>';
  html += '</div>';

  box.innerHTML = html;
}

function zoomCustomerModal(delta) {
  csmCurrentZoom = Math.max(0.8, Math.min(2.2, parseFloat((csmCurrentZoom + delta).toFixed(2))));
  var holder = document.getElementById('csm_svg_holder');
  if (holder) holder.style.transform = 'scale(' + csmCurrentZoom + ')';
}

function openCustomerShowroomModal(prefix) {
  csmCurrentPrefix = prefix;
  csmCurrentZoom = 1.0;
  var modal = document.getElementById('customerShowroomModal');
  var holder = document.getElementById('csm_svg_holder');
  var sub = document.getElementById('csm_subtitle');
  var badges = document.getElementById('csm_specs_badges');
  if (!modal || !holder) return;

  var info = buildWindowDoorSvgPreview(prefix, 680, 520, true);
  holder.style.transform = 'scale(1)';
  holder.innerHTML = info.svg;
  if (sub) sub.textContent = info.aluColor + '  +  ' + info.gThick + ' ' + info.gType;
  if (typeof renderCasementCadToolbar === 'function') renderCasementCadToolbar(prefix);
  if (badges) {
    badges.innerHTML =
      '<div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:7px 9px;">' +
      '<div style="font-size:0.65rem; color:#166534; font-weight:700;">ALUMINIUM FRAME</div>' +
      '<div style="font-size:0.8rem; color:#0f172a; font-weight:800;">' + info.aluColor + ' (' + info.aluThick + ')</div>' +
      '</div>' +
      '<div style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:8px; padding:7px 9px;">' +
      '<div style="font-size:0.65rem; color:#0369a1; font-weight:700;">GLASS / JALI SPECIFICATION</div>' +
      '<div style="font-size:0.8rem; color:#0f172a; font-weight:800;">' + info.gThick + ' ' + info.gType + '</div>' +
      '</div>';
  }
  modal.style.display = 'flex';
}



// =========================================================================
// INTERACTIVE MULTI-ROW (1 TO 8 ROWS) GLASS / ACP BUILDER & VISUAL WALL PREVIEW
// Row index 0 = Bottom Row (Row 1), Row index (rows-1) = Top Row
// =========================================================================
var pt_row_configs = [
  { mat: 'ACP', h_val: 30.0 },   // Row 1 (Bottom)
  { mat: 'GLASS', h_val: 0 },    // Row 2 (Middle - 0 means Auto Remaining)
  { mat: 'ACP', h_val: 15.0 }    // Row 3 (Top)
];

var dr_row_configs = [
  { mat: 'ACP', h_val: 30.0 },   // Part 1 (Bottom)
  { mat: 'GLASS', h_val: 0 }     // Part 2 (Top - 0 means Auto Remaining)
];

var pt_cell_overrides = {}; // e.g. {"1_1": "WINDOW"} for clicking individual partition cells!

function getMatButtonStyle(mat) {
  if (mat === 'ACP') return { bg: '#ea580c', icon: 'fa-layer-group', label: 'ACP Board', boxBg: '#fed7aa', boxFg: '#9a3412', boxBd: '#ea580c', shortLbl: 'ACP' };
  if (mat === 'JALI') return { bg: '#16a34a', icon: 'fa-table-cells', label: 'Jali / Mesh', boxBg: '#bbf7d0', boxFg: '#14532d', boxBd: '#16a34a', shortLbl: 'JALI / MESH' };
  if (mat === 'WINDOW') return { bg: '#7c3aed', icon: 'fa-window-restore', label: 'Window (Open)', boxBg: '#ede9fe', boxFg: '#5b21b6', boxBd: '#7c3aed', shortLbl: 'WINDOW' };
  return { bg: '#0284c7', icon: 'fa-border-all', label: 'Glass', boxBg: '#bae6fd', boxFg: '#0369a1', boxBd: '#0284c7', shortLbl: 'GLASS' };
}

function nextPanelMaterial(curr, allowWindow) {
  if (curr === 'GLASS') return 'ACP';
  if (curr === 'ACP') return 'JALI';
  if (curr === 'JALI' && allowWindow) return 'WINDOW';
  return 'GLASS';
}

function togglePtCellMaterial(rIdx, cIdx) {
  var key = rIdx + '_' + cIdx;
  var curr = pt_cell_overrides[key] || (pt_row_configs[rIdx] ? pt_row_configs[rIdx].mat : 'GLASS');
  var nxt = nextPanelMaterial(curr, true);
  pt_cell_overrides[key] = nxt;
  var pm = document.getElementById('pt_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  var hasAnyWin = Object.values(pt_cell_overrides || {}).some(v => v === 'WINDOW') || (pt_row_configs || []).some(r => r.mat === 'WINDOW');
  var wb = document.getElementById('pt_window_options_box');
  if (wb && document.getElementById('pt_type')?.value !== 'Door + Partition') wb.style.display = hasAnyWin ? 'block' : 'none';
  renderPartitionWallVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
  var modal = document.getElementById('customerShowroomModal');
  if (modal && modal.style.display === 'flex' && csmCurrentPrefix === 'pt') {
    openCustomerShowroomModal('pt');
  }
}

function ensurePtRowConfigsCount(numRows) {
  numRows = Math.max(1, Math.min(8, parseInt(numRows) || 3));
  while (pt_row_configs.length < numRows) {
    var topItem = pt_row_configs.pop() || { mat: 'ACP', h_val: 15.0 };
    pt_row_configs.push({ mat: 'GLASS', h_val: 0 });
    pt_row_configs.push(topItem);
  }
  if (pt_row_configs.length > numRows) {
    pt_row_configs = pt_row_configs.slice(0, numRows);
  }
}

function applyQuickPartitionPattern(mode) {
  pt_cell_overrides = {};
  var rowsEl = document.getElementById('pt_rows');
  var numRows = rowsEl ? Math.max(1, parseInt(rowsEl.value) || 3) : 3;
  if (mode === 'CUSTOM_ROWS') {
    renderPartitionRowBuilder();
    return;
  }
  pt_row_configs = [];
  for (var r = 0; r < numRows; r++) {
    if (mode === 'EQUAL_DIVIDE') {
      pt_row_configs.push({ mat: 'GLASS', h_val: 0 });
    } else if (mode === 'ALL_ACP') {
      pt_row_configs.push({ mat: 'ACP', h_val: 0 });
    } else if (mode === 'ALL_JALI') {
      pt_row_configs.push({ mat: 'JALI', h_val: 0 });
    } else if (mode === 'TOP_JALI_MID_GLASS_BOT_ACP') {
      if (r === 0) pt_row_configs.push({ mat: 'ACP', h_val: 30.0 });
      else if (r === numRows - 1) pt_row_configs.push({ mat: 'JALI', h_val: numRows >= 3 ? 15.0 : 0 });
      else pt_row_configs.push({ mat: 'GLASS', h_val: 0 });
    } else if (mode === 'TOP_MID_JALI_BOT_ACP') {
      if (r === 0) pt_row_configs.push({ mat: 'ACP', h_val: 30.0 });
      else pt_row_configs.push({ mat: 'JALI', h_val: (r === numRows - 1 && numRows >= 3) ? 15.0 : 0 });
    } else if (mode === 'BOT_TOP_ACP') {
      if (r === 0) pt_row_configs.push({ mat: 'ACP', h_val: 30.0 });
      else if (r === numRows - 1 && numRows >= 3) pt_row_configs.push({ mat: 'ACP', h_val: 15.0 });
      else pt_row_configs.push({ mat: 'GLASS', h_val: 0 });
    } else {
      // OPTIMIZED_4X8: Bottom ACP, rest Glass
      if (r === 0) pt_row_configs.push({ mat: 'ACP', h_val: 30.0 });
      else if (r === numRows - 1 && numRows >= 3) pt_row_configs.push({ mat: 'GLASS', h_val: 15.0 });
      else pt_row_configs.push({ mat: 'GLASS', h_val: 0 });
    }
  }
  renderPartitionRowBuilder();
}

function togglePtRowMaterial(rIdx) {
  if (!pt_row_configs[rIdx]) return;
  pt_row_configs[rIdx].mat = nextPanelMaterial(pt_row_configs[rIdx].mat);
  var pm = document.getElementById('pt_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  renderPartitionRowBuilder();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
}

function updatePtRowHeightInput(rIdx, valStr) {
  if (!pt_row_configs[rIdx]) return;
  var v = parseFloat(valStr);
  pt_row_configs[rIdx].h_val = (isNaN(v) || v <= 0) ? 0 : v;
  var pm = document.getElementById('pt_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  var hasAnyWin = Object.values(pt_cell_overrides || {}).some(v => v === 'WINDOW') || (pt_row_configs || []).some(r => r.mat === 'WINDOW');
  var wb = document.getElementById('pt_window_options_box');
  if (wb && document.getElementById('pt_type')?.value !== 'Door + Partition') wb.style.display = hasAnyWin ? 'block' : 'none';
  renderPartitionWallVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
}

function getRowPositionName(rIdx, totalRows) {
  if (totalRows === 1) return 'Full Row 1';
  if (rIdx === 0) return 'Row 1 (Bottom / নিচ)';
  if (rIdx === totalRows - 1) return 'Row ' + totalRows + ' (Top / ওপর)';
  if (totalRows === 3 && rIdx === 1) return 'Row 2 (Middle / মধ্যিখান)';
  return 'Row ' + (rIdx + 1) + ' (Middle)';
}

function getRowShortEnglishName(rIdx, totalRows) {
  if (totalRows === 1) return 'Full Panel';
  if (rIdx === 0) return 'Bottom Row 1';
  if (rIdx === totalRows - 1) return 'Top Row ' + totalRows;
  if (totalRows === 3 && rIdx === 1) return 'Middle Row 2';
  return 'Middle Row ' + (rIdx + 1);
}

function resolveRowHeightsGeneric(configsList, total_open_h, numRows) {
  var heights = new Array(numRows).fill(0);
  var autoIndices = [];
  var usedFixed = 0;

  for (var r = 0; r < numRows; r++) {
    var cfg = configsList[r] || { mat: 'GLASS', h_val: 0 };
    var hVal = Number(cfg.h_val) || 0;
    if (hVal > 0 && numRows > 1) {
      heights[r] = hVal;
      usedFixed += hVal;
    } else {
      autoIndices.push(r);
    }
  }

  var minPerAuto = 10.0;
  var remH = total_open_h - usedFixed;
  if (autoIndices.length > 0 && remH < (autoIndices.length * minPerAuto)) {
    if (numRows >= 3 && heights[numRows - 1] > 0 && heights[0] > 0) {
      heights[numRows - 1] = Math.max(10.0, Math.min(heights[numRows - 1], total_open_h * 0.22));
      heights[0] = Math.min(heights[0], total_open_h * 0.38);
      usedFixed = 0;
      for (var i = 0; i < numRows; i++) {
        if (autoIndices.indexOf(i) === -1) usedFixed += heights[i];
      }
      remH = Math.max(autoIndices.length * 8.0, total_open_h - usedFixed);
    } else if (numRows === 2 && heights[0] > total_open_h * 0.7) {
      heights[0] = Math.round(total_open_h * 0.42);
      usedFixed = heights[0];
      remH = Math.max(8.0, total_open_h - usedFixed);
    }
  }

  if (autoIndices.length > 0) {
    var eachAuto = Math.max(5.0, remH / autoIndices.length);
    autoIndices.forEach(function(idx) {
      heights[idx] = eachAuto;
    });
  } else if (numRows > 0 && Math.abs(usedFixed - total_open_h) > 0.1) {
    var midIdx = Math.floor(numRows / 2);
    heights[midIdx] = Math.max(6.0, heights[midIdx] + (total_open_h - usedFixed));
  }

  return heights;
}

function resolvePartitionRowHeights(total_open_h, numRows, cut_w) {
  ensurePtRowConfigsCount(numRows);
  return resolveRowHeightsGeneric(pt_row_configs, total_open_h, numRows);
}

function setPtRowMaterial(rIdx, matVal) {
  if (!pt_row_configs[rIdx]) return;
  pt_row_configs[rIdx].mat = matVal;
  var pm = document.getElementById('pt_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  renderPartitionRowBuilder();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
}

function renderPartitionRowBuilder() {
  var container = document.getElementById('pt_rows_builder_container');
  if (!container) return;
  var rowsEl = document.getElementById('pt_rows');
  var numRows = rowsEl ? Math.max(1, Math.min(8, parseInt(rowsEl.value) || 3)) : 3;
  ensurePtRowConfigsCount(numRows);

  var html = '';
  for (var r = numRows - 1; r >= 0; r--) {
    var cfg = pt_row_configs[r];
    var st = getMatButtonStyle(cfg.mat);
    var rowLabel = getRowShortEnglishName(r, numRows);
    var hValStr = (cfg.h_val && cfg.h_val > 0) ? String(cfg.h_val) : '';
    var placeholderTxt = (cfg.h_val && cfg.h_val > 0) ? '' : 'Auto Height';

    html += '<div style="display:grid; grid-template-columns: 1.1fr 1.15fr 0.95fr; gap:6px; align-items:center; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:6px 8px;">';
    html += '<div style="font-size:0.75rem; font-weight:800; color:#0f172a;">' + rowLabel + '</div>';
    html += '<select onchange="setPtRowMaterial(' + r + ', this.value)" style="background:' + st.bg + '; color:#fff; border:none; border-radius:6px; padding:6px 4px; font-size:0.74rem; font-weight:800; cursor:pointer;">';
    html += '<option value="GLASS" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'GLASS' ? 'selected' : '') + '>Glass</option>';
    html += '<option value="ACP" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'ACP' ? 'selected' : '') + '>ACP Board</option>';
    html += '<option value="JALI" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'JALI' ? 'selected' : '') + '>Jali / Mesh</option>';
    html += '<option value="WINDOW" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'WINDOW' ? 'selected' : '') + '>Window (Open)</option>';
    html += '</select>';
    html += '<div style="display:flex; align-items:center; gap:3px;">';
    html += '<input type="number" step="0.5" value="' + hValStr + '" placeholder="' + placeholderTxt + '" oninput="updatePtRowHeightInput(' + r + ', this.value)" style="width:100%; padding:5px 6px; border:1px solid #94a3b8; border-radius:6px; font-size:0.78rem; font-weight:700; text-align:center;">';
    html += '<span style="font-size:0.68rem; font-weight:700; color:#64748b;">In</span>';
    html += '</div>';
    html += '</div>';
  }

  container.innerHTML = html;
  var hasAnyWin = Object.values(pt_cell_overrides || {}).some(v => v === 'WINDOW') || (pt_row_configs || []).some(r => r.mat === 'WINDOW');
  var wb = document.getElementById('pt_window_options_box');
  if (wb && document.getElementById('pt_type')?.value !== 'Door + Partition') wb.style.display = hasAnyWin ? 'block' : 'none';
  renderPartitionWallVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
}

function renderPartitionWallVisualOnly() {
  var prevBox = document.getElementById('pt_wall_visual_preview');
  if (!prevBox) return;
  var rowsEl = document.getElementById('pt_rows');
  var colsEl = document.getElementById('pt_cols');
  var numRows = rowsEl ? Math.max(1, Math.min(8, parseInt(rowsEl.value) || 3)) : 3;
  var numCols = colsEl ? Math.max(1, Math.min(10, parseInt(colsEl.value) || 3)) : 3;
  ensurePtRowConfigsCount(numRows);

  var raw_h = safeEval(document.getElementById('pt_h') ? document.getElementById('pt_h').value : '96') || 96;
  var raw_w = safeEval(document.getElementById('pt_w') ? document.getElementById('pt_w').value : '120') || 120;
  var is_mm = document.getElementById('pt_unit') && document.getElementById('pt_unit').value.indexOf('Millimeter') !== -1;
  var h_in = is_mm ? (raw_h / 25.4) : raw_h;
  var w_in = is_mm ? (raw_w / 25.4) : raw_w;
  var tube_face = parseFloat(document.getElementById('pt_tube_face') ? document.getElementById('pt_tube_face').value : 1.5) || 1.5;
  var bot_face = parseFloat(document.getElementById('pt_bot_face') ? document.getElementById('pt_bot_face').value : 1.5) || 1.5;

  var frame_deduct = bot_face + (numRows * tube_face);
  var total_open_h = Math.max(12, h_in - frame_deduct);
  var inner_w = Math.max(6, (w_in - ((numCols + 1) * tube_face)) / numCols);
  var rowHeights = resolvePartitionRowHeights(total_open_h, numRows, inner_w - 0.25);

  var html = '<div style="font-size:0.72rem; font-weight:800; color:#334155; margin-bottom:6px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">';
  html += '<span>LIVE PARTITION PREVIEW (' + numCols + ' Cols x ' + numRows + ' Rows)</span>';
  html += '<span style="color:#0284c7;">Tap any box: Glass ➔ ACP ➔ Jali ➔ Window</span>';
  html += '</div>';

  html += '<div style="display:flex; flex-direction:column; gap:3px; background:#334155; padding:5px; border-radius:6px;">';
  for (var r = numRows - 1; r >= 0; r--) {
    var rh = rowHeights[r];
    var cutH = Math.max(1, rh - 0.25);
    var cutW = Math.max(1, inner_w - 0.25);
    var flexWt = Math.max(0.4, rh / total_open_h);
    var minPx = Math.max(26, Math.round(flexWt * 145));

    html += '<div style="display:grid; grid-template-columns: repeat(' + numCols + ', 1fr); gap:3px;">';
    for (var c = 0; c < numCols; c++) {
      var cellMat = pt_cell_overrides[r + '_' + c] || (pt_row_configs[r] ? pt_row_configs[r].mat : 'GLASS');
      var st = getMatButtonStyle(cellMat);
      var meshBg = (cellMat === 'JALI')
        ? 'repeating-linear-gradient(45deg, rgba(16,185,129,0.22) 0, rgba(16,185,129,0.22) 2px, #ecfdf5 2px, #ecfdf5 6px), repeating-linear-gradient(-45deg, rgba(6,95,70,0.22) 0, rgba(6,95,70,0.22) 2px, transparent 2px, transparent 6px)'
        : st.boxBg;
      html += '<div onclick="togglePtCellMaterial(' + r + ',' + c + ')" style="background:' + meshBg + '; color:' + st.boxFg + '; border:1.5px solid ' + st.boxBd + '; border-radius:4px; min-height:' + minPx + 'px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:3px 2px; font-size:0.68rem; font-weight:800; text-align:center; cursor:pointer;">';
      html += '<div>' + st.shortLbl + '</div>';
      html += '<div style="font-size:0.6rem; color:#0f172a;">' + toFractionInch(cutH) + ' x ' + toFractionInch(cutW) + '</div>';
      html += '</div>';
    }
    html += '</div>';
  }
  html += '</div>';
  prevBox.innerHTML = html;
}

// =========================================================================
// INTERACTIVE MULTI-PART DOOR BUILDER (1 TO 6 PARTS: GLASS / ACP / JALI)
// =========================================================================
function ensureDrRowConfigsCount(numRows) {
  numRows = Math.max(1, Math.min(6, parseInt(numRows) || 2));
  while (dr_row_configs.length < numRows) {
    var topItem = dr_row_configs.pop() || { mat: 'GLASS', h_val: 0 };
    dr_row_configs.push({ mat: 'GLASS', h_val: 0 });
    dr_row_configs.push(topItem);
  }
  if (dr_row_configs.length > numRows) {
    dr_row_configs = dr_row_configs.slice(0, numRows);
  }
  var hasMidEl = document.getElementById('dr_has_mid');
  if (hasMidEl) hasMidEl.value = (numRows > 1) ? 'yes' : 'no';
}

function getDoorPartShortName(rIdx, totalRows) {
  if (totalRows === 1) return 'Full Door Panel';
  if (rIdx === 0) return 'Bottom Part 1';
  if (rIdx === totalRows - 1) return 'Top Part ' + totalRows;
  if (totalRows === 3 && rIdx === 1) return 'Middle Part 2';
  return 'Middle Part ' + (rIdx + 1);
}

function applyQuickDoorPattern(mode) {
  if (mode === 'CUSTOM_ROWS') {
    renderDoorRowBuilder();
    return;
  }
  var rowsEl = document.getElementById('dr_rows');
  var targetRows = 2;
  if (mode.indexOf('1_') === 0) targetRows = 1;
  else if (mode.indexOf('3_') === 0) targetRows = 3;
  else if (mode.indexOf('2_') === 0) targetRows = 2;
  if (rowsEl) rowsEl.value = String(targetRows);

  if (mode === '2_GLASS_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 30.0 }, { mat: 'GLASS', h_val: 0 }];
  } else if (mode === '2_JALI_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 30.0 }, { mat: 'JALI', h_val: 0 }];
  } else if (mode === '3_JALI_GLASS_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 30.0 }, { mat: 'GLASS', h_val: 0 }, { mat: 'JALI', h_val: 14.0 }];
  } else if (mode === '3_ACP_GLASS_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 30.0 }, { mat: 'GLASS', h_val: 0 }, { mat: 'ACP', h_val: 14.0 }];
  } else if (mode === '3_GLASS_GLASS_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 30.0 }, { mat: 'GLASS', h_val: 0 }, { mat: 'GLASS', h_val: 14.0 }];
  } else if (mode === '3_ALL_JALI') {
    dr_row_configs = [{ mat: 'JALI', h_val: 0 }, { mat: 'JALI', h_val: 0 }, { mat: 'JALI', h_val: 0 }];
  } else if (mode === '2_ALL_GLASS') {
    dr_row_configs = [{ mat: 'GLASS', h_val: 0 }, { mat: 'GLASS', h_val: 0 }];
  } else if (mode === '1_FULL_GLASS') {
    dr_row_configs = [{ mat: 'GLASS', h_val: 0 }];
  } else if (mode === '1_FULL_ACP') {
    dr_row_configs = [{ mat: 'ACP', h_val: 0 }];
  } else if (mode === '1_FULL_JALI') {
    dr_row_configs = [{ mat: 'JALI', h_val: 0 }];
  }
  renderDoorRowBuilder();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('dr');
}

function toggleDrRowMaterial(rIdx) {
  if (!dr_row_configs[rIdx]) return;
  dr_row_configs[rIdx].mat = nextPanelMaterial(dr_row_configs[rIdx].mat);
  var pm = document.getElementById('dr_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  renderDoorRowBuilder();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('dr');
}

function updateDrRowHeightInput(rIdx, valStr) {
  if (!dr_row_configs[rIdx]) return;
  var v = parseFloat(valStr);
  dr_row_configs[rIdx].h_val = (isNaN(v) || v <= 0) ? 0 : v;
  var pm = document.getElementById('dr_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  renderDoorVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('dr');
}

function setDrRowMaterial(rIdx, matVal) {
  if (!dr_row_configs[rIdx]) return;
  dr_row_configs[rIdx].mat = matVal;
  var pm = document.getElementById('dr_panel_mode');
  if (pm) pm.value = 'CUSTOM_ROWS';
  renderDoorRowBuilder();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('dr');
}

function renderDoorRowBuilder() {
  var container = document.getElementById('dr_rows_builder_container');
  if (!container) return;
  var rowsEl = document.getElementById('dr_rows');
  var numRows = rowsEl ? Math.max(1, Math.min(6, parseInt(rowsEl.value) || 2)) : 2;
  ensureDrRowConfigsCount(numRows);

  var midCol = document.getElementById('dr_mid_h_col');
  if (midCol) midCol.style.opacity = (numRows > 1) ? '1' : '0.35';

  var html = '';
  for (var r = numRows - 1; r >= 0; r--) {
    var cfg = dr_row_configs[r];
    var st = getMatButtonStyle(cfg.mat);
    var partLabel = getDoorPartShortName(r, numRows);
    var hValStr = (cfg.h_val && cfg.h_val > 0 && numRows > 1) ? String(cfg.h_val) : '';
    var placeholderTxt = (numRows === 1) ? 'Full Height' : ((cfg.h_val && cfg.h_val > 0) ? '' : 'Auto Height');

    html += '<div style="display:grid; grid-template-columns: 1.1fr 1.15fr 0.95fr; gap:6px; align-items:center; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:6px 8px;">';
    html += '<div style="font-size:0.75rem; font-weight:800; color:#0f172a;">' + partLabel + '</div>';
    html += '<select onchange="setDrRowMaterial(' + r + ', this.value)" style="background:' + st.bg + '; color:#fff; border:none; border-radius:6px; padding:6px 4px; font-size:0.74rem; font-weight:800; cursor:pointer;">';
    html += '<option value="GLASS" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'GLASS' ? 'selected' : '') + '>Glass</option>';
    html += '<option value="ACP" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'ACP' ? 'selected' : '') + '>ACP Board</option>';
    html += '<option value="JALI" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'JALI' ? 'selected' : '') + '>Jali / Mesh</option>';
    html += '<option value="WINDOW" style="background:#fff; color:#0f172a;" ' + (cfg.mat === 'WINDOW' ? 'selected' : '') + '>Window (Open)</option>';
    html += '</select>';
    html += '<div style="display:flex; align-items:center; gap:3px;">';
    html += '<input type="number" step="0.5" value="' + hValStr + '" placeholder="' + placeholderTxt + '" ' + (numRows === 1 ? 'disabled' : '') + ' oninput="updateDrRowHeightInput(' + r + ', this.value)" style="width:100%; padding:5px 6px; border:1px solid #94a3b8; border-radius:6px; font-size:0.78rem; font-weight:700; text-align:center;">';
    html += '<span style="font-size:0.68rem; font-weight:700; color:#64748b;">In</span>';
    html += '</div>';
    html += '</div>';
  }
  container.innerHTML = html;
  renderDoorVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('dr');
}

function renderDoorVisualOnly() {
  var prevBox = document.getElementById('dr_door_visual_preview');
  if (!prevBox) return;
  var rowsEl = document.getElementById('dr_rows');
  var numRows = rowsEl ? Math.max(1, Math.min(6, parseInt(rowsEl.value) || 2)) : 2;
  ensureDrRowConfigsCount(numRows);

  var palla = (document.getElementById('dr_palla') && document.getElementById('dr_palla').value === '1') ? 1 : 2;
  var raw_h = safeEval(document.getElementById('dr_h') ? document.getElementById('dr_h').value : '84') || 84;
  var raw_w = safeEval(document.getElementById('dr_w') ? document.getElementById('dr_w').value : (palla === 2 ? '48' : '36')) || (palla === 2 ? 48 : 36);
  var is_mm = document.getElementById('dr_unit') && document.getElementById('dr_unit').value.indexOf('Millimeter') !== -1;
  var h_in = is_mm ? (raw_h / 25.4) : raw_h;
  var w_in = is_mm ? (raw_w / 25.4) : raw_w;

  var vert_w = parseFloat(document.getElementById('dr_vert_w') ? document.getElementById('dr_vert_w').value : 1.75) || 1.75;
  var top_h = parseFloat(document.getElementById('dr_top_h') ? document.getElementById('dr_top_h').value : 2.5) || 2.5;
  var bot_h = parseFloat(document.getElementById('dr_bot_h') ? document.getElementById('dr_bot_h').value : 4.0) || 4.0;
  var mid_h = parseFloat(document.getElementById('dr_mid_h') ? document.getElementById('dr_mid_h').value : 2.5) || 2.5;

  var door_v = Math.max(24, h_in - 1.75);
  var leaf_w = (palla === 2) ? Math.max(12, (w_in - 3.25) / 2.0) : Math.max(14, w_in - 3.25);
  var rail_w = Math.max(6, leaf_w - (2 * vert_w));
  var panel_w = rail_w + 0.75;

  var total_open_h = Math.max(12, door_v - top_h - bot_h - ((numRows - 1) * mid_h));
  var rowHeights = resolveRowHeightsGeneric(dr_row_configs, total_open_h, numRows);

  var html = '<div style="font-size:0.72rem; font-weight:800; color:#334155; margin-bottom:6px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">';
  html += '<span>LIVE ' + (palla === 2 ? 'DOUBLE DOOR' : 'SINGLE DOOR') + ' DESIGN (' + numRows + (numRows === 1 ? ' Part' : ' Parts') + ')</span>';
  html += '<span style="color:#0284c7;">Proportional Heights Shown</span>';
  html += '</div>';

  html += '<div style="display:grid; grid-template-columns: repeat(' + palla + ', 1fr); gap:6px; max-width:' + (palla === 2 ? '340px' : '210px') + '; margin:0 auto; background:#1e293b; padding:7px; border-radius:8px; border:2px solid #475569;">';
  for (var p = 0; p < palla; p++) {
    var isLeftLeaf = (p === 0);
    var hingeSideCss = isLeftLeaf ? 'left:-4px;' : 'right:-4px;';
    var handleSideCss = isLeftLeaf ? 'right:4px;' : 'left:4px;';
    var swingTag = isLeftLeaf ? '&#9664; L-OPEN' : 'R-OPEN &#9654;';
    html += '<div style="position:relative; display:flex; flex-direction:column; gap:4px; background:linear-gradient(135deg,#94a3b8,#475569); padding:7px; border-radius:6px; border:1.5px solid #cbd5e1; box-shadow:inset 0 0 0 1px rgba(15,23,42,0.4);">';
    html += '<div style="position:absolute; top:14%; ' + hingeSideCss + ' width:5px; height:14px; background:#cbd5e1; border:1px solid #0f172a; border-radius:2px;"></div>';
    html += '<div style="position:absolute; top:50%; ' + hingeSideCss + ' width:5px; height:14px; background:#cbd5e1; border:1px solid #0f172a; border-radius:2px;"></div>';
    html += '<div style="position:absolute; bottom:14%; ' + hingeSideCss + ' width:5px; height:14px; background:#cbd5e1; border:1px solid #0f172a; border-radius:2px;"></div>';
    html += '<div style="position:absolute; top:48%; ' + handleSideCss + ' width:5px; height:22px; background:#f8fafc; border:1px solid #0f172a; border-radius:3px; box-shadow:0 1px 3px rgba(0,0,0,0.4); z-index:3;"></div>';
    html += '<div style="font-size:0.56rem; font-weight:800; color:#fef08a; text-align:center; letter-spacing:0.4px;">' + swingTag + '</div>';
    for (var r = numRows - 1; r >= 0; r--) {
      var cfg = dr_row_configs[r];
      var st = getMatButtonStyle(cfg.mat);
      var cutH = Math.max(2, rowHeights[r] + 0.75);
      var minPx = Math.max(26, Math.round((rowHeights[r] / total_open_h) * 140));
      var meshBg = (cfg.mat === 'JALI')
        ? 'repeating-linear-gradient(45deg, rgba(16,185,129,0.22) 0, rgba(16,185,129,0.22) 2px, #ecfdf5 2px, #ecfdf5 6px), repeating-linear-gradient(-45deg, rgba(6,95,70,0.22) 0, rgba(6,95,70,0.22) 2px, transparent 2px, transparent 6px)'
        : st.boxBg;
      html += '<div onclick="toggleDrRowMaterial(' + r + ')" style="background:' + meshBg + '; color:' + st.boxFg + '; border:1.5px solid ' + st.boxBd + '; border-radius:4px; min-height:' + minPx + 'px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:4px 3px; font-size:0.68rem; font-weight:800; text-align:center; cursor:pointer;">';
      html += '<div>' + st.shortLbl + '</div>';
      html += '<div style="font-size:0.61rem; color:#0f172a;">' + toFractionInch(cutH) + ' x ' + toFractionInch(panel_w) + '</div>';
      html += '</div>';
    }
    html += '</div>';
  }
  html += '</div>';
  prevBox.innerHTML = html;
}




var dr_acp_list = [];
var pt_acp_list = [];

function applyPartitionTubePreset(preset) {
  var faceEl = document.getElementById('pt_tube_face');
  var botEl = document.getElementById('pt_bot_face');
  if (!faceEl || !botEl) return;
  if (preset === '2.5x1.5_edge') { faceEl.value = '1.5'; botEl.value = '1.5'; }
  else if (preset === '2.5x1.5_flat') { faceEl.value = '2.5'; botEl.value = '2.5'; }
  else if (preset === '2x1_edge') { faceEl.value = '1.0'; botEl.value = '1.0'; }
  else if (preset === '2x1_flat') { faceEl.value = '2.0'; botEl.value = '2.0'; }
  else if (preset === '1.75x1.75') { faceEl.value = '1.75'; botEl.value = '1.75'; }
  else if (preset === '3x1.5_edge') { faceEl.value = '1.5'; botEl.value = '1.5'; }
  else if (preset === '4x1.75_base') { faceEl.value = '1.75'; botEl.value = '4.0'; }
  else if (preset === '4x1.5_base') { faceEl.value = '1.5'; botEl.value = '4.0'; }
  else if (preset === '4x1.75_all') { faceEl.value = '4.0'; botEl.value = '4.0'; }
  else if (preset === '2x2') { faceEl.value = '2.0'; botEl.value = '2.0'; }
}

function getPartitionTubeLabel() {
  var sel = document.getElementById('pt_tube_preset');
  var face = parseFloat(document.getElementById('pt_tube_face') ? document.getElementById('pt_tube_face').value : 1.5) || 1.5;
  var bot = parseFloat(document.getElementById('pt_bot_face') ? document.getElementById('pt_bot_face').value : 1.5) || 1.5;
  if (!sel) return '2.5"x1.5"';
  var v = sel.value;
  if (v.indexOf('2.5x1.5') === 0) return '2.5"x1.5"';
  if (v.indexOf('2x1') === 0) return '2"x1"';
  if (v === '1.75x1.75') return '1.75"x1.75"';
  if (v.indexOf('3x1.5') === 0) return '3"x1.5"';
  if (v.indexOf('4x1.75') === 0) return '4"x1.75"';
  if (v.indexOf('4x1.5') === 0) return '4"x1.5"';
  if (v === '2x2') return '2"x2"';
  return 'Tube (' + face + '" Face, ' + bot + '" Base)';
}



// ========================================================
 // 3. DOMAL WINDOW MODULE
 // ========================================================
 var dm_window_count = 0;
 var dm_buckets = {};
 var dm_glass_dict = {};

 // ========================================================
 // v167: DOMAL PROFILE PRESETS, CUSTOM DEDUCTION & SECTION MEASURE HELPER
 // ========================================================
 var DOMAL_CUSTOM_STORAGE_KEY = 'smartWorker_domalCustomPreset';
 var DOMAL_PRESET_STORAGE_KEY = 'smartWorker_domalSelectedPreset';

 var DOMAL_MARKET_THIN_MM = {
   h_mm: 60.325,   // 2" 3 suta (2.375 in)
   w2_mm: -12.7,   // -1/2 in
   w3_mm: 41.275,  // +1" 5 suta (+1.625 in)
   gh_mm: 114.3,   // 4.5 in
   gw_mm: 114.3    // 4.5 in
 };

 var dmActiveDeductMm = {
   h_mm: 68.0,
   w2_mm: -13.0,
   w3_mm: 52.0,
   gh_mm: 104.0,
   gw_mm: 104.0
 };

 function parseDomalSignedVal(text) {
   if (text === null || text === undefined) return NaN;
   var s = String(text).trim();
   if (!s) return NaN;
   var sign = 1;
   if (s.charAt(0) === '-') {
     sign = -1;
     s = s.slice(1).trim();
   } else if (s.charAt(0) === '+') {
     s = s.slice(1).trim();
   }
   if (!s) return NaN;
   var mag = safeEval(s);
   return isNaN(mag) ? NaN : (sign * mag);
 }

 function formatDomalDeductInput(mmVal, isMm, isSigned) {
   var num = Number(mmVal) || 0;
   if (isMm) {
     var rounded = Math.round(num * 10) / 10;
     var s = (rounded % 1 === 0) ? String(rounded) : rounded.toFixed(1);
     return (isSigned && rounded > 0) ? ('+' + s) : s;
   } else {
     var sign = num < 0 ? '-' : (isSigned && num > 0 ? '+' : '');
     var absIn = Math.abs(num) / 25.4;
     var fracStr = toFractionInch(absIn).replace(/"/g, '').trim();
     return sign + fracStr;
   }
 }

 function formatDomalDeductBadge(mmVal, isMm, isSigned) {
   var num = Number(mmVal) || 0;
   if (isMm) {
     var rounded = Math.round(num * 10) / 10;
     var s = (rounded % 1 === 0) ? String(rounded) : rounded.toFixed(1);
     return (isSigned && rounded > 0 ? '+' : '') + s + ' mm';
   } else {
     var sign = num < 0 ? '-' : (isSigned && num > 0 ? '+' : '');
     var absIn = Math.abs(num) / 25.4;
     return sign + toFractionInch(absIn);
   }
 }

 function getDomalStandardMmFromUI() {
   var track_h = 45.0;
   var thEl = document.getElementById('dm_track_h');
   if (thEl) {
     var thMatch = thEl.value.match(/[0-9]+(?:\.[0-9]+)?/);
     if (thMatch) track_h = parseFloat(thMatch[0]);
   }
   var handle_w = 65.0;
   var hwEl = document.getElementById('dm_handle_hw');
   if (hwEl) {
     var hwMatch = hwEl.value.match(/[0-9]+(?:\.[0-9]+)?/g);
     if (hwMatch && hwMatch.length >= 2) handle_w = parseFloat(hwMatch[1]);
   }
   var ovr_dm = (typeof getFormulaOverrides === 'function') ? getFormulaOverrides() : {};
   var h_mm = (ovr_dm && ovr_dm.dm_sash_h_deduct != null && parseFloat(ovr_dm.dm_sash_h_deduct) !== 44.0)
     ? parseFloat(ovr_dm.dm_sash_h_deduct)
     : ((track_h * 2.0) - 22.0);
   var side_clearance = (track_h * 2.0) - 12.0;
   var w2_mm = handle_w - side_clearance;
   var w3_mm = (handle_w * 2.0) - side_clearance;
   var g_deduct_base = (ovr_dm && ovr_dm.dm_glass_deduct != null) ? parseFloat(ovr_dm.dm_glass_deduct) : 26.0;
   var g_mm = (handle_w * 2.0) - g_deduct_base;
   return { h_mm: h_mm, w2_mm: w2_mm, w3_mm: w3_mm, gh_mm: g_mm, gw_mm: g_mm };
 }

 function loadDomalSavedCustomPreset() {
   try {
     var raw = localStorage.getItem(DOMAL_CUSTOM_STORAGE_KEY);
     if (!raw) return null;
     var obj = JSON.parse(raw);
     if (obj && typeof obj.h_mm === 'number' && !isNaN(obj.h_mm)) {
       return obj;
     }
   } catch (e) {}
   return null;
 }

 function refreshDomalCustomInputsFromState() {
   var isMm = document.getElementById('dm_unit') ? document.getElementById('dm_unit').value.includes('Millimeter') : false;
   var map = [
     ['dm_cd_h', dmActiveDeductMm.h_mm, false],
     ['dm_cd_w2', dmActiveDeductMm.w2_mm, true],
     ['dm_cd_w3', dmActiveDeductMm.w3_mm, true],
     ['dm_cd_gh', dmActiveDeductMm.gh_mm, false],
     ['dm_cd_gw', dmActiveDeductMm.gw_mm, false]
   ];
   map.forEach(function(item) {
     var el = document.getElementById(item[0]);
     if (el) el.value = formatDomalDeductInput(item[1], isMm, item[2]);
   });
   var unitPill = document.getElementById('dm_cd_unit_pill');
   if (unitPill) unitPill.textContent = isMm ? 'ইউনিট: Millimeter (mm)' : 'ইউনিট: Inch (ইঞ্চি)';
   updateDomalFormulaBadge();
 }

 function updateDomalFormulaBadge() {
   var badge = document.getElementById('dm_active_formula_badge');
   var pill = document.getElementById('dm_custom_status_pill');
   var chk = document.getElementById('dm_custom_deduct_enable');
   var isCustomOn = !!(chk && chk.checked);
   var isMm = document.getElementById('dm_unit') ? document.getElementById('dm_unit').value.includes('Millimeter') : false;

   if (pill) {
     if (isCustomOn) {
       pill.textContent = 'CUSTOM ON';
       pill.style.background = '#dcfce7';
       pill.style.color = '#166534';
     } else {
       pill.textContent = 'AUTO';
       pill.style.background = '#e2e8f0';
       pill.style.color = '#475569';
     }
   }

   if (badge) {
     var hStr = formatDomalDeductBadge(dmActiveDeductMm.h_mm, isMm, false);
     var w2Str = formatDomalDeductBadge(dmActiveDeductMm.w2_mm, isMm, true);
     var w3Str = formatDomalDeductBadge(dmActiveDeductMm.w3_mm, isMm, true);
     var ghStr = formatDomalDeductBadge(dmActiveDeductMm.gh_mm, isMm, false);
     var gwStr = formatDomalDeductBadge(dmActiveDeductMm.gw_mm, isMm, false);
     var gText = (Math.abs(dmActiveDeductMm.gh_mm - dmActiveDeductMm.gw_mm) < 0.2)
       ? ('গ্লাস −' + ghStr)
       : ('গ্লাস H −' + ghStr + ' / W −' + gwStr);
     var prefixLbl = isCustomOn ? 'কাস্টম সক্রিয়:' : 'সক্রিয় ফর্মুলা:';
     badge.innerHTML = '<b>' + prefixLbl + '</b> হাইট −' + hStr + ' | ২-ট্র্যাক ' + w2Str + ' | ৩-ট্র্যাক ' + w3Str + ' | ' + gText;
   }
 }

 function onDomalPresetChange() {
   var sel = document.getElementById('dm_profile_preset');
   var mode = sel ? sel.value : 'standard';
   var chk = document.getElementById('dm_custom_deduct_enable');
   try { localStorage.setItem(DOMAL_PRESET_STORAGE_KEY, mode); } catch (e) {}

   if (mode === 'market_thin') {
     dmActiveDeductMm = Object.assign({}, DOMAL_MARKET_THIN_MM);
     if (chk) chk.checked = false;
   } else if (mode === 'custom_saved') {
     var saved = loadDomalSavedCustomPreset();
     if (saved) {
       dmActiveDeductMm = Object.assign({}, saved);
       if (chk) chk.checked = true;
     } else {
       dmActiveDeductMm = getDomalStandardMmFromUI();
       if (chk) chk.checked = true;
       var panel = document.getElementById('dm_custom_deduct_panel');
       if (panel && panel.style.display === 'none') toggleDomalCustomPanel(true);
     }
   } else {
     dmActiveDeductMm = getDomalStandardMmFromUI();
     if (chk) chk.checked = false;
   }
   refreshDomalCustomInputsFromState();
 }

 function onDomalConfigChanged() {
   var sel = document.getElementById('dm_profile_preset');
   var chk = document.getElementById('dm_custom_deduct_enable');
   if ((!sel || sel.value === 'standard') && !(chk && chk.checked)) {
     dmActiveDeductMm = getDomalStandardMmFromUI();
     refreshDomalCustomInputsFromState();
   } else {
     updateDomalFormulaBadge();
   }
 }

 function onDomalUnitChange() {
   refreshDomalCustomInputsFromState();
 }

 function toggleDomalCustomPanel(forceOpen) {
   var panel = document.getElementById('dm_custom_deduct_panel');
   var chev = document.getElementById('dm_custom_chev');
   if (!panel) return;
   var willOpen = (typeof forceOpen === 'boolean') ? forceOpen : (panel.style.display === 'none');
   panel.style.display = willOpen ? 'block' : 'none';
   if (chev) chev.className = willOpen ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down';
   if (willOpen) refreshDomalCustomInputsFromState();
 }

 function onDomalCustomToggleCheck() {
   var chk = document.getElementById('dm_custom_deduct_enable');
   if (chk && !chk.checked) {
     var sel = document.getElementById('dm_profile_preset');
     var mode = sel ? sel.value : 'standard';
     if (mode === 'market_thin') dmActiveDeductMm = Object.assign({}, DOMAL_MARKET_THIN_MM);
     else dmActiveDeductMm = getDomalStandardMmFromUI();
     refreshDomalCustomInputsFromState();
   } else {
     updateDomalFormulaBadge();
   }
 }

 function onDomalCustomInputEdit(fieldKey) {
   var isMm = document.getElementById('dm_unit') ? document.getElementById('dm_unit').value.includes('Millimeter') : false;
   var elId = 'dm_cd_' + fieldKey;
   var el = document.getElementById(elId);
   if (!el) return;
   var parsed = parseDomalSignedVal(el.value);
   if (!isNaN(parsed)) {
     var mmVal = isMm ? parsed : (parsed * 25.4);
     if (fieldKey === 'h' || fieldKey === 'gh' || fieldKey === 'gw') {
       mmVal = Math.abs(mmVal);
     }
     dmActiveDeductMm[fieldKey + '_mm'] = mmVal;
     var chk = document.getElementById('dm_custom_deduct_enable');
     if (chk) chk.checked = true;
     updateDomalFormulaBadge();
   }
 }

 function saveDomalCustomPreset() {
   ['h', 'w2', 'w3', 'gh', 'gw'].forEach(function(k) {
     var el = document.getElementById('dm_cd_' + k);
     if (el && el.value.trim() !== '') onDomalCustomInputEdit(k);
   });
   var payload = {
     h_mm: Number(dmActiveDeductMm.h_mm) || 68.0,
     w2_mm: Number(dmActiveDeductMm.w2_mm) || -12.7,
     w3_mm: Number(dmActiveDeductMm.w3_mm) || 41.275,
     gh_mm: Number(dmActiveDeductMm.gh_mm) || 104.0,
     gw_mm: Number(dmActiveDeductMm.gw_mm) || 104.0,
     savedAt: new Date().toLocaleDateString('en-GB')
   };
   try {
     localStorage.setItem(DOMAL_CUSTOM_STORAGE_KEY, JSON.stringify(payload));
     localStorage.setItem(DOMAL_PRESET_STORAGE_KEY, 'custom_saved');
   } catch (e) {}
   var sel = document.getElementById('dm_profile_preset');
   if (sel) sel.value = 'custom_saved';
   var chk = document.getElementById('dm_custom_deduct_enable');
   if (chk) chk.checked = true;
   updateDomalSavedOptionLabel();
   refreshDomalCustomInputsFromState();
   alert('✅ আপনার কাস্টম ডোমাল মাপ ফোনে সেভ হয়ে গেছে! পরের বার অ্যাপ খুললেও এটি থেকে যাবে।');
 }

 function resetDomalCustomToPreset() {
   var sel = document.getElementById('dm_profile_preset');
   var chk = document.getElementById('dm_custom_deduct_enable');
   if (sel && sel.value === 'market_thin') {
     dmActiveDeductMm = Object.assign({}, DOMAL_MARKET_THIN_MM);
   } else {
     if (sel) sel.value = 'standard';
     dmActiveDeductMm = getDomalStandardMmFromUI();
   }
   if (chk) chk.checked = false;
   refreshDomalCustomInputsFromState();
 }

 function updateDomalSavedOptionLabel() {
   var sel = document.getElementById('dm_profile_preset');
   if (!sel) return;
   var opt = sel.querySelector('option[value="custom_saved"]');
   if (!opt) return;
   var saved = loadDomalSavedCustomPreset();
   if (saved) {
     opt.textContent = 'নিজের সেভ করা মাপ (H -' + Math.round(saved.h_mm * 10) / 10 + 'mm | Glass -' + Math.round(saved.gh_mm * 10) / 10 + 'mm)';
   } else {
     opt.textContent = 'নিজের সেভ করা মাপ (Custom Saved Preset)';
   }
 }

 // --- Section Measure Helper Modal Functions ---
 function openDomalMeasureHelper() {
   var modal = document.getElementById('domalMeasureHelperModal');
   var unitSel = document.getElementById('dm_mh_unit');
   var mainUnit = document.getElementById('dm_unit');
   if (unitSel && mainUnit) {
     unitSel.value = mainUnit.value.includes('Millimeter') ? 'Millimeter' : 'Inch';
   }
   updateDomalMeasureHelperPreview();
   if (modal) modal.style.display = 'flex';
 }

 function closeDomalMeasureHelper() {
   var modal = document.getElementById('domalMeasureHelperModal');
   if (modal) modal.style.display = 'none';
 }

 function computeDomalMeasureHelperValues() {
   var unitSel = document.getElementById('dm_mh_unit');
   var isMm = unitSel ? unitSel.value.includes('Millimeter') : false;
   var tVal = parseDomalSignedVal(document.getElementById('dm_mh_tracks') ? document.getElementById('dm_mh_tracks').value : '');
   var hVal = parseDomalSignedVal(document.getElementById('dm_mh_handles') ? document.getElementById('dm_mh_handles').value : '');

   var res = { isMm: isMm, h_deduct_mm: null, g_deduct_mm: null };
   if (!isNaN(tVal) && tVal > 0) {
     res.h_deduct_mm = isMm ? (tVal + 3.2) : ((tVal + 0.125) * 25.4);
   }
   if (!isNaN(hVal) && hVal > 0) {
     res.g_deduct_mm = isMm ? (hVal + 3.2) : ((hVal + 0.125) * 25.4);
   }
   return res;
 }

 function updateDomalMeasureHelperPreview() {
   var calc = computeDomalMeasureHelperValues();
   var tPrev = document.getElementById('dm_mh_track_preview');
   var hPrev = document.getElementById('dm_mh_handle_preview');

   if (tPrev) {
     if (calc.h_deduct_mm !== null) {
       var hInch = toFractionInch(calc.h_deduct_mm / 25.4);
       var hMmStr = (Math.round(calc.h_deduct_mm * 10) / 10) + ' mm';
       tPrev.innerHTML = '✅ অটো হাইট মাইনাস (+১ সুতো): <b style="color:#0369a1;">' + hInch + ' (' + hMmStr + ')</b>';
     } else {
       tPrev.innerHTML = '+ ১ সুতো (1/8" / 3.2 mm) ক্লিয়ারেন্স যোগ হয়ে <b>হাইট মাইনাস</b> বের হবে।';
     }
   }
   if (hPrev) {
     if (calc.g_deduct_mm !== null) {
       var gInch = toFractionInch(calc.g_deduct_mm / 25.4);
       var gMmStr = (Math.round(calc.g_deduct_mm * 10) / 10) + ' mm';
       hPrev.innerHTML = '✅ অটো গ্লাস মাইনাস (+১ সুতো গ্যাস্কেট): <b style="color:#15803d;">' + gInch + ' (' + gMmStr + ')</b>';
     } else {
       hPrev.innerHTML = '+ ১ সুতো (1/8" / 3.2 mm) গ্যাস্কেট ক্লিয়ারেন্স যোগ হয়ে <b>গ্লাস মাইনাস</b> বের হবে।';
     }
   }
 }

 function applyDomalMeasureHelper(andSave) {
   var calc = computeDomalMeasureHelperValues();
   if (calc.h_deduct_mm === null && calc.g_deduct_mm === null) {
     alert('অনুগ্রহ করে অন্তত ২টো ট্র্যাক অথবা ২টো হ্যান্ডেলের মাপ লিখুন।');
     return;
   }
   if (calc.h_deduct_mm !== null) dmActiveDeductMm.h_mm = calc.h_deduct_mm;
   if (calc.g_deduct_mm !== null) {
     dmActiveDeductMm.gh_mm = calc.g_deduct_mm;
     dmActiveDeductMm.gw_mm = calc.g_deduct_mm;
   }

   var chk = document.getElementById('dm_custom_deduct_enable');
   if (chk) chk.checked = true;
   toggleDomalCustomPanel(true);
   refreshDomalCustomInputsFromState();
   closeDomalMeasureHelper();

   if (andSave) {
     saveDomalCustomPreset();
   } else {
     alert('✅ নতুন মেজারমেন্ট মাইনাস ক্যালকুলেটরে প্রয়োগ হয়েছে! এখন + CALCULATE চাপুন।');
   }
 }

 function initDomalPresetsOnBoot() {
   updateDomalSavedOptionLabel();
   var sel = document.getElementById('dm_profile_preset');
   var savedMode = 'standard';
   try { savedMode = localStorage.getItem(DOMAL_PRESET_STORAGE_KEY) || 'standard'; } catch (e) {}
   if (sel && (savedMode === 'standard' || savedMode === 'market_thin' || savedMode === 'custom_saved')) {
     if (savedMode === 'custom_saved' && !loadDomalSavedCustomPreset()) savedMode = 'standard';
     sel.value = savedMode;
   }
   onDomalPresetChange();
 }

 if (typeof document !== 'undefined') {
   document.addEventListener('DOMContentLoaded', function() {
     try { initDomalPresetsOnBoot(); } catch (e) {}
   });
 }

 function calculateDomal() {
 const raw_h = safeEval(document.getElementById('dm_h').value);
 const raw_w = safeEval(document.getElementById('dm_w').value);
 if (raw_h === 0 || raw_w === 0) { alert("Please enter Height and Width."); return; }

 const is_mm = document.getElementById('dm_unit').value.includes('Millimeter');
 const h_mm = is_mm ? raw_h : raw_h * 25.4;
 const w_mm = is_mm ? raw_w : raw_w * 25.4;
 const t_text = document.getElementById('dm_type').value;

 let track_h = 45.0;
 const thMatch = document.getElementById('dm_track_h').value.match(/[0-9]+(?:\.[0-9]+)?/);
 if (thMatch) track_h = parseFloat(thMatch[0]);

 let handle_h = 27.0, handle_w = 65.0;
 const hwMatch = document.getElementById('dm_handle_hw').value.match(/[0-9]+(?:\.[0-9]+)?/g);
 if (hwMatch && hwMatch.length >= 2) {
 handle_h = parseFloat(hwMatch[0]);
 handle_w = parseFloat(hwMatch[1]);
 }

 // Resolve active profile preset or custom deductions
 const presetSel = document.getElementById('dm_profile_preset');
 const presetMode = presetSel ? presetSel.value : 'standard';
 const customChk = document.getElementById('dm_custom_deduct_enable');
 const isCustomOn = !!(customChk && customChk.checked);

 let activeD;
 let presetLabel = 'Standard / Heavy';
 if (isCustomOn) {
   activeD = Object.assign({}, dmActiveDeductMm);
   presetLabel = (presetMode === 'custom_saved') ? 'Custom Saved Preset' : 'Custom Deduction';
 } else if (presetMode === 'market_thin') {
   activeD = Object.assign({}, DOMAL_MARKET_THIN_MM);
   presetLabel = 'Market Thin Section';
 } else if (presetMode === 'custom_saved' && loadDomalSavedCustomPreset()) {
   activeD = loadDomalSavedCustomPreset();
   presetLabel = 'Custom Saved Preset';
 } else {
   activeD = getDomalStandardMmFromUI();
   presetLabel = 'Standard / Heavy';
 }

 const h_deduct_mm = activeD.h_mm;
 const v_cut_mm = h_mm - h_deduct_mm;
 const w2_mod_mm = activeD.w2_mm;
 const w3_mod_mm = activeD.w3_mm;
 const w_step_mm = w3_mod_mm - w2_mod_mm;

 let net_w_mod = 0, h_cut_mm = 0, s_c = 2, han_qty = 4, int_qty = 2;
 let has_mesh = false, mesh_w_mm = 0;

 if (t_text.includes('2-Track (2-Sash)')) {
 net_w_mod = w2_mod_mm;
 h_cut_mm = (w_mm + net_w_mod) / 2.0;
 s_c = 2; han_qty = 4; int_qty = 2;
 } else if (t_text.includes('2-Shutter + 1-Jali')) {
 // 3-Track Outer Frame, 2-Shutter width measurement, 2 Glass Shutters + 1 Jali Shutter material
 net_w_mod = w2_mod_mm;
 h_cut_mm = (w_mm + net_w_mod) / 2.0;
 s_c = 2; han_qty = 4; int_qty = 2;
 has_mesh = true;
 mesh_w_mm = h_cut_mm;
 } else if (t_text.includes('3-Track (3-Sash)')) {
 net_w_mod = w3_mod_mm;
 h_cut_mm = (w_mm + net_w_mod) / 3.0;
 s_c = 3; han_qty = 6; int_qty = 4;
 has_mesh = true;
 mesh_w_mm = (w_mm + w2_mod_mm) / 2.0;
 } else if (t_text.includes('4-Track (4-Sash)')) {
 net_w_mod = w3_mod_mm + w_step_mm;
 h_cut_mm = (w_mm + net_w_mod) / 4.0;
 s_c = 4; han_qty = 8; int_qty = 6;
 has_mesh = true;
 mesh_w_mm = (w_mm + net_w_mod) / 4.0;
 } else {
 net_w_mod = w3_mod_mm;
 h_cut_mm = (w_mm + net_w_mod) / 4.0;
 s_c = 4; han_qty = 8; int_qty = 4;
 }

 const gh_deduct_mm = activeD.gh_mm;
 const gw_deduct_mm = activeD.gw_mm;
 const gh_mm = v_cut_mm - gh_deduct_mm;
 const gw_mm = h_cut_mm - gw_deduct_mm;

 const h_in = h_mm / 25.4;
 const w_in = w_mm / 25.4;
 const v_cut_in = v_cut_mm / 25.4;
 const h_cut_in = h_cut_mm / 25.4;
 const mesh_w_in = mesh_w_mm / 25.4;
 const gh_in = gh_mm / 25.4;
 const gw_in = gw_mm / 25.4;

 dm_window_count += 1;
 const win_loc = document.getElementById('dm_loc') ? document.getElementById('dm_loc').value.trim() : "";
 const win_qty = document.getElementById('dm_qty') ? Math.max(1, parseInt(document.getElementById('dm_qty').value) || 1) : 1;
 const loc_str = win_loc ? ` [${win_loc}]` : "";
 const qty_str = win_qty > 1 ? ` (Qty: ${win_qty} Windows)` : "";

 const disp = (v) => is_mm ? toMmStr(v) : toFractionInch(v);

 const total_sash_for_hw = s_c + (has_mesh ? 1 : 0);
 let hw_txt = "--- HARDWARE & ACCESSORIES ---\n";
 hw_txt += `> Domal Bearing / Rollers: ${total_sash_for_hw * 2 * win_qty} pc\n`;
 hw_txt += `> Touch Lock / Star Lock: ${(s_c >= 3 ? 2 : 1) * win_qty} pc\n`;
 hw_txt += `> L-Cleat (Corner Angle): ${total_sash_for_hw * 4 * win_qty} pc\n> EPDM Gasket / Seal: Required\n`;

 const dm_aspec = getModuleAluLabel('dm');
 const hDedDisp = formatDomalDeductBadge(h_deduct_mm, is_mm, false);
 const wModDisp = formatDomalDeductBadge(net_w_mod, is_mm, true);
 const gDedDisp = (Math.abs(gh_deduct_mm - gw_deduct_mm) < 0.2)
   ? formatDomalDeductBadge(gh_deduct_mm, is_mm, false)
   : (`H-${formatDomalDeductBadge(gh_deduct_mm, is_mm, false)} / W-${formatDomalDeductBadge(gw_deduct_mm, is_mm, false)}`);

 let alu_txt = `[Domal Win #${dm_window_count}${loc_str} - H:${disp(h_in)} x W:${disp(w_in)}${qty_str}]\n`;
 alu_txt += `> Formula Preset: ${presetLabel} (H -${hDedDisp} | W ${wModDisp} | Glass -${gDedDisp})\n`;
 alu_txt += `> Alu Spec: ${dm_aspec}\n`;
 alu_txt += `> Outer Track (Top/Bot): ${disp(w_in)} (${2 * win_qty} pc)\n`;
 alu_txt += `> Outer Track (Vertical): ${disp(h_in)} (${2 * win_qty} pc)\n`;
 alu_txt += `> Sash Top/Bottom: ${disp(h_cut_in)} (${s_c * 2 * win_qty} pc)\n`;
 alu_txt += `> Sash Handle: ${disp(v_cut_in)} (${han_qty * win_qty} pc)\n`;
 alu_txt += `> Sash Interlock Clip: ${disp(v_cut_in)} (${int_qty * win_qty} pc)\n`;

 if (has_mesh) {
 alu_txt += `\n--- MOSQUITO NET ---\n> Mesh Top/Bot: ${disp(mesh_w_in)} (${2 * win_qty} pc)\n> Mesh Handle: ${disp(v_cut_in)} (${2 * win_qty} pc)\n> Mesh Interlock Clip: ${disp(v_cut_in)} (${1 * win_qty} pc)\n`;
 }

 const dm_gspec = getModuleGlassLabel('dm');
 const glass_txt = `\n--- GLASS SIZES ---\n> Glass: ${dm_gspec}\n> Glass Size: ${disp(gh_in)} x ${disp(gw_in)} (${s_c * win_qty} pc)\n`;
 const glass_key = `${disp(gh_in)} x ${disp(gw_in)} || ${dm_gspec}`;
 dm_glass_dict[glass_key] = (dm_glass_dict[glass_key] || 0) + (s_c * win_qty);

 let track_type = t_text.split(' ')[0];
 if (t_text.includes("Center")) track_type = "2-Track CO";

 const outer_key = `Domal Outer Track (${track_type})`;
 // Domal Sash Top/Bottom and Handle use the same Shutter/Sash section — combine into one bucket to cut Top/Bottom from Handle offcuts & save bars
 const sash_key = `Domal Sash (Handle + Top/Bottom) (${track_type})`;
 const interlock_key = `Domal Interlock Clip (${track_type})`;

 [outer_key, sash_key, interlock_key].forEach(k => {
 if (!dm_buckets[k]) dm_buckets[k] = [];
 });

 for (let q = 0; q < win_qty; q++) {
   dm_buckets[outer_key].push(w_in, w_in, h_in, h_in);
   for (let i = 0; i < s_c * 2; i++) dm_buckets[sash_key].push(h_cut_in);
   for (let i = 0; i < han_qty; i++) dm_buckets[sash_key].push(v_cut_in);
   for (let i = 0; i < int_qty; i++) dm_buckets[interlock_key].push(v_cut_in);
   if (has_mesh) {
     dm_buckets[sash_key].push(mesh_w_in, mesh_w_in);
     dm_buckets[sash_key].push(v_cut_in, v_cut_in);
     dm_buckets[interlock_key].push(v_cut_in);
   }
 }

 const prevOut = document.getElementById('dm_alu_out').textContent;
 document.getElementById('dm_alu_out').textContent = alu_txt + hw_txt + glass_txt + "===================================\n\n" + prevOut;
 document.getElementById('dm_mat_out').textContent = generateMaterialList(dm_buckets);
 }

 function clearDomal() {
 dm_window_count = 0;
 dm_buckets = {};
 dm_glass_dict = {};
 document.getElementById('dm_h').value = "";
 document.getElementById('dm_w').value = "";
 document.getElementById('dm_alu_out').textContent = "";
 document.getElementById('dm_mat_out').textContent = "";
 }

 // ========================================================
 // 4. SLIDING WINDOW MODULE
 // ========================================================
 var sl_window_count = 0;
 var sl_buckets = {};
 var sl_glass_dict = {};

 function calculateSliding() {
 const raw_h = safeEval(document.getElementById('sl_h').value);
 const raw_w = safeEval(document.getElementById('sl_w').value);
 if (raw_h === 0 || raw_w === 0) { alert("Please enter Height and Width."); return; }

 const is_mm = document.getElementById('sl_unit').value.includes('Millimeter');
 const h_in = is_mm ? raw_h / 25.4 : raw_h;
 const w_in = is_mm ? raw_w / 25.4 : raw_w;
 const sys_type = document.getElementById('sl_sys').value;
 const t_type = document.getElementById('sl_type').value;

 let h_minus = 0, w_mod = 0, div = 2, g_h_minus = 0, g_w_mod = 0, g_c = 2;
 let han_qty = 2, int_qty = 2;
 const is_3t_2s_1j = t_type.includes('2-Shutter + 1-Jali');
 let total_shutters = 2;

 if (is_3t_2s_1j) {
 // 3-Track Outer Frame, 2-Shutter width measurement (div=2), Material = 2 Glass Shutters + 1 Jali Shutter (3 shutters total)
 div = 2; g_c = 2; total_shutters = 3; han_qty = 4; int_qty = 2;
 } else if (t_type.includes('2-Track')) { div = 2; g_c = 2; total_shutters = 2; han_qty = 2; int_qty = 2; }
 else if (t_type.includes('3-Track')) { div = 3; g_c = 3; total_shutters = 3; han_qty = 2; int_qty = 4; }
 else if (t_type.includes('4-Track')) { div = 4; g_c = 4; total_shutters = 4; han_qty = 2; int_qty = 6; }
 else if (t_type.includes('Center Open')) { div = 4; g_c = 4; total_shutters = 4; han_qty = 4; int_qty = 4; }

 const ovr = (typeof getFormulaOverrides === 'function') ? getFormulaOverrides() : {};
 if (sys_type.includes('18x40')) {
 h_minus = (ovr && ovr.sl_18x40_h_minus != null) ? parseFloat(ovr.sl_18x40_h_minus) : 1.625;
 g_h_minus = (ovr && ovr.sl_18x40_g_h_minus != null) ? parseFloat(ovr.sl_18x40_g_h_minus) : 2.75;
 g_w_mod = (ovr && ovr.sl_18x40_w_mod != null) ? parseFloat(ovr.sl_18x40_w_mod) : 0.625;
 w_mod = (div === 2) ? -6.0 : (div === 3 ? -8.0 : -11.0);
 } else if (sys_type.includes('18x50')) {
 h_minus = (ovr && ovr.sl_18x50_h_minus != null) ? parseFloat(ovr.sl_18x50_h_minus) : 1.75;
 g_h_minus = (ovr && ovr.sl_18x50_g_h_minus != null) ? parseFloat(ovr.sl_18x50_g_h_minus) : 3.0;
 g_w_mod = (ovr && ovr.sl_18x50_w_mod != null) ? parseFloat(ovr.sl_18x50_w_mod) : 0.75;
 w_mod = (div === 2) ? -7.0 : (div === 3 ? -9.5 : -12.5);
 } else if (sys_type.includes('18x60')) {
 h_minus = (ovr && ovr.sl_18x60_h_minus != null) ? parseFloat(ovr.sl_18x60_h_minus) : 1.875;
 g_h_minus = (ovr && ovr.sl_18x60_g_h_minus != null) ? parseFloat(ovr.sl_18x60_g_h_minus) : 3.125;
 g_w_mod = (ovr && ovr.sl_18x60_w_mod != null) ? parseFloat(ovr.sl_18x60_w_mod) : 0.875;
 w_mod = (div === 2) ? 0.625 : (div === 3 ? 2.75 : 5.125);
 } else if (sys_type.includes('25x50')) {
 h_minus = 1.125; g_h_minus = 4.125; g_w_mod = 0.75;
 if (t_type.includes('Center')) w_mod = -13.5;
 else w_mod = (div === 2) ? -7.5 : (div === 3 ? -9.25 : -11.5);
 } else if (sys_type.includes('25x65')) {
 h_minus = 1.125; g_h_minus = 5.5; g_w_mod = 0.75;
 if (t_type.includes('Center')) w_mod = -16.625;
 else w_mod = (div === 2) ? -8.75 : (div === 3 ? -11.25 : -14.0);
 } else if (sys_type.includes('Door Sliding Master')) {
 h_minus = 43 / 25.4; g_h_minus = 121 / 25.4; g_w_mod = -8 / 25.4;
 w_mod = (div === 2) ? -169 / 25.4 : (div === 3 ? -204 / 25.4 : -169 / 25.4);
 }

 const tb_w = (w_in + w_mod) / div;
 const handle_h = h_in - h_minus;
 const glass_h = handle_h - g_h_minus;
 const glass_w = tb_w + g_w_mod;

 sl_window_count += 1;
 const win_loc = document.getElementById('sl_loc') ? document.getElementById('sl_loc').value.trim() : "";
 const win_qty = document.getElementById('sl_qty') ? Math.max(1, parseInt(document.getElementById('sl_qty').value) || 1) : 1;
 const loc_str = win_loc ? ` [${win_loc}]` : "";
 const qty_str = win_qty > 1 ? ` (Qty: ${win_qty} Windows)` : "";

 const disp = (v) => is_mm ? toMmStr(v) : toFractionInch(v);

 let hw_txt = "--- HARDWARE & ACCESSORIES ---\n";
 hw_txt += `> Sliding Roller / Bearing: ${total_shutters * 2 * win_qty} pc\n`;
 hw_txt += `> Star Lock: ${(total_shutters >= 3 ? 2 : 1) * win_qty} pc\n> Rubber & Woolpile: Required\n`;

 const sl_aspec = getModuleAluLabel('sl');
 let alu_txt = `[Win #${sl_window_count}${loc_str} - H:${disp(h_in)} x W:${disp(w_in)} (${sys_type.split(' ')[0]} | ${t_type})${qty_str}]\n`;
 alu_txt += `> Alu Spec: ${sl_aspec}\n`;
 alu_txt += `> Track Top (${t_type.split(' ')[0]}): ${disp(w_in)} (${1 * win_qty} pc)\n`;
 alu_txt += `> Track Bottom (${t_type.split(' ')[0]}): ${disp(w_in)} (${1 * win_qty} pc)\n`;
 alu_txt += `> Track Vertical (${t_type.split(' ')[0]}): ${disp(h_in)} (${2 * win_qty} pc)\n`;
 alu_txt += `> Sash Top/Bottom: ${disp(tb_w)} (${total_shutters * 2 * win_qty} pc${is_3t_2s_1j ? ' = 2 Glass + 1 Jali' : ''})\n`;
 alu_txt += `> Sash Handle: ${disp(handle_h)} (${han_qty * win_qty} pc)\n`;
 alu_txt += `> Sash Interlock: ${disp(handle_h)} (${int_qty * win_qty} pc)\n`;

 const sl_gspec = getModuleGlassLabel('sl');
 let glass_txt = `\n--- GLASS SIZES ---\n> Glass: ${sl_gspec}\n> Glass Size: ${disp(glass_h)} x ${disp(glass_w)} (${g_c * win_qty} pc)\n`;
 if (is_3t_2s_1j) {
   glass_txt += `> Mosquito Net / Jali Size: ${disp(glass_h)} x ${disp(glass_w)} (${1 * win_qty} pc)\n`;
 }
 const glass_key = `${disp(glass_h)} x ${disp(glass_w)} || ${sl_gspec}`;
 sl_glass_dict[glass_key] = (sl_glass_dict[glass_key] || 0) + (g_c * win_qty);

 const track_type = t_type.split(' ')[0];
 const top_vert_track_key = `Track Top/Vertical (${track_type})`;
 const bot_track_key = `Track Bottom (${track_type})`;
 const sash_tb_key = "Sash Top/Bottom";
 const sash_handle_key = "Sash Handle";
 const sash_interlock_key = "Sash Interlock";

 [top_vert_track_key, bot_track_key, sash_tb_key, sash_handle_key, sash_interlock_key].forEach(k => {
 if (!sl_buckets[k]) sl_buckets[k] = [];
 });

 for(let q=0; q<win_qty; q++) sl_buckets[top_vert_track_key].push(w_in, h_in, h_in);
 for(let q=0; q<win_qty; q++) sl_buckets[bot_track_key].push(w_in);
 for (let q=0; q<win_qty; q++) { for (let i = 0; i < total_shutters * 2; i++) sl_buckets[sash_tb_key].push(tb_w); }
 for (let q=0; q<win_qty; q++) { for (let i = 0; i < han_qty; i++) sl_buckets[sash_handle_key].push(handle_h); }
 for (let q=0; q<win_qty; q++) { for (let i = 0; i < int_qty; i++) sl_buckets[sash_interlock_key].push(handle_h); }

 const prevOut = document.getElementById('sl_out').textContent;
 document.getElementById('sl_out').textContent = alu_txt + hw_txt + glass_txt + "===================================\n\n" + prevOut;
 document.getElementById('sl_mat_out').textContent = generateMaterialList(sl_buckets);
 }

 function clearSliding() {
 sl_window_count = 0;
 sl_buckets = {};
 sl_glass_dict = {};
 document.getElementById('sl_h').value = "";
 document.getElementById('sl_w').value = "";
 document.getElementById('sl_out').textContent = "";
 document.getElementById('sl_mat_out').textContent = "";
 }

 // ========================================================
 // 5. CUSTOM CASEMENT MODULE
 // ========================================================
 var cc_window_count = 0;
 var cc_buckets = { "Casement Outer": [], "Casement Mullion": [], "Casement Z Handle": [], "Square Clip (Beading)": [] };
 var cc_glass_dict = {};

 const EURO_CASEMENT_PRESETS = {
 "Euro 40 Series (21284)": { outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 115, fixGlass: 7, tag: "Heavy Alu 21284 / 21845" },
 "Euro 42 Series (21337)": { outerB: 27.0, mullionB: 27.0, overlap: 16, zGlass: 101, fixGlass: 7, tag: "Heavy Alu 21337 / 21577" },
 "Euro 45 Series (21292)": { outerB: 28.0, mullionB: 28.0, overlap: 16, zGlass: 115, fixGlass: 7, tag: "Heavy Alu 21292 / 21290" },
 "Euro 50 Series (21314)": { outerB: 24.6, mullionB: 24.6, overlap: 16, zGlass: 109, fixGlass: 7, tag: "Heavy Alu 21314 / 21352" },
 "Custom Euro Series":     { outerB: 24.8, mullionB: 24.8, overlap: 16, zGlass: 100, fixGlass: 7, tag: "Custom Euro" }
};

function onCasementSeriesChange() {
 const sel = document.getElementById('cc_series');
 const panel = document.getElementById('cc_euro_panel');
 if (!sel || !panel) return;
 const val = sel.value;
 if (val.includes("Euro")) {
   panel.style.display = "block";
   const p = EURO_CASEMENT_PRESETS[val] || EURO_CASEMENT_PRESETS["Custom Euro Series"];
   if (document.getElementById('cc_euro_outer_b')) document.getElementById('cc_euro_outer_b').value = p.outerB;
   if (document.getElementById('cc_euro_mullion_b')) document.getElementById('cc_euro_mullion_b').value = p.mullionB;
   if (document.getElementById('cc_euro_overlap')) document.getElementById('cc_euro_overlap').value = p.overlap;
   if (document.getElementById('cc_euro_z_glass')) document.getElementById('cc_euro_z_glass').value = p.zGlass;
   if (document.getElementById('cc_euro_fix_glass')) document.getElementById('cc_euro_fix_glass').value = p.fixGlass;
   if (document.getElementById('cc_euro_badge')) document.getElementById('cc_euro_badge').textContent = p.tag + " | Fixed: -7mm";
 } else {
   panel.style.display = "none";
 }
}

function calculateCasement() {
 const raw_h = safeEval(document.getElementById('cc_h').value);
 const raw_w = safeEval(document.getElementById('cc_w').value);
 if (raw_h === 0 || raw_w === 0) { alert("Please enter Height and Width."); return; }

 const bot_h_input = safeEval(document.getElementById('cc_bot_h').value);
 const mid_w_input = safeEval(document.getElementById('cc_mid_w').value);

 const top_cols = Math.max(1, parseInt(safeEval(document.getElementById('cc_top_cols').value)) || 1);
 let top_open = parseInt(safeEval(document.getElementById('cc_top_open').value)) || 0;
 if (top_open > top_cols) top_open = top_cols;
 const top_fixed = top_cols - top_open;

 const bot_cols_str = document.getElementById('cc_bot_cols').value.trim();
 let bot_cols = bot_cols_str ? parseInt(safeEval(bot_cols_str)) || 0 : 0;
 const bot_open_str = document.getElementById('cc_bot_open').value.trim();
 let bot_open = bot_open_str ? parseInt(safeEval(bot_open_str)) || 0 : 0;
 if (bot_open > bot_cols) bot_open = bot_cols;
 const bot_fixed = bot_cols - bot_open;

 const is_mm = document.getElementById('cc_unit').value.includes('Millimeter');
 const h_mm = is_mm ? raw_h : raw_h * 25.4;
 const w_mm = is_mm ? raw_w : raw_w * 25.4;
 const bot_gap_input_mm = is_mm ? bot_h_input : bot_h_input * 25.4;
 const mid_w_mm = is_mm ? mid_w_input : mid_w_input * 25.4;

 const series = document.getElementById('cc_series').value;
 const isEuro = series.includes("Euro");
 const isFrench = isEuro && document.getElementById('cc_french_mode') && document.getElementById('cc_french_mode').checked;
 const weldAdd = (isEuro && document.getElementById('cc_upvc_weld') && document.getElementById('cc_upvc_weld').checked) ? 6 : 0;

 let overlap = 11;
 let glass_m_open = 65;
 let glass_m_fixed = 7;
 let outer_2 = series.includes("34") ? 56 : 46;
 let mullion = series.includes("34") ? 25 : 27;

 if (isEuro) {
   const p = EURO_CASEMENT_PRESETS[series] || EURO_CASEMENT_PRESETS["Custom Euro Series"];
   const outerB = parseFloat(document.getElementById('cc_euro_outer_b')?.value) || p.outerB;
   mullion = parseFloat(document.getElementById('cc_euro_mullion_b')?.value) || p.mullionB;
   outer_2 = outerB * 2;
   overlap = parseFloat(document.getElementById('cc_euro_overlap')?.value);
   if (isNaN(overlap)) overlap = p.overlap;
   glass_m_open = parseFloat(document.getElementById('cc_euro_z_glass')?.value) || p.zGlass;
   glass_m_fixed = parseFloat(document.getElementById('cc_euro_fix_glass')?.value);
   if (isNaN(glass_m_fixed)) glass_m_fixed = 7;
 }

 const rows = bot_gap_input_mm > 0 ? 2 : 1;
 const h_mullion_qty = rows === 2 ? 1 : 0;

 let bot_gap_h = 0, top_gap_h = 0;
 if (rows === 2) {
 bot_gap_h = bot_gap_input_mm;
 top_gap_h = h_mm - outer_2 - mullion - bot_gap_h;
 } else {
 top_gap_h = h_mm - outer_2;
 }

 const topIsFrench = isFrench && top_cols === 2 && top_open === 2;
 const botIsFrench = isFrench && rows === 2 && bot_cols === 2 && bot_open === 2;

 const top_v_mullion_qty = topIsFrench ? 0 : (top_cols - 1);
 const bot_v_mullion_qty = botIsFrench ? 0 : Math.max(0, bot_cols - 1);

 const top_gap_w = (w_mm - outer_2 - (top_v_mullion_qty * mullion)) / top_cols;
 let bot_gap_w = 0;
 if (bot_cols > 0) {
 bot_gap_w = (w_mm - outer_2 - (bot_v_mullion_qty * mullion)) / bot_cols;
 }

 cc_window_count += 1;
 const disp = (mmVal) => is_mm ? toMmStr(mmVal / 25.4) : toFractionInch(mmVal / 25.4);
 const win_loc = document.getElementById('cc_loc') ? document.getElementById('cc_loc').value.trim() : "";
 const win_qty = document.getElementById('cc_qty') ? Math.max(1, parseInt(document.getElementById('cc_qty').value) || 1) : 1;
 const loc_str = win_loc ? ` [${win_loc}]` : "";
 const qty_str = win_qty > 1 ? ` (Qty: ${win_qty} Windows)` : "";
 const total_sash_qty = (top_open + bot_open) * win_qty;

 const cc_aspec = getModuleAluLabel('cc');
 const modeTag = (isEuro ? (weldAdd > 0 ? " | uPVC +6mm Weld" : " | Alu Euro") : "") + (isFrench ? " | French Mullion" : "");
 let out_txt = `[${series} Win #${cc_window_count}${loc_str} | Size: ${disp(h_mm)} x ${disp(w_mm)}${qty_str}${modeTag}]\n`;
 out_txt += `> Alu Spec: ${cc_aspec}\n`;
 if (isEuro) {
   out_txt += `> Profile Deductions: Outer 2xB=${outer_2.toFixed(1)}mm, Mullion=${mullion.toFixed(1)}mm, Overlap=${overlap}mm, FixGlass=-${glass_m_fixed}mm\n`;
 }
 out_txt += "--- 1. OUTER FRAME & MULLIONS ---\n";
 const out_v_cut = h_mm + weldAdd;
 const out_h_cut = w_mm + weldAdd;
 out_txt += `> Outer Vertical: ${disp(out_v_cut)} (${2 * win_qty} pc)\n> Outer Horizontal: ${disp(out_h_cut)} (${2 * win_qty} pc)\n`;
 for (let q = 0; q < win_qty; q++) {
   cc_buckets["Casement Outer"].push(out_v_cut / 25.4, out_v_cut / 25.4, out_h_cut / 25.4, out_h_cut / 25.4);
 }

 if (h_mullion_qty > 0) {
 out_txt += `> Horizontal Divider: ${disp(w_mm - outer_2)} (${h_mullion_qty * win_qty} pc)\n`;
 for (let i = 0; i < h_mullion_qty * win_qty; i++) cc_buckets["Casement Mullion"].push((w_mm - outer_2) / 25.4);
 }
 if (top_v_mullion_qty > 0) {
 out_txt += `> Top Vert. Mullions: ${disp(top_gap_h)} (${top_v_mullion_qty * win_qty} pc)\n`;
 for (let i = 0; i < top_v_mullion_qty * win_qty; i++) cc_buckets["Casement Mullion"].push(top_gap_h / 25.4);
 }
 if (bot_v_mullion_qty > 0) {
 out_txt += `> Bot Vert. Mullions: ${disp(bot_gap_h)} (${bot_v_mullion_qty * win_qty} pc)\n`;
 for (let i = 0; i < bot_v_mullion_qty * win_qty; i++) cc_buckets["Casement Mullion"].push(bot_gap_h / 25.4);
 }

 out_txt += `\n--- 2. TOP ROW DETAILS (${top_cols} SECTIONS) ---\n`;
 let w_gap_open = top_gap_w, w_gap_fixed = top_gap_w;
 if (mid_w_mm > 0 && top_cols >= 3) {
 const num_center_gaps = top_cols - 2;
 const side_w_total = w_mm - outer_2 - (num_center_gaps * mid_w_mm) - (top_v_mullion_qty * mullion);
 const top_side_w = side_w_total / 2;
 w_gap_open = mid_w_mm;
 w_gap_fixed = top_side_w;
 }

 const cc_gspec = getModuleGlassLabel('cc');
 if (top_open > 0) {
 const frenchGap = topIsFrench ? 4 : 0;
 const s1_h_fin = top_gap_h + overlap;
 const s1_w_fin = topIsFrench ? ((w_mm - outer_2 + overlap - frenchGap) / 2) : (w_gap_open + overlap);
 const s1_h = s1_h_fin + weldAdd;
 const s1_w = s1_w_fin + weldAdd;
 const g_h = s1_h_fin - glass_m_open, g_w = s1_w_fin - glass_m_open;
 const gapLabel = topIsFrench ? `French Opening: ${disp(top_gap_h)} x ${disp(w_mm - outer_2)} (4mm Center Gap)` : `Clear Gap: ${disp(top_gap_h)} x ${disp(w_gap_open)}`;
 out_txt += `[OPENABLE SASH | Qty: ${top_open * win_qty} | ${gapLabel}]\n`;
 out_txt += ` > Z-Handle Sash: ${disp(s1_h)} x ${disp(s1_w)} (${top_open * win_qty} Sash)\n > Glass (${cc_gspec}): ${disp(g_h)} x ${disp(g_w)} (${top_open * win_qty} pc)\n`;
 if (topIsFrench) {
   out_txt += ` > French / Flying Mullion: ${disp(s1_h_fin)} (${win_qty} pc)\n`;
   for (let i = 0; i < win_qty; i++) cc_buckets["Casement Mullion"].push(s1_h_fin / 25.4);
 }
 const gKey = `${disp(g_h)} x ${disp(g_w)} (Sash) || ${cc_gspec}`;
 cc_glass_dict[gKey] = (cc_glass_dict[gKey] || 0) + (top_open * win_qty);
 for (let i = 0; i < top_open * 2 * win_qty; i++) cc_buckets["Casement Z Handle"].push(s1_h / 25.4, s1_w / 25.4);
 }

 if (top_fixed > 0) {
 out_txt += `[FIXED GLASS | Qty: ${top_fixed * win_qty} | Clear Gap: ${disp(top_gap_h)} x ${disp(w_gap_fixed)}]\n`;
 const g_h = top_gap_h - glass_m_fixed, g_w = w_gap_fixed - glass_m_fixed;
 out_txt += ` > Fixed Glass (${cc_gspec}): ${disp(g_h)} x ${disp(g_w)} (${top_fixed * win_qty} pc)\n > Square Clip (Beading): Required\n`;
 const gKey = `${disp(g_h)} x ${disp(g_w)} (Fixed) || ${cc_gspec}`;
 cc_glass_dict[gKey] = (cc_glass_dict[gKey] || 0) + (top_fixed * win_qty);
 const beading_length = (top_gap_h + w_gap_fixed) * 2 / 25.4;
 for (let i = 0; i < top_fixed * win_qty; i++) cc_buckets["Square Clip (Beading)"].push(beading_length);
 }

 if (bot_cols > 0 && rows === 2) {
 out_txt += `\n--- 3. BOTTOM ROW DETAILS (${bot_cols} SECTIONS) ---\n`;
 if (bot_open > 0) {
 const frenchGapB = botIsFrench ? 4 : 0;
 const s1_h_fin = bot_gap_h + overlap;
 const s1_w_fin = botIsFrench ? ((w_mm - outer_2 + overlap - frenchGapB) / 2) : (bot_gap_w + overlap);
 const s1_h = s1_h_fin + weldAdd;
 const s1_w = s1_w_fin + weldAdd;
 const g_h = s1_h_fin - glass_m_open, g_w = s1_w_fin - glass_m_open;
 const gapLabelB = botIsFrench ? `French Opening: ${disp(bot_gap_h)} x ${disp(w_mm - outer_2)} (4mm Center Gap)` : `Clear Gap: ${disp(bot_gap_h)} x ${disp(bot_gap_w)}`;
 out_txt += `[OPENABLE SASH | Qty: ${bot_open * win_qty} | ${gapLabelB}]\n`;
 out_txt += ` > Z-Handle Sash: ${disp(s1_h)} x ${disp(s1_w)} (${bot_open * win_qty} Sash)\n > Glass (${cc_gspec}): ${disp(g_h)} x ${disp(g_w)} (${bot_open * win_qty} pc)\n`;
 if (botIsFrench) {
   out_txt += ` > French / Flying Mullion: ${disp(s1_h_fin)} (${win_qty} pc)\n`;
   for (let i = 0; i < win_qty; i++) cc_buckets["Casement Mullion"].push(s1_h_fin / 25.4);
 }
 const gKey = `${disp(g_h)} x ${disp(g_w)} (Sash) || ${cc_gspec}`;
 cc_glass_dict[gKey] = (cc_glass_dict[gKey] || 0) + (bot_open * win_qty);
 for (let i = 0; i < bot_open * 2 * win_qty; i++) cc_buckets["Casement Z Handle"].push(s1_h / 25.4, s1_w / 25.4);
 }
 if (bot_fixed > 0) {
 out_txt += `[FIXED GLASS | Qty: ${bot_fixed * win_qty} | Clear Gap: ${disp(bot_gap_h)} x ${disp(bot_gap_w)}]\n`;
 const g_h = bot_gap_h - glass_m_fixed, g_w = bot_gap_w - glass_m_fixed;
 out_txt += ` > Fixed Glass (${cc_gspec}): ${disp(g_h)} x ${disp(g_w)} (${bot_fixed * win_qty} pc)\n > Square Clip (Beading): Required\n`;
 const gKey = `${disp(g_h)} x ${disp(g_w)} (Fixed) || ${cc_gspec}`;
 cc_glass_dict[gKey] = (cc_glass_dict[gKey] || 0) + (bot_fixed * win_qty);
 const beading_length = (bot_gap_h + bot_gap_w) * 2 / 25.4;
 for (let i = 0; i < bot_fixed * win_qty; i++) cc_buckets["Square Clip (Beading)"].push(beading_length);
 }
 }

 let hw_txt = "\n--- HARDWARE & ACCESSORIES ---\n";
 if (total_sash_qty > 0) {
 hw_txt += `> Friction Stay / Hinges: ${total_sash_qty * 2} pc\n`;
 hw_txt += `> Casement Handle: ${total_sash_qty} pc\n`;
 if (isEuro) {
   hw_txt += `> Euro Groove Espag Rod / Multi-Point Lock: ${total_sash_qty} set\n`;
   hw_txt += `> Corner Cleats (Outer + Sash): ${(4 + total_sash_qty * 4) * win_qty} pc\n`;
 }
 } else {
 hw_txt += "> No Sash Hardware Required (Fully Fixed)\n";
 }
 out_txt += hw_txt;

 const prevOut = document.getElementById('cc_out').textContent;
 document.getElementById('cc_out').textContent = out_txt + "===================================\n\n" + prevOut;
 document.getElementById('cc_mat_out').textContent = generateMaterialList(cc_buckets);
 }

 function clearCasement() {
 cc_window_count = 0;
 cc_buckets = { "Casement Outer": [], "Casement Mullion": [], "Casement Z Handle": [], "Square Clip (Beading)": [] };
 cc_glass_dict = {};
 document.getElementById('cc_h').value = "";
 document.getElementById('cc_w').value = "";
 document.getElementById('cc_bot_h').value = "0";
 document.getElementById('cc_mid_w').value = "0";
 document.getElementById('cc_top_cols').value = "1";
 document.getElementById('cc_top_open').value = "1";
 document.getElementById('cc_bot_cols').value = "0";
 document.getElementById('cc_bot_open').value = "0";
 if (document.getElementById('cc_loc')) document.getElementById('cc_loc').value = "";
 if (document.getElementById('cc_qty')) document.getElementById('cc_qty').value = "1";
 document.getElementById('cc_out').textContent = "";
 document.getElementById('cc_mat_out').textContent = "";
 }

 // ========================================================
 // 6. DOOR MASTER MODULE
 // ========================================================
 var dr_door_count = 0;
var dr_buckets = { "Door Outer Frame": [], "Door Verticals": [], "Door Top Rail": [], "Door Bottom Rail": [], "Door Middle Rail": [] };
var dr_glass_dict = {};

function onDoorTypeChanged() {
  var dType = document.getElementById('dr_type') ? document.getElementById('dr_type').value : "Standard Door";
  var box = document.getElementById('dr_custom_profile_box');
  if (box) {
    box.style.display = (dType === "27mm/40mm Series System Door") ? 'none' : 'block';
  }
}

function toggleDoorMiddleRailInput() {
  var sel = document.getElementById('dr_has_mid');
  var hasMid = sel ? (sel.value === 'yes') : true;
  var col1 = document.getElementById('dr_mid_h_col');
  var col2 = document.getElementById('dr_mid_lvl_col');
  if (col1) col1.style.opacity = hasMid ? '1' : '0.35';
  if (col2) col2.style.opacity = hasMid ? '1' : '0.35';
}

function applyDoorSectionPreset(preset) {
  var vInp = document.getElementById('dr_vert_w');
  var tInp = document.getElementById('dr_top_h');
  var bInp = document.getElementById('dr_bot_h');
  var mInp = document.getElementById('dr_mid_h');

  if (preset === 'commercial') {
    if (vInp) vInp.value = '1.75';
    if (tInp) tInp.value = '2.5';
    if (bInp) bInp.value = '4.0';
    if (mInp) mInp.value = '2.5';
  } else if (preset === 'jumbo') {
    if (vInp) vInp.value = '1.75';
    if (tInp) tInp.value = '2.5';
    if (bInp) bInp.value = '5.0';
    if (mInp) mInp.value = '3.0';
  } else if (preset === 'economy') {
    if (vInp) vInp.value = '1.75';
    if (tInp) tInp.value = '1.75';
    if (bInp) bInp.value = '2.5';
    if (mInp) mInp.value = '1.75';
  } else if (preset === 'slim') {
    if (vInp) vInp.value = '1.75';
    if (tInp) tInp.value = '2.0';
    if (bInp) bInp.value = '4.0';
    if (mInp) mInp.value = '2.0';
  }
}

function calculateDoor() {
  const raw_h = safeEval(document.getElementById('dr_h').value);
  const raw_w = safeEval(document.getElementById('dr_w').value);
  if (raw_h === 0 || raw_w === 0) {
    alert("Please enter Height and Width.");
    return;
  }

  const is_mm = document.getElementById('dr_unit').value.includes('Millimeter');
  const h = is_mm ? raw_h / 25.4 : raw_h;
  const w = is_mm ? raw_w / 25.4 : raw_w;
  const d_type = document.getElementById('dr_type').value;
  const palla_qty = document.getElementById('dr_palla') ? (parseInt(document.getElementById('dr_palla').value) || 2) : 2;
  const door_qty = document.getElementById('dr_qty') ? Math.max(1, parseInt(document.getElementById('dr_qty').value) || 1) : 1;
  const loc = document.getElementById('dr_loc') ? document.getElementById('dr_loc').value.trim() : "";
  const loc_str = loc ? ` [${loc}]` : "";
  const qty_str = door_qty > 1 ? ` (Qty: ${door_qty} Doors)` : "";
  const palla_str = palla_qty === 2 ? "Double Door" : "Single Door";

  const disp = (v) => is_mm ? toMmStr(v) : toFractionInch(v);
  dr_door_count += 1;

  let out = `[Door #${dr_door_count}${loc_str} - ${d_type} (${palla_str}) (${disp(h)} x ${disp(w)})${qty_str}]\n`;

  // BRANCH 1: DOMAL SYSTEM DOOR
  if (d_type === "27mm/40mm Series System Door") {
    let outer_v = h, outer_h = w - 3.0;
    let door_v = h - (25.0 / 25.4);
    let leaf_w = (palla_qty === 2) ? (((w - (38.0 / 25.4)) - 0.25) / 2.0) : (w - (38.0 / 25.4));
    let door_tb = leaf_w - 3.5;
    let dg_h = door_v - 7.0;
    let dg_w = door_tb - 1.0;

    out += `--- OUTER FRAME ---\n`;
    out += `> Outer Vertical: ${disp(outer_v)} (${2 * door_qty} pc)\n`;
    out += `> Outer Top Horizontal: ${disp(outer_h)} (${1 * door_qty} pc)\n`;
    for (let q = 0; q < door_qty; q++) {
      dr_buckets["Door Outer Frame"].push(outer_v, outer_v, outer_h);
    }

    out += `\n--- DOOR SASH (PALLA CUTTING) ---\n`;
    out += `> Door Sash Verticals (Stiles): ${disp(door_v)} (${2 * palla_qty * door_qty} pc)\n`;
    out += `> Door Sash Top/Bottom: ${disp(door_tb)} (${2 * palla_qty * door_qty} pc)\n`;

    for (let q = 0; q < door_qty * palla_qty; q++) {
      dr_buckets["Door Verticals"].push(door_v, door_v);
      dr_buckets["Door Top Rail"].push(door_tb);
      dr_buckets["Door Bottom Rail"].push(door_tb);
    }

    out += `\n--- GLASS / ACP SIZES ---\n`;
    const dr_gspec1 = getModuleGlassLabel('dr');
    out += `> Alu Spec: ${getModuleAluLabel('dr')}\n`;
    out += `> Door Glass (${dr_gspec1}): ${disp(dg_h)} x ${disp(dg_w)} (${palla_qty * door_qty} pc)\n`;
    const gKey = `${disp(dg_h)} x ${disp(dg_w)} (Domal Door Glass) || ${dr_gspec1}`;
    dr_glass_dict[gKey] = (dr_glass_dict[gKey] || 0) + (palla_qty * door_qty);

    out += `\n--- HARDWARE & ACCESSORIES ---\n`;
    out += `> Domal Heavy Door Hinges / Pivot Set: ${3 * palla_qty * door_qty} pc\n`;
    out += `> Heavy Touch Lock / Deadbolt Lock: ${1 * door_qty} Set\n`;
    out += `> Premium Door Handle: ${palla_qty * door_qty} Set\n`;
    out += `> Corner Cleats & Screws Set: Required\n`;

    const prevOut = document.getElementById('dr_out').textContent;
    document.getElementById('dr_out').textContent = out + "===================================\n\n" + prevOut;
    document.getElementById('dr_mat_out').textContent = generateMaterialList(dr_buckets);
    return;
  }

  // BRANCH 2: MULTI-PART CUSTOM DOOR DESIGNER (1 to 6 Parts: Glass / ACP Board / Jali Mesh)
  const vert_w = parseFloat(document.getElementById('dr_vert_w') ? document.getElementById('dr_vert_w').value : 1.75) || 1.75;
  const top_h = parseFloat(document.getElementById('dr_top_h') ? document.getElementById('dr_top_h').value : 2.5) || 2.5;
  const bot_h = parseFloat(document.getElementById('dr_bot_h') ? document.getElementById('dr_bot_h').value : 4.0) || 4.0;
  const mid_h = parseFloat(document.getElementById('dr_mid_h') ? document.getElementById('dr_mid_h').value : 2.5) || 2.5;
  const num_rows = document.getElementById('dr_rows') ? Math.max(1, Math.min(6, parseInt(document.getElementById('dr_rows').value) || 2)) : 2;
  ensureDrRowConfigsCount(num_rows);
  renderDoorVisualOnly();

  let leaf_w = 0, door_v = 0;
  let has_outer = true;
  let outer_v = h, outer_h = w - 3.0;

  if (d_type === "Standard Door") {
    door_v = h - 1.75;
    leaf_w = (palla_qty === 2) ? ((w - 3.25) / 2.0) : (w - 3.25);
  } else if (d_type === "Floor Spring Door") {
    door_v = h - 2.0;
    leaf_w = (palla_qty === 2) ? ((w - 3.5) / 2.0) : (w - 3.25);
  } else if (d_type === "Top Hung Door") {
    has_outer = false;
    door_v = h - 2.0;
    leaf_w = (palla_qty === 2) ? ((w + 4.0) / 2.0) : (w + 4.0);
  }

  const rail_w = Math.max(0, leaf_w - (2 * vert_w));
  const panel_w = rail_w + 0.75;
  const total_leaves = palla_qty * door_qty;
  const mid_rails_per_leaf = Math.max(0, num_rows - 1);

  out += `> Alu Spec: ${getModuleAluLabel('dr')} | Design: ${num_rows} ${num_rows === 1 ? 'Part' : 'Parts'}\n`;
  if (has_outer) {
    out += `--- OUTER FRAME ---\n`;
    out += `> Outer Vertical: ${disp(outer_v)} (${2 * door_qty} pc)\n`;
    out += `> Outer Top Horizontal: ${disp(outer_h)} (${1 * door_qty} pc)\n`;
    for (let q = 0; q < door_qty; q++) {
      dr_buckets["Door Outer Frame"].push(outer_v, outer_v, outer_h);
    }
  } else {
    out += `--- TOP HUNG TRACK ---\n`;
    out += `> Heavy Top Sliding Track: ${disp(w)} (${1 * door_qty} pc)\n`;
    for (let q = 0; q < door_qty; q++) {
      dr_buckets["Door Outer Frame"].push(w);
    }
  }

  out += `\n--- DOOR SASH (TUBE SECTIONS) ---\n`;
  out += `> Door Vertical Stiles: ${disp(door_v)} (${2 * total_leaves} pc) [Profile: ${disp(vert_w)}]\n`;
  out += `> Door Top Rail: ${disp(rail_w)} (${1 * total_leaves} pc) [Profile: ${disp(top_h)}]\n`;
  if (mid_rails_per_leaf > 0) {
    out += `> Door Middle Transom Rails: ${disp(rail_w)} (${mid_rails_per_leaf * total_leaves} pc) [Profile: ${disp(mid_h)} | ${mid_rails_per_leaf} per Leaf]\n`;
  }
  out += `> Door Bottom Rail: ${disp(rail_w)} (${1 * total_leaves} pc) [Profile: ${disp(bot_h)}]\n`;

  for (let q = 0; q < total_leaves; q++) {
    dr_buckets["Door Verticals"].push(door_v, door_v);
    dr_buckets["Door Top Rail"].push(rail_w);
    for (let m = 0; m < mid_rails_per_leaf; m++) {
      dr_buckets["Door Middle Rail"].push(rail_w);
    }
    dr_buckets["Door Bottom Rail"].push(rail_w);
  }

  // Resolve Clear Opening Heights & Pipe Marking from Bottom of Door Sash
  const total_open_h = Math.max(8.0, door_v - top_h - bot_h - (mid_rails_per_leaf * mid_h));
  const partOpenHeights = resolveRowHeightsGeneric(dr_row_configs, total_open_h, num_rows);

  if (num_rows > 1) {
    out += `\n--- DOOR RAIL MARKING (BOTTOM TO TOP) ---\n`;
    let runMark = bot_h;
    for (let r = 0; r < num_rows; r++) {
      const pName = getDoorPartShortName(r, num_rows);
      const pMat = dr_row_configs[r] ? dr_row_configs[r].mat : 'GLASS';
      const pOpenH = partOpenHeights[r];
      out += `• ${pName} [${pMat}]: Clear Opening ${disp(pOpenH)} x ${disp(rail_w)}`;
      if (r < num_rows - 1) {
        runMark += pOpenH;
        out += ` -> Mid Rail Mark at ${disp(runMark)} from Door Bottom\n`;
        runMark += mid_h;
      } else {
        out += ` (Top Part)\n`;
      }
    }
  }

  // Calculate Glass, ACP Board & Jali / Mesh sizes for each Part (Top to Bottom)
  const dr_gspec = getModuleGlassLabel('dr');
  out += `\n--- GLASS, ACP BOARD & JALI / MESH CUTTING SIZES ---\n`;
  let totGlassPcs = 0, totGlassSqFt = 0;
  let totAcpPcs = 0, totAcpSqFt = 0;
  let totJaliPcs = 0, totJaliSqFt = 0;

  for (let r = num_rows - 1; r >= 0; r--) {
    const pName = getDoorPartShortName(r, num_rows);
    const pMat = dr_row_configs[r] ? dr_row_configs[r].mat : 'GLASS';
    const cut_h = Math.max(2.0, partOpenHeights[r] + 0.75);
    const areaSqFt = (cut_h * panel_w * total_leaves) / 144.0;

    if (pMat === 'ACP') {
      const acpInfo = calcAcp4x8Requirement(cut_h, panel_w, total_leaves);
      out += `> [${pName} - ACP Board]: ${disp(cut_h)} x ${disp(panel_w)} (${total_leaves} pc | ${areaSqFt.toFixed(2)} Sq.Ft)\n`;
      totAcpPcs += total_leaves;
      totAcpSqFt += areaSqFt;
      dr_acp_list.push({
        rowTag: pName.replace(' Part ', 'P'),
        cutStr: `${disp(cut_h)} x ${disp(panel_w)}`,
        h_in: cut_h,
        w_in: panel_w,
        qty: total_leaves,
        buyLabel: acpInfo.buyLabel,
        areaSqFt: areaSqFt
      });
    } else if (pMat === 'JALI') {
      out += `> [${pName} - Jali / Mesh]: ${disp(cut_h)} x ${disp(panel_w)} (${total_leaves} pc | ${areaSqFt.toFixed(2)} Sq.Ft)\n`;
      totJaliPcs += total_leaves;
      totJaliSqFt += areaSqFt;
    } else {
      out += `> [${pName} - Glass (${dr_gspec})]: ${disp(cut_h)} x ${disp(panel_w)} (${total_leaves} pc | ${areaSqFt.toFixed(2)} Sq.Ft)\n`;
      totGlassPcs += total_leaves;
      totGlassSqFt += areaSqFt;
      const gKey = `${disp(cut_h)} x ${disp(panel_w)} (${pName} Door Glass) || ${dr_gspec}`;
      dr_glass_dict[gKey] = (dr_glass_dict[gKey] || 0) + total_leaves;
    }
  }

  if (totGlassPcs > 0) {
    out += `• TOTAL GLASS TO BUY: ${totGlassPcs} Pcs (${totGlassSqFt.toFixed(2)} Sq.Ft) -> Listed in 2. GLASS PDF\n`;
  }
  if (totAcpPcs > 0) {
    const packedDoorAcp = packPanelsOn4x8Sheets(dr_acp_list);
    let acpBuyLbl = packedDoorAcp.length + " Full Sheet(s) (4'x8')";
    if (packedDoorAcp.length === 1 && packedDoorAcp[0].isHalfSheetOnly) acpBuyLbl = "0.5 Sheet (4'x4' Half Board)";
    out += `• TOTAL 4'x8' ACP BOARD TO BUY: ${acpBuyLbl} (${totAcpPcs} Cut Pcs | ${totAcpSqFt.toFixed(2)} Sq.Ft) -> Listed in 3. ALU PURCHASE PDF\n`;
  }
  if (totJaliPcs > 0) {
    out += `• TOTAL JALI / MESH TO BUY: ${totJaliPcs} Pcs (Net Area: ${totJaliSqFt.toFixed(2)} Sq.Ft)\n`;
  }

  out += `\n--- HARDWARE & ACCESSORIES ---\n`;
  if (d_type === "Standard Door") {
    out += `> Heavy Duty Door Butt Hinges (4"/5"): ${3 * total_leaves} pc\n`;
    out += `> Door Mortise Lock / Deadbolt Set: ${1 * door_qty} Set\n`;
    out += `> Tower Bolt (Top & Bottom): ${(palla_qty === 2 ? 2 : 1) * door_qty} pc\n`;
    out += `> Door Handles (Inner & Outer): ${total_leaves} Set\n`;
    out += `> Door Stopper / Buffer: ${total_leaves} pc\n`;
  } else if (d_type === "Floor Spring Door") {
    out += `> Heavy Double Cylinder Floor Spring: ${total_leaves} Set\n`;
    out += `> Top & Bottom Patch Fittings / Pivot: ${total_leaves} Set\n`;
    out += `> Floor Spring Patch Lock: ${1 * door_qty} Set\n`;
    out += `> Long Stainless Steel Pull Handle: ${total_leaves} Set\n`;
  } else if (d_type === "Top Hung Door") {
    out += `> Heavy 4-Wheel Top Sliding Rollers: ${2 * total_leaves} pc\n`;
    out += `> Bottom Floor Guide Roller / Channel: ${total_leaves} pc\n`;
    out += `> Concealed Flush Handle / Pull Handle: ${total_leaves} Set\n`;
    out += `> Sliding Door Hook Lock: ${1 * door_qty} Set\n`;
  }
  out += `> Square Clip (Beading) / Gasket Girth: Approx ${Math.round(((door_v * 2) + (rail_w * 2 * num_rows)) * total_leaves / 12)} Running Feet\n`;

  const prevOut = document.getElementById('dr_out').textContent;
  document.getElementById('dr_out').textContent = out + "===================================\n\n" + prevOut;
  document.getElementById('dr_mat_out').textContent = generateMaterialList(dr_buckets);
  renderSheetLayoutBoxUI('dr_sheet_layout_box', dr_acp_list, 'Door');
}

function clearDoor() {
  dr_door_count = 0;
  dr_buckets = { "Door Outer Frame": [], "Door Verticals": [], "Door Top Rail": [], "Door Bottom Rail": [], "Door Middle Rail": [] };
  dr_glass_dict = {};
  dr_acp_list = [];
  document.getElementById('dr_h').value = "";
  document.getElementById('dr_w').value = "";
  if (document.getElementById('dr_loc')) document.getElementById('dr_loc').value = "";
  document.getElementById('dr_out').textContent = "";
  document.getElementById('dr_mat_out').textContent = "";
  renderSheetLayoutBoxUI('dr_sheet_layout_box', [], 'Door');
}

 // ========================================================
 // 7. PARTITION MODULE
 // ========================================================
 var pt_part_count = 0;
 var pt_buckets = { "Single Glazing": [], "Double Glazing": [], "Door Sash": [] };
 var pt_glass_dict = {};
 var pt_pdf_jobs = [];

 function onPartitionTypeChanged() {
  var pType = document.getElementById('pt_type') ? document.getElementById('pt_type').value : 'Fixed Partition';
  var hLbl = document.getElementById('pt_sub_h_lbl');
  var wLbl = document.getElementById('pt_sub_w_lbl');
  var winBox = document.getElementById('pt_window_options_box');
  var doorBox = document.getElementById('pt_door_options_box');
  var cWhWrap = document.getElementById('pt_combo_wh_wrap');
  var cWwWrap = document.getElementById('pt_combo_ww_wrap');

  var ensureCenterWin = function() {
    var hasWinCell = Object.values(pt_cell_overrides || {}).some(v => v === 'WINDOW') || (pt_row_configs || []).some(r => r.mat === 'WINDOW');
    if (!hasWinCell) {
      var rows = Math.max(1, parseInt(document.getElementById('pt_rows')?.value) || 3);
      var cols = Math.max(1, parseInt(document.getElementById('pt_cols')?.value) || 3);
      var midR = Math.floor(rows / 2);
      var midC = Math.floor(cols / 2);
      pt_cell_overrides[midR + '_' + midC] = 'WINDOW';
    }
  };

  if (pType === 'Door + Window + Partition') {
    if (hLbl) { hLbl.textContent = 'Door Height (H):'; hLbl.style.color = '#0369a1'; hLbl.style.fontWeight = '700'; }
    if (wLbl) { wLbl.textContent = 'Door Width (W):'; wLbl.style.color = '#0369a1'; wLbl.style.fontWeight = '700'; }
    if (doorBox) doorBox.style.display = 'block';
    if (winBox) winBox.style.display = 'block';
    if (cWhWrap) cWhWrap.style.display = 'block';
    if (cWwWrap) cWwWrap.style.display = 'block';
    ensureCenterWin();
  } else if (pType === 'Window + Partition') {
    if (hLbl) { hLbl.textContent = 'Window Height (H):'; hLbl.style.color = '#6d28d9'; hLbl.style.fontWeight = '700'; }
    if (wLbl) { wLbl.textContent = 'Window Width (W):'; wLbl.style.color = '#6d28d9'; wLbl.style.fontWeight = '700'; }
    if (winBox) winBox.style.display = 'block';
    if (doorBox) doorBox.style.display = 'none';
    if (cWhWrap) cWhWrap.style.display = 'none';
    if (cWwWrap) cWwWrap.style.display = 'none';
    ensureCenterWin();
  } else if (pType === 'Door + Partition') {
    if (hLbl) { hLbl.textContent = 'Door Height (H):'; hLbl.style.color = '#0369a1'; hLbl.style.fontWeight = '700'; }
    if (wLbl) { wLbl.textContent = 'Door Width (W):'; wLbl.style.color = '#0369a1'; wLbl.style.fontWeight = '700'; }
    if (winBox) winBox.style.display = 'none';
    if (doorBox) doorBox.style.display = 'block';
    if (cWhWrap) cWhWrap.style.display = 'none';
    if (cWwWrap) cWwWrap.style.display = 'none';
  } else {
    if (hLbl) { hLbl.textContent = 'Door Height (Optional):'; hLbl.style.color = ''; hLbl.style.fontWeight = ''; }
    if (wLbl) { wLbl.textContent = 'Door Width (Optional):'; wLbl.style.color = ''; wLbl.style.fontWeight = ''; }
    var hasAnyWin = Object.values(pt_cell_overrides || {}).some(v => v === 'WINDOW') || (pt_row_configs || []).some(r => r.mat === 'WINDOW');
    if (winBox) winBox.style.display = hasAnyWin ? 'block' : 'none';
    if (doorBox) doorBox.style.display = 'none';
    if (cWhWrap) cWhWrap.style.display = 'none';
    if (cWwWrap) cWwWrap.style.display = 'none';
  }
  if (typeof renderPartitionWallVisualOnly === 'function') renderPartitionWallVisualOnly();
  if (typeof renderLiveColorGlassPreview === 'function') renderLiveColorGlassPreview('pt');
}

function calculatePartition() {
  const d = ptCadGetDims();
  if (d.h <= 0 || d.w <= 0) {
    alert("Please enter Total Wall Height (H) and Width (W).");
    return;
  }
  const disp = (v) => d.isMm ? toMmStr(v) : toFractionInch(v);
  pt_part_count += 1;

  const tube_face = parseFloat(document.getElementById('pt_tube_face')?.value) || 1.5;
  const secTop = parseFloat(document.getElementById('pt_sec_top')?.value) || 2.5;
  const secMid = parseFloat(document.getElementById('pt_sec_mid')?.value) || 2.5;
  const secBot = parseFloat(document.getElementById('pt_sec_bot')?.value) || 4.0;
  const secVert = parseFloat(document.getElementById('pt_sec_vert')?.value) || 1.75;
  const tube_label = getPartitionTubeLabel();
  const sg_key = `Single Glazing [${tube_label}]`;
  const dg_key = `Double Glazing [${tube_label}]`;
  const clip_key = `Glazing Clip (Partition + Door Same)`;
  if (!pt_buckets[sg_key]) pt_buckets[sg_key] = [];
  if (!pt_buckets[dg_key]) pt_buckets[dg_key] = [];
  if (!pt_buckets[clip_key]) pt_buckets[clip_key] = [];
  const pt_gspec = getModuleGlassLabel('pt');

  const leaves = [], splits = [], doorGroups = [];
  if (!pt_cad_tree || typeof pt_cad_tree !== 'object') pt_cad_tree = { id: 1, kind: 'LEAF', mat: 'GLASS' };
  ptCadLayout(pt_cad_tree, 0, 0, d.w, d.h, leaves, splits, doorGroups);
  leaves.forEach(lf => { lf._tc = ptCadComputeTrueCell(lf, d, tube_face); });

  const grossSqFt = (d.h * d.w) / 144.0;
  let minusWallSqFt = 0;

  const intDoorType = document.getElementById('pt_int_door_type')?.value || 'Standard Door';
  const intWinSys = document.getElementById('pt_int_win_sys')?.value || '18x40 System';
  const intWinTrack = document.getElementById('pt_int_win_track')?.value || '2-Track';
  const ofFlags = `Top:${pt_outer_frame.top?'ON':'OFF'} | Bot:${pt_outer_frame.bot?'ON':'OFF'} | L:${pt_outer_frame.left?'ON':'OFF'} | R:${pt_outer_frame.right?'ON':'OFF'} | WinFrame:${pt_outer_frame.win?'ON':'OFF'}`;

  const pdfJob = {
    jobTitle: `Partition #${pt_part_count} (${disp(d.h)} H x ${disp(d.w)} W)`,
    tubeLabel: `${tube_label} (${disp(tube_face)} Face)`,
    aluLabel: getModuleAluLabel('pt'),
    outerConfig: ofFlags,
    doorSystem: intDoorType,
    winSystem: `${intWinSys} (${intWinTrack})`,
    partitionPipes: [],
    doorRows: [],
    windowRows: [],
    panelRows: [],
    clipSummary: null
  };

  let out = `[Partition #${pt_part_count} — PRO CAD DESIGN (${disp(d.h)} H × ${disp(d.w)} W)]\n`;
  out += `> Section Tube: ${tube_label} (${disp(tube_face)} Face) | Alu: ${getModuleAluLabel('pt')}\n`;
  out += `> Outer Frame Config: ${ofFlags}\n`;
  if (pt_active_combo_mode === 'PT_DOOR' || pt_active_combo_mode === 'ALL_3') out += `> Attached Door System: ${intDoorType}\n`;
  if (pt_active_combo_mode === 'PT_WIN' || pt_active_combo_mode === 'ALL_3') out += `> Attached Window System: ${intWinSys} (${intWinTrack})\n`;
  out += `-----------------------------------\n`;
  out += `1. PARTITION OUTER FRAME & DIVIDER PIPES\n`;
  out += `-----------------------------------\n`;

  let leftOuterLen = 0, rightOuterLen = 0, topOuterLen = 0;
  let botOuterSegs = [];
  leaves.forEach(lf => {
    const tc = lf._tc;
    if (tc.outerL) leftOuterLen += lf.h;
    if (tc.outerR) rightOuterLen += lf.h;
    if (tc.outerT) topOuterLen += lf.w;
    if (tc.outerB) botOuterSegs.push({ x1: lf.x, x2: lf.x + lf.w });
  });

  if (leftOuterLen > 2) {
    out += `> Left Outer Vertical (${tube_label}): ${disp(leftOuterLen)} (1 pc)\n`;
    pt_buckets[sg_key].push(leftOuterLen);
    pdfJob.partitionPipes.push({ part: 'Left Outer Vertical', profile: tube_label, size: disp(leftOuterLen), qty: '1 pc' });
  } else {
    out += `> Left Outer Vertical: NOT REQUIRED (0 pc)\n`;
  }
  if (rightOuterLen > 2) {
    out += `> Right Outer Vertical (${tube_label}): ${disp(rightOuterLen)} (1 pc)\n`;
    pt_buckets[sg_key].push(rightOuterLen);
    pdfJob.partitionPipes.push({ part: 'Right Outer Vertical', profile: tube_label, size: disp(rightOuterLen), qty: '1 pc' });
  } else {
    out += `> Right Outer Vertical: NOT REQUIRED (0 pc)\n`;
  }
  const topNetLen = Math.max(0, topOuterLen - (leftOuterLen > 2 ? tube_face : 0) - (rightOuterLen > 2 ? tube_face : 0));
  if (topNetLen > 2) {
    out += `> Top Outer Horizontal (${tube_label}): ${disp(topNetLen)} (1 pc)\n`;
    pt_buckets[sg_key].push(topNetLen);
    pdfJob.partitionPipes.push({ part: 'Top Outer Horizontal', profile: tube_label, size: disp(topNetLen), qty: '1 pc' });
  } else {
    out += `> Top Outer Horizontal: NOT REQUIRED (0 pc)\n`;
  }

  botOuterSegs.sort((a, b) => a.x1 - b.x1);
  const mergedBot = [];
  botOuterSegs.forEach(s => {
    if (!mergedBot.length || s.x1 > mergedBot[mergedBot.length - 1].x2 + 0.3) mergedBot.push({ x1: s.x1, x2: s.x2 });
    else mergedBot[mergedBot.length - 1].x2 = Math.max(mergedBot[mergedBot.length - 1].x2, s.x2);
  });
  if (mergedBot.length > 0) {
    mergedBot.forEach((seg, sIdx) => {
      const segDedL = (seg.x1 <= 0.15 && leftOuterLen > 2) ? tube_face : (seg.x1 > 0.15 ? tube_face / 2 : 0);
      const segDedR = (seg.x2 >= d.w - 0.15 && rightOuterLen > 2) ? tube_face : (seg.x2 < d.w - 0.15 ? tube_face / 2 : 0);
      const segLen = Math.max(0, (seg.x2 - seg.x1) - segDedL - segDedR);
      if (segLen > 2) {
        out += `> Bottom Base Tube #${sIdx + 1} (${tube_label}): ${disp(segLen)} (1 pc)\n`;
        pt_buckets[sg_key].push(segLen);
        pdfJob.partitionPipes.push({ part: `Bottom Base Tube #${sIdx + 1}`, profile: tube_label, size: disp(segLen), qty: '1 pc' });
      }
    });
  } else {
    out += `> Bottom Floor Base Tube: NOT REQUIRED (0 pc — Door / Wall / Bot OFF / No Win Frame)\n`;
  }

  doorGroups.forEach(function(dg, idx) {
    const clearH = Math.max(24, dg.h - (pt_outer_frame.top && dg.y <= 0.15 ? tube_face : tube_face / 2));
    const clearW = Math.max(12, dg.w - (pt_outer_frame.left && dg.x <= 0.15 ? tube_face : tube_face / 2) - (pt_outer_frame.right && dg.x + dg.w >= d.w - 0.15 ? tube_face : tube_face / 2));
    const shutH = Math.max(20, clearH - 0.5);
    const shutW = Math.max(10, clearW - 0.375);
    const drw = Math.max(6, shutW - (2 * secVert));
    out += `> Multi-Part Door #${idx + 1} [Inner Clear: ${disp(clearH)} H × ${disp(clearW)} W -> Auto Shutter: ${disp(shutH)} × ${disp(shutW)}]:\n`;
    out += `   • Vertical Stiles (${disp(secVert)} Sec): ${disp(shutH)} (2 pc)\n`;
    out += `   • Top Rail (${disp(secTop)} Sec): ${disp(drw)} (1 pc) | Bottom Rail (${disp(secBot)} Sec): ${disp(drw)} (1 pc)\n`;
    pt_buckets["Door Sash"].push(shutH, shutH, drw, drw);
    pdfJob.doorRows.push({ part: `Multi-Part Door #${idx + 1} — Inner Clear`, detail: intDoorType, size: `${disp(clearH)} H x ${disp(clearW)} W`, qty: '1 Door' });
    pdfJob.doorRows.push({ part: `Door #${idx + 1} — Vertical Stiles`, detail: `${disp(secVert)} Vert Section`, size: disp(shutH), qty: '2 pc' });
    pdfJob.doorRows.push({ part: `Door #${idx + 1} — Top & Bottom Rails`, detail: `Top ${disp(secTop)} / Bot ${disp(secBot)}`, size: disp(drw), qty: '2 pc (1T + 1B)' });
  });

  splits.forEach(function(sp, idx) {
    const cutL = Math.max(4, sp.len - tube_face);
    const secTag = sp.dir === 'V' ? `Vert ${disp(secVert)}` : `Mid ${disp(secMid)}`;
    const divName = sp.dir === 'V' ? `Divider #${idx + 1} (Vertical Post)` : `Divider #${idx + 1} (Horizontal Transom)`;
    out += `> ${divName} [${secTag}]: ${disp(cutL)} (1 pc)\n`;
    pt_buckets[dg_key].push(cutL);
    pdfJob.partitionPipes.push({ part: divName, profile: `${tube_label} (${secTag})`, size: disp(cutL), qty: '1 pc' });
  });

  out += `\n-----------------------------------\n`;
  out += `2. DOOR, WINDOW & FIXED PANEL CUTTING LIST\n`;
  out += `-----------------------------------\n`;
  let totGlassPcs = 0, totGlassSqFt = 0;
  let totAcpPcs = 0, totAcpSqFt = 0;
  let totJaliPcs = 0, totJaliSqFt = 0;
  let ptClipInches = 0, doorClipInches = 0;

  leaves.forEach(function(lf, idx) {
    const tag = `Box #${idx + 1}`;
    const tc = lf._tc;
    const iw = tc.innerW;
    const ih = tc.innerH;
    const cutW = Math.max(2, iw - 0.125);
    const cutH = Math.max(2, ih - 0.125);
    const boxSqFt = (lf.h * lf.w) / 144.0;

    if (lf.mat === 'WALL_MINUS') {
      minusWallSqFt += boxSqFt;
      out += `• ${tag} [WALL / CUTOUT MINUS]: -${boxSqFt.toFixed(2)} Sq.Ft (${disp(lf.h)} × ${disp(lf.w)}) -> DEDUCTED!\n`;
      pdfJob.panelRows.push({ part: tag, detail: 'WALL / BRICK MINUS (No Pipe)', size: `${disp(lf.h)} H x ${disp(lf.w)} W`, qty: `-${boxSqFt.toFixed(2)} Sq.Ft` });
    } else if (lf.mat === 'ACP') {
      const sq = (cutH * cutW) / 144;
      ptClipInches += 2 * (iw + ih);
      pt_buckets[clip_key].push(iw, iw, ih, ih);
      out += `• ${tag} [PARTITION ACP BOARD] Clear: ${disp(ih)} × ${disp(iw)} -> Cut: ${disp(cutH)} × ${disp(cutW)} (1 pc | ${sq.toFixed(2)} Sq.Ft)\n`;
      totAcpPcs++; totAcpSqFt += sq;
      pt_acp_list.push({ rowTag: tag, cutStr: `${disp(cutH)} x ${disp(cutW)}`, h_in: cutH, w_in: cutW, qty: 1, buyLabel: '', areaSqFt: sq });
      pdfJob.panelRows.push({ part: `${tag} (Partition)`, detail: 'ACP Board Panel', size: `${disp(cutH)} H x ${disp(cutW)} W`, qty: `1 pc (${sq.toFixed(2)} Sq.Ft)` });
    } else if (lf.mat === 'JALI') {
      const sq = (cutH * cutW) / 144;
      ptClipInches += 2 * (iw + ih);
      pt_buckets[clip_key].push(iw, iw, ih, ih);
      out += `• ${tag} [PARTITION JALI / MESH] Clear: ${disp(ih)} × ${disp(iw)} -> Cut: ${disp(cutH)} × ${disp(cutW)} (1 pc | ${sq.toFixed(2)} Sq.Ft)\n`;
      totJaliPcs++; totJaliSqFt += sq;
      pdfJob.panelRows.push({ part: `${tag} (Partition)`, detail: 'Mosquito / SS Jali Mesh', size: `${disp(cutH)} H x ${disp(cutW)} W`, qty: `1 pc (${sq.toFixed(2)} Sq.Ft)` });
    } else if (lf.mat === 'DOOR_1' || lf.mat === 'DOOR_2') {
      const nL = lf.mat === 'DOOR_2' ? 2 : 1;
      const dParts = (Array.isArray(lf.doorParts) && lf.doorParts.length) ? lf.doorParts : ptCadGetDefaultDoorParts();
      const midRailCount = Math.max(0, dParts.length - 1);
      const shutH = Math.max(20, ih - 0.5);
      const shutW = Math.max(10, (iw - (nL === 2 ? 0.5 : 0.375)) / nL);
      const railW = Math.max(6, shutW - (2 * secVert));
      const availPanelH = Math.max(6, shutH - secTop - secBot - (midRailCount * secMid));
      const partHeights = ptCadComputeDoorPartHeights(dParts, availPanelH);
      const panelCutW = Math.max(4, railW + 0.5);
      for (let li = 0; li < nL; li++) {
        pt_buckets["Door Sash"].push(shutH, shutH, railW, railW);
        for (let mr = 0; mr < midRailCount; mr++) pt_buckets["Door Sash"].push(railW);
      }
      const dTitle = nL === 2 ? 'DOUBLE DOOR' : 'SINGLE DOOR';
      out += `• ${tag} [${dTitle} — ${dParts.length} PART(S)] Inner Clear: ${disp(ih)} H × ${disp(iw)} W\n`;
      out += `   -> Auto Shutter (${nL} Leaf): ${disp(shutH)} H × ${disp(shutW)} W | Top/Bot Rails: ${disp(railW)} (${2*nL} pc)${midRailCount > 0 ? ' | Mid Rails: ' + disp(railW) + ' (' + (midRailCount*nL) + ' pc)' : ''}\n`;

      pdfJob.doorRows.push({ part: `${tag} ${dTitle} — Inner Clear`, detail: `${intDoorType} (${dParts.length} Parts)`, size: `${disp(ih)} H x ${disp(iw)} W`, qty: `${nL} Leaf` });
      pdfJob.doorRows.push({ part: `${tag} Door Vertical Stiles`, detail: `${disp(secVert)} Vert Section`, size: disp(shutH), qty: `${2 * nL} pc` });
      pdfJob.doorRows.push({ part: `${tag} Door Top & Bot Rails`, detail: `Top ${disp(secTop)} / Bot ${disp(secBot)}`, size: disp(railW), qty: `${2 * nL} pc` });
      if (midRailCount > 0) {
        pdfJob.doorRows.push({ part: `${tag} Door Middle Rails`, detail: `${disp(secMid)} Mid Section`, size: disp(railW), qty: `${midRailCount * nL} pc` });
      }

      dParts.forEach(function(dp, pi) {
        const ph = Math.max(4, partHeights[pi] + 0.5);
        const pLabel = `Part ${pi + 1}`;
        doorClipInches += 2 * (partHeights[pi] + railW) * nL;
        for (let li = 0; li < nL; li++) pt_buckets[clip_key].push(partHeights[pi], partHeights[pi], railW, railW);
        if (dp.mat === 'ACP') {
          out += `   -> ${pLabel} [ACP BOARD]: ${disp(ph)} × ${disp(panelCutW)} (${nL} pc)\n`;
          pt_acp_list.push({ rowTag: `${tag} Door ${pLabel} ACP`, cutStr: `${disp(ph)} x ${disp(panelCutW)}`, h_in: ph, w_in: panelCutW, qty: nL, buyLabel: '', areaSqFt: (ph * panelCutW * nL) / 144 });
          totAcpPcs += nL; totAcpSqFt += (ph * panelCutW * nL) / 144;
          pdfJob.doorRows.push({ part: `${tag} Door ${pLabel} Panel`, detail: 'ACP Board (Same Clip)', size: `${disp(ph)} H x ${disp(panelCutW)} W`, qty: `${nL} pc` });
        } else if (dp.mat === 'JALI') {
          out += `   -> ${pLabel} [JALI / MESH]: ${disp(ph)} × ${disp(panelCutW)} (${nL} pc)\n`;
          totJaliPcs += nL; totJaliSqFt += (ph * panelCutW * nL) / 144;
          pdfJob.doorRows.push({ part: `${tag} Door ${pLabel} Panel`, detail: 'Jali / Mesh (Same Clip)', size: `${disp(ph)} H x ${disp(panelCutW)} W`, qty: `${nL} pc` });
        } else {
          out += `   -> ${pLabel} [GLASS]: ${disp(ph)} × ${disp(panelCutW)} (${nL} pc)\n`;
          pt_glass_dict[`${disp(ph)} x ${disp(panelCutW)} (${tag} Door ${pLabel}) || ${pt_gspec}`] = (pt_glass_dict[`${disp(ph)} x ${disp(panelCutW)} (${tag} Door ${pLabel}) || ${pt_gspec}`] || 0) + nL;
          totGlassPcs += nL; totGlassSqFt += (ph * panelCutW * nL) / 144;
          pdfJob.doorRows.push({ part: `${tag} Door ${pLabel} Panel`, detail: `${pt_gspec} Glass (Same Clip)`, size: `${disp(ph)} H x ${disp(panelCutW)} W`, qty: `${nL} pc` });
        }
      });
    } else if (lf.mat === 'SLIDE_2T' || lf.mat === 'SLIDE_3T') {
      const tr = lf.mat === 'SLIDE_3T' ? 3 : 2;
      const winOuterTopBot = iw;
      const winOuterSide = ih;
      const winShutH = Math.max(6, ih - 1.5);
      const winShutW = Math.max(6, (iw / tr) + 0.75);
      const wgH = Math.max(4, ih - 5.25), wgW = Math.max(4, (iw - 3.0) / tr);
      const wfTag = pt_outer_frame.win ? 'Inside Partition Frame' : 'Direct Wall-to-Wall (No Outer Pipe)';
      const winKey = `Window Outer [${intWinSys} ${tr}T]`;
      const winShutKey = `Window Shutter [${intWinSys}]`;
      if (!pt_buckets[winKey]) pt_buckets[winKey] = [];
      if (!pt_buckets[winShutKey]) pt_buckets[winShutKey] = [];
      pt_buckets[winKey].push(winOuterTopBot, winOuterTopBot, winOuterSide, winOuterSide);
      for (let ti = 0; ti < tr; ti++) pt_buckets[winShutKey].push(winShutH, winShutH, winShutW, winShutW);
      out += `• ${tag} [${tr}-TRACK SLIDING WINDOW — ${wfTag}]\n`;
      out += `   -> Window Outer Frame Cut (${intWinSys}): Top/Bot Track ${disp(winOuterTopBot)} (2 pc) | Sides ${disp(winOuterSide)} (2 pc)\n`;
      out += `   -> Window Shutter Cut (${tr} Leaf): Vert/Interlock ${disp(winShutH)} (${2*tr} pc) | Top/Bot ${disp(winShutW)} (${2*tr} pc)\n`;
      out += `   -> Window Glass Cut: ${disp(wgH)} × ${disp(wgW)} (2 pc)${tr === 3 ? ' + 1 Jali' : ''}\n`;
      pt_glass_dict[`${disp(wgH)} x ${disp(wgW)} (${tag} ${tr}T Slide) || ${pt_gspec}`] = (pt_glass_dict[`${disp(wgH)} x ${disp(wgW)} (${tag} ${tr}T Slide) || ${pt_gspec}`] || 0) + 2;
      totGlassPcs += 2; totGlassSqFt += (wgH * wgW * 2) / 144;
      if (tr === 3) { totJaliPcs++; totJaliSqFt += (wgH * wgW) / 144; }

      pdfJob.windowRows.push({ part: `${tag} ${tr}T Window — Outer Top/Bot Track`, detail: `${intWinSys} (${wfTag})`, size: disp(winOuterTopBot), qty: '2 pc' });
      pdfJob.windowRows.push({ part: `${tag} ${tr}T Window — Outer Side Frame`, detail: `${intWinSys} (${tr}-Track)`, size: disp(winOuterSide), qty: '2 pc' });
      pdfJob.windowRows.push({ part: `${tag} ${tr}T Shutter — Handle & Interlock`, detail: `${tr} Sliding Shutters`, size: disp(winShutH), qty: `${2 * tr} pc` });
      pdfJob.windowRows.push({ part: `${tag} ${tr}T Shutter — Top & Bottom Rail`, detail: `${tr} Sliding Shutters`, size: disp(winShutW), qty: `${2 * tr} pc` });
      pdfJob.windowRows.push({ part: `${tag} ${tr}T Window Glass${tr===3?' + Jali':''}`, detail: pt_gspec, size: `${disp(wgH)} H x ${disp(wgW)} W`, qty: tr === 3 ? '2 Glass + 1 Jali' : '2 pc' });
    } else if (lf.mat === 'H_OPEN') {
      const oh = Math.max(4, ih - 3.0), ow = Math.max(4, iw - 3.0);
      out += `• ${tag} [H-SEC OPENABLE WIN] Exact Size: ${disp(ih)} × ${disp(iw)} -> Glass: ${disp(oh)} × ${disp(ow)} (1 pc)\n`;
      pt_glass_dict[`${disp(oh)} x ${disp(ow)} (${tag} OpenWin) || ${pt_gspec}`] = (pt_glass_dict[`${disp(oh)} x ${disp(ow)} (${tag} OpenWin) || ${pt_gspec}`] || 0) + 1;
      totGlassPcs++; totGlassSqFt += (oh * ow) / 144;
      pdfJob.windowRows.push({ part: `${tag} Openable Window Frame`, detail: 'H-Section Openable', size: `${disp(ih)} H x ${disp(iw)} W`, qty: '1 Set' });
      pdfJob.windowRows.push({ part: `${tag} Openable Window Glass`, detail: pt_gspec, size: `${disp(oh)} H x ${disp(ow)} W`, qty: '1 pc' });
    } else {
      const sq = (cutH * cutW) / 144;
      ptClipInches += 2 * (iw + ih);
      pt_buckets[clip_key].push(iw, iw, ih, ih);
      out += `• ${tag} [PARTITION FIXED GLASS] Clear: ${disp(ih)} × ${disp(iw)} -> Cut: ${disp(cutH)} × ${disp(cutW)} (1 pc | ${sq.toFixed(2)} Sq.Ft)\n`;
      pt_glass_dict[`${disp(cutH)} x ${disp(cutW)} (${tag} Glass) || ${pt_gspec}`] = (pt_glass_dict[`${disp(cutH)} x ${disp(cutW)} (${tag} Glass) || ${pt_gspec}`] || 0) + 1;
      totGlassPcs++; totGlassSqFt += sq;
      pdfJob.panelRows.push({ part: `${tag} (Partition)`, detail: `${pt_gspec} Fixed Glass`, size: `${disp(cutH)} H x ${disp(cutW)} W`, qty: `1 pc (${sq.toFixed(2)} Sq.Ft)` });
    }
  });

  const ptClipFt = ptClipInches / 12.0;
  const doorClipFt = doorClipInches / 12.0;
  const totalClipFt = ptClipFt + doorClipFt;
  const clipLengths12 = totalClipFt > 0 ? Math.ceil((totalClipFt * 1.08) / 12.0) : 0;
  const gasketFt = totalClipFt * 2.0; // Both inner & outer sides of glass/ACP
  const netBillableSqFt = Math.max(0, grossSqFt - minusWallSqFt);
  const packedAcp = totAcpPcs > 0 ? packPanelsOn4x8Sheets(pt_acp_list) : [];

  pdfJob.clipSummary = {
    ptClipFt, doorClipFt, totalClipFt, clipLengths12, gasketFt,
    grossSqFt, minusWallSqFt, netBillableSqFt,
    totGlassPcs, totGlassSqFt, totAcpPcs, acpSheets: packedAcp.length, totJaliPcs, totJaliSqFt
  };
  pt_pdf_jobs.unshift(pdfJob);

  out += `\n-----------------------------------\n`;
  out += `3. GLAZING CLIP (PARTITION + DOOR SAME) & SUMMARY\n`;
  out += `-----------------------------------\n`;
  out += `• GLAZING CLIP / BEAD (Partition + Door Combined — SAME CLIP):\n`;
  out += `   -> Partition Panels Clip: ${ptClipFt.toFixed(1)} R.Ft | Door Panels Clip: ${doorClipFt.toFixed(1)} R.Ft\n`;
  out += `   -> TOTAL CLIP TO BUY: ${totalClipFt.toFixed(1)} R.Ft => BUY ${clipLengths12} LENGTHS (12 Ft Standard Clip)\n`;
  out += `• EPDM RUBBER GASKET (2 Sides): ${gasketFt.toFixed(1)} R.Ft\n`;
  out += `• GROSS WALL AREA: ${grossSqFt.toFixed(2)} Sq.Ft`;
  if (minusWallSqFt > 0) out += `  |  WALL MINUS: -${minusWallSqFt.toFixed(2)} Sq.Ft`;
  out += `\n• NET WORK AREA: ${netBillableSqFt.toFixed(2)} Sq.Ft\n`;
  out += `• TOTAL GLASS: ${totGlassPcs} Pcs (${totGlassSqFt.toFixed(2)} Sq.Ft) -> 2. GLASS PDF\n`;
  if (totAcpPcs > 0) out += `• TOTAL 4'x8' ACP BOARD: ${packedAcp.length} Sheet(s) (${totAcpPcs} Cut Pcs)\n`;
  if (totJaliPcs > 0) out += `• TOTAL JALI / MESH: ${totJaliPcs} Pcs (${totJaliSqFt.toFixed(2)} Sq.Ft)\n`;

  const ptDoorLeaves = leaves.reduce((s, lf) => s + (lf.mat === 'DOOR_2' ? 2 : (lf.mat === 'DOOR_1' ? 1 : 0)), 0) + (doorGroups ? doorGroups.length : 0);
  const ptPerimFt = Math.max(8, Math.ceil(((d.h + d.w) * 2) / 12));
  const ptRubberM = Math.max(4, Math.ceil((totGlassSqFt + (totAcpPcs * 6)) * 1.4));
  const ptSilicone = Math.max(1, Math.ceil(netBillableSqFt / 45));
  const ptScrews = Math.max(24, Math.ceil(netBillableSqFt * 1.2));
  const ptFasteners = Math.max(8, Math.ceil(ptPerimFt / 2));
  out += `\n--- HARDWARE & CONSUMABLES ---\n`;
  if (ptDoorLeaves > 0) {
    out += `> Heavy Door Hinges (SS): ${ptDoorLeaves * 3} Pcs\n`;
    out += `> Mortise Door Lock + Handle Set: ${ptDoorLeaves} Set\n`;
    out += `> Door Stopper / Buffer: ${ptDoorLeaves} Pcs\n`;
  }
  out += `> EPDM Glass / ACP Beading Rubber: ${ptRubberM} m\n`;
  out += `> Self-Tapping Screws (1.5"): ${ptScrews} Pcs\n`;
  out += `> Wall Fixing Fasteners / Rawl Plugs: ${ptFasteners} Pcs\n`;
  out += `> Silicone Sealant Tube: ${ptSilicone} Pcs\n`;

  const prevOut = document.getElementById('pt_out').textContent;
  document.getElementById('pt_out').textContent = out + "===================================\n\n" + prevOut;
  document.getElementById('pt_mat_out').textContent = generateMaterialList(pt_buckets);
  renderSheetLayoutBoxUI('pt_sheet_layout_box', pt_acp_list, 'Partition');
  renderPtCadDesigner();
}

function clearPartition() {
 pt_part_count = 0; pt_pdf_jobs = [];
 pt_buckets = { "Single Glazing": [], "Double Glazing": [], "Door Sash": [] };
 pt_glass_dict = {};
 pt_acp_list = [];
 ['pt_h', 'pt_w', 'pt_dh', 'pt_dw'].forEach(function (id) {
   var el = document.getElementById(id);
   if (el) el.value = "";
 });
 var ptOut = document.getElementById('pt_out');
 if (ptOut) ptOut.textContent = "";
 var ptMat = document.getElementById('pt_mat_out');
 if (ptMat) ptMat.textContent = "";
 if (typeof renderSheetLayoutBoxUI === 'function') renderSheetLayoutBoxUI('pt_sheet_layout_box', [], 'Partition');
 }

 // ========================================================
 // 8. CEILING ESTIMATOR MODULE
 // ========================================================
 function calculateCeiling() {
 const l = safeEval(document.getElementById('ce_l').value);
 const w = safeEval(document.getElementById('ce_w').value);
 if (l === 0 || w === 0) { alert("Please enter Length and Width."); return; }

 const area = l * w;
 const perimeter = 2 * (l + w);
 let mat_txt = "";

 if (document.getElementById('ce_type').value === "Gypsum Board") {
 const area_sqm = area / 10.764;
 const safe_area = area * 1.05;
 const pcs_6x4 = Math.ceil(safe_area / 24);
 const waste_6x4 = (pcs_6x4 * 24) - safe_area;
 const pcs_8x4 = Math.ceil(safe_area / 32);
 const waste_8x4 = (pcs_8x4 * 32) - safe_area;

 let chosen_board = "Gypsum Board (6ft x 4ft)", final_boards = pcs_6x4;
 if (waste_8x4 < waste_6x4) {
 chosen_board = "Gypsum Board (8ft x 4ft)";
 final_boards = pcs_8x4;
 }

 const main_channel = Math.ceil((area_sqm * 0.83 * 3.28) / 12);
 const cross_section = Math.ceil((area_sqm * 3.23 * 3.28) / 12);
 const l_patti = Math.ceil(perimeter / 12);
 const cleats_plugs = Math.ceil(area_sqm * 0.77);
 const screws = Math.ceil(area_sqm * 14);
 const compound = Math.round(area_sqm * 0.35 * 10) / 10;
 const tape = Math.round(area_sqm * 1.2 * 10) / 10;

 mat_txt += `> ${chosen_board} -> ${final_boards} Pcs\n`;
 mat_txt += `> Main Channel (12ft): ${main_channel} Pcs\n`;
 mat_txt += `> Cross Section (12ft): ${cross_section} Pcs\n`;
 mat_txt += `> Perimeter L-Patti (12ft): ${l_patti} Pcs\n`;
 mat_txt += "--- Professional Accessories ---\n";
 mat_txt += `> Soffit Cleat & Rawl Plug: ${cleats_plugs} Sets\n`;
 mat_txt += `> Drywall Screws: ${screws} Pcs\n`;
 mat_txt += `> Jointing Compound: ${compound} Kg\n`;
 mat_txt += `> Fiber Tape: ${tape} Meter\n`;
 } else {
 const panels = Math.ceil((area / 8.33) * 1.05);
 const tube_ft = (area / 2) + perimeter;
 const pvc_channels = Math.ceil(tube_ft / 12);
 const l_patti = Math.ceil(perimeter / 12);
 const screws = Math.ceil(area * 1.5);

 mat_txt += `> PVC Panels (10ft x 10in): ${panels} Pcs\n`;
 mat_txt += `> Support Channel/Tube (12ft): ${pvc_channels} Pcs\n`;
 mat_txt += `> Perimeter U-Patti/L-Patti: ${l_patti} Pcs\n`;
 mat_txt += `> Screws (Half Inch): ${screws} Pcs\n`;
 }

 const res = `--- ROOM DETAILS ---\nRoom Size: ${l} ft x ${w} ft\nTotal Area: ${area.toFixed(2)} Sq.Ft\n-------------------------\n--- MATERIAL REQUIRED ---\n` + mat_txt;
 document.getElementById('ce_out').textContent = res;
 }

 function clearCeiling() {
 document.getElementById('ce_l').value = "";
 document.getElementById('ce_w').value = "";
 document.getElementById('ce_out').textContent = "";
 }




// =========================================================================
// PARTITION FORMULA TREE MATH SHIM (Preserves calculatePartition() exact math)
// =========================================================================
var pt_col_configs = [{ type: 'PARTITION', w_in: 0 }, { type: 'PARTITION', w_in: 0 }, { type: 'PARTITION', w_in: 0 }];
var pt_cad_tree = { id: 1, kind: 'LEAF', mat: 'GLASS' };
var pt_outer_frame = { top: true, bot: true, left: true, right: true, win: true };
var pt_active_combo_mode = 'ONLY_PT';

function ptCadGetDims() {
  var isMm = document.getElementById('pt_unit') && document.getElementById('pt_unit').value.indexOf('Millimeter') !== -1;
  var rh = safeEval(document.getElementById('pt_h') ? document.getElementById('pt_h').value : '96') || 96;
  var rw = safeEval(document.getElementById('pt_w') ? document.getElementById('pt_w').value : '120') || 120;
  return { h: isMm ? (rh / 25.4) : rh, w: isMm ? (rw / 25.4) : rw, isMm: isMm };
}
function ptCadLayout(node, x, y, w, h, leaves, splits, doorGroups) {
  if (!node) return;
  if (node.kind === 'LEAF') {
    leaves.push({ id: node.id, x: x, y: y, w: w, h: h, mat: node.mat || 'GLASS', doorParts: node.doorParts || null });
    return;
  }
  if (node.isDoor && doorGroups) doorGroups.push({ id: node.id, x: x, y: y, w: w, h: h, leaves: node.doorLeaves || 1 });
  var r = Math.min(0.88, Math.max(0.12, Number(node.ratio) || 0.5));
  if (node.dir === 'V') {
    var wA = w * r;
    if (splits) splits.push({ id: node.id, dir: 'V', x: x + wA, y: y, len: h });
    ptCadLayout(node.a, x, y, wA, h, leaves, splits, doorGroups);
    ptCadLayout(node.b, x + wA, y, w - wA, h, leaves, splits, doorGroups);
  } else {
    var hA = h * r;
    if (splits) splits.push({ id: node.id, dir: 'H', x: x, y: y + hA, len: w });
    ptCadLayout(node.a, x, y, w, hA, leaves, splits, doorGroups);
    ptCadLayout(node.b, x, y + hA, w, h - hA, leaves, splits, doorGroups);
  }
}
function ptCadComputeTrueCell(lf, d, tubeFace) {
  var isWin = (lf.mat === 'SLIDE_2T' || lf.mat === 'SLIDE_3T' || lf.mat === 'H_OPEN');
  var isDoor = (lf.mat === 'DOOR_1' || lf.mat === 'DOOR_2');
  var isWall = (lf.mat === 'WALL_MINUS');
  var isWinNoOuter = isWin && !pt_outer_frame.win;
  var atL = (lf.x <= 0.15), atR = (lf.x + lf.w >= d.w - 0.15), atT = (lf.y <= 0.15), atB = (lf.y + lf.h >= d.h - 0.15);
  var outerL = atL && pt_outer_frame.left && !isWall && !isWinNoOuter;
  var outerR = atR && pt_outer_frame.right && !isWall && !isWinNoOuter;
  var outerT = atT && pt_outer_frame.top && !isWall && !isWinNoOuter;
  var outerB = atB && pt_outer_frame.bot && !isWall && !isDoor && !isWinNoOuter;
  var dedL = atL ? (outerL ? tubeFace : 0) : (tubeFace / 2);
  var dedR = atR ? (outerR ? tubeFace : 0) : (tubeFace / 2);
  var dedT = atT ? (outerT ? tubeFace : 0) : (tubeFace / 2);
  var dedB = atB ? (outerB ? tubeFace : 0) : (tubeFace / 2);
  return {
    innerW: Math.max(2, lf.w - dedL - dedR), innerH: Math.max(2, lf.h - dedT - dedB),
    dedL: dedL, dedR: dedR, dedT: dedT, dedB: dedB,
    outerL: outerL, outerR: outerR, outerT: outerT, outerB: outerB,
    atL: atL, atR: atR, atT: atT, atB: atB, isWin: isWin, isDoor: isDoor, isWall: isWall
  };
}
function ptCadGetDefaultDoorParts() { return [{ mat: 'GLASS', h: 0 }, { mat: 'ACP', h: 30 }]; }
function ptCadComputeDoorPartHeights(parts, availH) {
  var fixedSum = 0, autoCount = 0;
  parts.forEach(function(p) { var hv = parseFloat(p.h) || 0; if (hv > 2) fixedSum += hv; else autoCount++; });
  var rem = Math.max(4, availH - fixedSum);
  return parts.map(function(p) { var hv = parseFloat(p.h) || 0; return hv > 2 ? Math.min(availH - 2, hv) : (rem / Math.max(1, autoCount)); });
}
function renderPtCadDesigner() {}
function renderPartitionStudioUI() {}
function renderCasementCadToolbar() {}


