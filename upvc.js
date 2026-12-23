// =========================================================================
// SMART WORKER PRO v172 - MODULE 4: upvc.js
// uPVC Casement, uPVC Sliding, uPVC Door & Profile Library / Weight Engine
// =========================================================================

// ==================== uPVC CASEMENT & FRENCH CALCULATOR ====================
const UPVC_CASEMENT_PRESETS = {
  "60mm Standard (B=35)":  { outerB: 35, mullionB: 35, sashFace: 78, beadH: 18, gClear: 7, overlap: 16, weld: 6, zGlass: 127, fixGlass: 7, giMinus: 120 },
  "60mm Slim (B=30)":      { outerB: 30, mullionB: 30, sashFace: 70, beadH: 16, gClear: 7, overlap: 16, weld: 6, zGlass: 115, fixGlass: 7, giMinus: 120 },
  "65mm Heavy (B=38)":     { outerB: 38, mullionB: 38, sashFace: 78, beadH: 18, gClear: 7, overlap: 16, weld: 6, zGlass: 127, fixGlass: 7, giMinus: 120 },
  "70mm Premium (B=40)":   { outerB: 40, mullionB: 40, sashFace: 88, beadH: 20, gClear: 7, overlap: 16, weld: 6, zGlass: 143, fixGlass: 7, giMinus: 120 },
  "Custom uPVC Profile":   { outerB: 35, mullionB: 35, sashFace: 78, beadH: 18, gClear: 7, overlap: 16, weld: 6, zGlass: 127, fixGlass: 7, giMinus: 120 }
};

function syncUpvcBeadGlass(pfx) {
  if (pfx === 'uc') {
    const sf = parseFloat(document.getElementById('uc_sash_face')?.value);
    const bh = parseFloat(document.getElementById('uc_bead_h')?.value);
    const cl = parseFloat(document.getElementById('uc_g_clear')?.value);
    if (!isNaN(sf) && !isNaN(bh) && !isNaN(cl) && document.getElementById('uc_z_glass')) {
      document.getElementById('uc_z_glass').value = Math.max(0, Math.round((2 * (sf - bh) + cl) * 10) / 10);
    }
  } else if (pfx === 'us') {
    const sf = parseFloat(document.getElementById('us_sash_s')?.value);
    const bh = parseFloat(document.getElementById('us_bead_h')?.value);
    const cl = parseFloat(document.getElementById('us_g_clear')?.value);
    if (!isNaN(sf) && !isNaN(bh) && !isNaN(cl) && document.getElementById('us_g_minus')) {
      document.getElementById('us_g_minus').value = Math.max(0, Math.round((2 * (sf - bh) + cl) * 10) / 10);
    }
  } else if (pfx === 'ud') {
    const sf = parseFloat(document.getElementById('ud_sash_s')?.value);
    const bh = parseFloat(document.getElementById('ud_bead_h')?.value);
    const cl = parseFloat(document.getElementById('ud_g_clear')?.value);
    if (!isNaN(sf) && !isNaN(bh) && !isNaN(cl) && document.getElementById('ud_g_minus')) {
      document.getElementById('ud_g_minus').value = Math.max(0, Math.round((2 * (sf - bh) + cl) * 10) / 10);
    }
  }
}

var uc_win_count = 0;
var uc_glass_dict = {};
var uc_buckets = { "uPVC Outer Frame": [], "uPVC Z-Sash": [], "uPVC Mullion / T": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };

function onUpvcCasementProfileChange() {
  const val = document.getElementById('uc_profile')?.value || "60mm Standard (B=35)";
  let p = UPVC_CASEMENT_PRESETS[val] || UPVC_CASEMENT_PRESETS["60mm Standard (B=35)"];
  if (val === "Custom uPVC Profile") {
    try {
      const saved = JSON.parse(localStorage.getItem('sw_upvc_casement_custom') || 'null');
      if (saved) p = saved;
    } catch (e) {}
  }
  if (document.getElementById('uc_outer_b')) document.getElementById('uc_outer_b').value = p.outerB;
  if (document.getElementById('uc_sash_face')) document.getElementById('uc_sash_face').value = p.sashFace || 78;
  if (document.getElementById('uc_bead_h')) document.getElementById('uc_bead_h').value = p.beadH || 18;
  if (document.getElementById('uc_g_clear')) document.getElementById('uc_g_clear').value = p.gClear ?? 7;
  if (document.getElementById('uc_mullion_b')) document.getElementById('uc_mullion_b').value = p.mullionB;
  if (document.getElementById('uc_overlap')) document.getElementById('uc_overlap').value = p.overlap;
  if (document.getElementById('uc_weld')) document.getElementById('uc_weld').value = p.weld;
  if (document.getElementById('uc_z_glass')) document.getElementById('uc_z_glass').value = p.zGlass;
  if (document.getElementById('uc_fix_glass')) document.getElementById('uc_fix_glass').value = p.fixGlass;
  if (document.getElementById('uc_gi_minus')) document.getElementById('uc_gi_minus').value = p.giMinus;
}

function saveUpvcCasementCustom() {
  const obj = {
    outerB: parseFloat(document.getElementById('uc_outer_b')?.value) || 35,
    sashFace: parseFloat(document.getElementById('uc_sash_face')?.value) || 78,
    beadH: parseFloat(document.getElementById('uc_bead_h')?.value) || 18,
    gClear: parseFloat(document.getElementById('uc_g_clear')?.value) ?? 7,
    mullionB: parseFloat(document.getElementById('uc_mullion_b')?.value) || 35,
    overlap: parseFloat(document.getElementById('uc_overlap')?.value) || 16,
    weld: parseFloat(document.getElementById('uc_weld')?.value) || 6,
    zGlass: parseFloat(document.getElementById('uc_z_glass')?.value) || 120,
    fixGlass: parseFloat(document.getElementById('uc_fix_glass')?.value) || 7,
    giMinus: parseFloat(document.getElementById('uc_gi_minus')?.value) || 120
  };
  try { localStorage.setItem('sw_upvc_casement_custom', JSON.stringify(obj)); } catch (e) {}
  alert("Saved your Custom uPVC Casement profile!");
}

function clearUpvcCasement() {
  uc_win_count = 0;
  uc_glass_dict = {};
  uc_buckets = { "uPVC Outer Frame": [], "uPVC Z-Sash": [], "uPVC Mullion / T": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };
  if (document.getElementById('uc_h')) document.getElementById('uc_h').value = "";
  if (document.getElementById('uc_w')) document.getElementById('uc_w').value = "";
  if (document.getElementById('uc_out')) document.getElementById('uc_out').textContent = "Cleared. Enter uPVC Casement dimensions...";
  if (document.getElementById('uc_mat_out')) document.getElementById('uc_mat_out').textContent = "";
}

