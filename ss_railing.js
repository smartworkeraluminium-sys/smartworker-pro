// =========================================================================
// SMART WORKER PRO v172 - MODULE 5: ss_railing.js
// SS & Glass Railing Studio, Pipe Fish-Mouth Template & 20ft Pipe Weight Calculator
// =========================================================================

// ==================== v156: SS & GLASS RAILING STUDIO + PIPE-TO-PIPE BRANCH UNROLLED TEMPLATE (FISH-MOUTH h1..hn) ====================
(function () {
  var SS_I18N = {
    en: {
      home_title: 'SS & Glass Railing Studio',
      home_sub: 'Balcony & Staircase • 7 Styles • 20ft Pipe Opt • Pipe Branch Fish-Mouth PDF',
      scr_title: 'SS & Glass Railing Studio',
      lbl_struct: 'Structure / Location', lbl_style: 'Design Style (7 Types)',
      lbl_master: 'Master Pillar', lbl_top: 'Top Handrail', lbl_sub: 'Sub-Pillar',
      lbl_filler: 'Filler Pipe', lbl_grade: 'SS Grade / Gauge', lbl_lines: 'Lines / Glass',
      lbl_stair_mode: 'Staircase Geometry Input:', lbl_steps: 'Steps',
      lbl_spiral_bend: 'Curved Bending Allowance (+):', lbl_rate: 'Rate / Rft (₹)', lbl_loc: 'Location / Floor',
      btn_calc: '+ CALCULATE RAILING', btn_clear: 'CLEAR', btn_quote: 'SEND TO QUOTE',
      btn_cut_pdf: 'CUT / MAT PDF', btn_hw_pdf: 'HARDWARE PDF',
      br_title: 'Pipe Branch Cutting / Wrap-Around Template (Fish-Mouth h1..hn)',
      br_use_ang: 'Use Stair Slope α',
      br_pdf: 'Download 1:1 Wrap-Around PDF Template (A4)',
      lbl_rate_kg: 'Rate / Kg (₹)',
      wt_title: 'SS Pipe Weight & Rate Calculator (20 ft Chart — Railing / Gate / Grill)',
      wt_shape: 'Pipe Shape', wt_size: 'Pipe Size', wt_gauge: 'Gauge',
      wt_qty: 'Quantity', wt_mode: 'Unit Mode', wt_rate: 'Rate (₹/kg)',
      wt_add: '+ Add Pipe to Estimate', wt_clear: 'Clear List',
      wt_send_q: 'Send Pipe List to Pro Quotation'
    },
    bn: {
      home_title: 'SS ও গ্লাস রেলিং স্টুডিও',
      home_sub: 'বারান্দা ও সিঁড়ি • ৭ স্টাইল • 20ft পাইপ অপ্টিমাইজার • পাইপ ব্রাঞ্চ PDF',
      scr_title: 'SS ও গ্লাস রেলিং স্টুডিও',
      lbl_struct: 'লোকেশন / ধরন', lbl_style: 'ডিজাইন স্টাইল (৭ রকম)',
      lbl_master: 'মাস্টার পিলার', lbl_top: 'টপ হ্যান্ডরেল', lbl_sub: 'সাব-পিলার',
      lbl_filler: 'ফিলার পাইপ', lbl_grade: 'SS গ্রেড / গেজ', lbl_lines: 'লাইন / গ্লাস',
      lbl_stair_mode: 'সিঁড়ির মাপের ধরন:', lbl_steps: 'ধাপ (Steps)',
      lbl_spiral_bend: 'কার্ভ বেন্ডিং অ্যালাউন্স (+):', lbl_rate: 'রেট / Rft (₹)', lbl_loc: 'লোকেশন / তলা',
      btn_calc: '+ রেলিং হিসাব করুন', btn_clear: 'ক্লিয়ার', btn_quote: 'কোটেশনে পাঠান',
      btn_cut_pdf: 'কাটিং / মাল PDF', btn_hw_pdf: 'হার্ডওয়্যার PDF',
      br_title: 'পাইপ ব্রাঞ্চ কাটিং / র‍্যাপ-অ্যারাউন্ড টেমপ্লেট (Fish-Mouth h1..hn)',
      br_use_ang: 'সিঁড়ির অ্যাঙ্গেল α নিন',
      br_pdf: '1:1 র‍্যাপ-অ্যারাউন্ড PDF টেমপ্লেট ডাউনলোড (A4)',
      lbl_rate_kg: 'রেট / কেজি (₹)',
      wt_title: 'SS পাইপ ওজন ও রেট ক্যালকুলেটর (20 ft চার্ট — রেলিং / গেট / গ্রিল)',
      wt_shape: 'পাইপের ধরন', wt_size: 'পাইপ সাইজ', wt_gauge: 'গেজ (Gauge)',
      wt_qty: 'পরিমাণ', wt_mode: 'ইউনিট মোড', wt_rate: 'রেট (₹/kg)',
      wt_add: '+ পাইপ লিস্টে যোগ করুন', wt_clear: 'লিস্ট মুছুন',
      wt_send_q: 'পাইপ লিস্ট কোটেশনে পাঠান'
    },
    hi: {
      home_title: 'SS और ग्लास रेलिंग स्टूडियो',
      home_sub: 'बालकनी व सीढ़ी • 7 स्टाइल • 20ft पाइप ऑप्ट • पाइप ब्रांच PDF',
      scr_title: 'SS और ग्लास रेलिंग स्टूडियो',
      lbl_struct: 'संरचना / लोकेशन', lbl_style: 'डिज़ाइन स्टाइल (7 प्रकार)',
      lbl_master: 'मास्टर पिलर', lbl_top: 'टॉप हैंडरेल', lbl_sub: 'सब-पिलर',
      lbl_filler: 'फिलर पाइप', lbl_grade: 'SS ग्रेड / गेज', lbl_lines: 'लाइन / ग्लास',
      lbl_stair_mode: 'सीढ़ी माप का तरीका:', lbl_steps: 'स्टेप्स',
      lbl_spiral_bend: 'कर्व बेंडिंग अलाउंस (+):', lbl_rate: 'रेट / Rft (₹)', lbl_loc: 'लोकेशन / फ्लोर',
      btn_calc: '+ रेलिंग कैलकुलेट करें', btn_clear: 'क्लियर', btn_quote: 'कोटेशन में भेजें',
      btn_cut_pdf: 'कटिंग / माल PDF', btn_hw_pdf: 'हार्डवेयर PDF',
      br_title: 'पाइप ब्रांच कटिंग / रैप-अराउंड टेम्पलेट (Fish-Mouth h1..hn)',
      br_use_ang: 'सीढ़ी कोण α लें',
      br_pdf: '1:1 रैप-अराउंड PDF टेम्पलेट डाउनलोड (A4)',
      lbl_rate_kg: 'रेट / किग्रा (₹)',
      wt_title: 'SS पाइप वजन व रेट कैलकुलेटर (20 ft चार्ट — रेलिंग / गेट / ग्रिल)',
      wt_shape: 'पाइप आकार', wt_size: 'पाइप साइज़', wt_gauge: 'गेज (Gauge)',
      wt_qty: 'मात्रा', wt_mode: 'यूनिट मोड', wt_rate: 'रेट (₹/kg)',
      wt_add: '+ पाइप लिस्ट में जोड़ें', wt_clear: 'लिस्ट हटाएँ',
      wt_send_q: 'पाइप लिस्ट कोटेशन में भेजें'
    }
  };

  function getSsLang() {
    try { var s = localStorage.getItem('sw_lang'); return (s === 'bn' || s === 'hi') ? s : 'en'; } catch (e) { return 'en'; }
  }
  function tSs(k) {
    var l = getSsLang();
    return (SS_I18N[l] && SS_I18N[l][k]) || SS_I18N.en[k] || k;
  }
  function applySsLocale() {
    document.querySelectorAll('[data-ss-i18n]').forEach(function (el) {
      el.textContent = tSs(el.getAttribute('data-ss-i18n'));
    });
  }

  function ssRoundRect(ctx, x, y, w, h, r) {
    var rad = Math.max(0, Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  // Exact Indian Standard 20-ft (6.0 m) SS Pipe Weight Chart in kg per length (Round, Square & Rectangle, 14G-24G)
  var SS_PIPE_WEIGHT_20FT = {
    R: {
      '3/8':  { label: '3/8" (3 Soot) Round',  w: { '18G': 1.5, '20G': 1.2, '22G': 1.1, '24G': 0.8 } },
      '1/2':  { label: '1/2" Round',           w: { '16G': 2.5, '18G': 2.1, '20G': 1.7, '22G': 1.4, '24G': 1.1 } },
      '5/8':  { label: '5/8" (5 Soot) Round',  w: { '16G': 3.3, '18G': 2.7, '20G': 2.1, '22G': 1.8, '24G': 1.4 } },
      '3/4':  { label: '3/4" (6 Soot) Round',  w: { '14G': 5.2, '16G': 4.0, '18G': 3.2, '20G': 2.6, '22G': 2.2, '24G': 1.7 } },
      '7/8':  { label: '7/8" (7 Soot) Round',  w: { '16G': 4.7, '18G': 3.8, '20G': 3.1, '22G': 2.6, '24G': 2.0 } },
      '1':    { label: '1" Round',             w: { '14G': 7.1, '16G': 5.4, '18G': 4.4, '20G': 3.5, '22G': 3.0, '24G': 2.2 } },
      '1.25': { label: '1.25" Round',          w: { '14G': 9.0, '16G': 6.9, '18G': 5.5, '20G': 4.4, '22G': 3.7 } },
      '1.5':  { label: '1.5" Round',           w: { '14G': 10.9, '16G': 8.3, '18G': 6.7, '20G': 5.3, '22G': 4.5 } },
      '2':    { label: '2" Round',             w: { '14G': 14.8, '16G': 11.2, '18G': 9.0, '20G': 7.2, '22G': 6.0 } },
      '2.5':  { label: '2.5" Round',           w: { '14G': 18.6, '16G': 14.1, '18G': 11.3, '20G': 9.0, '22G': 7.6 } },
      '3':    { label: '3" Round',             w: { '14G': 22.4, '16G': 16.9, '18G': 13.6, '20G': 10.8, '22G': 9.1 } },
      '4':    { label: '4" Round',             w: { '14G': 30.1, '16G': 22.7, '18G': 18.2 } }
    },
    S: {
      '10x10': { label: '10×10 mm (3/8") Sq',  w: { '18G': 2.1, '20G': 1.7, '22G': 1.4 } },
      '12x12': { label: '12×12 mm (1/2") Sq',  w: { '16G': 3.3, '18G': 2.7, '20G': 2.1, '22G': 1.8 } },
      '20x20': { label: '20×20 mm (3/4") Sq',  w: { '14G': 7.1, '16G': 5.4, '18G': 4.4, '20G': 3.5, '22G': 3.0 } },
      '25x25': { label: '25×25 mm (1") Sq',    w: { '14G': 9.0, '16G': 6.9, '18G': 5.5, '20G': 4.4, '22G': 3.7 } },
      '30x30': { label: '30×30 mm (1.25") Sq', w: { '14G': 10.9, '16G': 8.3, '18G': 6.7, '20G': 5.3, '22G': 4.5 } },
      '40x40': { label: '40×40 mm (1.5") Sq',  w: { '14G': 14.8, '16G': 11.2, '18G': 9.0, '20G': 7.2, '22G': 6.0 } },
      '50x50': { label: '50×50 mm (2") Sq',    w: { '14G': 18.6, '16G': 14.1, '18G': 11.3, '20G': 9.0, '22G': 7.6 } },
      '60x60': { label: '60×60 mm (2.5") Sq',  w: { '14G': 22.4, '16G': 16.9, '18G': 13.6, '20G': 10.8 } },
      '80x80': { label: '80×80 mm (3") Sq',    w: { '14G': 30.1, '16G': 22.7, '18G': 18.2 } }
    },
    REC: {
      '10x30':  { label: '10×30 mm (3/8"×1.25") Rec', w: { '16G': 5.4, '18G': 4.4, '20G': 3.5, '22G': 3.0 } },
      '10x40':  { label: '10×40 mm (3/8"×1.5") Rec',  w: { '16G': 6.9, '18G': 5.5, '20G': 4.4, '22G': 3.7 } },
      '10x50':  { label: '10×50 mm (3/8"×2") Rec',    w: { '16G': 8.3, '18G': 6.7, '20G': 5.3, '22G': 4.5 } },
      '25x12':  { label: '25×12 mm (1"×1/2") Rec',    w: { '16G': 5.4, '18G': 4.4, '20G': 3.5, '22G': 3.0 } },
      '40x20':  { label: '40×20 mm (1.5"×3/4") Rec',  w: { '14G': 10.9, '16G': 8.3, '18G': 6.7, '20G': 5.3, '22G': 4.5 } },
      '50x25':  { label: '50×25 mm (2"×1") Rec',      w: { '14G': 13.8, '16G': 10.5, '18G': 8.4, '20G': 6.7, '22G': 5.7 } },
      '75x25':  { label: '75×25 mm (3"×1") Rec',      w: { '14G': 18.6, '16G': 14.1, '18G': 11.3, '20G': 9.0, '22G': 7.6 } },
      '60x40':  { label: '60×40 mm (2.5"×1.5") Rec',  w: { '14G': 18.6, '16G': 14.1, '18G': 11.3, '20G': 9.0, '22G': 7.6 } },
      '65x35':  { label: '65×35 mm (2.5"×1.25") Rec', w: { '14G': 18.6, '16G': 14.1, '18G': 11.3, '20G': 9.0, '22G': 7.6 } },
      '80x40':  { label: '80×40 mm (3"×1.5") Rec',    w: { '14G': 22.4, '16G': 16.9, '18G': 13.6, '20G': 10.8 } },
      '110x50': { label: '110×50 mm (4"×2") Rec',     w: { '14G': 30.1, '16G': 22.7, '18G': 18.2 } }
    }
  };
  window.SS_PIPE_WEIGHT_20FT = SS_PIPE_WEIGHT_20FT;

  function lookupSsPipeSpec(pipeKey, gauge) {
    var parts = String(pipeKey || 'R|2').split('|');
    var sh = parts[0], sz = parts[1] || '2';
    var rec = (SS_PIPE_WEIGHT_20FT[sh] && SS_PIPE_WEIGHT_20FT[sh][sz]) || SS_PIPE_WEIGHT_20FT.R['2'];
    var wMap = rec.w;
    var usedGauge = gauge;
    var kg20 = wMap[gauge];
    if (kg20 === undefined) {
      var order = ['14G', '16G', '18G', '20G', '22G', '24G'];
      var targetIdx = order.indexOf(gauge);
      var best = null, bestDist = 99;
      Object.keys(wMap).forEach(function (gk) {
        var dist = Math.abs(order.indexOf(gk) - (targetIdx >= 0 ? targetIdx : 1));
        if (dist < bestDist) { bestDist = dist; best = gk; }
      });
      usedGauge = best || Object.keys(wMap)[0];
      kg20 = wMap[usedGauge];
    }
    return { label: rec.label, gauge: usedGauge, kg20: kg20 };
  }

  function isSsMm() {
    var el = document.getElementById('ss_unit');
    return el && el.value === 'mm';
  }
  function fmtSsLen(inches) {
    var v = Math.max(0, inches);
    if (isSsMm()) return Math.round(v * 25.4) + ' mm';
    var e = Math.round(v * 8), w = Math.floor(e / 8), r = e % 8;
    if (r === 0) return w + '"';
    var gcd = function (a, b) { return b ? gcd(b, a % b) : a; };
    var g = gcd(r, 8);
    return w + ' ' + (r / g) + '/' + (8 / g) + '"';
  }
  function fmtSsBranchVal(val) {
    return isSsMm() ? (val.toFixed(1) + ' mm') : (val.toFixed(2) + '"');
  }

  function getSsGeometry() {
    var mm = isSsMm();
    var struct = document.getElementById('ss_struct')?.value || 'BALCONY';
    var style = document.getElementById('ss_style')?.value || 'PIPE_HORIZ';
    var hRaw = parseFloat(document.getElementById('ss_h')?.value) || (mm ? 900 : 36);
    var spRaw = parseFloat(document.getElementById('ss_spacing')?.value) || (mm ? 900 : 36);
    var railHIn = mm ? (hRaw / 25.4) : hRaw;
    var spacingIn = Math.max(18, mm ? (spRaw / 25.4) : spRaw);
    var slopeDeg = 0, runIn = 0, riseIn = 0, slopeLenIn = 0, landingIn = 0, bendAllowIn = 0, steps = 0;

    if (struct === 'BALCONY') {
      var lenRaw = parseFloat(document.getElementById('ss_len')?.value) || (mm ? 4500 : 15);
      runIn = mm ? (lenRaw / 25.4) : (lenRaw * 12);
      slopeLenIn = runIn;
    } else {
      var sMode = document.getElementById('ss_stair_mode')?.value || 'STEPS';
      if (sMode === 'STEPS') {
        var riserRaw = parseFloat(document.getElementById('ss_riser')?.value) || (mm ? 165 : 6.5);
        var treadRaw = parseFloat(document.getElementById('ss_tread')?.value) || (mm ? 250 : 10);
        steps = Math.max(2, parseInt(document.getElementById('ss_steps')?.value, 10) || 16);
        var landRaw = parseFloat(document.getElementById('ss_landing')?.value) || (mm ? 900 : 36);
        riseIn = (mm ? riserRaw / 25.4 : riserRaw) * steps;
        runIn = (mm ? treadRaw / 25.4 : treadRaw) * steps;
        landingIn = mm ? (landRaw / 25.4) : landRaw;
      } else {
        var trRaw = parseFloat(document.getElementById('ss_tot_rise')?.value) || (mm ? 2640 : 104);
        var tnRaw = parseFloat(document.getElementById('ss_tot_run')?.value) || (mm ? 4060 : 160);
        var land2Raw = parseFloat(document.getElementById('ss_landing2')?.value) || (mm ? 900 : 36);
        riseIn = mm ? (trRaw / 25.4) : trRaw;
        runIn = mm ? (tnRaw / 25.4) : tnRaw;
        landingIn = mm ? (land2Raw / 25.4) : land2Raw;
      }
      slopeDeg = Math.atan2(riseIn, Math.max(1, runIn)) * 180 / Math.PI;
      slopeLenIn = Math.hypot(runIn, riseIn);
      if (struct === 'STAIR_SPIRAL') {
        var bRaw = parseFloat(document.getElementById('ss_bend_allow')?.value) || (mm ? 300 : 12);
        bendAllowIn = mm ? (bRaw / 25.4) : bRaw;
      }
    }
    var totalLenIn = slopeLenIn + (struct === 'STAIR_L' || struct === 'STAIR_U' ? landingIn : 0) + bendAllowIn;
    var totalRft = totalLenIn / 12;
    return {
      struct: struct, style: style, railHIn: railHIn, spacingIn: spacingIn,
      slopeDeg: slopeDeg, riseIn: riseIn, runIn: runIn, slopeLenIn: slopeLenIn,
      landingIn: landingIn, bendAllowIn: bendAllowIn, totalLenIn: totalLenIn, totalRft: totalRft
    };
  }

  // 20 ft (240 in) 1D First-Fit Decreasing Pipe Optimizer
  function optimize20FtPipes(pieceListIn) {
    var stock = 240; // 20 ft = 240 inches
    var pieces = [];
    pieceListIn.forEach(function (len) {
      var rem = len;
      while (rem > stock) { pieces.push(stock); rem -= stock; }
      if (rem > 0.5) pieces.push(rem);
    });
    pieces.sort(function (a, b) { return b - a; });
    var bins = [];
    pieces.forEach(function (p) {
      var placed = false;
      for (var i = 0; i < bins.length; i++) {
        if (bins[i].rem >= p + 0.125) { bins[i].cuts.push(p); bins[i].rem -= (p + 0.125); placed = true; break; }
      }
      if (!placed) bins.push({ cuts: [p], rem: Math.max(0, stock - p) });
    });
    var totalUsed = pieces.reduce(function (a, b) { return a + b; }, 0);
    var totalStock = bins.length * stock;
    var wastePct = totalStock > 0 ? (((totalStock - totalUsed) / totalStock) * 100) : 0;
    return { bars20ft: bins.length, totalFt: totalUsed / 12, wastePct: wastePct, bins: bins };
  }

  // 2D Railing Preview Canvas (Balcony + Staircase + All 7 Styles)
  function renderSsPreviewCanvas() {
    var c = document.getElementById('ss_preview_canvas');
    if (!c) return;
    var r = c.parentElement.getBoundingClientRect();
    if (r.width < 30) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    var ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cw = r.width, ch = r.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);

    var g = getSsGeometry();
    var isStair = g.struct !== 'BALCONY';
    var isGold = g.style === 'DESIGNER_PVD';
    var pipeFill = isGold ? '#d97706' : '#94a3b8';
    var pipeStroke = isGold ? '#78350f' : '#334155';
    var linesVal = document.getElementById('ss_lines_glass')?.value || '4';
    var pipeLines = parseInt(linesVal, 10) || 4;

    var x1 = 36, x2 = cw - 36;
    var yBot1 = isStair ? (ch - 32) : (ch - 36);
    var yBot2 = isStair ? 86 : (ch - 36);
    var hPx = isStair ? 64 : 112;

    // Floor / Stair Steps
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2;
    if (!isStair) {
      ctx.fillRect(x1 - 16, yBot1, (x2 - x1) + 32, 16);
      ctx.strokeRect(x1 - 16, yBot1, (x2 - x1) + 32, 16);
    } else {
      var nSt = 7, dx = (x2 - x1) / nSt, dy = (yBot1 - yBot2) / nSt;
      ctx.beginPath(); ctx.moveTo(x1 - 14, yBot1 + 12); ctx.lineTo(x1, yBot1 + 12);
      for (var s = 0; s < nSt; s++) {
        ctx.lineTo(x1 + s * dx, yBot1 - s * dy);
        ctx.lineTo(x1 + (s + 1) * dx, yBot1 - s * dy);
      }
      ctx.lineTo(x2 + 16, yBot2); ctx.lineTo(x2 + 16, yBot1 + 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    function yAt(t) { return yBot1 + (yBot2 - yBot1) * t; }

    // Glass / Pipe Infill according to Style
    if (g.style === 'PILLAR_GLASS' || g.style === 'FRAMELESS' || g.style === 'PIPE_GLASS') {
      var gTopOff = g.style === 'PIPE_GLASS' ? (hPx * 0.45) : (hPx * 0.85);
      var gBotOff = hPx * 0.12;
      ctx.fillStyle = 'rgba(125, 211, 252, 0.45)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x1 + 10, yAt(0) - gBotOff);
      ctx.lineTo(x2 - 10, yAt(1) - gBotOff);
      ctx.lineTo(x2 - 10, yAt(1) - gTopOff);
      ctx.lineTo(x1 + 10, yAt(0) - gTopOff);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (g.style === 'PIPE_HORIZ' || g.style === 'PIPE_GLASS' || g.style === 'DESIGNER_PVD') {
      var cnt = g.style === 'PIPE_GLASS' ? 2 : pipeLines;
      ctx.strokeStyle = pipeStroke; ctx.lineWidth = 2.4;
      for (var l = 1; l <= cnt; l++) {
        var frac = g.style === 'PIPE_GLASS' ? (0.55 + l * 0.16) : (l / (cnt + 1));
        ctx.beginPath();
        ctx.moveTo(x1, yAt(0) - hPx * frac);
        ctx.lineTo(x2, yAt(1) - hPx * frac);
        ctx.stroke();
      }
    }
    if (g.style === 'PIPE_VERT') {
      ctx.strokeStyle = pipeStroke; ctx.lineWidth = 1.8;
      for (var v = 1; v < 14; v++) {
        var tv = v / 14, vx = x1 + (x2 - x1) * tv;
        ctx.beginPath(); ctx.moveTo(vx, yAt(tv) - 8); ctx.lineTo(vx, yAt(tv) - hPx + 4); ctx.stroke();
      }
    }

    // Master & Sub Pillars (unless Wall Handrail or Frameless)
    if (g.style !== 'WALL_HANDRAIL' && g.style !== 'FRAMELESS') {
      var bays = Math.max(2, Math.min(6, Math.round(g.totalLenIn / g.spacingIn)));
      for (var p = 0; p <= bays; p++) {
        var tp = p / bays, px = x1 + (x2 - x1) * tp, py = yAt(tp);
        var isMaster = (p === 0 || p === bays);
        var pw = isMaster ? 8 : 5;
        ctx.fillStyle = pipeFill; ctx.strokeStyle = pipeStroke; ctx.lineWidth = 1;
        ctx.fillRect(px - pw / 2, py - hPx, pw, hPx);
        ctx.strokeRect(px - pw / 2, py - hPx, pw, hPx);
        // Base flange cap
        ctx.fillStyle = '#475569';
        ctx.fillRect(px - pw, py - 4, pw * 2, 4);
      }
    } else if (g.style === 'FRAMELESS') {
      // SS Side Studs / Spigots
      for (var stIdx = 1; stIdx <= 5; stIdx++) {
        var ts = stIdx / 6, sx = x1 + (x2 - x1) * ts, sy = yAt(ts) - 10;
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Top Handrail
    ctx.strokeStyle = pipeStroke; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1 - 4, yAt(0) - hPx); ctx.lineTo(x2 + 4, yAt(1) - hPx); ctx.stroke();
    ctx.strokeStyle = isGold ? '#fde68a' : '#e2e8f0'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x1 - 4, yAt(0) - hPx); ctx.lineTo(x2 + 4, yAt(1) - hPx); ctx.stroke();

    // Dimension & Angle Badges
    ctx.fillStyle = '#0f172a'; ctx.font = '800 10px Inter,sans-serif'; ctx.textAlign = 'left';
    var badgeTxt = isStair
      ? ('Slope θ: ' + g.slopeDeg.toFixed(1) + '° | Miter: ' + (g.slopeDeg / 2).toFixed(1) + '° | Total: ' + g.totalRft.toFixed(1) + ' Rft')
      : ('Balcony: ' + g.totalRft.toFixed(1) + ' Rft | Height: ' + fmtSsLen(g.railHIn));
    ctx.fillStyle = '#eff6ff'; ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1;
    ssRoundRect(ctx, 8, 8, Math.min(cw - 16, ctx.measureText(badgeTxt).width + 16), 20, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e3a8a'; ctx.fillText(badgeTxt, 16, 21.5);
  }

  // ==================== PIPE-TO-PIPE BRANCH UNROLLED TEMPLATE (EXACT CYLINDER INTERSECTION) ====================
  function computeBranchPattern() {
    var L1 = Math.max(1, parseFloat(document.getElementById('ss_br_l1')?.value) || 12);
    var D = Math.max(0.5, parseFloat(document.getElementById('ss_br_D')?.value) || 3);
    var d = Math.max(0.25, parseFloat(document.getElementById('ss_br_d')?.value) || 2);
    if (d > D) d = D;
    var alpha = Math.min(90, Math.max(15, parseFloat(document.getElementById('ss_br_ang')?.value) || 33));
    var n = parseInt(document.getElementById('ss_br_n')?.value, 10) || 12;

    var R = D / 2, r = d / 2, aRad = alpha * Math.PI / 180;
    var circ = Math.PI * d;
    var divL = circ / n;
    var ys = [];
    for (var k = 0; k <= n; k++) {
      var phi = (2 * Math.PI * k) / n;
      var y = (r * Math.cos(phi)) / Math.tan(aRad) + Math.sqrt(Math.max(0, R * R - Math.pow(r * Math.sin(phi), 2))) / Math.sin(aRad);
      ys.push(y);
    }
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var hs = ys.map(function (y) { return Math.max(0.1, L1 - (y - minY)); });
    var maxNotch = maxY - minY;
    return { L1: L1, D: D, d: d, alpha: alpha, n: n, circ: circ, divL: divL, hs: hs, maxNotch: maxNotch };
  }

  window.ssRenderBranchModule = function () {
    var p = computeBranchPattern();
    var uLbl = isSsMm() ? 'mm' : 'in';
    var l1L = document.getElementById('ss_br_l1_lbl'), dML = document.getElementById('ss_br_D_lbl'), dBL = document.getElementById('ss_br_d_lbl');
    if (l1L) l1L.textContent = 'L1 (' + uLbl + ')';
    if (dML) dML.textContent = 'D Main (' + uLbl + ')';
    if (dBL) dBL.textContent = 'd Br (' + uLbl + ')';

    // Diagram 1: Side Elevation (Pipe B diameter D + Pipe A diameter d at angle alpha)
    var c1 = document.getElementById('ss_br_elev_canvas');
    if (c1) {
      var r1 = c1.parentElement.getBoundingClientRect();
      if (r1.width > 30) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        c1.width = Math.round(r1.width * dpr); c1.height = Math.round(r1.height * dpr);
        var ctx = c1.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var w = r1.width, h = r1.height;
        ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);

        var mainH = 44, mainY = h - 54;
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4;
        ctx.fillRect(24, mainY, w - 48, mainH); ctx.strokeRect(24, mainY, w - 48, mainH);
        ctx.fillStyle = '#0f172a'; ctx.font = '800 9.5px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Main Pipe B (Ø D = ' + fmtSsBranchVal(p.D) + ')', w / 2, mainY + 26);

        // Branch Pipe A at angle alpha
        var aRad = p.alpha * Math.PI / 180;
        var brW = Math.max(14, mainH * (p.d / p.D)), brLen = 78;
        var cx = w * 0.42, cy = mainY + mainH / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-aRad);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.85)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 1.4;
        ctx.fillRect(mainH / 2 - 4, -brW / 2, brLen, brW);
        ctx.strokeRect(mainH / 2 - 4, -brW / 2, brLen, brW);
        ctx.fillStyle = '#0369a1'; ctx.font = '800 9px Inter,sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Pipe A (Ø ' + fmtSsBranchVal(p.d) + ')', mainH / 2 + brLen * 0.48, 3);
        ctx.restore();

        // Angle callout
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, 34, -aRad, 0); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.font = '800 9.5px Inter,sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('α = ' + p.alpha + '°', cx + 38, cy - 10);
      }
    }

    // Diagram 2: Unrolled Wrap-Around Pattern of Pipe A (h1..hn, h1)
    var c2 = document.getElementById('ss_br_flat_canvas');
    if (c2) {
      var r2 = c2.parentElement.getBoundingClientRect();
      if (r2.width > 30) {
        var dpr2 = Math.min(window.devicePixelRatio || 1, 2);
        c2.width = Math.round(r2.width * dpr2); c2.height = Math.round(r2.height * dpr2);
        var ctx2 = c2.getContext('2d'); ctx2.setTransform(dpr2, 0, 0, dpr2, 0, 0);
        var w2 = r2.width, h2 = r2.height;
        ctx2.clearRect(0, 0, w2, h2); ctx2.fillStyle = '#fff'; ctx2.fillRect(0, 0, w2, h2);

        var padL = 24, padR = 20, padT = 26, padB = 34;
        var pw = w2 - padL - padR, ph = h2 - padT - padB;
        var maxH = Math.max.apply(null, p.hs);

        // Filled saddle shape
        ctx2.fillStyle = 'rgba(224, 242, 254, 0.75)'; ctx2.strokeStyle = '#0284c7'; ctx2.lineWidth = 1.8;
        ctx2.beginPath();
        ctx2.moveTo(padL, padT + ph);
        for (var k = 0; k <= p.n; k++) {
          var xk = padL + (pw * k) / p.n;
          var yk = padT + ph - (p.hs[k] / maxH) * ph;
          ctx2.lineTo(xk, yk);
        }
        ctx2.lineTo(padL + pw, padT + ph);
        ctx2.closePath(); ctx2.fill(); ctx2.stroke();

        // Division ordinate lines & h1..hn labels
        ctx2.strokeStyle = '#94a3b8'; ctx2.lineWidth = 0.75;
        ctx2.fillStyle = '#0f172a'; ctx2.font = '700 7.5px Inter,sans-serif'; ctx2.textAlign = 'center';
        var stepLbl = p.n > 16 ? 2 : 1;
        for (var k2 = 0; k2 <= p.n; k2++) {
          var xk2 = padL + (pw * k2) / p.n;
          var yk2 = padT + ph - (p.hs[k2] / maxH) * ph;
          ctx2.beginPath(); ctx2.moveTo(xk2, padT + ph); ctx2.lineTo(xk2, yk2); ctx2.stroke();
          if (k2 % stepLbl === 0 || k2 === p.n) {
            var lbl = (k2 === p.n) ? 'h1' : ('h' + (k2 + 1));
            ctx2.fillText(lbl, xk2, yk2 - 5);
          }
        }
        ctx2.fillStyle = '#0369a1'; ctx2.font = '800 9px Inter,sans-serif'; ctx2.textAlign = 'center';
        ctx2.fillText('Unrolled Width π·d = ' + fmtSsBranchVal(p.circ) + '  |  Spacing l = ' + fmtSsBranchVal(p.divL) + ' × ' + p.n, w2 / 2, h2 - 10);
      }
    }

    // Complete numbered readout h1..hn
    var out = document.getElementById('ss_br_readout');
    if (out) {
      var listStr = [];
      for (var i = 0; i < p.n; i++) listStr.push('h' + (i + 1) + '=' + fmtSsBranchVal(p.hs[i]));
      out.textContent =
        'Circumference (π*d): ' + fmtSsBranchVal(p.circ) + ' | Division (l): ' + fmtSsBranchVal(p.divL) + ' | Max Saddle Notch: ' + fmtSsBranchVal(p.maxNotch) + '\n' +
        listStr.join('  |  ') + '  |  h1=' + fmtSsBranchVal(p.hs[0]);
    }
  };

  window.ssApplyBranchPreset = function (dMainIn, dBrIn) {
    var mm = isSsMm();
    document.getElementById('ss_br_D').value = mm ? Math.round(dMainIn * 25.4 * 10) / 10 : dMainIn;
    document.getElementById('ss_br_d').value = mm ? Math.round(dBrIn * 25.4 * 10) / 10 : dBrIn;
    ssRenderBranchModule();
  };

  window.ssApplyStairAngleToBranch = function () {
    var g = getSsGeometry();
    var ang = g.slopeDeg >= 15 ? Math.round(g.slopeDeg * 10) / 10 : 33;
    document.getElementById('ss_br_ang').value = ang;
    ssRenderBranchModule();
  };

  // True 1:1 Scale Printable A4 Wrap-Around PDF Template using jsPDF
  window.ssDownloadWrapAroundPdf = function () {
    if (!window.jspdf || !window.jspdf.jsPDF) { alert('PDF engine loading, please wait a moment.'); return; }
    var p = computeBranchPattern();
    var mmMode = isSsMm();
    var toMm = function (v) { return mmMode ? v : (v * 25.4); };
    var circMm = toMm(p.circ), divMm = toMm(p.divL), notchMm = toMm(p.maxNotch);
    var hsMm = p.hs.map(toMm);
    var minHMm = Math.min.apply(null, hsMm);
    var plotBaseMm = 35; // 35mm solid band below deepest notch for clean wrapping

    var orient = circMm > 185 ? 'l' : 'p';
    var doc = new window.jspdf.jsPDF({ orientation: orient, unit: 'mm', format: 'a4' });
    var pageW = doc.internal.pageSize.getWidth(), pageH = doc.internal.pageSize.getHeight();
    var startX = 14, baseY = pageH - 26;

    doc.setFontSize(12); doc.setTextColor(15, 23, 42);
    doc.text('SMART WORKER PRO — 1:1 PIPE BRANCH WRAP-AROUND TEMPLATE (ACTUAL SIZE)', 14, 14);
    doc.setFontSize(9); doc.setTextColor(51, 65, 85);
    doc.text('Main ØD: ' + fmtSsBranchVal(p.D) + ' | Branch Ød: ' + fmtSsBranchVal(p.d) + ' | Angle α: ' + p.alpha + '° | π*d = ' + circMm.toFixed(1) + ' mm | l = ' + divMm.toFixed(1) + ' mm', 14, 21);
    doc.text('Print at 100% Scale (No Fit-to-Page). Verify 50mm Scale Bar below before cutting.', 14, 27);

    // 50mm True-Scale Verification Bar
    doc.setDrawColor(15, 23, 42); doc.setLineWidth(0.5);
    doc.line(14, 33, 64, 33); doc.line(14, 31, 14, 35); doc.line(64, 31, 64, 35);
    doc.setFontSize(8); doc.text('50 mm Scale Check Bar', 67, 34);

    // True 1:1 Unrolled Curve (clipped to A4 printable width if circumference > printable width)
    var drawScale = circMm <= (pageW - 28) ? 1.0 : ((pageW - 28) / circMm);
    if (drawScale < 1.0) {
      doc.setTextColor(220, 38, 38);
      doc.text('Note: Circumference exceeds 1 A4 sheet; scaled to ' + Math.round(drawScale * 100) + '% for preview.', 14, 40);
    }

    doc.setDrawColor(2, 132, 199); doc.setLineWidth(0.6);
    var prevX = null, prevY = null;
    for (var k = 0; k <= p.n; k++) {
      var xk = startX + (k * divMm * drawScale);
      var relH = (hsMm[k] - minHMm) + plotBaseMm;
      var yk = baseY - (relH * drawScale);
      // Grid line
      doc.setDrawColor(148, 163, 184); doc.setLineWidth(0.2);
      doc.line(xk, baseY, xk, yk);
      doc.setFontSize(7); doc.setTextColor(15, 23, 42);
      doc.text((k === p.n ? 'h1' : 'h' + (k + 1)), xk - 2, yk - 2);
      if (prevX !== null) {
        doc.setDrawColor(2, 132, 199); doc.setLineWidth(0.7);
        doc.line(prevX, prevY, xk, yk);
      }
      prevX = xk; prevY = yk;
    }
    // Base & side cut lines
    doc.setDrawColor(15, 23, 42); doc.setLineWidth(0.5);
    doc.line(startX, baseY, startX + circMm * drawScale, baseY);
    doc.line(startX, baseY, startX, baseY - ((hsMm[0] - minHMm) + plotBaseMm) * drawScale);
    doc.line(startX + circMm * drawScale, baseY, startX + circMm * drawScale, baseY - ((hsMm[p.n] - minHMm) + plotBaseMm) * drawScale);

    doc.setFontSize(8); doc.setTextColor(15, 23, 42);
    doc.text('Max Saddle Notch Depth: ' + notchMm.toFixed(1) + ' mm | Wrap paper tightly around Ø' + fmtSsBranchVal(p.d) + ' pipe & mark curve.', 14, pageH - 12);
    doc.save('SS_Pipe_Branch_Template_1to1.pdf');
  };

  window.ssOnUnitChange = function () {
    var mm = isSsMm();
    document.getElementById('ss_lbl_len').textContent = mm ? 'Total Length (mm)' : 'Total Length (ft)';
    document.getElementById('ss_lbl_h').textContent = mm ? 'Railing Height (mm)' : 'Railing Height (in)';
    document.getElementById('ss_lbl_sp').textContent = mm ? 'Pillar Spacing (mm)' : 'Pillar Spacing (in)';
    document.getElementById('ss_lbl_riser').textContent = mm ? 'Riser (mm)' : 'Riser (in)';
    document.getElementById('ss_lbl_tread').textContent = mm ? 'Tread (mm)' : 'Tread (in)';
    document.getElementById('ss_lbl_land').textContent = mm ? 'Landing (mm)' : 'Landing (in)';
    document.getElementById('ss_lbl_trise').textContent = mm ? 'Total Rise (mm)' : 'Total Rise (in)';
    document.getElementById('ss_lbl_trun').textContent = mm ? 'Total Run (mm)' : 'Total Run (in)';
    document.getElementById('ss_lbl_land2').textContent = mm ? 'Landing (mm)' : 'Landing (in)';
    document.getElementById('ss_bend_unit_lbl').textContent = mm ? 'mm' : 'in';

    document.getElementById('ss_len').value = mm ? 4500 : 15;
    document.getElementById('ss_h').value = mm ? 900 : 36;
    document.getElementById('ss_spacing').value = mm ? 900 : 36;
    document.getElementById('ss_riser').value = mm ? 165 : 6.5;
    document.getElementById('ss_tread').value = mm ? 250 : 10;
    document.getElementById('ss_landing').value = mm ? 900 : 36;
    document.getElementById('ss_tot_rise').value = mm ? 2640 : 104;
    document.getElementById('ss_tot_run').value = mm ? 4060 : 160;
    document.getElementById('ss_landing2').value = mm ? 900 : 36;
    document.getElementById('ss_bend_allow').value = mm ? 300 : 12;
    document.getElementById('ss_br_l1').value = mm ? 300 : 12;
    document.getElementById('ss_br_D').value = mm ? 76.2 : 3;
    document.getElementById('ss_br_d').value = mm ? 50.8 : 2;
    ssRefreshUI();
  };

  window.ssRefreshUI = function () {
    var struct = document.getElementById('ss_struct')?.value || 'BALCONY';
    var isStair = struct !== 'BALCONY';
    var bBox = document.getElementById('ss_balcony_box');
    var sBox = document.getElementById('ss_stair_box');
    if (bBox) bBox.style.display = isStair ? 'none' : 'grid';
    if (sBox) sBox.style.display = isStair ? 'block' : 'none';
    var sMode = document.getElementById('ss_stair_mode')?.value || 'STEPS';
    var stRow = document.getElementById('ss_steps_row'), totRow = document.getElementById('ss_total_row');
    if (stRow) stRow.style.display = sMode === 'STEPS' ? 'grid' : 'none';
    if (totRow) totRow.style.display = sMode === 'TOTAL' ? 'grid' : 'none';
    var spRow = document.getElementById('ss_spiral_row');
    if (spRow) spRow.style.display = struct === 'STAIR_SPIRAL' ? 'flex' : 'none';
    renderSsPreviewCanvas();
    ssRenderBranchModule();
  };

  var lastSsSummary = null;
  window.calculateSsRailing = function () {
    var g = getSsGeometry();
    var masterSz = document.getElementById('ss_master_sz')?.value || 'R|3';
    var topSz = document.getElementById('ss_top_sz')?.value || 'R|2';
    var subSz = document.getElementById('ss_sub_sz')?.value || 'R|1.5';
    var fillerSz = document.getElementById('ss_filler_sz')?.value || 'R|3/4';
    var gradeVal = document.getElementById('ss_grade')?.value || '304_16G';
    var gParts = gradeVal.split('_');
    var ssGrade = 'SS ' + (gParts[0] || '304');
    var ssGauge = gParts[1] || '16G';
    var gradeName = ssGrade + ' • ' + ssGauge;
    var linesVal = document.getElementById('ss_lines_glass')?.value || '4';
    var pipeLines = parseInt(linesVal, 10) || 4;
    var rateRft = parseFloat(document.getElementById('ss_rate')?.value) || 650;
    var rateKg = parseFloat(document.getElementById('ss_rate_kg')?.value) || 240;
    var loc = (document.getElementById('ss_loc')?.value || '').trim();

    var isStair = g.struct !== 'BALCONY';
    var totalBays = Math.max(1, Math.ceil(g.totalLenIn / g.spacingIn));
    var masterPillars = (g.style === 'WALL_HANDRAIL' || g.style === 'FRAMELESS') ? 0 : (g.struct === 'STAIR_U' ? 3 : 2);
    var subPillars = (g.style === 'WALL_HANDRAIL' || g.style === 'FRAMELESS') ? 0 : Math.max(0, totalBays + 1 - masterPillars);
    var pillarCutIn = g.railHIn;

    // Collect pipe cuts per size for 20 ft (240 in) optimization
    var pipeCuts = {};
    function addCut(sz, lenIn, qty) {
      if (!pipeCuts[sz]) pipeCuts[sz] = [];
      for (var i = 0; i < qty; i++) pipeCuts[sz].push(lenIn);
    }

    // 1. Top Handrail
    addCut(topSz, g.totalLenIn, 1);
    // 2. Master & Sub Pillars
    if (masterPillars > 0) addCut(masterSz, pillarCutIn, masterPillars);
    if (subPillars > 0) addCut(subSz, pillarCutIn, subPillars);
    // 3. Filler Pipes (Horizontal / Vertical / Combo)
    var vertBalusters = 0;
    if (g.style === 'PIPE_HORIZ' || g.style === 'DESIGNER_PVD') {
      addCut(fillerSz, g.totalLenIn, pipeLines);
    } else if (g.style === 'PIPE_GLASS') {
      addCut(fillerSz, g.totalLenIn, 2);
    } else if (g.style === 'PIPE_VERT') {
      vertBalusters = Math.max(2, Math.floor(g.totalLenIn / 4.5));
      addCut(fillerSz, Math.max(12, g.railHIn - 4), vertBalusters);
    }

    // 4. Glass Panels (Parallelogram for Staircase, Rectangle for Balcony)
    var hasGlass = (g.style === 'PILLAR_GLASS' || g.style === 'FRAMELESS' || g.style === 'PIPE_GLASS');
    var glassThickLbl = (linesVal === '12MM') ? '12mm Toughened' : '10mm Toughened';
    var glassWIn = Math.max(6, (g.totalLenIn / totalBays) - 2.5);
    var glassHIn = g.style === 'PIPE_GLASS' ? Math.max(8, g.railHIn * 0.48) : Math.max(12, g.railHIn - 5);

    // 5. Optimize 20 ft SS Pipes & Exact Indian Standard Weight (Kg)
    var totalKg = 0;
    var matLines = ['=== 20 FT (6.0 M) SS PIPE OPTIMIZATION & EXACT WEIGHT ===', 'Grade / Gauge: ' + gradeName];
    Object.keys(pipeCuts).forEach(function (sz) {
      var opt = optimize20FtPipes(pipeCuts[sz]);
      var spec = lookupSsPipeSpec(sz, ssGauge);
      var wtKg = opt.bars20ft * spec.kg20;
      totalKg += wtKg;
      matLines.push('- ' + spec.label + ' [' + spec.gauge + ']: ' + opt.bars20ft + ' Len (20 ft × ' + spec.kg20 + ' kg) = ' + wtKg.toFixed(1) + ' kg | Used: ' + opt.totalFt.toFixed(1) + ' ft (Waste ' + opt.wastePct.toFixed(1) + '%)');
    });
    var matSteelCost = Math.round(totalKg * rateKg);
    matLines.push('TOTAL EXACT SS WEIGHT: ' + totalKg.toFixed(1) + ' kg | Steel Cost (@ ₹' + rateKg + '/kg): ₹' + matSteelCost.toLocaleString('en-IN'));

    // 6. Hardware & Fittings Purchase Slip
    var totalPillars = masterPillars + subPillars;
    var bends90 = (g.struct === 'STAIR_L' ? 1 : (g.struct === 'STAIR_U' ? 2 : 0));
    var adjBends = isStair ? 2 : 0;
    var wallFlanges = g.style === 'WALL_HANDRAIL' ? Math.max(3, totalBays + 1) : 2;
    var dClamps = hasGlass ? (g.style === 'FRAMELESS' ? 0 : totalBays * 4) : 0;
    var spigots = (g.style === 'FRAMELESS') ? (totalBays * 2 + 2) : 0;
    var anchors = (totalPillars * 4) + (spigots * 2) + (wallFlanges * 3);
    matLines.push('\n=== HARDWARE & FITTINGS PURCHASE SLIP ===');
    if (masterPillars) matLines.push('- Master Pillars (' + masterSz + '"): ' + masterPillars + ' pcs + Base Plates & Caps (' + masterPillars + ' sets)');
    if (subPillars) matLines.push('- Sub-Pillars (' + subSz + '"): ' + subPillars + ' pcs + Base Plates & Caps (' + subPillars + ' sets)');
    if (bends90) matLines.push('- 90° SS Elbow Bends (' + topSz + '"): ' + bends90 + ' pcs');
    if (adjBends) matLines.push('- Adjustable Angle Bends (' + topSz + '"): ' + adjBends + ' pcs');
    matLines.push('- End Caps / Ball Caps: ' + (2 + (g.style === 'PIPE_HORIZ' ? pipeLines * 2 : 0)) + ' pcs');
    matLines.push('- Wall Flanges / Brackets: ' + wallFlanges + ' pcs');
    if (dClamps) matLines.push('- SS Glass D-Clamps (10/12mm): ' + dClamps + ' pcs');
    if (spigots) matLines.push('- Frameless SS Side Studs / Spigots: ' + spigots + ' pcs');
    matLines.push('- Anchor Fasteners (8mm/10mm): ' + anchors + ' pcs');
    matLines.push('- Consumables: Argon Welding Rods, Buffing Wheel, Polish Compound, Cutting Discs');

    var totalPrice = Math.round(g.totalRft * rateRft);
    var outLines = [
      '=== SS & GLASS RAILING CUTTING & ESTIMATE ===',
      'Structure: ' + g.struct + ' | Style: ' + g.style + (loc ? (' | Loc: ' + loc) : ''),
      'Grade: ' + gradeName + ' | Total Length: ' + g.totalRft.toFixed(2) + ' Rft (' + fmtSsLen(g.totalLenIn) + ')',
      'Railing Height: ' + fmtSsLen(g.railHIn) + ' | Bays: ' + totalBays
    ];
    if (isStair) {
      outLines.push('STAIRCASE ANGLES: Slope θ = ' + g.slopeDeg.toFixed(1) + '° | Landing Transition Miter = ' + (g.slopeDeg / 2).toFixed(1) + '° | Pillar Top Cut = ' + g.slopeDeg.toFixed(1) + '°');
    }
    if (g.bendAllowIn > 0) {
      outLines.push('Curved Bending Allowance Included: +' + fmtSsLen(g.bendAllowIn));
    }
    outLines.push('- Top Handrail (' + topSz + '"): ' + fmtSsLen(g.totalLenIn) + ' x 1 pc');
    if (masterPillars) outLines.push('- Master Pillars (' + masterSz + '"): ' + fmtSsLen(pillarCutIn) + ' x ' + masterPillars + ' pc' + (isStair ? ' [Top Cut ' + g.slopeDeg.toFixed(1) + '°]' : ''));
    if (subPillars) outLines.push('- Sub-Pillars (' + subSz + '"): ' + fmtSsLen(pillarCutIn) + ' x ' + subPillars + ' pc' + (isStair ? ' [Top Cut ' + g.slopeDeg.toFixed(1) + '°]' : ''));
    if (vertBalusters) outLines.push('- Vertical Balusters (' + fillerSz + '"): ' + fmtSsLen(g.railHIn - 4) + ' x ' + vertBalusters + ' pc');
    else if (g.style === 'PIPE_HORIZ' || g.style === 'PIPE_GLASS' || g.style === 'DESIGNER_PVD') {
      var fCnt = g.style === 'PIPE_GLASS' ? 2 : pipeLines;
      outLines.push('- Horizontal Filler Pipes (' + fillerSz + '"): ' + fmtSsLen(g.totalLenIn) + ' x ' + fCnt + ' lines');
    }
    if (hasGlass) {
      outLines.push('- ' + glassThickLbl + ' Glass: ' + fmtSsLen(glassHIn) + ' H × ' + fmtSsLen(glassWIn) + ' W × ' + totalBays + ' panels' + (isStair ? (' [Parallelogram Corners: ' + (90 - g.slopeDeg).toFixed(1) + '° / ' + (90 + g.slopeDeg).toFixed(1) + '°]') : ''));
    }
    outLines.push('ESTIMATE (By Rft): ' + g.totalRft.toFixed(2) + ' Rft × ₹' + rateRft + ' = ₹' + totalPrice.toLocaleString('en-IN'));
    outLines.push('STEEL WEIGHT (20 ft Chart): ' + totalKg.toFixed(1) + ' kg × ₹' + rateKg + '/kg = ₹' + matSteelCost.toLocaleString('en-IN'));

    document.getElementById('ss_out').textContent = outLines.join('\n');
    document.getElementById('ss_mat_out').textContent = matLines.join('\n');
    lastSsSummary = { rft: g.totalRft, rate: rateRft, price: totalPrice, hFt: g.railHIn / 12, loc: loc || g.struct, grade: gradeName, style: g.style, glass: hasGlass ? glassThickLbl : 'No Glass' };
  };

  window.clearSsRailing = function () {
    document.getElementById('ss_out').textContent = '';
    document.getElementById('ss_mat_out').textContent = '';
    lastSsSummary = null;
  };

  window.sendSsRailingToQuotation = function () {
    if (!lastSsSummary) window.calculateSsRailing();
    if (!lastSsSummary || typeof billItems === 'undefined') return;
    billItems.push({
      type: 'SS Railing (' + lastSsSummary.style + ' | ' + lastSsSummary.grade + ')',
      location: lastSsSummary.loc,
      color: lastSsSummary.grade,
      thickness: lastSsSummary.grade,
      glass_thick: lastSsSummary.glass,
      glass_type: lastSsSummary.glass,
      toughened: lastSsSummary.glass.indexOf('Toughened') !== -1,
      h: Math.round(lastSsSummary.hFt * 10) / 10,
      w: Math.round(lastSsSummary.rft * 10) / 10,
      unit: 'Rft',
      qty: 1,
      rate: lastSsSummary.rate,
      area: Math.round(lastSsSummary.rft * 100) / 100,
      price: lastSsSummary.price
    });
    if (typeof refreshQueueText === 'function') refreshQueueText();
    if (typeof autoCalcAdvance === 'function') autoCalcAdvance();
    alert('Added SS Railing (' + lastSsSummary.rft.toFixed(1) + ' Rft — ₹' + lastSsSummary.price.toLocaleString('en-IN') + ') to Pro Quotation!');
  };

  // ==================== v157: SS PIPE WEIGHT & RATE CALCULATOR (RAILING / GATE / GRILL) ====================
  var ssPipeEstimateList = [];

  window.ssToggleWeightCalc = function () {
    var body = document.getElementById('ss_wt_body');
    var chev = document.getElementById('ss_wt_chev');
    if (!body) return;
    var open = body.style.display !== 'none';
    body.style.display = open ? 'none' : 'block';
    if (chev) chev.textContent = open ? '▶' : '▼';
  };

  window.ssWeightShapeChanged = function () {
    var sh = document.getElementById('ss_wt_shape')?.value || 'R';
    var szSel = document.getElementById('ss_wt_size');
    if (!szSel) return;
    var dict = SS_PIPE_WEIGHT_20FT[sh] || SS_PIPE_WEIGHT_20FT.R;
    szSel.innerHTML = Object.keys(dict).map(function (k) {
      return '<option value="' + k + '">' + dict[k].label + '</option>';
    }).join('');
    if (sh === 'R' && dict['2']) szSel.value = '2';
    window.ssWeightSizeChanged();
  };

  window.ssWeightSizeChanged = function () {
    var sh = document.getElementById('ss_wt_shape')?.value || 'R';
    var sz = document.getElementById('ss_wt_size')?.value;
    var gSel = document.getElementById('ss_wt_gauge');
    if (!gSel) return;
    var rec = (SS_PIPE_WEIGHT_20FT[sh] && SS_PIPE_WEIGHT_20FT[sh][sz]) || SS_PIPE_WEIGHT_20FT.R['2'];
    var gauges = Object.keys(rec.w);
    gSel.innerHTML = gauges.map(function (g) {
      return '<option value="' + g + '">' + g + ' (' + rec.w[g] + ' kg)</option>';
    }).join('');
    if (rec.w['16G'] !== undefined) gSel.value = '16G';
    window.ssWeightPreviewUpdate();
  };

  window.ssWeightPreviewUpdate = function () {
    var sh = document.getElementById('ss_wt_shape')?.value || 'R';
    var sz = document.getElementById('ss_wt_size')?.value;
    var g = document.getElementById('ss_wt_gauge')?.value;
    var qty = Math.max(0, parseFloat(document.getElementById('ss_wt_qty')?.value) || 0);
    var mode = document.getElementById('ss_wt_mode')?.value || 'LEN20';
    var rate = Math.max(0, parseFloat(document.getElementById('ss_wt_rate')?.value) || 0);
    var rec = (SS_PIPE_WEIGHT_20FT[sh] && SS_PIPE_WEIGHT_20FT[sh][sz]) || SS_PIPE_WEIGHT_20FT.R['2'];
    var kg20 = rec.w[g] || Object.values(rec.w)[0] || 0;
    var kgFt = kg20 / 20;
    var totalKg = mode === 'LEN20' ? (qty * kg20) : (qty * kgFt);
    var cost = Math.round(totalKg * rate);
    var badge = document.getElementById('ss_wt_live_badge');
    if (badge) {
      badge.textContent = '20 ft Wt: ' + kg20.toFixed(1) + ' kg | Per Ft: ' + kgFt.toFixed(2) + ' kg/ft  →  ' + totalKg.toFixed(2) + ' kg (₹' + cost.toLocaleString('en-IN') + ')';
    }
  };

  function renderSsPipeWeightList() {
    var box = document.getElementById('ss_wt_list_box');
    if (!box) return;
    if (!ssPipeEstimateList.length) {
      box.innerHTML = '<div style="color:#64748b;text-align:center;padding:4px;">No pipes added yet. Select shape, size &amp; gauge above and tap "+ Add Pipe to Estimate".</div>';
      return;
    }
    var gKg = 0, gPrice = 0;
    var rowsHtml = ssPipeEstimateList.map(function (it, idx) {
      gKg += it.totalKg; gPrice += it.price;
      return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #f1f5f9;padding:4px 0;gap:4px;">' +
        '<span><b>' + (idx + 1) + '. ' + it.label + ' [' + it.gauge + ']</b> — ' + it.qtyLabel + '</span>' +
        '<span style="color:#0f766e;font-weight:800;white-space:nowrap;">' + it.totalKg.toFixed(1) + ' kg • ₹' + it.price.toLocaleString('en-IN') + '</span>' +
      '</div>';
    }).join('');
    rowsHtml += '<div style="display:flex;justify-content:space-between;padding-top:6px;margin-top:4px;border-top:1.5px solid #cbd5e1;font-weight:800;color:#0f172a;">' +
      '<span>GRAND TOTAL (' + ssPipeEstimateList.length + ' items)</span>' +
      '<span style="color:#1e3a8a;">' + gKg.toFixed(1) + ' kg  |  ₹' + gPrice.toLocaleString('en-IN') + '</span></div>';
    box.innerHTML = rowsHtml;
  }

  window.ssAddPipeToWeightList = function () {
    var sh = document.getElementById('ss_wt_shape')?.value || 'R';
    var sz = document.getElementById('ss_wt_size')?.value;
    var g = document.getElementById('ss_wt_gauge')?.value;
    var qty = parseFloat(document.getElementById('ss_wt_qty')?.value) || 0;
    var mode = document.getElementById('ss_wt_mode')?.value || 'LEN20';
    var rate = parseFloat(document.getElementById('ss_wt_rate')?.value) || 0;
    if (qty <= 0) { alert('Enter a valid quantity.'); return; }
    var rec = (SS_PIPE_WEIGHT_20FT[sh] && SS_PIPE_WEIGHT_20FT[sh][sz]) || SS_PIPE_WEIGHT_20FT.R['2'];
    var kg20 = rec.w[g] || Object.values(rec.w)[0] || 0;
    var totalKg = mode === 'LEN20' ? (qty * kg20) : (qty * (kg20 / 20));
    var price = Math.round(totalKg * rate);
    ssPipeEstimateList.push({
      label: rec.label, gauge: g, qty: qty, mode: mode,
      qtyLabel: mode === 'LEN20' ? (qty + ' × 20ft') : (qty + ' ft'),
      kg20: kg20, totalKg: totalKg, rate: rate, price: price
    });
    renderSsPipeWeightList();
  };

  window.ssClearPipeWeightList = function () {
    ssPipeEstimateList = [];
    renderSsPipeWeightList();
  };

  window.ssSendPipeListToQuotation = function () {
    if (!ssPipeEstimateList.length) { alert('Add at least one SS pipe to the list first.'); return; }
    if (typeof billItems === 'undefined') return;
    var gKg = 0, gPrice = 0;
    var descParts = ssPipeEstimateList.map(function (it) {
      gKg += it.totalKg; gPrice += it.price;
      return it.label + ' ' + it.gauge + ' (' + it.qtyLabel + ')';
    });
    var avgRate = gKg > 0 ? Math.round(gPrice / gKg) : 0;
    var loc = (document.getElementById('ss_loc')?.value || '').trim() || 'SS Gate / Grill / Railing';
    billItems.push({
      type: 'SS Pipe Lot: ' + descParts.join(', '),
      location: loc,
      color: 'Stainless Steel',
      thickness: gKg.toFixed(1) + ' kg',
      glass_thick: 'None',
      glass_type: 'None',
      toughened: false,
      h: 20,
      w: Math.round(gKg * 10) / 10,
      unit: 'kg',
      qty: 1,
      rate: avgRate,
      area: Math.round(gKg * 100) / 100,
      price: gPrice
    });
    if (typeof refreshQueueText === 'function') refreshQueueText();
    if (typeof autoCalcAdvance === 'function') autoCalcAdvance();
    alert('Added SS Pipe List (' + gKg.toFixed(1) + ' kg — ₹' + gPrice.toLocaleString('en-IN') + ') to Pro Quotation!');
  };

  function initSsWeightCalc() {
    var szSel = document.getElementById('ss_wt_size');
    if (szSel && !szSel.options.length) window.ssWeightShapeChanged();
    renderSsPipeWeightList();
  }

  // Hooks for openScreen & live 3-language applyLanguageTranslations
  if (typeof window.openScreen === 'function') {
    var origOpenSs = window.openScreen;
    window.openScreen = function (name) {
      var res = origOpenSs.apply(this, arguments);
      if (name === 'ss_railing') {
        setTimeout(function () { applySsLocale(); initSsWeightCalc(); ssRefreshUI(); }, 90);
      }
      return res;
    };
  }
  if (typeof window.applyLanguageTranslations === 'function') {
    var origLangSs = window.applyLanguageTranslations;
    window.applyLanguageTranslations = function () {
      var res = origLangSs.apply(this, arguments);
      applySsLocale();
      return res;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(applySsLocale, 300); });
  else setTimeout(applySsLocale, 300);
})();