function calculateUpvcCasement() {
  const raw_h = safeEval(document.getElementById('uc_h')?.value);
  const raw_w = safeEval(document.getElementById('uc_w')?.value);
  if (!raw_h || !raw_w) { alert("Please enter Height and Width."); return; }

  const is_mm = (document.getElementById('uc_unit')?.value || 'Millimeter').includes('Millimeter');
  const h_mm = is_mm ? raw_h : raw_h * 25.4;
  const w_mm = is_mm ? raw_w : raw_w * 25.4;
  const bot_h_raw = safeEval(document.getElementById('uc_bot_h')?.value) || 0;
  const bot_h_mm = is_mm ? bot_h_raw : bot_h_raw * 25.4;

  const top_cols = Math.max(1, parseInt(document.getElementById('uc_top_cols')?.value) || 1);
  let top_open = Math.min(top_cols, Math.max(0, parseInt(document.getElementById('uc_top_open')?.value) || 0));
  const top_fixed = top_cols - top_open;

  const bot_cols = Math.max(0, parseInt(document.getElementById('uc_bot_cols')?.value) || 0);
  let bot_open = Math.min(bot_cols, Math.max(0, parseInt(document.getElementById('uc_bot_open')?.value) || 0));
  const bot_fixed = bot_cols - bot_open;

  const outerB = parseFloat(document.getElementById('uc_outer_b')?.value) || 35;
  const mullionB = parseFloat(document.getElementById('uc_mullion_b')?.value) || 35;
  const overlap = parseFloat(document.getElementById('uc_overlap')?.value);
  const ov = isNaN(overlap) ? 16 : overlap;
  const weld = parseFloat(document.getElementById('uc_weld')?.value);
  const weldAdd = isNaN(weld) ? 6 : weld;
  const zGlassMinus = parseFloat(document.getElementById('uc_z_glass')?.value) || 120;
  const fixGlassMinus = parseFloat(document.getElementById('uc_fix_glass')?.value);
  const fixMinus = isNaN(fixGlassMinus) ? 7 : fixGlassMinus;
  const giMinus = parseFloat(document.getElementById('uc_gi_minus')?.value) || 120;
  const isFrench = !!(document.getElementById('uc_french_mode')?.checked);
  const profileName = document.getElementById('uc_profile')?.value || "uPVC 60mm";
  const win_qty = Math.max(1, parseInt(document.getElementById('uc_qty')?.value) || 1);
  const loc = (document.getElementById('uc_loc')?.value || "").trim();

  const outer_2 = outerB * 2;
  const rows = bot_h_mm > 0 ? 2 : 1;
  const top_gap_h = rows === 2 ? (h_mm - outer_2 - mullionB - bot_h_mm) : (h_mm - outer_2);
  const bot_gap_h = rows === 2 ? bot_h_mm : 0;

  const topIsFrench = isFrench && top_cols === 2 && top_open === 2;
  const botIsFrench = isFrench && rows === 2 && bot_cols === 2 && bot_open === 2;
  const top_v_mul = topIsFrench ? 0 : (top_cols - 1);
  const bot_v_mul = botIsFrench ? 0 : Math.max(0, bot_cols - 1);

  const top_gap_w = (w_mm - outer_2 - (top_v_mul * mullionB)) / top_cols;
  const bot_gap_w = bot_cols > 0 ? ((w_mm - outer_2 - (bot_v_mul * mullionB)) / bot_cols) : 0;

  uc_win_count += 1;
  const disp = (mmVal) => is_mm ? (Math.round(mmVal * 10) / 10) + " mm" : toFractionInch(mmVal / 25.4);

  const frame_h_cut = h_mm + weldAdd;
  const frame_w_cut = w_mm + weldAdd;
  const gi_frame_h = Math.max(50, frame_h_cut - giMinus);
  const gi_frame_w = Math.max(50, frame_w_cut - giMinus);

  const ucSpec = getUpvcColorGlassSpec('uc');
  let out = `[uPVC ${profileName} Win #${uc_win_count}${loc ? ' [' + loc + ']' : ''} | Size: ${disp(h_mm)} x ${disp(w_mm)}${win_qty > 1 ? ' (Qty: ' + win_qty + ')' : ''}]\n`;
  out += `> uPVC Color: ${ucSpec.color} | Glass: ${ucSpec.glassLabel}\n`;
  out += `> Settings: B=${outerB}mm, Overlap=${ov}mm, Weld=+${weldAdd}mm, FixGlass=-${fixMinus}mm, GI=-${giMinus}mm\n`;
  out += `--- 1. OUTER FRAME (+${weldAdd}mm Welding) & GI STEEL ---\n`;
  out += `> Outer Height: ${disp(frame_h_cut)} (${2 * win_qty} pc) | GI Steel: ${disp(gi_frame_h)} (${2 * win_qty} pc)\n`;
  out += `> Outer Width:  ${disp(frame_w_cut)} (${2 * win_qty} pc) | GI Steel: ${disp(gi_frame_w)} (${2 * win_qty} pc)\n`;
  for (let q = 0; q < win_qty; q++) {
    uc_buckets["uPVC Outer Frame"].push(frame_h_cut / 25.4, frame_h_cut / 25.4, frame_w_cut / 25.4, frame_w_cut / 25.4);
    uc_buckets["GI Steel Reinforcement"].push(gi_frame_h / 25.4, gi_frame_h / 25.4, gi_frame_w / 25.4, gi_frame_w / 25.4);
  }

  if (rows === 2) {
    const h_mul_cut = w_mm - outer_2 + 12;
    out += `> Horiz. Transom (T): ${disp(h_mul_cut)} (${win_qty} pc)\n`;
    for (let q = 0; q < win_qty; q++) uc_buckets["uPVC Mullion / T"].push(h_mul_cut / 25.4);
  }
  if (top_v_mul > 0) {
    const v_mul_cut = top_gap_h + 12;
    out += `> Top Vert. Mullion (T): ${disp(v_mul_cut)} (${top_v_mul * win_qty} pc)\n`;
    for (let i = 0; i < top_v_mul * win_qty; i++) uc_buckets["uPVC Mullion / T"].push(v_mul_cut / 25.4);
  }
  if (bot_v_mul > 0) {
    const bv_mul_cut = bot_gap_h + 12;
    out += `> Bot Vert. Mullion (T): ${disp(bv_mul_cut)} (${bot_v_mul * win_qty} pc)\n`;
    for (let i = 0; i < bot_v_mul * win_qty; i++) uc_buckets["uPVC Mullion / T"].push(bv_mul_cut / 25.4);
  }

  out += `\n--- 2. TOP ROW (${top_cols} SECTIONS) ---\n`;
  if (top_open > 0) {
    const s_h_fin = top_gap_h + ov;
    const s_w_fin = topIsFrench ? ((w_mm - outer_2 + ov - 4) / 2) : (top_gap_w + ov);
    const s_h_cut = s_h_fin + weldAdd;
    const s_w_cut = s_w_fin + weldAdd;
    const g_h = s_h_fin - zGlassMinus;
    const g_w = s_w_fin - zGlassMinus;
    const gi_sh = Math.max(50, s_h_cut - giMinus);
    const gi_sw = Math.max(50, s_w_cut - giMinus);
    out += `[OPENABLE Z-SASH | Qty: ${top_open * win_qty}${topIsFrench ? ' | French 4mm Gap' : ''}]\n`;
    out += ` > Z-Sash Cut (+${weldAdd}mm): ${disp(s_h_cut)} x ${disp(s_w_cut)} (${top_open * win_qty} Sash)\n`;
    out += ` > GI Steel (Sash): ${disp(gi_sh)} x ${disp(gi_sw)}\n`;
    const ucSashFace = parseFloat(document.getElementById('uc_sash_face')?.value) || 78;
    const ucBeadH = parseFloat(document.getElementById('uc_bead_h')?.value) || 18;
    const ucBeadMinus = Math.max(0, 2 * (ucSashFace - ucBeadH));
    const b_h = Math.max(50, s_h_fin - ucBeadMinus);
    const b_w = Math.max(50, s_w_fin - ucBeadMinus);
    out += ` > 45° Glazing Bead (BH=${ucBeadH}mm): ${disp(b_h)} x ${disp(b_w)} (${top_open * 2 * win_qty} pc each)\n`;
    out += ` > Sash Glass (${ucSpec.glassLabel}): ${disp(g_h)} x ${disp(g_w)} (${top_open * win_qty} pc)\n`;
    if (topIsFrench) {
      out += ` > French / Flying Mullion: ${disp(s_h_fin)} (${win_qty} pc)\n`;
      for (let q = 0; q < win_qty; q++) uc_buckets["uPVC Mullion / T"].push(s_h_fin / 25.4);
    }
    const gKey = `${disp(g_h)} x ${disp(g_w)} (uPVC Sash) || ${ucSpec.glassLabel}`;
    uc_glass_dict[gKey] = (uc_glass_dict[gKey] || 0) + (top_open * win_qty);
    for (let i = 0; i < top_open * 2 * win_qty; i++) {
      uc_buckets["uPVC Z-Sash"].push(s_h_cut / 25.4, s_w_cut / 25.4);
      uc_buckets["GI Steel Reinforcement"].push(gi_sh / 25.4, gi_sw / 25.4);
      uc_buckets["uPVC Glazing Bead"].push(b_h / 25.4, b_w / 25.4);
    }
  }
  if (top_fixed > 0) {
    const fg_h = top_gap_h - fixMinus;
    const fg_w = top_gap_w - fixMinus;
    out += `[FIXED GLASS | Qty: ${top_fixed * win_qty} | Clear: ${disp(top_gap_h)} x ${disp(top_gap_w)}]\n`;
    out += ` > Fixed Glass (${ucSpec.glassLabel}): ${disp(fg_h)} x ${disp(fg_w)} (${top_fixed * win_qty} pc)\n`;
    const gKey = `${disp(fg_h)} x ${disp(fg_w)} (uPVC Fixed) || ${ucSpec.glassLabel}`;
    uc_glass_dict[gKey] = (uc_glass_dict[gKey] || 0) + (top_fixed * win_qty);
    for (let i = 0; i < top_fixed * 2 * win_qty; i++) uc_buckets["uPVC Glazing Bead"].push(top_gap_h / 25.4, top_gap_w / 25.4);
  }

  if (rows === 2 && bot_cols > 0) {
    out += `\n--- 3. BOTTOM ROW (${bot_cols} SECTIONS) ---\n`;
    if (bot_open > 0) {
      const s_h_fin = bot_gap_h + ov;
      const s_w_fin = botIsFrench ? ((w_mm - outer_2 + ov - 4) / 2) : (bot_gap_w + ov);
      const s_h_cut = s_h_fin + weldAdd;
      const s_w_cut = s_w_fin + weldAdd;
      const g_h = s_h_fin - zGlassMinus;
      const g_w = s_w_fin - zGlassMinus;
      out += `[BOT OPENABLE Z-SASH | Qty: ${bot_open * win_qty}]\n`;
      out += ` > Z-Sash Cut (+${weldAdd}mm): ${disp(s_h_cut)} x ${disp(s_w_cut)}\n`;
      out += ` > Sash Glass: ${disp(g_h)} x ${disp(g_w)} (${bot_open * win_qty} pc)\n`;
      const gKey = `${disp(g_h)} x ${disp(g_w)} (uPVC Bot Sash) || Clear`;
      uc_glass_dict[gKey] = (uc_glass_dict[gKey] || 0) + (bot_open * win_qty);
      for (let i = 0; i < bot_open * 2 * win_qty; i++) uc_buckets["uPVC Z-Sash"].push(s_h_cut / 25.4, s_w_cut / 25.4);
    }
    if (bot_fixed > 0) {
      const fg_h = bot_gap_h - fixMinus;
      const fg_w = bot_gap_w - fixMinus;
      out += `[BOT FIXED GLASS | Qty: ${bot_fixed * win_qty}]\n`;
      out += ` > Fixed Glass (-${fixMinus}mm): ${disp(fg_h)} x ${disp(fg_w)} (${bot_fixed * win_qty} pc)\n`;
      const gKey = `${disp(fg_h)} x ${disp(fg_w)} (uPVC Bot Fixed) || Clear`;
      uc_glass_dict[gKey] = (uc_glass_dict[gKey] || 0) + (bot_fixed * win_qty);
    }
  }

  const perimM_uc = ((h_mm + w_mm) * 2 / 1000) * win_qty;
  const totalSashUc = (top_open + bot_open) * win_qty;
  const gasketM_uc = Math.ceil(perimM_uc * 2.2 + totalSashUc * 3.5);
  const giScrewsUc = Math.ceil((perimM_uc + totalSashUc * 2.5) * 4);
  const fastenersUc = Math.max(6, Math.ceil(perimM_uc * 1.6)) * win_qty;
  const siliconeUc = Math.max(1, Math.ceil(perimM_uc / 10));
  out += `\n--- 4. uPVC HARDWARE & CONSUMABLES ---\n`;
  if (totalSashUc > 0) {
    out += `> Friction Stay / Hinges: ${totalSashUc * 2} pc\n`;
    out += `> Casement Handle + Espag Lock: ${totalSashUc} set\n`;
  }
  out += `> EPDM Rubber Gasket: ${gasketM_uc} m\n`;
  out += `> GI SDS Screws (3.9x16mm): ${giScrewsUc} pc\n`;
  out += `> Frame Fixing Fasteners (10x75mm): ${fastenersUc} pc\n`;
  out += `> Glazing Packers: ${(top_cols + bot_cols) * 8 * win_qty} pc | Silicone Tube: ${siliconeUc} pc\n`;

  const prev = document.getElementById('uc_out').textContent;
  document.getElementById('uc_out').textContent = out + "===================================\n\n" + (prev.includes("Enter uPVC") ? "" : prev);
  document.getElementById('uc_mat_out').textContent = generateUpvcMaterialSummary(uc_buckets);
}

// ==================== uPVC SLIDING (ALL TRACKS — UNIVERSAL FORMULA) ====================
const UPVC_SLIDING_PRESETS = {
  "60mm Standard (2T)":    { frameF: 45, sashS: 54, beadH: 16, gClear: 7, weld: 6, hEngage: 16, gMinus: 83, giMinus: 120 },
  "80mm Standard (2.5T)":  { frameF: 50, sashS: 66, beadH: 16, gClear: 7, weld: 6, hEngage: 16, gMinus: 107, giMinus: 120 },
  "88mm Heavy (2.5T/3T)":  { frameF: 52, sashS: 66, beadH: 16, gClear: 7, weld: 6, hEngage: 16, gMinus: 107, giMinus: 120 },
  "99mm Standard (3T)":    { frameF: 50, sashS: 66, beadH: 16, gClear: 7, weld: 6, hEngage: 16, gMinus: 107, giMinus: 120 },
  "112mm Heavy (3T)":      { frameF: 52, sashS: 86, beadH: 19, gClear: 7, weld: 6, hEngage: 16, gMinus: 141, giMinus: 120 },
  "Custom uPVC Sliding":   { frameF: 50, sashS: 66, beadH: 16, gClear: 7, weld: 6, hEngage: 16, gMinus: 107, giMinus: 120 }
};

var us_win_count = 0;
var us_glass_dict = {};
var us_buckets = { "uPVC Sliding Outer": [], "uPVC Glass Sash": [], "uPVC Mesh Sash": [], "uPVC Interlock": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };

function setUpvcSashPreset(frameF, sashS, beadH) {
  if (document.getElementById('us_frame_f')) document.getElementById('us_frame_f').value = frameF;
  if (document.getElementById('us_sash_s')) document.getElementById('us_sash_s').value = sashS;
  if (beadH && document.getElementById('us_bead_h')) document.getElementById('us_bead_h').value = beadH;
  syncUpvcBeadGlass('us');
}

function onUpvcSlidingProfileChange() {
  const val = document.getElementById('us_profile')?.value || "80mm Standard (2.5T)";
  let p = UPVC_SLIDING_PRESETS[val] || UPVC_SLIDING_PRESETS["80mm Standard (2.5T)"];
  if (val === "Custom uPVC Sliding") {
    try {
      const saved = JSON.parse(localStorage.getItem('sw_upvc_sliding_custom') || 'null');
      if (saved && saved.frameF) p = saved;
    } catch (e) {}
  }
  if (document.getElementById('us_frame_f')) document.getElementById('us_frame_f').value = p.frameF;
  if (document.getElementById('us_sash_s')) document.getElementById('us_sash_s').value = p.sashS;
  if (document.getElementById('us_bead_h')) document.getElementById('us_bead_h').value = p.beadH || 16;
  if (document.getElementById('us_g_clear')) document.getElementById('us_g_clear').value = p.gClear ?? 7;
  if (document.getElementById('us_weld')) document.getElementById('us_weld').value = p.weld;
  if (document.getElementById('us_h_engage')) document.getElementById('us_h_engage').value = p.hEngage;
  if (document.getElementById('us_g_minus')) document.getElementById('us_g_minus').value = p.gMinus;
  if (document.getElementById('us_gi_minus')) document.getElementById('us_gi_minus').value = p.giMinus;
}

function saveUpvcSlidingCustom() {
  const obj = {
    frameF: parseFloat(document.getElementById('us_frame_f')?.value) || 50,
    sashS: parseFloat(document.getElementById('us_sash_s')?.value) || 66,
    beadH: parseFloat(document.getElementById('us_bead_h')?.value) || 16,
    gClear: parseFloat(document.getElementById('us_g_clear')?.value) ?? 7,
    weld: parseFloat(document.getElementById('us_weld')?.value) || 6,
    hEngage: parseFloat(document.getElementById('us_h_engage')?.value) || 16,
    gMinus: parseFloat(document.getElementById('us_g_minus')?.value) || 106,
    giMinus: parseFloat(document.getElementById('us_gi_minus')?.value) || 120
  };
  try { localStorage.setItem('sw_upvc_sliding_custom', JSON.stringify(obj)); } catch (e) {}
  alert("Saved your Custom uPVC Sliding profile!");
}

function clearUpvcSliding() {
  us_win_count = 0;
  us_glass_dict = {};
  us_buckets = { "uPVC Sliding Outer": [], "uPVC Glass Sash": [], "uPVC Mesh Sash": [], "uPVC Interlock": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };
  if (document.getElementById('us_h')) document.getElementById('us_h').value = "";
  if (document.getElementById('us_w')) document.getElementById('us_w').value = "";
  if (document.getElementById('us_out')) document.getElementById('us_out').textContent = "Cleared. Enter uPVC Sliding dimensions...";
  if (document.getElementById('us_mat_out')) document.getElementById('us_mat_out').textContent = "";
}

function calculateUpvcSliding() {
  const raw_h = safeEval(document.getElementById('us_h')?.value);
  const raw_w = safeEval(document.getElementById('us_w')?.value);
  if (!raw_h || !raw_w) { alert("Please enter Height and Width."); return; }

  const is_mm = (document.getElementById('us_unit')?.value || 'Millimeter').includes('Millimeter');
  const h_mm = is_mm ? raw_h : raw_h * 25.4;
  const w_mm = is_mm ? raw_w : raw_w * 25.4;
  const track = document.getElementById('us_track')?.value || "2T_2S";
  const prof = document.getElementById('us_profile')?.value || "80mm Standard";
  const qty = Math.max(1, parseInt(document.getElementById('us_qty')?.value) || 1);
  const loc = (document.getElementById('us_loc')?.value || "").trim();

  const frameF = parseFloat(document.getElementById('us_frame_f')?.value) || 50;
  const sashS = parseFloat(document.getElementById('us_sash_s')?.value) || 66;
  const weldVal = parseFloat(document.getElementById('us_weld')?.value);
  const weldAdd = isNaN(weldVal) ? 6 : weldVal;
  const hEngVal = parseFloat(document.getElementById('us_h_engage')?.value);
  const hEngage = isNaN(hEngVal) ? 16 : hEngVal;
  const gMinus = parseFloat(document.getElementById('us_g_minus')?.value) || 106;
  const giMinus = parseFloat(document.getElementById('us_gi_minus')?.value) || 120;

  let div = 2, glassShutters = 2, meshShutters = 0, ilockCount = 2, trackLabel = "2-Track (2 Glass)";
  if (track === "2T_4S") { div = 4; glassShutters = 4; meshShutters = 0; ilockCount = 4; trackLabel = "2-Track (4 Glass)"; }
  else if (track === "2.5T_2G1M") { div = 2; glassShutters = 2; meshShutters = 1; ilockCount = 2; trackLabel = "2.5-Track (2 Glass + 1 Jali)"; }
  else if (track === "3T_2G1M") { div = 2; glassShutters = 2; meshShutters = 1; ilockCount = 2; trackLabel = "3-Track (2 Glass + 1 Jali)"; }
  else if (track === "3T_3S") { div = 3; glassShutters = 3; meshShutters = 0; ilockCount = 4; trackLabel = "3-Track (3 Glass)"; }
  else if (track === "3T_4G2M") { div = 4; glassShutters = 4; meshShutters = 2; ilockCount = 4; trackLabel = "3-Track (4 Glass + 2 Jali)"; }

  // Universal uPVC Sliding Formula (works for ANY frame F & ANY sash S: 66mm, 76mm, 86mm...)
  // Outer Frame Cut = Finished + Weld (+6mm)
  const frame_h_cut = Math.ceil(h_mm + weldAdd);
  const frame_w_cut = Math.ceil(w_mm + weldAdd);

  // Sash Height Cut = (H - 2*F) + hEngage(18) + weldAdd(6)  [= Frame_H_Cut - (2*F + 6) + 24]
  const sash_h_cut = Math.ceil((h_mm - (2 * frameF)) + hEngage + weldAdd);
  const sash_h_fin = sash_h_cut - weldAdd;

  // Sash Width Cut = ((W - 2*F) / div) + 8 (frame overlap) + ((div - 1) * S / div) + weldAdd(6)
  // Always round UP (.5 -> next whole mm) per workshop rule
  const sash_w_cut = Math.ceil(((w_mm - (2 * frameF)) / div) + 8 + (((div - 1) * sashS) / div) + weldAdd);
  const sash_w_fin = sash_w_cut - weldAdd;

  const usBeadH = parseFloat(document.getElementById('us_bead_h')?.value) || 16;
  const usBeadMinus = Math.max(0, 2 * (sashS - usBeadH));
  const bead_h_cut = Math.max(50, Math.ceil(sash_h_fin - usBeadMinus));
  const bead_w_cut = Math.max(50, Math.ceil(sash_w_fin - usBeadMinus));
  const glass_h = Math.max(50, sash_h_fin - gMinus);
  const glass_w = Math.max(50, sash_w_fin - gMinus);

  const gi_fh = Math.max(50, frame_h_cut - giMinus);
  const gi_fw = Math.max(50, frame_w_cut - giMinus);
  const gi_sh = Math.max(50, sash_h_cut - giMinus);
  const gi_sw = Math.max(50, sash_w_cut - giMinus);

  us_win_count += 1;
  const disp = (mmVal) => is_mm ? (Math.round(mmVal * 10) / 10) + " mm" : toFractionInch(mmVal / 25.4);

  const usSpec = getUpvcColorGlassSpec('us');
  let out = `[uPVC ${prof} | ${trackLabel} #${us_win_count}${loc ? ' [' + loc + ']' : ''} | Size: ${disp(h_mm)} x ${disp(w_mm)}${qty > 1 ? ' (Qty: ' + qty + ')' : ''}]\n`;
  out += `> uPVC Color: ${usSpec.color} | Glass: ${usSpec.glassLabel}\n`;
  out += `> Profile: Frame F=${frameF}mm, Sash S=${sashS}mm, Weld=+${weldAdd}mm\n`;
  out += `--- 1. OUTER TRACK FRAME (+${weldAdd}mm Weld) & GI STEEL ---\n`;
  out += `> Outer Height: ${disp(frame_h_cut)} (${2 * qty} pc) | GI Steel: ${disp(gi_fh)} (${2 * qty} pc)\n`;
  out += `> Outer Width:  ${disp(frame_w_cut)} (${2 * qty} pc) | GI Steel: ${disp(gi_fw)} (${2 * qty} pc)\n`;
  out += `\n--- 2. SLIDING SASHES (+${weldAdd}mm Weld, Round-Up) ---\n`;
  out += `> Glass Sash (${glassShutters * qty} Shutter / ${glassShutters * 2 * qty} pc each): H ${disp(sash_h_cut)} x W ${disp(sash_w_cut)}\n`;
  out += `> GI Steel (Glass Sash): H ${disp(gi_sh)} x W ${disp(gi_sw)}\n`;
  if (meshShutters > 0) {
    out += `> Mesh/Jali Sash (${meshShutters * qty} Shutter / ${meshShutters * 2 * qty} pc each): H ${disp(sash_h_cut)} x W ${disp(sash_w_cut)}\n`;
  }
  out += `> Interlock Profile: ${disp(sash_h_fin)} (${ilockCount * qty} pc)\n`;
  out += `> 45° Glazing Bead (BH=${usBeadH}mm): H ${disp(bead_h_cut)} x W ${disp(bead_w_cut)} (${glassShutters * 2 * qty} pc each)\n`;
  out += `\n--- 3. GLASS & MESH CUTTING ---\n`;
  out += `> Glass Size (${usSpec.glassLabel}): ${disp(glass_h)} x ${disp(glass_w)} (${glassShutters * qty} pc)\n`;
  if (meshShutters > 0) {
    out += `> Mosquito Mesh: ${disp(glass_h)} x ${disp(glass_w)} (${meshShutters * qty} pc)\n`;
  }
  const totalShutters = (glassShutters + meshShutters) * qty;
  const perimM_us = ((h_mm + w_mm) * 2 / 1000) * qty;
  const woolPileM = Math.ceil((sash_h_fin * 2 + sash_w_fin * 2) * totalShutters / 1000 * 1.15);
  const gasketM_us = Math.ceil((glass_h + glass_w) * 4 * (glassShutters * qty) / 1000);
  const giScrewsUs = Math.ceil((perimM_us + totalShutters * 3) * 4);
  const fastenersUs = Math.max(6, Math.ceil(perimM_us * 1.6));
  const siliconeUs = Math.max(1, Math.ceil(perimM_us / 10));
  out += `\n--- 4. uPVC HARDWARE & CONSUMABLES ---\n`;
  out += `> Heavy Sliding Rollers: ${totalShutters * 2} pc\n`;
  out += `> Touch / Multi-Point Lock: ${glassShutters * qty} pc\n`;
  out += `> Wool Pile Weather Strip: ${woolPileM} m\n`;
  out += `> EPDM Glazing Gasket: ${gasketM_us} m\n`;
  out += `> GI SDS Screws (3.9x16mm): ${giScrewsUs} pc\n`;
  out += `> Frame Fixing Fasteners (10x75mm): ${fastenersUs} pc\n`;
  out += `> Glazing Packers: ${glassShutters * 8 * qty} pc | Silicone Tube: ${siliconeUs} pc\n`;

  const gKey = `${disp(glass_h)} x ${disp(glass_w)} (uPVC Sliding Glass) || ${usSpec.glassLabel}`;
  us_glass_dict[gKey] = (us_glass_dict[gKey] || 0) + (glassShutters * qty);
  if (meshShutters > 0) {
    const mKey = `${disp(glass_h)} x ${disp(glass_w)} (uPVC Mesh) || SS Mesh`;
    us_glass_dict[mKey] = (us_glass_dict[mKey] || 0) + (meshShutters * qty);
  }

  for (let q = 0; q < qty; q++) {
    us_buckets["uPVC Sliding Outer"].push(frame_h_cut / 25.4, frame_h_cut / 25.4, frame_w_cut / 25.4, frame_w_cut / 25.4);
    us_buckets["GI Steel Reinforcement"].push(gi_fh / 25.4, gi_fh / 25.4, gi_fw / 25.4, gi_fw / 25.4);
    for (let s = 0; s < glassShutters * 2; s++) {
      us_buckets["uPVC Glass Sash"].push(sash_h_cut / 25.4, sash_w_cut / 25.4);
      us_buckets["uPVC Glazing Bead"].push(bead_h_cut / 25.4, bead_w_cut / 25.4);
      us_buckets["GI Steel Reinforcement"].push(gi_sh / 25.4, gi_sw / 25.4);
    }
    for (let m = 0; m < meshShutters * 2; m++) {
      us_buckets["uPVC Mesh Sash"].push(sash_h_cut / 25.4, sash_w_cut / 25.4);
    }
    for (let il = 0; il < ilockCount; il++) us_buckets["uPVC Interlock"].push(sash_h_fin / 25.4);
  }

  const prev = document.getElementById('us_out').textContent;
  document.getElementById('us_out').textContent = out + "===================================\n\n" + (prev.includes("Enter uPVC") ? "" : prev);
  document.getElementById('us_mat_out').textContent = generateUpvcMaterialSummary(us_buckets);
}

// Restore saved home mode on load
document.addEventListener('DOMContentLoaded', function() {
  try {
    const savedMode = localStorage.getItem('sw_home_mode');
    if (savedMode === 'upvc' || savedMode === 'ss') switchHomeMode(savedMode);
  } catch (e) {}
});


function generateUpvcMaterialSummary(buckets) {
  let lines = ["=== uPVC BAR (5.95m / 19.5ft) & GI STEEL (6m) ==="];
  let hasAny = false;
  for (const [name, pcsIn] of Object.entries(buckets)) {
    if (!pcsIn || pcsIn.length === 0) continue;
    hasAny = true;
    const totalIn = pcsIn.reduce((a, b) => a + b, 0);
    const totalM = (totalIn * 25.4) / 1000;
    const totalFt = totalIn / 12;
    const isGI = name.includes("GI Steel");
    const barLenM = isGI ? 6.0 : 5.95;
    const barsNeeded = Math.ceil((totalM * 1.05) / barLenM);
    lines.push(`> ${name}: ${totalM.toFixed(2)} m (${totalFt.toFixed(1)} ft) | ~${barsNeeded} Bars (${barLenM}m)`);
  }
  return hasAny ? lines.join("\n") : "";
}


// ==================== uPVC DOOR (SINGLE & DOUBLE / FRENCH) CALCULATOR v127 ====================
var ud_count = 0;
var ud_glass_dict = {};
var ud_buckets = { "uPVC Door Frame": [], "uPVC Door Sash": [], "uPVC French Mullion": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };

function saveUpvcDoorCustom() {
  const obj = {
    frameB: parseFloat(document.getElementById('ud_frame_b')?.value) || 38,
    overlap: parseFloat(document.getElementById('ud_overlap')?.value) || 16,
    weld: parseFloat(document.getElementById('ud_weld')?.value) || 6,
    gMinus: parseFloat(document.getElementById('ud_g_minus')?.value) || 165,
    giMinus: parseFloat(document.getElementById('ud_gi_minus')?.value) || 120
  };
  try { localStorage.setItem('sw_upvc_door_custom', JSON.stringify(obj)); } catch (e) {}
  alert("Saved your Custom uPVC Door profile!");
}

function clearUpvcDoor() {
  ud_count = 0;
  ud_glass_dict = {};
  ud_buckets = { "uPVC Door Frame": [], "uPVC Door Sash": [], "uPVC French Mullion": [], "uPVC Glazing Bead": [], "GI Steel Reinforcement": [] };
  if (document.getElementById('ud_h')) document.getElementById('ud_h').value = "";
  if (document.getElementById('ud_w')) document.getElementById('ud_w').value = "";
  if (document.getElementById('ud_out')) document.getElementById('ud_out').textContent = "";
  if (document.getElementById('ud_mat_out')) document.getElementById('ud_mat_out').textContent = "";
}

function calculateUpvcDoor() {
  const raw_h = safeEval(document.getElementById('ud_h')?.value);
  const raw_w = safeEval(document.getElementById('ud_w')?.value);
  if (!raw_h || !raw_w) { alert("Please enter Height and Width."); return; }

  const is_mm = (document.getElementById('ud_unit')?.value || 'Millimeter').includes('Millimeter');
  const h_mm = is_mm ? raw_h : raw_h * 25.4;
  const w_mm = is_mm ? raw_w : raw_w * 25.4;
  const dtype = document.getElementById('ud_type')?.value || "SINGLE_NO_BOT";
  const qty = Math.max(1, parseInt(document.getElementById('ud_qty')?.value) || 1);
  const loc = (document.getElementById('ud_loc')?.value || "").trim();

  const frameB = parseFloat(document.getElementById('ud_frame_b')?.value) || 38;
  const ovVal = parseFloat(document.getElementById('ud_overlap')?.value);
  const overlap = isNaN(ovVal) ? 16 : ovVal;
  const weldVal = parseFloat(document.getElementById('ud_weld')?.value);
  const weldAdd = isNaN(weldVal) ? 6 : weldVal;
  const halfWeld = weldAdd / 2; // +3mm for 1-side welded vertical frame (no bottom)
  const gMinus = parseFloat(document.getElementById('ud_g_minus')?.value) || 165;
  const giMinus = parseFloat(document.getElementById('ud_gi_minus')?.value) || 120;

  const hasBottom = dtype.includes("WITH_BOT");
  const isDouble = dtype.includes("DOUBLE");
  const typeLabel = (isDouble ? "Double / French Door" : "Single Door") + (hasBottom ? " (With Bottom)" : " (No Bottom)");

  // Outer Frame Cutting:
  // Width: always 45-45 both ends -> W + 6mm (1 pc if no bottom, 2 pc if with bottom)
  // Height: No Bottom -> 45 top / 90 bottom -> H + 3mm (2 pc); With Bottom -> H + 6mm (2 pc)
  const frame_w_cut = Math.ceil(w_mm + weldAdd);
  const frame_h_cut = Math.ceil(h_mm + (hasBottom ? weldAdd : halfWeld));
  const frame_w_pcs = hasBottom ? 2 : 1;

  // Sash Height Cutting:
  // No Bottom: frame_h_cut - (B - 3) = (H + 3) - (B - 3) = H - B + 6  [matches 2103 - 35 = 2068 for B=38!]
  // With Bottom: frame_h_cut - (2*B - overlap) = (H + 6) - (2*B - 16)
  const netDed2 = (2 * frameB) - overlap;
  const sash_h_cut = hasBottom ? Math.ceil(frame_h_cut - netDed2) : Math.ceil(frame_h_cut - (frameB - halfWeld));
  const sash_h_fin = sash_h_cut - weldAdd;

  // Sash Width Cutting:
  // Single Door: frame_w_cut - (2*B - overlap)  [matches 926 - 60 = 866 for W=920, B=38!]
  // Double / French Door: ((W - (2*B - overlap) - 4) / 2) + weldAdd
  const sash_w_cut = isDouble
    ? Math.ceil(((w_mm - netDed2 - 4) / 2) + weldAdd)
    : Math.ceil(frame_w_cut - netDed2);
  const sash_w_fin = sash_w_cut - weldAdd;

  const sashCount = isDouble ? 2 : 1;
  const udSashS = parseFloat(document.getElementById('ud_sash_s')?.value) || 98;
  const udBeadH = parseFloat(document.getElementById('ud_bead_h')?.value) || 19;
  const udBeadMinus = Math.max(0, 2 * (udSashS - udBeadH));
  const bead_h_cut = Math.max(50, Math.ceil(sash_h_fin - udBeadMinus));
  const bead_w_cut = Math.max(50, Math.ceil(sash_w_fin - udBeadMinus));
  const glass_h = Math.max(50, sash_h_fin - gMinus);
  const glass_w = Math.max(50, sash_w_fin - gMinus);

  const gi_fh = Math.max(50, frame_h_cut - giMinus);
  const gi_fw = Math.max(50, frame_w_cut - giMinus);
  const gi_sh = Math.max(50, sash_h_cut - giMinus);
  const gi_sw = Math.max(50, sash_w_cut - giMinus);

  ud_count += 1;
  const disp = (mmVal) => is_mm ? (Math.round(mmVal * 10) / 10) + " mm" : toFractionInch(mmVal / 25.4);

  const udSpec = getUpvcColorGlassSpec('ud');
  let out = `[uPVC ${typeLabel} #${ud_count}${loc ? ' [' + loc + ']' : ''} | Size: ${disp(h_mm)} x ${disp(w_mm)}${qty > 1 ? ' (Qty: ' + qty + ')' : ''}]\n`;
  out += `> uPVC Color: ${udSpec.color} | Glass/Panel: ${udSpec.glassLabel}\n`;
  out += `> Frame Box B=${frameB}mm, Overlap=${overlap}mm, Weld=+${weldAdd}mm${hasBottom ? '' : ' (Vert +'+halfWeld+'mm)'}\n`;
  out += `--- 1. DOOR OUTER FRAME & GI STEEL ---\n`;
  out += `> Frame Height (${hasBottom ? '45/45' : '45 Top / 90 Bot'}): ${disp(frame_h_cut)} (${2 * qty} pc) | GI: ${disp(gi_fh)}\n`;
  out += `> Frame Width (${hasBottom ? 'Top+Bot' : 'Top Only'}): ${disp(frame_w_cut)} (${frame_w_pcs * qty} pc) | GI: ${disp(gi_fw)}\n`;
  out += `\n--- 2. DOOR SASH (+${weldAdd}mm Weld) & GI STEEL ---\n`;
  out += `> Door Sash (${sashCount * qty} Leaf / ${sashCount * 2 * qty} pc each): H ${disp(sash_h_cut)} x W ${disp(sash_w_cut)}\n`;
  out += `> GI Steel (Sash): H ${disp(gi_sh)} x W ${disp(gi_sw)}\n`;
  if (isDouble) {
    out += `> French / Flying Mullion: ${disp(sash_h_fin)} (${qty} pc)\n`;
    for (let q = 0; q < qty; q++) ud_buckets["uPVC French Mullion"].push(sash_h_fin / 25.4);
  }
  out += `\n--- 3. GLASS / ACP PANEL & HARDWARE ---\n`;
  out += `> 45° Glazing Bead (BH=${udBeadH}mm): H ${disp(bead_h_cut)} x W ${disp(bead_w_cut)} (${sashCount * 2 * qty} pc each)\n`;
  out += `> Glass / Panel (${udSpec.glassLabel}): ${disp(glass_h)} x ${disp(glass_w)} (${sashCount * qty} pc)\n`;
  const perimM_ud = ((h_mm * 2 + w_mm * (hasBottom ? 2 : 1)) / 1000) * qty;
  const gasketM_ud = Math.ceil((perimM_ud * 2) + (sash_h_fin + sash_w_fin) * 4 * sashCount * qty / 1000);
  const giScrewsUd = Math.ceil((perimM_ud + sashCount * 5 * qty) * 4);
  const fastenersUd = Math.max(8, Math.ceil(perimM_ud * 1.8));
  const siliconeUd = Math.max(1, Math.ceil(perimM_ud / 9));
  out += `> 3D Heavy Door Hinges: ${sashCount * 3 * qty} pc\n`;
  out += `> Multi-Point Door Lock + Cylinder + Handle: ${qty} set\n`;
  out += `> EPDM Rubber Gasket: ${gasketM_ud} m\n`;
  out += `> GI SDS Screws (3.9x16mm): ${giScrewsUd} pc\n`;
  out += `> Frame Fixing Fasteners (10x75mm): ${fastenersUd} pc\n`;
  out += `> Silicone Sealant Tube: ${siliconeUd} pc\n`;

  const gKey = `${disp(glass_h)} x ${disp(glass_w)} (uPVC Door) || ${udSpec.glassLabel}`;
  ud_glass_dict[gKey] = (ud_glass_dict[gKey] || 0) + (sashCount * qty);

  for (let q = 0; q < qty; q++) {
    ud_buckets["uPVC Door Frame"].push(frame_h_cut / 25.4, frame_h_cut / 25.4);
    ud_buckets["GI Steel Reinforcement"].push(gi_fh / 25.4, gi_fh / 25.4);
    for (let fw = 0; fw < frame_w_pcs; fw++) {
      ud_buckets["uPVC Door Frame"].push(frame_w_cut / 25.4);
      ud_buckets["GI Steel Reinforcement"].push(gi_fw / 25.4);
    }
    for (let s = 0; s < sashCount * 2; s++) {
      ud_buckets["uPVC Door Sash"].push(sash_h_cut / 25.4, sash_w_cut / 25.4);
      ud_buckets["GI Steel Reinforcement"].push(gi_sh / 25.4, gi_sw / 25.4);
      ud_buckets["uPVC Glazing Bead"].push(bead_h_cut / 25.4, bead_w_cut / 25.4);
    }
  }

  const prev = document.getElementById('ud_out').textContent;
  document.getElementById('ud_out').textContent = out + "===================================\n\n" + prev;
  document.getElementById('ud_mat_out').textContent = generateUpvcMaterialSummary(ud_buckets);
}


function openUpvcQuotation() {
  openScreen('quotation', 'uPVC & ALU PRO QUOTATION');
  setTimeout(function() {
    const sel = document.getElementById('q_type');
    if (sel) {
      sel.value = 'uPVC 2.5-Track Sliding (2 Glass + 1 Jali)';
      if (typeof updateSuggestedRate === 'function') updateSuggestedRate();
    }
    const cSel = document.getElementById('q_color');
    if (cSel) cSel.value = 'uPVC Classic White';
  }, 50);
}



function openUpvcBarOptimizer() {
  openScreen('bar_cutting', 'uPVC PROFILE CUTTING (5.95m)');
  setTimeout(function() {
    var lenSel = document.getElementById('bc_stock_len');
    var unitSel = document.getElementById('bc_unit');
    var profInp = document.getElementById('bc_profile');
    if (lenSel) lenSel.value = '234.25';
    if (unitSel) unitSel.value = 'Millimeter';
    if (profInp) profInp.value = 'uPVC Outer / Sash';
    if (typeof recalculateBarCuttingPlan === 'function') recalculateBarCuttingPlan();
  }, 60);
}


function getUpvcColorGlassSpec(pfx) {
  const color = document.getElementById(pfx + '_color')?.value || 'uPVC Classic White';
  const gThick = document.getElementById(pfx + '_g_thick')?.value || '5 mm';
  const gType = document.getElementById(pfx + '_g_type')?.value || 'Clear';
  const gGrade = document.getElementById(pfx + '_g_grade')?.value || 'NORMAL / ANNEALED';
  const badge = gGrade.includes('TOUGHENED') ? `[★ ${gGrade}]` : `[${gGrade}]`;
  return { color, glassLabel: `${gThick} ${gType} ${badge}` };
}


// ==================== v134: PHASE ORDER UNIQUE CODE + AUTO REMAINING % + 3-LANGUAGE UI + uPVC MODE ====================
function openUpvcCasementMode(mode) {
  openScreen('upvc_casement', mode === 'fixed' ? 'uPVC FIXED / VENTILATOR' : 'uPVC CASEMENT & FRENCH');
  setTimeout(function() {
    var bTitle = document.getElementById('uc_banner_title');
    if (mode === 'fixed') {
      if (document.getElementById('uc_top_cols')) document.getElementById('uc_top_cols').value = 1;
      if (document.getElementById('uc_top_open')) document.getElementById('uc_top_open').value = 0;
      if (bTitle) bTitle.textContent = 'uPVC Fixed / Ventilator';
      if (typeof applyICadPreset === 'function') applyICadPreset('uc', 'blank');
    } else {
      if (document.getElementById('uc_top_cols')) document.getElementById('uc_top_cols').value = 2;
      if (document.getElementById('uc_top_open')) document.getElementById('uc_top_open').value = 2;
      if (bTitle) bTitle.textContent = 'uPVC Casement & French';
      if (typeof applyICadPreset === 'function') applyICadPreset('uc', 'french_2');
    }
  }, 40);
}


// ==================== v149: PROFILE LIBRARY + CROSS-SECTION SVG GUIDE + WEIGHT (Kg) & COST + 3-LANG TOGGLES ====================
(function () {
  var LIB_KEY = 'sw_profile_library_v1';
  var WEIGHT_CFG_KEY = 'sw_weight_rate_cfg_v1';

  var V149_I18N = {
    en: {
      deduct_toggle: 'Profile Deductions & Cross-Section Guide (Tap to Edit)',
      icad_toggle: 'Interactive CAD Editor (Tap to Open)',
      lib_title: 'Saved Profile Library (Any Series):',
      lib_save: 'Save As',
      lib_del: 'Del',
      lib_pick: '-- Load Saved Profile --',
      wt_bar_title: 'Weight (Kg) & Rate (₹/Kg):',
      wt_save: 'Save Rate',
      cs_title: 'Cross-Section Measurement Guide (mm):'
    },
    bn: {
      deduct_toggle: 'প্রোফাইল ডিডাকশন ও ক্রস-সেকশন গাইড (এডিট করতে চাপুন)',
      icad_toggle: 'ইন্টারঅ্যাক্টিভ CAD এডিটর (খুলতে চাপুন)',
      lib_title: 'সেভ করা প্রোফাইল লাইব্রেরি:',
      lib_save: 'নতুন সেভ',
      lib_del: 'মুছুন',
      lib_pick: '-- সেভ করা প্রোফাইল লোড --',
      wt_bar_title: 'ওজন (Kg) ও রেট (₹/Kg):',
      wt_save: 'রেট সেভ',
      cs_title: 'ক্রস-সেকশন মাপার গাইড (mm):'
    },
    hi: {
      deduct_toggle: 'प्रोफाइल डिडक्शन व क्रॉस-सेक्शन गाइड (एडिट करें)',
      icad_toggle: 'इंटरैक्टिव CAD एडिटर (खोलने के लिए दबाएँ)',
      lib_title: 'सेव प्रोफाइल लाइब्रेरी:',
      lib_save: 'नया सेव',
      lib_del: 'हटाएँ',
      lib_pick: '-- सेव प्रोफाइल लोड करें --',
      wt_bar_title: 'वजन (Kg) और रेट (₹/Kg):',
      wt_save: 'रेट सेव',
      cs_title: 'क्रॉस-सेक्शन माप गाइड (mm):'
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function t149(k) {
    var l = getLang();
    return (V149_I18N[l] && V149_I18N[l][k]) || V149_I18N.en[k] || k;
  }

  // ==================== A. WEIGHT (Kg) & MATERIAL COST (₹) ENGINE ====================
  // Brand-neutral default weights: Aluminium = Kg per 12ft Bar; uPVC/GI = Kg per Meter
  var DEFAULT_ALU_BAR_KG = {
    'outer': 2.25, 'track': 2.35, '2-track': 2.35, '3-track': 3.10, '4-track': 3.85,
    'sash': 1.85, 'handle': 1.85, 'interlock': 1.95, 'mullion': 2.15, 'transom': 2.15,
    'z': 1.95, 'casement': 2.10, 'door': 2.65, 'bottom': 3.40, 'mid': 2.30,
    'partition': 2.20, 'tube': 2.20, 'clip': 0.85, 'beading': 0.85, 'subframe': 1.75
  };
  var DEFAULT_UPVC_KG_PER_M = {
    'outer': 1.25, 'sliding': 1.45, 'door frame': 1.55, 'door sash': 1.65,
    'z-sash': 1.20, 'glass sash': 1.15, 'mesh sash': 0.95, 'mullion': 1.35,
    'interlock': 0.75, 'glazing bead': 0.42, 'gi steel': 1.10
  };

  window.getWeightRateConfig = function () {
    try {
      var raw = localStorage.getItem(WEIGHT_CFG_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return {
        aluRateKg: parseFloat(obj.aluRateKg) || 320,
        upvcRateKg: parseFloat(obj.upvcRateKg) || 240,
        giRateKg: parseFloat(obj.giRateKg) || 95,
        customKgPerM: parseFloat(obj.customKgPerM) || 0
      };
    } catch (e) {
      return { aluRateKg: 320, upvcRateKg: 240, giRateKg: 95, customKgPerM: 0 };
    }
  };

  window.saveWeightRateConfig = function (cfg) {
    try {
      var cur = window.getWeightRateConfig();
      var merged = Object.assign({}, cur, cfg || {});
      localStorage.setItem(WEIGHT_CFG_KEY, JSON.stringify(merged));
    } catch (e) {}
  };

  function lookupAluBarKg(sectionName) {
    var s = String(sectionName || '').toLowerCase();
    var keys = Object.keys(DEFAULT_ALU_BAR_KG);
    for (var i = 0; i < keys.length; i++) {
      if (s.indexOf(keys[i]) !== -1) return DEFAULT_ALU_BAR_KG[keys[i]];
    }
    return 2.15;
  }

  function lookupUpvcKgPerM(sectionName) {
    var cfg = window.getWeightRateConfig();
    var s = String(sectionName || '').toLowerCase();
    if (s.indexOf('gi steel') !== -1) return DEFAULT_UPVC_KG_PER_M['gi steel'];
    if (cfg.customKgPerM > 0 && s.indexOf('bead') === -1 && s.indexOf('interlock') === -1) return cfg.customKgPerM;
    var keys = Object.keys(DEFAULT_UPVC_KG_PER_M);
    for (var i = 0; i < keys.length; i++) {
      if (s.indexOf(keys[i]) !== -1) return DEFAULT_UPVC_KG_PER_M[keys[i]];
    }
    return 1.25;
  }

  // Enhance Aluminium Material Summary (zero change to cutting lengths!)
  window.generateMaterialList = function (buckets) {
    var keys = Object.keys(buckets || {}).filter(function (k) { return Array.isArray(buckets[k]) && buckets[k].length > 0; });
    if (!keys.length) return '';
    var cfg = window.getWeightRateConfig();
    var lines = ['=== ALUMINIUM BAR (12ft), WEIGHT (Kg) & COST SUMMARY ==='];
    var grandFt = 0, grandBars = 0, grandKg = 0;

    keys.forEach(function (name) {
      var pcsIn = buckets[name];
      var totalIn = pcsIn.reduce(function (a, b) { return a + (parseFloat(b) || 0); }, 0);
      var totalFt = totalIn / 12.0;
      var bars12 = Math.ceil((totalFt * 1.05) / 12.0);
      var barKg = lookupAluBarKg(name);
      var secKg = totalFt * (barKg / 12.0);
      grandFt += totalFt;
      grandBars += bars12;
      grandKg += secKg;
      lines.push('> ' + name + ': ' + totalFt.toFixed(1) + ' ft | ~' + bars12 + ' Bars (12\') | ' + secKg.toFixed(2) + ' Kg');
    });

    var estCost = Math.round(grandKg * cfg.aluRateKg);
    lines.push('----------------------------------------');
    lines.push('TOTAL: ' + grandFt.toFixed(1) + ' ft | ' + grandBars + ' Bars (12\') | Weight: ' + grandKg.toFixed(2) + ' Kg | Est: Rs.' + estCost.toLocaleString('en-IN') + ' (@ Rs.' + cfg.aluRateKg + '/Kg)');
    return lines.join('\n');
  };

  // Enhance uPVC Material Summary with Weight (Kg) & Cost
  var _origUpvcMatSummary = window.generateUpvcMaterialSummary;
  window.generateUpvcMaterialSummary = function (buckets) {
    var baseTxt = _origUpvcMatSummary ? _origUpvcMatSummary(buckets) : '';
    if (!baseTxt) return '';
    var cfg = window.getWeightRateConfig();
    var keys = Object.keys(buckets || {}).filter(function (k) { return Array.isArray(buckets[k]) && buckets[k].length > 0; });
    var upvcKg = 0, giKg = 0, totalBars = 0;
    keys.forEach(function (name) {
      var pcsIn = buckets[name];
      var totalIn = pcsIn.reduce(function (a, b) { return a + (parseFloat(b) || 0); }, 0);
      var totalM = (totalIn * 25.4) / 1000.0;
      var isGI = name.indexOf('GI Steel') !== -1;
      var barM = isGI ? 6.0 : 5.95;
      totalBars += Math.ceil((totalM * 1.05) / barM);
      var kgPerM = lookupUpvcKgPerM(name);
      if (isGI) giKg += totalM * kgPerM;
      else upvcKg += totalM * kgPerM;
    });
    var estCost = Math.round((upvcKg * cfg.upvcRateKg) + (giKg * cfg.giRateKg));
    return baseTxt + '\n----------------------------------------\nTOTAL WEIGHT: uPVC ' + upvcKg.toFixed(2) + ' Kg + GI ' + giKg.toFixed(2) + ' Kg | ' + totalBars + ' Bars | Est: Rs.' + estCost.toLocaleString('en-IN');
  };

  // ==================== B. MULTIPLE CUSTOM PROFILE LIBRARY (BRAND-NEUTRAL) ====================
  var PROFILE_FIELD_MAP = {
    uc: ['uc_outer_b', 'uc_mullion_b', 'uc_overlap', 'uc_sash_face', 'uc_bead_h', 'uc_g_clear', 'uc_weld', 'uc_z_glass', 'uc_fix_glass', 'uc_gi_minus'],
    us: ['us_frame_f', 'us_sash_s', 'us_bead_h', 'us_g_clear', 'us_weld', 'us_h_engage', 'us_g_minus', 'us_gi_minus'],
    ud: ['ud_frame_b', 'ud_overlap', 'ud_sash_s', 'ud_bead_h', 'ud_g_clear', 'ud_weld', 'ud_g_minus', 'ud_gi_minus'],
    cc: ['cc_euro_outer_b', 'cc_euro_mullion_b', 'cc_euro_overlap', 'cc_euro_z_glass', 'cc_euro_fix_glass']
  };

  function loadProfileLibrary() {
    try {
      var raw = localStorage.getItem(LIB_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }

  function saveProfileLibrary(lib) {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(lib || {})); } catch (e) {}
  }

  window.saveToProfileLibrary = function (scope) {
    var nameInp = document.getElementById('sw_lib_name_' + scope);
    var name = (nameInp ? nameInp.value : '').trim();
    if (!name) {
      alert('Please enter a Profile Name (e.g. 60mm Heavy or 40mm Series).');
      return;
    }
    var fields = PROFILE_FIELD_MAP[scope] || [];
    var values = {};
    fields.forEach(function (fid) {
      var el = document.getElementById(fid);
      if (el) values[fid] = el.value;
    });
    var kgInp = document.getElementById('sw_lib_kgm_' + scope);
    var kgPerM = kgInp ? (parseFloat(kgInp.value) || 0) : 0;

    var lib = loadProfileLibrary();
    if (!Array.isArray(lib[scope])) lib[scope] = [];
    var idx = lib[scope].findIndex(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
    var rec = { name: name, values: values, kgPerM: kgPerM };
    if (idx !== -1) lib[scope][idx] = rec;
    else lib[scope].push(rec);

    saveProfileLibrary(lib);
    if (kgPerM > 0) window.saveWeightRateConfig({ customKgPerM: kgPerM });
    if (nameInp) nameInp.value = '';
    refreshProfileLibraryDropdown(scope);
    alert('Saved "' + name + '" to Profile Library!');
  };

  window.loadFromProfileLibrary = function (scope, name) {
    if (!name) return;
    var lib = loadProfileLibrary();
    var arr = Array.isArray(lib[scope]) ? lib[scope] : [];
    var rec = arr.find(function (x) { return x.name === name; });
    if (!rec) return;
    Object.keys(rec.values || {}).forEach(function (fid) {
      var el = document.getElementById(fid);
      if (el) el.value = rec.values[fid];
    });
    var kgInp = document.getElementById('sw_lib_kgm_' + scope);
    if (kgInp && rec.kgPerM > 0) kgInp.value = rec.kgPerM;
    if (rec.kgPerM > 0) window.saveWeightRateConfig({ customKgPerM: rec.kgPerM });
    if (typeof syncICadFromFormInputs === 'function') syncICadFromFormInputs(scope);
    alert('Loaded Profile: ' + rec.name);
  };

  window.deleteFromProfileLibrary = function (scope) {
    var sel = document.getElementById('sw_lib_sel_' + scope);
    var name = sel ? sel.value : '';
    if (!name) { alert('Select a saved profile first.'); return; }
    var lib = loadProfileLibrary();
    if (!Array.isArray(lib[scope])) return;
    lib[scope] = lib[scope].filter(function (x) { return x.name !== name; });
    saveProfileLibrary(lib);
    refreshProfileLibraryDropdown(scope);
    alert('Removed "' + name + '" from library.');
  };

  function refreshProfileLibraryDropdown(scope) {
    var sel = document.getElementById('sw_lib_sel_' + scope);
    if (!sel) return;
    var lib = loadProfileLibrary();
    var arr = Array.isArray(lib[scope]) ? lib[scope] : [];
    sel.innerHTML = '<option value="">' + t149('lib_pick') + '</option>' +
      arr.map(function (p) {
        return '<option value="' + p.name.replace(/"/g, '&quot;') + '">' + p.name.replace(/</g, '&lt;') + (p.kgPerM ? (' (' + p.kgPerM + ' Kg/m)') : '') + '</option>';
      }).join('');
  }

  // ==================== C. COMPACT CROSS-SECTION VISUAL DIAGRAM GUIDE (SVG) ====================
  function buildCrossSectionGuideSvg() {
    return '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:9px; padding:7px; margin-top:8px;">' +
      '<div style="font-size:0.68rem; font-weight:800; color:#334155; margin-bottom:4px;" data-v149-i18n="cs_title">' + t149('cs_title') + '</div>' +
      '<svg viewBox="0 0 320 96" style="width:100%; max-width:320px; height:auto; display:block; margin:0 auto; font-family:sans-serif;">' +
        '<!-- Outer Frame Box -->' +
        '<rect x="12" y="24" width="66" height="52" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" rx="2"/>' +
        '<rect x="78" y="34" width="12" height="14" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.2"/>' +
        '<line x1="12" y1="14" x2="78" y2="14" stroke="#1d4ed8" stroke-width="1.2"/>' +
        '<text x="45" y="11" font-size="8" font-weight="800" fill="#1d4ed8" text-anchor="middle">Outer B</text>' +
        '<text x="45" y="53" font-size="7.5" font-weight="800" fill="#0f172a" text-anchor="middle">FRAME</text>' +
        '<!-- Sash Face + Overlap -->' +
        '<rect x="66" y="36" width="84" height="44" fill="#dbeafe" stroke="#0369a1" stroke-width="1.4" rx="2"/>' +
        '<line x1="66" y1="88" x2="150" y2="88" stroke="#0369a1" stroke-width="1.2"/>' +
        '<text x="108" y="95" font-size="7.5" font-weight="800" fill="#0369a1" text-anchor="middle">Sash Face</text>' +
        '<line x1="66" y1="29" x2="78" y2="29" stroke="#dc2626" stroke-width="1.4"/>' +
        '<text x="72" y="25" font-size="6.8" font-weight="800" fill="#dc2626" text-anchor="middle">Overlap</text>' +
        '<!-- Glazing Bead + Glass -->' +
        '<rect x="150" y="42" width="22" height="24" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>' +
        '<line x1="150" y1="34" x2="172" y2="34" stroke="#b45309" stroke-width="1.2"/>' +
        '<text x="161" y="31" font-size="6.8" font-weight="800" fill="#b45309" text-anchor="middle">Bead H</text>' +
        '<rect x="156" y="16" width="8" height="26" fill="#bae6fd" stroke="#0284c7" stroke-width="1"/>' +
        '<text x="160" y="12" font-size="6.8" font-weight="800" fill="#0284c7" text-anchor="middle">Glass</text>' +
        '<!-- Mullion B (H2) -->' +
        '<rect x="214" y="24" width="90" height="52" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.4" rx="2"/>' +
        '<rect x="234" y="14" width="50" height="10" fill="#cbd5e1" stroke="#0f172a" stroke-width="1"/>' +
        '<line x1="234" y1="85" x2="284" y2="85" stroke="#0f766e" stroke-width="1.3"/>' +
        '<text x="259" y="94" font-size="7.5" font-weight="800" fill="#0f766e" text-anchor="middle">Mullion B (H2)</text>' +
        '<text x="259" y="53" font-size="7.5" font-weight="800" fill="#0f172a" text-anchor="middle">MULLION / T</text>' +
      '</svg></div>';
  }

  function injectLibraryAndCrossSectionIntoDeductionBox(box, scope) {
    if (!box || box.dataset.swLibInjected) return;
    box.dataset.swLibInjected = '1';
    var cfg = window.getWeightRateConfig();

    var wrap = document.createElement('div');
    wrap.id = 'sw_lib_bar_' + scope;
    wrap.style.cssText = 'margin-top:8px; border-top:1px dashed #cbd5e1; padding-top:8px;';
    wrap.innerHTML =
      '<div style="font-size:0.7rem; font-weight:800; color:#0f172a; margin-bottom:4px;" data-v149-i18n="lib_title">' + t149('lib_title') + '</div>' +
      '<div style="display:grid; grid-template-columns:1fr auto; gap:5px; margin-bottom:6px;">' +
        '<select id="sw_lib_sel_' + scope + '" onchange="loadFromProfileLibrary(\'' + scope + '\', this.value)" style="padding:6px; border:1px solid #cbd5e1; border-radius:7px; font-size:0.74rem; font-weight:700;"></select>' +
        '<button type="button" onclick="deleteFromProfileLibrary(\'' + scope + '\')" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; border-radius:7px; padding:6px 10px; font-size:0.7rem; font-weight:800; cursor:pointer;" data-v149-i18n="lib_del">' + t149('lib_del') + '</button>' +
      '</div>' +
      '<div style="display:grid; grid-template-columns:1fr 72px auto; gap:5px; margin-bottom:6px;">' +
        '<input type="text" id="sw_lib_name_' + scope + '" placeholder="Name (e.g. 60mm Heavy)" style="padding:6px; border:1px solid #cbd5e1; border-radius:7px; font-size:0.74rem; font-weight:700;">' +
        '<input type="number" step="0.01" id="sw_lib_kgm_' + scope + '" placeholder="Kg/m" value="' + (cfg.customKgPerM || '') + '" style="padding:6px 4px; border:1px solid #cbd5e1; border-radius:7px; font-size:0.74rem; font-weight:700; text-align:center;">' +
        '<button type="button" onclick="saveToProfileLibrary(\'' + scope + '\')" style="background:#0f172a; color:#fff; border:none; border-radius:7px; padding:6px 10px; font-size:0.7rem; font-weight:800; cursor:pointer;" data-v149-i18n="lib_save">' + t149('lib_save') + '</button>' +
      '</div>' +
      buildCrossSectionGuideSvg();

    box.appendChild(wrap);
    refreshProfileLibraryDropdown(scope);
  }

  // ==================== D. 3-LANGUAGE TOGGLE BUTTONS + COLLAPSIBLE INTERACTIVE CAD ON CASEMENT ====================
  function setupCollapsibleInteractiveCad() {
    var icad = document.getElementById('cc_icad_wrap');
    if (icad) icad.style.display = 'block';
    return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sw-deduct-toggle';
    btn.innerHTML = '<span><i class="fa-solid fa-drafting-compass" style="color:#1d4ed8; margin-right:6px;"></i><span data-v149-i18n="icad_toggle">' + t149('icad_toggle') + '</span></span><i class="fa-solid fa-chevron-down"></i>';
    icad.style.display = 'block';
    btn.onclick = function () {
      var isOpen = icad.style.display !== 'none';
      icad.style.display = isOpen ? 'none' : 'block';
      var ico = btn.querySelector('.fa-chevron-down, .fa-chevron-up');
      if (ico) ico.className = isOpen ? 'fa-solid fa-chevron-down' : 'fa-solid fa-chevron-up';
      if (!isOpen && typeof syncICadFromFormInputs === 'function') syncICadFromFormInputs('cc');
    };
    if (icad.parentNode) icad.parentNode.insertBefore(btn, icad);
  }

  function enhanceDeductionTogglesAndInjectLibraries() {
    // 1. Update existing v148 deduction toggle buttons to 3-lang span
    document.querySelectorAll('.sw-deduct-toggle').forEach(function (btn) {
      if (btn.textContent.indexOf('Profile Deductions') !== -1 && !btn.querySelector('[data-v149-i18n]')) {
        btn.innerHTML = '<span><i class="fa-solid fa-sliders" style="color:#1d4ed8; margin-right:6px;"></i><span data-v149-i18n="deduct_toggle">' + t149('deduct_toggle') + '</span></span><i class="fa-solid fa-chevron-down"></i>';
      }
    });

    // 2. Inject Profile Library + Cross-Section Guide into uPVC Casement, Sliding, Door & Euro Casement
    var scopeAnchors = [
      { id: 'uc_outer_b', scope: 'uc' },
      { id: 'us_frame_f', scope: 'us' },
      { id: 'ud_frame_b', scope: 'ud' },
      { id: 'cc_euro_outer_b', scope: 'cc' }
    ];
    scopeAnchors.forEach(function (item) {
      var inp = document.getElementById(item.id);
      if (!inp) return;
      var box = inp.closest('div[style*="border-radius"]');
      if (box && box.parentNode && box.parentNode.closest('div[style*="border-radius"]')) {
        box = box.parentNode.closest('div[style*="border-radius"]');
      }
      if (box) injectLibraryAndCrossSectionIntoDeductionBox(box, item.scope);
    });
  }

  window.applyV149I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      document.querySelectorAll('[data-v149-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-v149-i18n');
        if (!k) return;
        var next = t149(k);
        if (el.textContent !== next) el.textContent = next;
      });
      ['uc', 'us', 'ud', 'cc'].forEach(function (sc) {
        var sel = document.getElementById('sw_lib_sel_' + sc);
        if (sel && sel.options.length > 0 && sel.options[0].value === '') {
          if (sel.options[0].textContent !== t149('lib_pick')) sel.options[0].textContent = t149('lib_pick');
        }
      });
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      window.applyV149I18n();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () {
      setupCollapsibleInteractiveCad();
      enhanceDeductionTogglesAndInjectLibraries();
      window.applyV149I18n();
    }, 120);
  });
})();



