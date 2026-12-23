// =========================================================================
// SMART WORKER PRO v172 - MODULE 8: billing.js
// Pro Quotation, Site Khata, Customer Khata, Order Tracker, Profit & Attendance, Dashboard, History
// =========================================================================

// =========================================================================
// 2. WORK ORDER TRACKER & DELIVERY LIST ENGINE (v69)
// =========================================================================
var currentOrderStageFilter = 'ALL';
var ORDER_STAGES = [
  '1. Measured',
  '2. Material Ordered',
  '3. Cutting in Workshop',
  '4. Ready for Delivery',
  '5. Fitted & Completed'
];

function getWorkOrders() {
  try {
    return JSON.parse(localStorage.getItem('sw_work_orders') || '[]');
  } catch (e) {
    return [];
  }
}

function saveWorkOrders(list) {
  localStorage.setItem('sw_work_orders', JSON.stringify(list || []));
}

function addNewWorkOrder() {
  var client = document.getElementById('ot_client') ? document.getElementById('ot_client').value.trim() : '';
  var phone = document.getElementById('ot_phone') ? document.getElementById('ot_phone').value.trim() : '';
  var site = document.getElementById('ot_site') ? document.getElementById('ot_site').value.trim() : '';
  var deliv = document.getElementById('ot_delivery_date') ? document.getElementById('ot_delivery_date').value : '';
  var details = document.getElementById('ot_details') ? document.getElementById('ot_details').value.trim() : '';
  var stage = document.getElementById('ot_stage') ? document.getElementById('ot_stage').value : '1. Measured';

  if (!client) {
    alert("Please enter Customer Name.");
    return;
  }

  var orders = getWorkOrders();
  orders.unshift({
    id: Date.now(),
    createdDate: new Date().toLocaleDateString('en-GB'),
    client: client,
    phone: phone || 'N/A',
    site: site || 'General Site',
    deliveryDate: deliv || 'Not Set',
    details: details || 'Aluminium & Glass Work',
    stage: stage
  });

  saveWorkOrders(orders);
  if (document.getElementById('ot_client')) document.getElementById('ot_client').value = '';
  if (document.getElementById('ot_phone')) document.getElementById('ot_phone').value = '';
  if (document.getElementById('ot_site')) document.getElementById('ot_site').value = '';
  if (document.getElementById('ot_details')) document.getElementById('ot_details').value = '';
  renderOrderTrackerList();
}

function updateWorkOrderStage(orderId, newStage) {
  var orders = getWorkOrders();
  orders.forEach(function(o) {
    if (String(o.id) === String(orderId)) {
      o.stage = newStage;
    }
  });
  saveWorkOrders(orders);
  renderOrderTrackerList();
}

function deleteWorkOrder(orderId) {
  var orders = getWorkOrders().filter(function(o) { return String(o.id) !== String(orderId); });
  saveWorkOrders(orders);
  renderOrderTrackerList();
}

function filterOrdersByStage(filterMode) {
  currentOrderStageFilter = filterMode || 'ALL';
  renderOrderTrackerList();
}

function sendOrderStatusWhatsApp(orderId) {
  var orders = getWorkOrders();
  var ord = orders.find(function(o) { return String(o.id) === String(orderId); });
  if (!ord) return;
  var profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
  var shop = profile.shop_name || 'Smart Worker Aluminium';
  var msg = '*' + shop.toUpperCase() + ' - ORDER UPDATE*\n' +
            '--------------------------------\n' +
            'Customer: *' + ord.client + '*\n' +
            'Site: ' + ord.site + '\n' +
            'Work: ' + ord.details + '\n' +
            'Current Status: *' + ord.stage + '*\n' +
            (ord.deliveryDate && ord.deliveryDate !== 'Not Set' ? ('Expected Delivery: *' + ord.deliveryDate + '*\n') : '') +
            '--------------------------------\n' +
            'Thank you for choosing ' + shop + '!';
  var cleanPhone = String(ord.phone || '').replace(/\D/g, '');
  var waUrl = cleanPhone.length >= 10
    ? ('https://wa.me/91' + cleanPhone.slice(-10) + '?text=' + encodeURIComponent(msg))
    : ('https://wa.me/?text=' + encodeURIComponent(msg));
  window.open(waUrl, '_blank');
}

function renderOrderTrackerList() {
  var container = document.getElementById('ot_orders_list_container');
  if (!container) return;
  var orders = getWorkOrders();
  var q = document.getElementById('ot_search') ? document.getElementById('ot_search').value.trim().toLowerCase() : '';

  var cAll = orders.length, cMeas = 0, cWork = 0, cDone = 0;
  orders.forEach(function(o) {
    var st = String(o.stage || '');
    if (st.indexOf('1.') === 0) cMeas++;
    else if (st.indexOf('5.') === 0) cDone++;
    else cWork++;
  });

  if (document.getElementById('ot_count_all')) document.getElementById('ot_count_all').textContent = cAll;
  if (document.getElementById('ot_count_measured')) document.getElementById('ot_count_measured').textContent = cMeas;
  if (document.getElementById('ot_count_working')) document.getElementById('ot_count_working').textContent = cWork;
  if (document.getElementById('ot_count_done')) document.getElementById('ot_count_done').textContent = cDone;

  if (orders.length === 0) {
    container.innerHTML = '<div style="text-align:center; color:#64748b; padding:20px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:10px; font-size:0.8rem;">No work orders added yet. Add a work order above or save a Bill in Pro Quotation!</div>';
    return;
  }

  var html = '';
  orders.forEach(function(o) {
    var st = String(o.stage || '1. Measured');
    if (currentOrderStageFilter === 'MEASURED' && st.indexOf('1.') !== 0) return;
    if (currentOrderStageFilter === 'DELIVERED' && st.indexOf('5.') !== 0) return;
    if (currentOrderStageFilter === 'WORKING' && (st.indexOf('1.') === 0 || st.indexOf('5.') === 0)) return;

    if (q && o.client.toLowerCase().indexOf(q) === -1 && o.site.toLowerCase().indexOf(q) === -1 && o.details.toLowerCase().indexOf(q) === -1) {
      return;
    }

    var stageNum = parseInt(st.charAt(0)) || 1;
    var pct = stageNum * 20;
    var badgeCol = stageNum === 5 ? '#16a34a' : (stageNum >= 3 ? '#d97706' : '#0284c7');

    html += '<div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:5px solid ' + badgeCol + '; border-radius:10px; padding:10px;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">';
    html += '<div><div style="font-size:0.9rem; font-weight:800; color:#0f172a;">' + escapeHtml(o.client) + ' <span style="font-size:0.75rem; color:#64748b;">(' + escapeHtml(o.phone) + ')</span></div>';
    html += '<div style="font-size:0.74rem; font-weight:700; color:#0369a1;">📍 Site: ' + escapeHtml(o.site) + '  |  🚚 Delivery: <b style="color:#be123c;">' + escapeHtml(o.deliveryDate || 'Not Set') + '</b></div></div>';
    html += '<span style="font-size:0.7rem; font-weight:800; background:' + badgeCol + '; color:#fff; padding:2px 8px; border-radius:12px;">' + pct + '%</span>';
    html += '</div>';

    html += '<div style="font-size:0.78rem; color:#334155; font-weight:700; background:#f8fafc; padding:5px 8px; border-radius:6px; margin-bottom:6px;">' + escapeHtml(o.details) + '</div>';

    // Progress Bar
    html += '<div style="width:100%; height:6px; background:#e2e8f0; border-radius:4px; overflow:hidden; margin-bottom:8px;">';
    html += '<div style="width:' + pct + '%; height:100%; background:' + badgeCol + ';"></div>';
    html += '</div>';

    // Stage Selector + WhatsApp + Delete
    html += '<div style="display:flex; gap:6px; align-items:center;">';
    html += '<select onchange="updateWorkOrderStage(\'' + o.id + '\', this.value)" style="flex:1; padding:6px; border:1px solid #94a3b8; border-radius:6px; font-size:0.75rem; font-weight:800; color:#0f172a;">';
    ORDER_STAGES.forEach(function(stg) {
      html += '<option value="' + stg + '"' + (stg === st ? ' selected' : '') + '>' + stg + '</option>';
    });
    html += '</select>';
    html += '<button type="button" onclick="sendOrderStatusWhatsApp(\'' + o.id + '\')" style="background:#16a34a; color:#fff; border:none; padding:6px 10px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> Update</button>';
    html += '<button type="button" onclick="deleteWorkOrder(\'' + o.id + '\')" style="background:#fee2e2; color:#dc2626; border:none; padding:6px 8px; border-radius:6px; font-size:0.74rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>';
    html += '</div>';
    html += '</div>';
  });

  if (!html) {
    html = '<div style="text-align:center; color:#64748b; padding:16px; font-size:0.8rem;">No matching orders found.</div>';
  }
  container.innerHTML = html;
}

function exportOrderTrackerPdf() {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  var orders = getWorkOrders();
  if (orders.length === 0) {
    alert("No orders in list to export!");
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) return;
  var doc = new jsPDF('l', 'mm', 'a4');
  drawDocHeaderWithLogo(doc, "WORK ORDER & DELIVERY STATUS LIST", "Active Fabrication & Fitting Schedule", [22, 163, 74]);

  var rows = orders.map(function(o, i) {
    return [i + 1, o.client + " (" + o.phone + ")", o.site, o.details, o.deliveryDate || "-", o.stage];
  });

  doc.autoTable({
    startY: 38,
    head: [['#', 'Customer & Phone', 'Site Location', 'Work Summary', 'Delivery Date', 'Current Status']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [22, 163, 74], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 3, fontStyle: 'bold' }
  });
  doc.save("Workshop_Order_Delivery_List.pdf");
}



function applyKhataSpecsToModule(prefix, itm) {
  if (!itm) return;
  if (itm.alu_thick && document.getElementById(prefix + '_alu_thick')) {
    document.getElementById(prefix + '_alu_thick').value = itm.alu_thick;
  }
  if (itm.alu_color && document.getElementById(prefix + '_alu_color')) {
    var sel = document.getElementById(prefix + '_alu_color');
    var customInp = document.getElementById(prefix + '_alu_custom_color');
    if (itm.alu_color.indexOf('Powder Coated (') === 0 && customInp) {
      sel.value = 'Custom Color...';
      customInp.style.display = 'block';
      customInp.value = itm.alu_color.replace('Powder Coated (', '').replace(/\)$/, '');
    } else {
      sel.value = itm.alu_color;
      if (customInp) customInp.style.display = 'none';
    }
  }
  if (itm.glass_thick && document.getElementById(prefix + '_g_thick')) {
    document.getElementById(prefix + '_g_thick').value = itm.glass_thick;
  }
  if (itm.glass_type && document.getElementById(prefix + '_g_type')) {
    var cleanGt = itm.glass_type.replace(' + ACP Board', '');
    document.getElementById(prefix + '_g_type').value = cleanGt;
  }
  if (prefix === 'pt' && itm.category) {
    var c = itm.category;
    var presetEl = document.getElementById('pt_tube_preset');
    if (presetEl) {
      if (c.indexOf('2x1') !== -1) presetEl.value = '2x1_edge';
      else if (c.indexOf('1.75x1.75') !== -1) presetEl.value = '1.75x1.75';
      else if (c.indexOf('3x1.5') !== -1) presetEl.value = '3x1.5_edge';
      else if (c.indexOf('4x1.75') !== -1) presetEl.value = '4x1.75_base';
      else presetEl.value = '2.5x1.5_edge';
      applyPartitionTubePreset(presetEl.value);
    }
    var pmEl = document.getElementById('pt_panel_mode');
    if (pmEl) {
      if (c.indexOf('Full Glass') !== -1 && (!itm.glass_type || itm.glass_type.indexOf('ACP') === -1)) {
        pmEl.value = 'EQUAL_DIVIDE';
      } else {
        pmEl.value = 'OPTIMIZED_4X8';
      }
    }
  }
}


// =========================================================================
// DIRECT 1-CLICK SEND CALCULATOR ITEM TO BILL (WITH ALU & GLASS SPECS)
// =========================================================================
function sendModuleToBill(prefix) {
  var raw_h = safeEval(document.getElementById(prefix + '_h') ? document.getElementById(prefix + '_h').value : '0');
  var raw_w = safeEval(document.getElementById(prefix + '_w') ? document.getElementById(prefix + '_w').value : '0');
  if (raw_h <= 0 || raw_w <= 0) {
    alert("Please enter Height and Width first, then tap + ADD TO BILL.");
    return;
  }

  var unitSel = document.getElementById(prefix + '_unit');
  var is_mm = unitSel && unitSel.value.indexOf('Millimeter') !== -1;
  var h_in = is_mm ? (raw_h / 25.4) : raw_h;
  var w_in = is_mm ? (raw_w / 25.4) : raw_w;
  var h_ft = Number((h_in / 12.0).toFixed(2));
  var w_ft = Number((w_in / 12.0).toFixed(2));
  var sq_ft_one = (h_in * w_in) / 144.0;

  var qtyEl = document.getElementById(prefix + '_qty');
  var qty = qtyEl ? Math.max(1, parseInt(safeEval(qtyEl.value)) || 1) : 1;
  var locEl = document.getElementById(prefix + '_loc');
  var loc = locEl ? locEl.value.trim() : '';

  var aluColor = getModuleAluColor(prefix);
  var aluThick = getModuleAluThick(prefix);
  var gThickEl = document.getElementById(prefix + '_g_thick');
  var gTypeEl = document.getElementById(prefix + '_g_type');
  var gThick = gThickEl ? gThickEl.value.trim() : '5 mm';
  var gType = gTypeEl ? gTypeEl.value.trim() : 'Clear';

  var itemType = 'Aluminium Work';
  if (prefix === 'dm') {
    var dmTrack = document.getElementById('dm_type') ? document.getElementById('dm_type').value.split(' ')[0] : '2-Track';
    var dmHan = document.getElementById('dm_handle_hw') ? document.getElementById('dm_handle_hw').value.split(' ')[0] : '27x65';
    itemType = '27mm/40mm Series ' + dmHan + ' (' + dmTrack + ')';
  } else if (prefix === 'sl') {
    var slSys = document.getElementById('sl_sys') ? document.getElementById('sl_sys').value.replace(' System', '') : '18x40';
    var slTrk = document.getElementById('sl_type') ? document.getElementById('sl_type').value : '2-Track';
    itemType = 'Sliding ' + slSys + ' (' + slTrk + ')';
  } else if (prefix === 'cc') {
    var ccSer = document.getElementById('cc_series') ? document.getElementById('cc_series').value : '40 Series';
    itemType = 'Casement ' + ccSer;
  } else if (prefix === 'dr') {
    var drType = document.getElementById('dr_type') ? document.getElementById('dr_type').value : 'Standard Door';
    var hasMid = document.getElementById('dr_has_mid') ? (document.getElementById('dr_has_mid').value === 'yes') : true;
    if (drType !== '27mm/40mm Series System Door' && hasMid && gType.indexOf('ACP') === -1) {
      gType = gType + ' + Bottom ACP Board';
    }
    itemType = drType;
  } else if (prefix === 'pt') {
    var ptType = document.getElementById('pt_type') ? document.getElementById('pt_type').value : 'Fixed Partition';
    var tubeLbl = getPartitionTubeLabel();
    var pMode = document.getElementById('pt_panel_mode') ? document.getElementById('pt_panel_mode').value : 'OPTIMIZED_4X8';
    if (pMode !== 'EQUAL_DIVIDE' && gType.indexOf('ACP') === -1) {
      gType = gType + ' + Bottom ACP Board';
    }
    itemType = ptType + ' (' + tubeLbl + ')';
  }

  var isTough = gType.indexOf('Toughened') !== -1;
  var rate = calculateSuggestedRate(itemType, aluThick, aluColor, gThick, gType, isTough);
  var totalArea = sq_ft_one * qty;
  var totalPrice = totalArea * rate;

  billItems.push({
    type: itemType,
    location: loc,
    color: aluColor,
    thickness: aluThick,
    glass_thick: gThick,
    glass_type: gType,
    toughened: isTough,
    h: h_ft,
    w: w_ft,
    unit: 'ft',
    qty: qty,
    rate: rate,
    area: totalArea,
    price: totalPrice
  });

  // Also sync the Quotation screen selectors to match what the user selected
  if (document.getElementById('q_thick')) document.getElementById('q_thick').value = aluThick;
  if (document.getElementById('q_g_thick')) document.getElementById('q_g_thick').value = gThick;

  refreshQueueText();
  autoCalcAdvance();
  openScreen('quotation', 'PRO QUOTATION');
}


function saveMeasurementData(projectType, outId, matId) {
 const text = document.getElementById(outId).textContent + "\n" + document.getElementById(matId).textContent;
 if (!text.trim()) return;
 const measurements = JSON.parse(localStorage.getItem('sw_measurements') || '[]');
 const today = new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});
 measurements.unshift({
 id: Date.now(),
 date: today,
 project_type: projectType,
 details: text
 });
 localStorage.setItem('sw_measurements', JSON.stringify(measurements));
 syncToGoogleSheet('Measurements', [today, projectType, text]);
 if(currentCloudUser) syncAllDataToCloud(currentCloudUser.uid);
 alert("Measurement data saved successfully!");
 }


// ==========================================
// 3. SITE MEASUREMENT KHATA & ROOM ESTIMATOR
// ==========================================
// =========================================================================
// SMART WORKER PRO - SITE MEASUREMENT KHATA & ESTIMATION ENGINE
// Multi-Room Dimension Tracking, Auto Labour Costing & Multi-Cuts
// =========================================================================

// ========================================================
 // SMART SITE MEASUREMENT KHATA & ESTIMATION ENGINE
 // ========================================================
 let siteKhataItems = [];


// ========================================================
 // MULTI-PRODUCT AUTOMATED ROUTING & BATCH CUTTING ENGINE
 // Handles 40mm, 34mm, Partitions, Domal, Sliding, Doors simultaneously!
 // ========================================================
 function loadKhataItemToModule(idx) {
 const itm = siteKhataItems[idx];
 if (!itm) return;

 const cat = itm.category || "";

 if (cat.includes("uPVC Sliding")) {
 // Route to uPVC Sliding Screen
 openScreen('upvc_sliding', 'uPVC SLIDING WINDOW');
 if (document.getElementById('us_unit')) document.getElementById('us_unit').value = "Inch";
 if (document.getElementById('us_track')) document.getElementById('us_track').value = cat.includes("3-Track") ? "3-Track" : "2-Track";
 if (document.getElementById('us_h')) document.getElementById('us_h').value = itm.h;
 if (document.getElementById('us_w')) document.getElementById('us_w').value = itm.w;
 if (document.getElementById('us_qty')) document.getElementById('us_qty').value = itm.qty || 1;
 if (typeof calculateUpvcSliding === 'function') calculateUpvcSliding();
 alert(`Loaded ${itm.room} (${cat}) into uPVC Sliding Calculator!`);
 } else if (cat.includes("uPVC Casement")) {
 // Route to uPVC Casement Screen
 openScreen('upvc_casement', 'uPVC CASEMENT WINDOW');
 if (document.getElementById('uc_unit')) document.getElementById('uc_unit').value = "Inch";
 if (document.getElementById('uc_h')) document.getElementById('uc_h').value = itm.h;
 if (document.getElementById('uc_w')) document.getElementById('uc_w').value = itm.w;
 if (typeof calculateUpvcCasement === 'function') calculateUpvcCasement();
 alert(`Loaded ${itm.room} (${cat}) into uPVC Casement Calculator!`);
 } else if (cat.includes("uPVC Door")) {
 // Route to uPVC Door Screen
 openScreen('upvc_door', 'uPVC DOOR');
 if (document.getElementById('ud_unit')) document.getElementById('ud_unit').value = "Inch";
 if (document.getElementById('ud_h')) document.getElementById('ud_h').value = itm.h;
 if (document.getElementById('ud_w')) document.getElementById('ud_w').value = itm.w;
 if (document.getElementById('ud_loc')) document.getElementById('ud_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('ud_qty')) document.getElementById('ud_qty').value = itm.qty || 1;
 if (typeof calculateUpvcDoor === 'function') calculateUpvcDoor();
 alert(`Loaded ${itm.room} (${cat}) into uPVC Door Calculator!`);
 } else if (cat.includes("SS Glass Railing") || cat.includes("SS Pipe Railing") || cat.includes("Railing")) {
 // Route to SS & Glass Railing Screen
 openScreen('ss_railing', 'SS & GLASS RAILING');
 if (document.getElementById('ss_unit')) document.getElementById('ss_unit').value = "Inch";
 if (document.getElementById('ss_style')) document.getElementById('ss_style').value = cat.includes("Glass") ? "Glass" : "Pipe";
 if (document.getElementById('ss_h')) document.getElementById('ss_h').value = itm.h;
 if (document.getElementById('ss_len')) document.getElementById('ss_len').value = itm.w;
 if (typeof ssRefreshUI === 'function') ssRefreshUI();
 if (typeof calculateSsRailing === 'function') calculateSsRailing();
 alert(`Loaded ${itm.room} (${cat}) into SS & Glass Railing Studio!`);
 } else if (cat.includes("Casement")) {
 // Route to Casement 34mm / 40mm Screen
 openScreen('casement', 'CUSTOM CASEMENT');
 document.getElementById('cc_unit').value = "Inch";
 document.getElementById('cc_series').value = cat.includes("34") ? "34 Series" : "40 Series";
 document.getElementById('cc_h').value = itm.h;
 document.getElementById('cc_w').value = itm.w;
 if (document.getElementById('cc_loc')) document.getElementById('cc_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('cc_qty')) document.getElementById('cc_qty').value = itm.qty;
 applyKhataSpecsToModule('cc', itm);
 calculateCasement();
 alert(`Loaded ${itm.room} (${cat}) into Casement Calculator!`);
 } else if (cat.includes("Partition")) {
 // Route to Partition Screen
 openScreen('partition', 'PARTITION MASTER');
 document.getElementById('pt_unit').value = "Inch";
 document.getElementById('pt_type').value = cat.includes("Door") ? "Door + Partition" : "Fixed Partition";
 document.getElementById('pt_h').value = itm.h;
 document.getElementById('pt_w').value = itm.w;
 if (cat.includes("Door")) {
 const ptDhEl = document.getElementById('pt_dh');
 const ptDwEl = document.getElementById('pt_dw');
 if (ptDhEl) ptDhEl.value = "80";
 if (ptDwEl) ptDwEl.value = "32";
 }
 applyKhataSpecsToModule('pt', itm);
 calculatePartition();
 alert(`Loaded ${itm.room} into Partition Calculator!`);
 } else if (cat.includes("Domal")) {
 // Route to Domal Screen
 openScreen('domal', '27mm/40mm SERIES WINDOW');
 document.getElementById('dm_unit').value = "Inch";
 document.getElementById('dm_type').value = cat.includes("3-Track") ? "3-Track (3-Sash)" : (cat.includes("4-Track") ? "4-Track (4-Sash)" : "2-Track (2-Sash)");
 document.getElementById('dm_h').value = itm.h;
 document.getElementById('dm_w').value = itm.w;
 if (document.getElementById('dm_loc')) document.getElementById('dm_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('dm_qty')) document.getElementById('dm_qty').value = itm.qty;
 applyKhataSpecsToModule('dm', itm);
 calculateDomal();
 alert(`Loaded ${itm.room} into Domal Calculator!`);
 } else if (cat.includes("Sliding")) {
 // Route to Sliding Screen
 openScreen('sliding', 'SLIDING WINDOW');
 document.getElementById('sl_unit').value = "Inch";
 document.getElementById('sl_type').value = cat.includes("3-Track") ? "3-Track" : (cat.includes("4-Track") ? "4-Track" : "2-Track");
 document.getElementById('sl_sys').value = cat.includes("25x65") ? "25x65 System" : (cat.includes("25x50") ? "25x50 System" : "18x40 System");
 document.getElementById('sl_h').value = itm.h;
 document.getElementById('sl_w').value = itm.w;
 if (document.getElementById('sl_loc')) document.getElementById('sl_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('sl_qty')) document.getElementById('sl_qty').value = itm.qty;
 applyKhataSpecsToModule('sl', itm);
 calculateSliding();
 alert(`Loaded ${itm.room} into Sliding Calculator!`);
 } else if (cat.includes("Door")) {
 // Route to Door Screen
 openScreen('door', 'DOOR OPTION');
 document.getElementById('dr_unit').value = "Inch";
 document.getElementById('dr_type').value = cat.includes("Floor Spring") ? "Floor Spring Door" : (cat.includes("Domal") ? "27mm/40mm Series System Door" : "Standard Door");
 if (typeof onDoorTypeChanged === 'function') onDoorTypeChanged();
 document.getElementById('dr_h').value = itm.h;
 document.getElementById('dr_w').value = itm.w;
 if (document.getElementById('dr_loc')) document.getElementById('dr_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('dr_qty')) document.getElementById('dr_qty').value = itm.qty;
 applyKhataSpecsToModule('dr', itm);
 calculateDoor();
 alert(`Loaded ${itm.room} into Door Calculator!`);
 } else if (cat.includes("Ceiling")) {
 openScreen('ceiling', 'CEILING ESTIMATOR');
 document.getElementById('ce_type').value = cat.includes("PVC") ? "PVC Panel" : "Gypsum Board";
 document.getElementById('ce_l').value = Math.round(itm.h / 12);
 document.getElementById('ce_w').value = Math.round(itm.w / 12);
 calculateCeiling();
 alert(`Loaded ${itm.room} into Ceiling Calculator!`);
 }
 }

 function processAllKhataCutsAtOnce() {
 if (siteKhataItems.length === 0) {
 alert("Khata is empty! Please add site measurements first.");
 return;
 }

 let casementCount = 0, partitionCount = 0, domalCount = 0, slidingCount = 0, doorCount = 0, upvcCount = 0, railingCount = 0;

 // Clear existing modules to receive fresh site data
 clearCasement();
 clearPartition();
 clearDomal();
 clearSliding();
 clearDoor();

 siteKhataItems.forEach(itm => {
 const cat = itm.category || "";

 if (cat.includes("uPVC Sliding")) {
 upvcCount += (itm.qty || 1);
 if (document.getElementById('us_unit')) document.getElementById('us_unit').value = "Inch";
 if (document.getElementById('us_track')) document.getElementById('us_track').value = cat.includes("3-Track") ? "3-Track" : "2-Track";
 if (document.getElementById('us_h')) document.getElementById('us_h').value = itm.h;
 if (document.getElementById('us_w')) document.getElementById('us_w').value = itm.w;
 if (document.getElementById('us_qty')) document.getElementById('us_qty').value = itm.qty || 1;
 if (typeof calculateUpvcSliding === 'function') calculateUpvcSliding();
 } else if (cat.includes("uPVC Casement")) {
 upvcCount += (itm.qty || 1);
 if (document.getElementById('uc_unit')) document.getElementById('uc_unit').value = "Inch";
 if (document.getElementById('uc_h')) document.getElementById('uc_h').value = itm.h;
 if (document.getElementById('uc_w')) document.getElementById('uc_w').value = itm.w;
 if (typeof calculateUpvcCasement === 'function') calculateUpvcCasement();
 } else if (cat.includes("uPVC Door")) {
 upvcCount += (itm.qty || 1);
 if (document.getElementById('ud_unit')) document.getElementById('ud_unit').value = "Inch";
 if (document.getElementById('ud_h')) document.getElementById('ud_h').value = itm.h;
 if (document.getElementById('ud_w')) document.getElementById('ud_w').value = itm.w;
 if (document.getElementById('ud_loc')) document.getElementById('ud_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('ud_qty')) document.getElementById('ud_qty').value = itm.qty || 1;
 if (typeof calculateUpvcDoor === 'function') calculateUpvcDoor();
 } else if (cat.includes("SS Glass Railing") || cat.includes("SS Pipe Railing") || cat.includes("Railing")) {
 railingCount += (itm.qty || 1);
 if (document.getElementById('ss_unit')) document.getElementById('ss_unit').value = "Inch";
 if (document.getElementById('ss_style')) document.getElementById('ss_style').value = cat.includes("Glass") ? "Glass" : "Pipe";
 if (document.getElementById('ss_h')) document.getElementById('ss_h').value = itm.h;
 if (document.getElementById('ss_len')) document.getElementById('ss_len').value = itm.w;
 if (typeof calculateSsRailing === 'function') calculateSsRailing();
 } else if (cat.includes("Casement")) {
 casementCount += itm.qty;
 document.getElementById('cc_unit').value = "Inch";
 document.getElementById('cc_series').value = cat.includes("34") ? "34 Series" : "40 Series";
 document.getElementById('cc_h').value = itm.h;
 document.getElementById('cc_w').value = itm.w;
 if (document.getElementById('cc_loc')) document.getElementById('cc_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('cc_qty')) document.getElementById('cc_qty').value = itm.qty;
 applyKhataSpecsToModule('cc', itm);
 calculateCasement();
 } else if (cat.includes("Partition")) {
 partitionCount += itm.qty;
 document.getElementById('pt_unit').value = "Inch";
 document.getElementById('pt_type').value = cat.includes("Door") ? "Door + Partition" : "Fixed Partition";
 document.getElementById('pt_h').value = itm.h;
 document.getElementById('pt_w').value = itm.w;
 if (cat.includes("Door")) {
 const ptDhEl = document.getElementById('pt_dh');
 const ptDwEl = document.getElementById('pt_dw');
 if (ptDhEl) ptDhEl.value = "80";
 if (ptDwEl) ptDwEl.value = "32";
 }
 applyKhataSpecsToModule('pt', itm);
 for (let pq = 0; pq < (itm.qty || 1); pq++) calculatePartition();
 } else if (cat.includes("Domal")) {
 domalCount += itm.qty;
 document.getElementById('dm_unit').value = "Inch";
 document.getElementById('dm_type').value = cat.includes("3-Track") ? "3-Track (3-Sash)" : (cat.includes("4-Track") ? "4-Track (4-Sash)" : "2-Track (2-Sash)");
 document.getElementById('dm_h').value = itm.h;
 document.getElementById('dm_w').value = itm.w;
 if (document.getElementById('dm_loc')) document.getElementById('dm_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('dm_qty')) document.getElementById('dm_qty').value = itm.qty;
 applyKhataSpecsToModule('dm', itm);
 calculateDomal();
 } else if (cat.includes("Sliding")) {
 slidingCount += itm.qty;
 document.getElementById('sl_unit').value = "Inch";
 document.getElementById('sl_type').value = cat.includes("3-Track") ? "3-Track" : (cat.includes("4-Track") ? "4-Track" : "2-Track");
 document.getElementById('sl_sys').value = cat.includes("25x65") ? "25x65 System" : (cat.includes("25x50") ? "25x50 System" : "18x40 System");
 document.getElementById('sl_h').value = itm.h;
 document.getElementById('sl_w').value = itm.w;
 if (document.getElementById('sl_loc')) document.getElementById('sl_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('sl_qty')) document.getElementById('sl_qty').value = itm.qty;
 applyKhataSpecsToModule('sl', itm);
 calculateSliding();
 } else if (cat.includes("Door")) {
 doorCount += itm.qty;
 document.getElementById('dr_unit').value = "Inch";
 document.getElementById('dr_type').value = cat.includes("Floor Spring") ? "Floor Spring Door" : (cat.includes("Domal") ? "27mm/40mm Series System Door" : "Standard Door");
 if (typeof onDoorTypeChanged === 'function') onDoorTypeChanged();
 document.getElementById('dr_h').value = itm.h;
 document.getElementById('dr_w').value = itm.w;
 if (document.getElementById('dr_loc')) document.getElementById('dr_loc').value = `${itm.room} [${itm.tag}]`;
 if (document.getElementById('dr_qty')) document.getElementById('dr_qty').value = itm.qty;
 applyKhataSpecsToModule('dr', itm);
 calculateDoor();
 }
 });

 // Transfer into Quotation
 convertKhataToQuotation();

 const summary = `SUCCESSFULLY PROCESSED ALL SITE PRODUCTS!\n----------------------------------------\n• Casement 40mm/34mm: ${casementCount} Windows\n• Partitions (Fixed/Door): ${partitionCount} Grids\n• Domal Windows: ${domalCount} Windows\n• Sliding Windows: ${slidingCount} Windows\n• Doors: ${doorCount} Doors\n• uPVC Windows/Doors: ${upvcCount} Units\n• SS & Glass Railings: ${railingCount} Units\n\nAll cutting sizes, profile purchase sticks, glass lists, and client billing have been generated!`;
 alert(summary);
 }

 function getLabourRateForCategory(cat) {
 const cost_data = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 if (cat.includes("Domal")) return parseFloat(cost_data['27mm/40mm Series Window Labour']) || 50.0;
 if (cat.includes("Casement")) return parseFloat(cost_data['Casement Labour']) || 60.0;
 if (cat.includes("Door")) return parseFloat(cost_data['Door Master Labour']) || 65.0;
 if (cat.includes("Partition")) return parseFloat(cost_data['Partition Labour']) || 40.0;
 return parseFloat(cost_data['Sliding Window Labour']) || 35.0;
 }

 function addOpeningToKhata() {
 const room = document.getElementById('sk_room').value.trim() || "General Room";
 const tag = document.getElementById('sk_tag').value.trim() || `Unit-${siteKhataItems.length + 1}`;
 const cat = document.getElementById('sk_category').value;
 const h = safeEval(document.getElementById('sk_h').value);
 const w = safeEval(document.getElementById('sk_w').value);
 const qty = Math.max(1, parseInt(document.getElementById('sk_qty').value) || 1);
 const aluColor = getModuleAluColor('sk');
 const aluThick = getModuleAluThick('sk');
 const gType = document.getElementById('sk_glass') ? document.getElementById('sk_glass').value : 'Clear';
 const gThick = document.getElementById('sk_g_thick') ? document.getElementById('sk_g_thick').value : '5 mm';
 const glass = aluThick + ' ' + aluColor + ' | ' + gThick + ' ' + gType;

 if (h === 0 || w === 0) {
 alert("Please enter valid Height and Width in inches.");
 return;
 }

 const sq_ft_per_pc = (h * w) / 144.0;
 const total_sqft = sq_ft_per_pc * qty;
 const labour_rate = getLabourRateForCategory(cat);
 const labour_cost = total_sqft * labour_rate;
 const est_rate = calculateSuggestedRate(cat, aluThick, aluColor, gThick, gType, gType.includes("Toughened"));
 const est_price = total_sqft * est_rate;

 siteKhataItems.push({
 id: Date.now(),
 room: room,
 tag: tag,
 category: cat,
 h: h,
 w: w,
 qty: qty,
 alu_color: aluColor,
 alu_thick: aluThick,
 glass_thick: gThick,
 glass_type: gType,
 glass: glass,
 sqft_pc: sq_ft_per_pc,
 total_sqft: total_sqft,
 labour_rate: labour_rate,
 labour_cost: labour_cost,
 est_rate: est_rate,
 est_price: est_price
 });

 renderKhataTable();
 updateKhataSummary();

 // Clear size inputs for next entry
 document.getElementById('sk_tag').value = "";
 document.getElementById('sk_h').value = "";
 document.getElementById('sk_w').value = "";
 document.getElementById('sk_qty').value = "1";
 }

 function deleteKhataItem(idx) {
 siteKhataItems.splice(idx, 1);
 renderKhataTable();
 updateKhataSummary();
 }

 function clearSiteKhata() {
 if (confirm("Start a new site? Current entries will be cleared.")) {
 siteKhataItems = [];
 document.getElementById('sk_client_name').value = "";
 document.getElementById('sk_client_phone').value = "";
 document.getElementById('sk_site_loc').value = "";
 renderKhataTable();
 updateKhataSummary();
 }
 }

 function renderKhataTable() {
 const container = document.getElementById('sk_entries_container');
 if (siteKhataItems.length === 0) {
 container.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px;">No site openings recorded yet. Add an opening above!</div>`;
 return;
 }

 let html = `<table style="width:100%; border-collapse:collapse; text-align:left;">
 <thead>
 <tr style="background:#f1f5f9; border-bottom:1px solid #cbd5e1; font-size:0.72rem; color:#475569;">
 <th style="padding:4px;">#</th>
 <th style="padding:4px;">Room / Tag</th>
 <th style="padding:4px;">Type</th>
 <th style="padding:4px;">Size (HxW)</th>
 <th style="padding:4px; text-align:center;">Qty</th>
 <th style="padding:4px; text-align:right;">Sq.Ft</th>
 <th style="padding:4px; text-align:right;">Labour</th>
 <th style="padding:4px; text-align:center;">Action</th>
 </tr>
 </thead>
 <tbody>`;

 siteKhataItems.forEach((itm, idx) => {
 html += `<tr style="border-bottom:1px solid #f1f5f9;">
 <td style="padding:4px; color:#64748b;">${idx + 1}</td>
 <td style="padding:4px; font-weight:bold; color:#1e293b;">${escapeHtml(itm.room)}<br><span style="color:#0284c7; font-size:0.68rem;">[${escapeHtml(itm.tag)}]</span></td>
 <td style="padding:4px; font-size:0.7rem;">${escapeHtml(itm.category)}</td>
 <td style="padding:4px; font-weight:600;">${itm.h}" x ${itm.w}"</td>
 <td style="padding:4px; text-align:center; font-weight:bold;">${itm.qty}</td>
 <td style="padding:4px; text-align:right;">${itm.total_sqft.toFixed(1)}</td>
 <td style="padding:4px; text-align:right; color:#ea580c; font-weight:600;">Rs ${Math.round(itm.labour_cost)}</td>
 <td style="padding:4px; text-align:center; white-space:nowrap;">
 <button onclick="loadKhataItemToModule(${idx})" style="background:#e0f2fe; color:#0284c7; border:1px solid #bae6fd; border-radius:4px; padding:2px 6px; font-size:0.68rem; font-weight:bold; cursor:pointer; margin-right:3px;" title="Open in Calculator">Load &rarr;</button>
 <button onclick="deleteKhataItem(${idx})" style="background:#fee2e2; color:#dc2626; border:none; border-radius:4px; padding:2px 6px; cursor:pointer;">✕</button>
 </td>
 </tr>`;
 });

 html += `</tbody></table>`;
 container.innerHTML = html;
 }

 function updateKhataSummary() {
 const totalUnits = siteKhataItems.reduce((a, b) => a + b.qty, 0);
 const totalSqft = siteKhataItems.reduce((a, b) => a + b.total_sqft, 0);
 const totalLabour = siteKhataItems.reduce((a, b) => a + b.labour_cost, 0);
 const totalAmount = siteKhataItems.reduce((a, b) => a + b.est_price, 0);

 document.getElementById('sk_total_units').textContent = `${totalUnits} Pcs`;
 document.getElementById('sk_total_sqft').textContent = totalSqft.toFixed(1);
 document.getElementById('sk_total_labour').textContent = `Rs ${Math.round(totalLabour).toLocaleString('en-IN')}`;
 document.getElementById('sk_total_amount').textContent = `Rs ${Math.round(totalAmount).toLocaleString('en-IN')}`;
 }

 function convertKhataToQuotation() {
 if (siteKhataItems.length === 0) {
 alert("Khata is empty! Please record measurements first.");
 return;
 }

 const clientName = document.getElementById('sk_client_name').value.trim();
 const clientPhone = document.getElementById('sk_client_phone').value.trim();
 const siteLoc = document.getElementById('sk_site_loc').value.trim();

 if (clientName) document.getElementById('q_name').value = clientName;
 if (clientPhone) document.getElementById('q_phone').value = clientPhone;
 if (siteLoc) {
 document.getElementById('q_addr').value = siteLoc;
 if (document.getElementById('q_site_addr')) document.getElementById('q_site_addr').value = siteLoc;
 }

 billItems = [];
 siteKhataItems.forEach(itm => {
 billItems.push({
 type: itm.category,
 location: `${itm.room} [${itm.tag}]`,
 color: itm.alu_color || "Powder Coated Black",
 thickness: itm.alu_thick || "1.2 mm",
 glass_thick: itm.glass_thick || "5 mm",
 glass_type: itm.glass_type || itm.glass,
 toughened: itm.glass.includes("Toughened"),
 h: itm.h / 12.0, // convert inches to feet
 w: itm.w / 12.0,
 unit: "ft",
 qty: itm.qty,
 rate: itm.est_rate,
 area: itm.total_sqft,
 price: itm.est_price
 });
 });

 refreshQueueText();
 autoCalcAdvance();
 openScreen('quotation', 'PRO QUOTATION');
 alert("All site openings transferred into Client Quotation successfully!");
 }

 function exportSiteKhataMasterPdf() {
 if (!isAppActivated()) {
 alert("PRO activation is required to generate Site Khata Master PDFs.");
 openScreen('activation', 'PRO UPGRADE & PLANS');
 return;
 }

 if (siteKhataItems.length === 0) {
 alert("Khata is empty! Please record measurements first.");
 return;
 }

 var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null); if (!jsPDF) { alert("PDF library is loading, please try again."); return; }
 const doc = new jsPDF('l', 'mm', 'a4');

 const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
 const shop_name = (profile.shop_name || "SMART WORKER ALUMINIUM").toUpperCase();
 const contact = profile.phone || "N/A";
 const addr = profile.address || "";
 const clientName = document.getElementById('sk_client_name').value.trim() || "Valued Client";
 const clientPhone = document.getElementById('sk_client_phone').value.trim() || "N/A";
 const siteLoc = document.getElementById('sk_site_loc').value.trim() || "Project Site";
 const today = new Date().toLocaleDateString('en-GB');

 drawDocHeaderWithLogo(doc, "MASTER SITE MEASUREMENT & JOB CARD", "Site: " + siteLoc, [30, 58, 138]);

 // Client & Site Card
 doc.setFillColor(248, 250, 252);
 doc.setDrawColor(203, 213, 225);
 doc.roundedRect(14, 36, 182, 16, 2, 2, 'FD');

 doc.setFont("helvetica", "bold");
 doc.setFontSize(8);
 doc.setTextColor(15, 23, 42);
 doc.text(`CLIENT: ${clientName.toUpperCase()} | Phone: ${clientPhone}`, 18, 42);
 doc.text(`SITE LOCATION: ${siteLoc}`, 18, 47);
 doc.text(`DATE RECORDED: ${today}`, 192, 42, { align: "right" });
 doc.text(`STATUS: ACTIVE FABRICATION ORDER`, 192, 47, { align: "right" });

 // Table 1: Room by Room Measurement Khata
 const khataRows = siteKhataItems.map((itm, i) => [
 i + 1,
 itm.room,
 itm.tag,
 itm.category,
 `${itm.h}" x ${itm.w}"`,
 `${itm.qty} Pcs`,
 `${itm.total_sqft.toFixed(1)}`,
 `Rs ${Math.round(itm.labour_cost)}`,
 itm.glass
 ]);

 const totalUnits = siteKhataItems.reduce((a, b) => a + b.qty, 0);
 const totalSqft = siteKhataItems.reduce((a, b) => a + b.total_sqft, 0);
 const totalLabour = siteKhataItems.reduce((a, b) => a + b.labour_cost, 0);

 khataRows.push([
 { content: "TOTAL SITE SUMMARY", colSpan: 4, styles: { halign: 'right', fontStyle: 'bold', fillColor: [241, 245, 249] } },
 { content: "-", styles: { halign: 'center' } },
 { content: `${totalUnits} Pcs`, styles: { halign: 'center', fontStyle: 'bold', fillColor: [224, 242, 254] } },
 { content: `${totalSqft.toFixed(1)} Sq.Ft`, styles: { halign: 'center', fontStyle: 'bold', fillColor: [224, 242, 254] } },
 { content: `Rs ${Math.round(totalLabour)}`, styles: { halign: 'center', fontStyle: 'bold', textColor: [234, 88, 12], fillColor: [255, 237, 213] } },
 { content: "Full Site Handover", styles: { fontSize: 7 } }
 ]);

 doc.autoTable({
 startY: 55,
 head: [['#', 'Room / Floor', 'Tag', 'Profile Category', 'Size (HxW)', 'Qty', 'Sq.Ft', 'Labour', 'Glass / Spec']],
 body: khataRows,
 theme: 'grid',
 headStyles: {
 fillColor: [30, 58, 138],
 textColor: [255, 255, 255],
 fontStyle: 'bold',
 fontSize: 8,
 halign: 'center'
 },
 styles: {
 fontSize: 7.5,
 cellPadding: 2,
 lineColor: [203, 213, 225],
 lineWidth: 0.2
 },
 columnStyles: {
 0: { cellWidth: 8, halign: 'center' },
 1: { cellWidth: 26, fontStyle: 'bold' },
 2: { cellWidth: 16, halign: 'center', fontStyle: 'bold', textColor: [2, 132, 199] },
 3: { cellWidth: 38 },
 4: { cellWidth: 22, halign: 'center', fontStyle: 'bold' },
 5: { cellWidth: 14, halign: 'center', fontStyle: 'bold' },
 6: { cellWidth: 16, halign: 'center' },
 7: { cellWidth: 18, halign: 'center', fontStyle: 'bold', textColor: [234, 88, 12] },
 8: { cellWidth: 24 }
 }
 });

 let currentY = doc.lastAutoTable.finalY + 8;
 if (currentY > 230) { doc.addPage(); currentY = 16; }

  doc.save(`SiteKhata_${clientName.replace(/\s+/g, '_')}_${today.replace(/\//g, '-')}.pdf`);
 }

 function exportKhataMaterialOrderPdf() {
 if (!isAppActivated()) {
 alert("PRO activation is required to generate Material Order Slips.");
 openScreen('activation', 'PRO UPGRADE & PLANS');
 return;
 }

 if (siteKhataItems.length === 0) {
 alert("Khata is empty! Please record measurements first.");
 return;
 }

 // Consolidate buckets for all items
 const siteBuckets = {};
 const siteGlass = {};

 siteKhataItems.forEach(itm => {
 const catKey = itm.category.split(' ')[0] + " Profiles";
 if (!siteBuckets[catKey]) siteBuckets[catKey] = [];
 // Approximate profile perimeter in feet
 const runFt = ((itm.h + itm.w) * 2 / 12) * itm.qty;
 siteBuckets[catKey].push(runFt * 12);

 const gKey = `${itm.h - 4}" x ${Math.round(itm.w / 2)}" (${itm.glass})`;
 siteGlass[gKey] = (siteGlass[gKey] || 0) + (itm.qty * 2);
 });

 exportAluPurchasePdf("Site_Khata_Material_Order", "Full Site Material Order", siteBuckets);
 }

 function shareKhataWhatsApp() {
 if (siteKhataItems.length === 0) {
 alert("Khata is empty! Please record measurements first.");
 return;
 }

 const clientName = document.getElementById('sk_client_name').value.trim() || "Client";
 const siteLoc = document.getElementById('sk_site_loc').value.trim() || "Site";
 const totalUnits = siteKhataItems.reduce((a, b) => a + b.qty, 0);
 const totalSqft = siteKhataItems.reduce((a, b) => a + b.total_sqft, 0);
 const totalLabour = siteKhataItems.reduce((a, b) => a + b.labour_cost, 0);
 const totalAmount = siteKhataItems.reduce((a, b) => a + b.est_price, 0);

 let msg = `*SMART WORKER PRO - SITE MEASUREMENT KHATA*\n`;
 msg += `Client: ${clientName}\nSite: ${siteLoc}\n`;
 msg += `------------------------------------\n`;
 msg += `Total Units: ${totalUnits} Pcs\nTotal Area: ${totalSqft.toFixed(1)} Sq.Ft\n`;
 msg += `Total Labour: Rs ${Math.round(totalLabour).toLocaleString('en-IN')}\n`;
 msg += `Est. Total: Rs ${Math.round(totalAmount).toLocaleString('en-IN')}\n`;
 msg += `------------------------------------\n`;
 msg += `*ROOM-WISE OPENINGS:*\n`;

 siteKhataItems.forEach((itm, i) => {
 msg += `${i + 1}. [${itm.room} - ${itm.tag}] ${itm.category}\n Size: ${itm.h}"x${itm.w}" | Qty: ${itm.qty} | ${itm.total_sqft.toFixed(1)} Sq.Ft\n`;
 });

 msg += `\n-- Powered by Smart Worker Pro Fabrication Systems --`;
 const encoded = encodeURIComponent(msg);
 window.open(`https://wa.me/?text=${encoded}`, '_blank');
 }

 function numberToWordsINR(amount) {
 const num = Math.round(amount);
 if (num === 0) return "Zero Rupees Only";
 const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
 const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

 function convertTwoDigits(n) {
 if (n < 20) return a[n];
 return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
 }

 function convertThreeDigits(n) {
 let str = '';
 if (Math.floor(n / 100) > 0) {
 str += a[Math.floor(n / 100)] + ' Hundred ';
 n %= 100;
 }
 if (n > 0) str += convertTwoDigits(n);
 return str.trim();
 }

 let crore = Math.floor(num / 10000000);
 let remainder = num % 10000000;
 let lakh = Math.floor(remainder / 100000);
 remainder = remainder % 100000;
 let thousand = Math.floor(remainder / 1000);
 remainder = remainder % 1000;
 let hundred = remainder;

 let res = '';
 if (crore > 0) res += convertTwoDigits(crore) + ' Crore ';
 if (lakh > 0) res += convertTwoDigits(lakh) + ' Lakh ';
 if (thousand > 0) res += convertTwoDigits(thousand) + ' Thousand ';
 if (hundred > 0) res += convertThreeDigits(hundred) + ' ';

 return 'INR ' + res.trim() + ' Only';
 }



// ==========================================
// 4. PROFESSIONAL BILLING & GST INVOICE GENERATOR
// ==========================================
// =========================================================================
// SMART WORKER PRO - PRO QUOTATION & GST INVOICE BILLING ENGINE
// Item Queuing, Live Discounts, GST (18%), Milestones & PDF Bill Printing
// =========================================================================

 // ========================================================
 // 9. PRO QUOTATION & DYNAMIC COSTING ENGINE
 // ========================================================
 let billItems = [];

 function calculateSuggestedRate(w_type, thickness, color, glass_thick, glass_type, toughened) {
 const cost_data = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 let thick_val = 1.5;
 try { thick_val = parseFloat(thickness.replace('mm', '').trim()) || 1.5; } catch(e){}

 if (w_type.includes('uPVC')) {
   let uRate = 480;
   if (w_type.includes('3-Track') && w_type.includes('Door')) uRate = 720;
   else if (w_type.includes('3-Track')) uRate = 580;
   else if (w_type.includes('2.5-Track')) uRate = 540;
   else if (w_type.includes('Double') || w_type.includes('French')) uRate = 680;
   else if (w_type.includes('Single Door')) uRate = 650;
   else if (w_type.includes('Casement')) uRate = 620;
   else if (w_type.includes('Fixed')) uRate = 420;
   if (toughened) uRate += 55;
   if (glass_type && glass_type.includes('DGU')) uRate += 140;
   if (color && !color.toLowerCase().includes('white') && !color.toLowerCase().includes('silver')) uRate += 45;
   return uRate;
 }
 const is_domal = w_type.includes('Domal');
 let base_wt = 0.90;

 if (w_type.includes('4-Track') || w_type.includes('Center Open')) base_wt = (is_domal ? 1.80 : 1.40) * (thick_val / 1.5);
 else if (w_type.includes('3-Track')) base_wt = (is_domal ? 1.45 : 1.10) * (thick_val / 1.5);
 else if (w_type.includes('2-Track')) base_wt = (is_domal ? 1.05 : 0.80) * (thick_val / 1.5);
 else if (w_type.includes('Casement')) base_wt = 1.15 * (thick_val / 1.5);
 else if (w_type.includes('Door')) base_wt = 1.35 * (thick_val / 1.5);
 else if (w_type.includes('Partition')) {
   let p_base = 0.90;
   if (w_type.includes('2x1') || w_type.includes('2"x1"')) p_base = 0.72;
   else if (w_type.includes('1.75')) p_base = 0.82;
   else if (w_type.includes('3x1.5') || w_type.includes('3"x1.5"')) p_base = 1.15;
   else if (w_type.includes('4x1.75') || w_type.includes('4"x1.75"') || w_type.includes('4x1.5') || w_type.includes('4"x1.5"')) p_base = 1.45;
   base_wt = p_base * (thick_val / 1.5);
 }
 else if (w_type.includes('Ceiling')) return w_type.includes('Gypsum') ? 110.0 : 95.0;

 let alu_kg_rate = 260.0;
 if (is_domal) {
 if (color.includes('Wooden')) alu_kg_rate = parseFloat(cost_data['27mm/40mm Series Wooden Finish (Rs/Kg)']) || 365.0;
 else if (color.includes('Powder')) alu_kg_rate = parseFloat(cost_data['27mm/40mm Series Powder Coated (Rs/Kg)']) || 310.0;
 else if (['Golden', 'Gold', 'Champagne', 'SS'].some(c => color.includes(c))) alu_kg_rate = (parseFloat(cost_data['27mm/40mm Series Anodized (Rs/Kg)']) || 295.0) + 15.0;
 else if (color.includes('Anodized')) alu_kg_rate = parseFloat(cost_data['27mm/40mm Series Anodized (Rs/Kg)']) || 295.0;
 else alu_kg_rate = parseFloat(cost_data['27mm/40mm Series Mill/Natural (Rs/Kg)']) || 280.0;
 } else if (w_type.includes('Door')) {
 alu_kg_rate = parseFloat(cost_data['Door Master Material (Rs/Kg)']) || 270.0;
 if (color.includes('Wooden')) alu_kg_rate += 75.0;
 else if (color.includes('Powder')) alu_kg_rate += 25.0;
 else if (color.includes('Golden') || color.includes('Champagne')) alu_kg_rate += 15.0;
 } else if (w_type.includes('Partition')) {
 alu_kg_rate = parseFloat(cost_data['Partition Material (Rs/Kg)']) || 265.0;
 if (color.includes('Wooden')) alu_kg_rate += 75.0;
 else if (color.includes('Powder')) alu_kg_rate += 25.0;
 else if (color.includes('Golden') || color.includes('Champagne')) alu_kg_rate += 15.0;
 } else if (w_type.includes('Casement')) {
 alu_kg_rate = parseFloat(cost_data['Casement Material (Rs/Kg)']) || 275.0;
 if (color.includes('Wooden')) alu_kg_rate += 75.0;
 else if (color.includes('Powder')) alu_kg_rate += 25.0;
 else if (color.includes('Golden') || color.includes('Champagne')) alu_kg_rate += 15.0;
 } else {
 if (color.includes('Wooden')) alu_kg_rate = parseFloat(cost_data['Sliding Wooden Finish (Rs/Kg)']) || 345.0;
 else if (color.includes('Powder')) alu_kg_rate = parseFloat(cost_data['Sliding Powder Coated (Rs/Kg)']) || 290.0;
 else if (['Golden', 'Gold', 'Champagne', 'SS'].some(c => color.includes(c))) alu_kg_rate = (parseFloat(cost_data['Sliding Anodized (Rs/Kg)']) || 275.0) + 15.0;
 else if (color.includes('Anodized')) alu_kg_rate = parseFloat(cost_data['Sliding Anodized (Rs/Kg)']) || 275.0;
 else alu_kg_rate = parseFloat(cost_data['Sliding Mill/Natural (Rs/Kg)']) || 260.0;
 }

 const alu_cost = base_wt * alu_kg_rate;
 const clean_g_thick = String(glass_thick).replace('Glass', '').replace('mm', '').trim();
 const glass_multipliers = { '3.5': 0.80, '4': 0.88, '4.0': 0.88, '5': 1.00, '5.0': 1.00, '6': 1.25, '6.0': 1.25, '8': 1.80, '8.0': 1.80, '10': 2.35, '10.0': 2.35, '12': 3.00, '12.0': 3.00 };
 const g_mult = glass_multipliers[clean_g_thick] || 1.0;
 const base_clear_sqft = parseFloat(cost_data['Clear Glass (Rs/Sq.Ft)']) || 35.0;

 let glass_cost = base_clear_sqft * g_mult;
 const gtStr = String(glass_type);
 if (String(glass_thick).includes('DGU') || gtStr.includes('DGU') || gtStr.includes('Double')) {
 glass_cost = 195.0;
 } else if (gtStr.includes('Laminated')) {
 glass_cost = (base_clear_sqft * g_mult) + 65.0;
 } else if (gtStr.includes('Solar')) {
 glass_cost = (base_clear_sqft * g_mult) + 55.0;
 } else {
 if (gtStr.includes('One Way') || gtStr.includes('Reflective')) {
 const refl_base = parseFloat(cost_data['Reflective Glass (Rs/Sq.Ft)']) || 55.0;
 glass_cost += Math.max(15.0, refl_base - base_clear_sqft);
 } else if (gtStr.includes('Extra Clear')) {
 glass_cost += 18.0;
 } else if (gtStr.includes('Tinted')) {
 glass_cost += 12.0;
 } else if (gtStr.includes('Frosted') || gtStr.includes('Pinhead') || gtStr.includes('Bajri')) {
 glass_cost += 10.0;
 }
 if (gtStr.includes('ACP') || String(w_type).includes('ACP')) {
 glass_cost += 15.0;
 }
 }

 const is_toughened = typeof toughened === 'boolean' ? toughened : ['Toughened', 'Yes', 'True', '1'].some(w => String(toughened).includes(w));
 const tough_extra = parseFloat(cost_data['Toughened Extra (Rs/Sq.Ft)']) || 25.0;
 if (is_toughened) {
 if (['8.0', '10.0', '12.0'].some(g => clean_g_thick.includes(g))) glass_cost += tough_extra * 1.4;
 else glass_cost += tough_extra;
 }

 const hw_cost = is_domal ? 55.0 : 35.0;
 let labour_cost = 35.0, margin = 0.15;
 if (is_domal) {
 labour_cost = parseFloat(cost_data['27mm/40mm Series Window Labour']) || 50.0;
 margin = (parseFloat(cost_data['27mm/40mm Series Profit (%)']) || 20.0) / 100.0;
 } else if (w_type.includes('Casement')) {
 labour_cost = parseFloat(cost_data['Casement Labour']) || 60.0;
 margin = (parseFloat(cost_data['Casement Profit (%)']) || 25.0) / 100.0;
 } else if (w_type.includes('Door')) {
 labour_cost = parseFloat(cost_data['Door Master Labour']) || 65.0;
 margin = (parseFloat(cost_data['Door Profit (%)']) || 20.0) / 100.0;
 } else if (w_type.includes('Partition')) {
 labour_cost = parseFloat(cost_data['Partition Labour']) || 40.0;
 margin = (parseFloat(cost_data['Door Profit (%)']) || 18.0) / 100.0;
 } else {
 labour_cost = parseFloat(cost_data['Sliding Window Labour']) || 35.0;
 margin = (parseFloat(cost_data['Sliding Profit (%)']) || 15.0) / 100.0;
 }

 const sub_cost = alu_cost + glass_cost + hw_cost + labour_cost;
 const final_rate = Math.round((sub_cost * (1.0 + margin)) / 10) * 10;
 return Math.max(150.0, final_rate);
 }

 function updateSuggestedRate() {
 const w_type = document.getElementById('q_type').value;
 const color = getModuleAluColor('q');
 const thick = document.getElementById('q_thick').value;
 const g_thick = document.getElementById('q_g_thick').value;
 const g_type = document.getElementById('q_g_type').value;
 const tough = document.getElementById('q_tough').value.includes("Toughened");

 const uBox = document.getElementById('q_upvc_spec_box');
 if (uBox) uBox.style.display = w_type.includes('uPVC') ? 'block' : 'none';
 const rate = calculateSuggestedRate(w_type, thick, color, g_thick, g_type, tough);
 document.getElementById('q_rate').value = rate;
 }

 
// =========================================================================
// CUSTOMER KHATA HISTORY & PREVIOUS DUE AUTO-SYNC
// =========================================================================
let activeCustomerPreviousDue = 0;
let activeCustomerKhataObj = null;

function handleCustomerPhoneAutoLookup(inputVal) {
  if (!inputVal) {
    resetCustomerKhataStatusBox();
    return;
  }
  const clean = String(inputVal).replace(/\D/g, '');
  if (clean.length >= 4) {
    lookupCustomerByPhone(clean);
  } else {
    resetCustomerKhataStatusBox();
  }
}

function lookupCustomerByPhone(searchDigits) {
  const customers = JSON.parse(localStorage.getItem('sw_customers') || '{}');
  for (const phone in customers) {
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone === searchDigits || cleanPhone.endsWith(searchDigits)) {
      populateFoundCustomer(customers[phone], phone);
      return true;
    }
  }
  return false;
}

function populateFoundCustomer(cust, phoneKey) {
  activeCustomerKhataObj = cust;
  activeCustomerPreviousDue = Math.max(0, Number(cust.total_due) || 0);

  const nameInput = document.getElementById('q_name');
  const phoneInput = document.getElementById('q_phone');
  const addrInput = document.getElementById('q_addr');

  if (nameInput && (!nameInput.value || nameInput.value === 'Customer')) {
    nameInput.value = cust.name || "";
  }
  if (phoneInput && phoneInput.value !== phoneKey) {
    phoneInput.value = phoneKey;
  }
  if (addrInput && !addrInput.value) {
    addrInput.value = cust.address || "";
  }

  // Display Khata Box
  const box = document.getElementById('custKhataAlertBox');
  if (box) {
    box.style.display = 'block';
    const billed = Number(cust.total_billed) || 0;
    const paid = Number(cust.total_paid) || 0;
    const due = activeCustomerPreviousDue;

    const titleEl = document.getElementById('ckb_client_title');
    if (titleEl) titleEl.textContent = `${cust.name || 'Customer'} • Khata History Found`;
    const badgeEl = document.getElementById('ckb_due_badge');
    if (badgeEl) badgeEl.textContent = `₹${due.toLocaleString('en-IN')} Due`;
    const billedEl = document.getElementById('ckb_total_billed');
    if (billedEl) billedEl.textContent = `₹${billed.toLocaleString('en-IN')}`;
    const paidEl = document.getElementById('ckb_total_paid');
    if (paidEl) paidEl.textContent = `₹${paid.toLocaleString('en-IN')}`;
    const dueEl = document.getElementById('ckb_total_due');
    if (dueEl) dueEl.textContent = `₹${due.toLocaleString('en-IN')}`;
    const includeTextEl = document.getElementById('ckb_include_due_text');
    if (includeTextEl) includeTextEl.textContent = `₹${due.toLocaleString('en-IN')}`;
  }

  // Immediately update live due calculation
  updateLiveDue();
}

function resetCustomerKhataStatusBox() {
  activeCustomerPreviousDue = 0;
  activeCustomerKhataObj = null;
  const box = document.getElementById('custKhataAlertBox');
  if (box) box.style.display = 'none';
  updateLiveDue();
}

function autofillCustomer() {
  const phoneInput = document.getElementById('q_phone').value.trim();
  if (!phoneInput) {
    alert("Please enter Customer Mobile Number or last 4 digits first.");
    return;
  }
  const clean = phoneInput.replace(/\D/g, '');
  const found = lookupCustomerByPhone(clean || phoneInput);
  if (!found) {
    alert("No existing customer record found with this number (" + phoneInput + "). A new customer profile will be created upon saving.");
    resetCustomerKhataStatusBox();
  }
}


 function addBillItem() {
 const h = safeEval(document.getElementById('q_h').value);
 const w = safeEval(document.getElementById('q_w').value);
 const qty = Math.max(1, parseInt(safeEval(document.getElementById('q_qty').value)) || 1);
 const w_type = document.getElementById('q_type').value;
 const color = getModuleAluColor('q');
 const thick = document.getElementById('q_thick').value;
 const g_thick = document.getElementById('q_g_thick').value;
 const g_type = document.getElementById('q_g_type').value;
 const toughened = document.getElementById('q_tough').value.includes("Toughened");
 const loc = document.getElementById('q_loc').value.trim();
 let rate = safeEval(document.getElementById('q_rate').value);
 if (rate <= 0) rate = calculateSuggestedRate(w_type, thick, color, g_thick, g_type, toughened);

 if (h === 0 || w === 0) { alert("Please enter valid Height and Width."); return; }

 const cost_data = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 const unit = cost_data['Default Unit'] || "Feet";
 let sq_ft = 0;
 if (unit === "Feet") sq_ft = h * w;
 else if (unit === "Millimeters") sq_ft = (h * w) / 92903.04;
 else sq_ft = (h * w) / 144;

 const total_sq_ft = sq_ft * qty;
 const total_price = total_sq_ft * rate;
 const unit_str = unit === "Feet" ? "ft" : (unit === "Millimeters" ? "mm" : "in");

 let finalType = w_type;
 if (w_type.includes('uPVC')) {
   const uGi = document.getElementById('q_upvc_gi')?.value || '1.2 mm GI Steel';
   const uHw = document.getElementById('q_upvc_hw')?.value || '';
   const uNote = (document.getElementById('q_upvc_note')?.value || '').trim();
   finalType = w_type + ' [' + uGi + (uHw ? ', ' + uHw : '') + (uNote ? ' | ' + uNote : '') + ']';
 }
 billItems.push({
 type: finalType, location: loc, color: color, thickness: thick, glass_thick: g_thick,
 glass_type: g_type, toughened: toughened, h: h, w: w, unit: unit_str, qty: qty,
 rate: rate, area: total_sq_ft, price: total_price
 });

 refreshQueueText();
 autoCalcAdvance();
 document.getElementById('q_h').value = "";
 document.getElementById('q_w').value = "";
 document.getElementById('q_qty').value = "1";
 document.getElementById('q_loc').value = "";
 }

 function removeLastBillItem() {
 if (billItems.length === 0) { alert("No items in bill to remove."); return; }
 billItems.pop();
 refreshQueueText();
 autoCalcAdvance();
 updateLiveDue();
 }

 function clearBillItems() {
 billItems = [];
 document.getElementById('bill_queue_text').textContent = "";
 document.getElementById('bill_output').textContent = "";
 document.getElementById('q_advance').value = "0";
 document.getElementById('q_due_label').textContent = "Rs. 0.00";
 }

 function refreshQueueText() {
 const lines = [];
 billItems.forEach((itm, i) => {
 const loc_lbl = itm.location ? `[${itm.location}] ` : "";
 lines.push(`[${i + 1}] ${loc_lbl}${itm.type} (${itm.thickness} ${itm.color} | ${itm.glass_thick} ${itm.glass_type}) | ${itm.h}x${itm.w} ${itm.unit} x ${itm.qty} @ Rs.${itm.rate.toFixed(0)} = Rs.${itm.price.toFixed(2)}`);
 });
 document.getElementById('bill_queue_text').textContent = lines.join('\n');
 }

 function getDiscountAndGst() {
 const cost_data = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 const gst = parseFloat(cost_data['GST']) || 0.0;
 const disc = parseFloat(cost_data['Discount']) || 0.0;
 return [disc, gst];
 }

 function autoCalcAdvance() {
 const grand_total = billItems.reduce((a, b) => a + b.price, 0);
 const [discount, gst_pct] = getDiscountAndGst();
 const extra_charge = safeEval(document.getElementById('q_extra_charge').value);
 const net_total = grand_total - discount;
 const final_total = net_total + (net_total * (gst_pct / 100)) + extra_charge;
 const adv_50 = Math.round(final_total * 0.5);
 document.getElementById('q_advance').value = adv_50;
 updateLiveDue();
 }

 function set50PercentAdvance() {
 autoCalcAdvance();
 }

 function updateLiveDue() {
 const grand_total = billItems.reduce((a, b) => a + b.price, 0);
 const [discount, gst_pct] = getDiscountAndGst();
 const extra_charge = safeEval(document.getElementById('q_extra_charge').value);
 const net_total = grand_total - discount;
 const final_total = net_total + (net_total * (gst_pct / 100)) + extra_charge;
 const adv = safeEval(document.getElementById('q_advance').value);
 const current_due = Math.max(0, final_total - adv);

 const includePrev = document.getElementById('q_include_prev_due') ? document.getElementById('q_include_prev_due').checked : true;
 const prevDueToAdd = includePrev ? (activeCustomerPreviousDue || 0) : 0;
 const total_payable_due = current_due + prevDueToAdd;

 const dueLabel = document.getElementById('q_due_label');
 if (dueLabel) {
   if (prevDueToAdd > 0) {
     dueLabel.innerHTML = `<span style="color:#0284c7;">Current Due: ₹${current_due.toFixed(2)}</span> + <span style="color:#b91c1c; font-weight:800;">Previous Due: ₹${prevDueToAdd.toFixed(2)}</span> = <b style="font-size:1.05rem; color:#dc2626;">TOTAL DUE: ₹${total_payable_due.toFixed(2)}</b>`;
   } else {
     dueLabel.innerHTML = `Rs. ${current_due.toFixed(2)} (Total Work: Rs. ${final_total.toFixed(2)})`;
   }
 }
 }

 // Auto-commit pending item if user typed Height & Width and directly clicked Generate/Save/PDF Bill
 function autoCommitPendingBillItemIfNeeded() {
   try {
     const hEl = document.getElementById('q_h');
     const wEl = document.getElementById('q_w');
     const hVal = hEl ? safeEval(hEl.value) : 0;
     const wVal = wEl ? safeEval(wEl.value) : 0;
     if (hVal > 0 && wVal > 0) {
       addBillItem();
     }
   } catch(e){}
 }

 // Get effective bill items (even if user left items incomplete, returns a proper structured item row so Proper Bill always renders!)
 function getEffectiveProperBillItems() {
   autoCommitPendingBillItemIfNeeded();
   if (billItems && billItems.length > 0) return billItems;
   const w_type = document.getElementById('q_type') ? document.getElementById('q_type').value : "Aluminium & Glass Work";
   const color = getModuleAluColor('q');
   const thick = document.getElementById('q_thick') ? document.getElementById('q_thick').value : "1.5 mm";
   const g_thick = document.getElementById('q_g_thick') ? document.getElementById('q_g_thick').value : "5 mm";
   const g_type = document.getElementById('q_g_type') ? document.getElementById('q_g_type').value : "Clear";
   const toughened = document.getElementById('q_tough') ? document.getElementById('q_tough').value.includes("Toughened") : false;
   const loc = document.getElementById('q_loc') ? document.getElementById('q_loc').value.trim() : "";
   const qty = Math.max(1, parseInt(safeEval(document.getElementById('q_qty') ? document.getElementById('q_qty').value : "1")) || 1);
   const rate = safeEval(document.getElementById('q_rate') ? document.getElementById('q_rate').value : "0") || 0;
   return [{
     type: w_type, location: loc, color: color, thickness: thick,
     glass_thick: g_thick, glass_type: g_type, toughened: toughened,
     h: "-", w: "-", unit: "ft", qty: qty, rate: rate, area: 1.0, price: rate * qty
   }];
 }

 function generateBillText() {
 const effectiveItems = getEffectiveProperBillItems();

 const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
 const shop_name = (profile.shop_name || "ALUMINIUM FABRICATION WORKSHOP").toUpperCase();
 const owner_name = (profile.name && profile.name !== "Fabricator") ? profile.name.trim() : "____________________";
 const contact_info = profile.phone ? profile.phone.trim() : "____________________";
 const addr = (profile.address && profile.address !== "Fabrication Workshop") ? profile.address.trim() : "____________________";
 const clean_email = (profile.email && profile.email.indexOf("@smartworker.app") === -1) ? profile.email.trim() : "";
 const email_info = clean_email ? `\n Email: ${clean_email}` : "";
 const gst_info = profile.gst ? `\n GSTIN: ${profile.gst.trim()}` : "";

 const bill_stage = document.getElementById('q_stage') ? document.getElementById('q_stage').value : "Quotation / Estimate";
 const raw_c_name = document.getElementById('q_name') ? document.getElementById('q_name').value.trim() : "";
 const raw_c_phone = document.getElementById('q_phone') ? document.getElementById('q_phone').value.trim() : "";
 const raw_c_addr = document.getElementById('q_addr') ? document.getElementById('q_addr').value.trim() : "";
 const c_name = raw_c_name || "Walk-in Customer";
 const c_phone = raw_c_phone || "____________________";
 const c_addr = raw_c_addr || "____________________";
 const c_gst = document.getElementById('q_client_gst') ? document.getElementById('q_client_gst').value.trim() : "";
 const c_site = document.getElementById('q_site_addr') ? document.getElementById('q_site_addr').value.trim() : "";
 const pay_terms = document.getElementById('q_payment_terms') ? document.getElementById('q_payment_terms').value.trim() : "";
 const remarks_note = document.getElementById('q_remarks') ? document.getElementById('q_remarks').value.trim() : "";
 const today = new Date().toLocaleDateString('en-GB');

 const [discount, gst_pct] = getDiscountAndGst();
 const advance_paid = safeEval(document.getElementById('q_advance') ? document.getElementById('q_advance').value : "0");
 const extra_charge = safeEval(document.getElementById('q_extra_charge') ? document.getElementById('q_extra_charge').value : "0");

 let bill = "=================================================\n";
 bill += ` ${shop_name}\n`;
 bill += ` Prop: ${owner_name}\n`;
 bill += ` Address: ${addr}\n`;
 bill += ` Mob: ${contact_info}${email_info}${gst_info}\n`;
 bill += "=================================================\n";
 bill += `Invoice Type: ${bill_stage}\nDate: ${today}\n\n`;
 bill += `Bill To:\nName: ${c_name}\nPhone: ${c_phone}\nAddress: ${c_addr}\n`;
 if (c_gst) bill += `Client GSTIN: ${c_gst}\n`;
 if (c_site) bill += `Site / Delivery: ${c_site}\n`;
 bill += "-------------------------------------------------\n";
 bill += "SN. Description Qty Sq.Ft Amount\n";
 bill += "-------------------------------------------------\n";

 let grand_total = 0.0;
 effectiveItems.forEach((item, i) => {
 const color = item.color || 'Powder Coated Black';
 const thick = item.thickness || '1.5 mm';
 const g_thick = item.glass_thick || '5 mm';
 const g_type = item.glass_type || 'Clear';
 const tough_txt = (item.toughened && !String(g_type).includes('Toughened')) ? " [TOUGHENED]" : "";
 const loc_txt = item.location ? `[${item.location}] ` : "";
 const desc = `${loc_txt}${item.type}\n Alu: ${thick} ${color} | Glass: ${g_thick} ${g_type}${tough_txt}\n Size: ${item.h}x${item.w} ${item.unit} @ Rs.${item.rate}/Sq.Ft`;
 bill += `${i + 1}. ${desc}\n ${item.qty} ${item.area.toFixed(1)} ${item.price.toFixed(2)}\n`;
 grand_total += item.price;
 });

 const net_total = Math.max(0, grand_total - discount);
 const gst_amount = net_total * (gst_pct / 100);
 const final_total = net_total + gst_amount + extra_charge;
 const due_amount = Math.max(0, final_total - advance_paid);
 const incPrev = document.getElementById('q_include_prev_due') ? document.getElementById('q_include_prev_due').checked : true;
 const prevDue = incPrev ? (activeCustomerPreviousDue || 0) : 0;
 const totalPayableDue = due_amount + prevDue;

 bill += "-------------------------------------------------\n";
 bill += ` Sub Total: Rs ${grand_total.toFixed(2)}\n`;
 if (discount > 0) bill += ` Discount: -Rs ${discount.toFixed(2)}\n`;
 if (gst_pct > 0) bill += ` GST (${gst_pct}%): +Rs ${gst_amount.toFixed(2)}\n`;
 if (extra_charge > 0) bill += ` Transport/Labor: +Rs ${extra_charge.toFixed(2)}\n`;

 bill += ` GRAND TOTAL: Rs ${final_total.toFixed(2)}\n`;
 if (typeof numberToWordsINR === 'function') {
   bill += ` In Words: ${numberToWordsINR(final_total)}\n`;
 }
 bill += ` Advance Received: -Rs ${advance_paid.toFixed(2)}\n`;
 bill += ` CURRENT BILL DUE: Rs ${due_amount.toFixed(2)}\n`;
 if (prevDue > 0) {
   bill += ` Previous Khata Due: +Rs ${prevDue.toFixed(2)}\n`;
   bill += ` TOTAL NET PAYABLE DUE: Rs ${totalPayableDue.toFixed(2)}\n`;
 }
 bill += "-------------------------------------------------\n";
 bill += "BANK & UPI PAYMENT DETAILS:\n";
 bill += `Bank: ${profile.bank_name || "____________________"}${profile.bank_branch ? " (" + profile.bank_branch + ")" : ""}\n`;
 bill += `A/C Holder: ${profile.bank_holder || owner_name}\n`;
 bill += `A/C No: ${profile.bank_acc || "____________________"} | IFSC: ${profile.bank_ifsc || "____________"}\n`;
 bill += `UPI ID: ${profile.upi_id || contact_info}\n`;
 bill += "-------------------------------------------------\n";
 if (remarks_note) {
   bill += `SPECIAL NOTE: ${remarks_note}\n`;
   bill += "-------------------------------------------------\n";
 }
 bill += "TERMS & CONDITIONS:\n";
 if (pay_terms) bill += `• Payment Terms: ${pay_terms}\n`;
 bill += "1. 50% Advance with official work order.\n";
 bill += "2. Balance payment must be cleared on delivery / fitting.\n";
 bill += "3. Quotation is valid for 15 days from issue date.\n";
 bill += "4. Glass & cut sections cannot be returned once processed.\n";
 bill += "-------------------------------------------------\n\n";
 bill += "Customer Signature: Authorized Signature:\n";
 bill += "___________________ _____________________\n";
 bill += ` (${shop_name})\n`;
 bill += "=================================================\n";
 bill += "Thank you for your business!\n -- App by Smart worker --\n";

 document.getElementById('bill_output').textContent = bill;
 }

 function saveBillToDb() {
 autoCommitPendingBillItemIfNeeded();
 if (!document.getElementById('bill_output').textContent.trim()) {
   generateBillText();
 }
 const bill_text = document.getElementById('bill_output').textContent;
 if (!bill_text.trim()) return;

 const c_name = document.getElementById('q_name').value.trim() || 'Customer';
 const c_phone = document.getElementById('q_phone').value.trim();
 const c_addr = document.getElementById('q_addr').value.trim();
 const bill_stage = document.getElementById('q_stage').value;
 const today = new Date().toLocaleDateString('en-GB');

 const grand_total = billItems.reduce((a, b) => a + b.price, 0);
 const [discount, gst_pct] = getDiscountAndGst();
 const extra_charge = safeEval(document.getElementById('q_extra_charge').value);
 const advance_paid = safeEval(document.getElementById('q_advance').value);
 const net_total = grand_total - discount;
 const final_total = net_total + (net_total * (gst_pct / 100)) + extra_charge;
 const due_amount = Math.max(0, final_total - advance_paid);

 // 1. Update Customers Khata
 if (c_phone && c_phone !== 'N/A') {
   const customers = getKhataCustomers();
   if (!customers[c_phone]) {
     customers[c_phone] = {
       name: c_name,
       phone: c_phone,
       address: c_addr,
       total_billed: final_total,
       total_paid: advance_paid,
       total_due: due_amount,
       transactions: [
         { id: Date.now(), date: today, type: 'BILL', desc: `Bill Created: ${bill_stage}`, debit: final_total, credit: advance_paid, balance: due_amount }
       ]
     };
   } else {
     const cust = customers[c_phone];
     cust.name = c_name;
     if (c_addr) cust.address = c_addr;
     cust.total_billed = (Number(cust.total_billed) || 0) + final_total;
     cust.total_paid = (Number(cust.total_paid) || 0) + advance_paid;
     cust.total_due = (Number(cust.total_due) || 0) + due_amount;
     if (!cust.transactions) cust.transactions = [];
     cust.transactions.push({
       id: Date.now(),
       date: today,
       type: 'BILL',
       desc: `Bill Created: ${bill_stage}`,
       debit: final_total,
       credit: advance_paid,
       balance: cust.total_due
     });
   }
   saveKhataCustomers(customers);
 }

 // 2. Save Invoice
 const invoices = JSON.parse(localStorage.getItem('sw_invoices') || '[]');
 invoices.unshift({
   id: Date.now(),
   date: today,
   client: c_name,
   phone: c_phone || 'N/A',
   amount: final_total,
   advance: advance_paid,
   due: due_amount,
   bill_text: bill_text
 });
 localStorage.setItem('sw_invoices', JSON.stringify(invoices));
 syncToGoogleSheet('Bills', [today, c_name, c_phone || 'N/A', final_total, advance_paid, due_amount, bill_text]);
 if (typeof addToOfflineQueue === 'function') addToOfflineQueue('invoices', invoices);
 if (typeof syncCustomersToFirestore === 'function') {
   syncCustomersToFirestore(getKhataCustomers());
 }
 if (typeof syncAllDataToCloud === 'function') {
   syncAllDataToCloud();
 }
  try {
    var existingOrders = getWorkOrders();
    existingOrders.unshift({
      id: Date.now() + 5,
      createdDate: today,
      client: c_name,
      phone: c_phone || 'N/A',
      site: c_addr || 'Site',
      deliveryDate: 'Pending',
      details: billItems.length + ' Item(s) | Total: Rs ' + Math.round(final_total),
      stage: '1. Measured'
    });
    saveWorkOrders(existingOrders);
  } catch(e){}
  alert("🎉 Bill generated, saved to Customer Khata & added to Order Tracker!");
}

 function shareToWhatsApp() {
 autoCommitPendingBillItemIfNeeded();
 if (!document.getElementById('bill_output').textContent.trim()) {
   generateBillText();
 }
 const bill_text = document.getElementById('bill_output').textContent;
 if (!bill_text.trim()) return;
 const encoded = encodeURIComponent(bill_text);
 window.open(`https://wa.me/?text=${encoded}`, '_blank');
 }



// ========================================================
 // SEPARATE SUPPLIER MATERIAL REQUISITION / PURCHASE ORDER SLIP
 // ========================================================
 function exportMatPurchasePdf(filename, title, buckets, glassDict) {
  exportAluPurchasePdf(filename, title, buckets);
 }


 // ========================================================
 // 10. PDF EXPORTS FOR CUT SIZES & GLASS LIST


// ==========================================
// 5. CUSTOMER KHATA BOOK & BALANCE TRACKER
// ==========================================
// =========================================================================
// SMART WORKER PRO - ADVANCED CUSTOMER KHATA & DIGITAL LEDGER ENGINE
// Ledger Tracking, Payment Entry, WhatsApp Statements & PDF Account Ledger
// =========================================================================

    // =========================================================================
    // 📒 SMART WORKER PRO - ADVANCED CUSTOMER KHATA & DIGITAL LEDGER ENGINE
    // Connected with Google Cloud Firestore (nisha-creations)
    // =========================================================================

    let currentKhataFilter = 'all';
    let currentActiveKhataPhone = null;

    // Load Customers Dictionary
    function getKhataCustomers() {
      try {
        const raw = localStorage.getItem('sw_customers');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed === 'object' && parsed !== null) return parsed;
        }
      } catch(e) {}
      
      return {};
    }

    function saveKhataCustomers(custs) {
      try {
        localStorage.setItem('sw_customers', JSON.stringify(custs));
      } catch(e) {}
      if (typeof addToOfflineQueue === 'function') addToOfflineQueue('customers', custs);
      if (typeof syncOfflineQueueToCloud === 'function') syncOfflineQueueToCloud();
      syncCustomersToFirestore(custs);
    }

    // Direct Firebase Cloud Sync for Khata (Strictly Isolated Per Customer/Device)
    function syncCustomersToFirestore(custs) {
      if (typeof fbDb !== 'undefined' && fbDb) {
        try {
          const targetId = getIsolatedCloudDocId();
          if (!targetId) return;
          const docRef = fbDb.collection('users').doc(String(targetId));
          docRef.set({
            customers: custs,
            updated_at: new Date().toISOString()
          }, { merge: true }).then(() => {
            console.log("☁️ Customer Khata synced to isolated user cloud doc!");
          }).catch(err => {
            console.warn("Cloud sync notice:", err);
          });
        } catch(e) {
          console.warn("Firestore save fallback:", e);
        }
      }
    }

    function initCloudKhataSyncListener() {
      if (typeof fbDb !== 'undefined' && fbDb) {
        try {
          const targetId = getIsolatedCloudDocId();
          if (!targetId) return;
          if (window.khataUnsubscribe && typeof window.khataUnsubscribe === 'function') {
            try { window.khataUnsubscribe(); } catch(e){}
          }
          window.khataUnsubscribe = fbDb.collection('users').doc(String(targetId)).onSnapshot(doc => {
            if (doc.exists) {
              const data = doc.data();
              if (data && data.customers && typeof data.customers === 'object') {
                localStorage.setItem('sw_customers', JSON.stringify(data.customers));
                var clScreen = document.getElementById('screen-customer_lookup');
                if (clScreen && clScreen.classList.contains('active')) {
                  renderCustomerKhataScreen();
                }
              }
            }
          });
        } catch(e) {}
      }
    }

    // Render Main Khata Screen
    function renderCustomerKhataScreen() {
      const customers = getKhataCustomers();
      const listContainer = document.getElementById('khataCustomerCardsList');
      if (!listContainer) return;

      const phoneKeys = Object.keys(customers);

      let totalClients = phoneKeys.length;
      let totalBilled = 0;
      let totalPaid = 0;
      let totalDue = 0;

      phoneKeys.forEach(phone => {
        const c = customers[phone];
        totalBilled += (Number(c.total_billed) || 0);
        totalPaid += (Number(c.total_paid) || 0);
        totalDue += (Number(c.total_due) || 0);
      });

      // Update Top Summary Stats
      document.getElementById('khataTotalClients').textContent = `${totalClients}`;
      document.getElementById('khataTotalBilled').textContent = `₹${totalBilled.toLocaleString('en-IN')}`;
      document.getElementById('khataTotalPaid').textContent = `₹${totalPaid.toLocaleString('en-IN')}`;
      document.getElementById('khataTotalDue').textContent = `₹${totalDue.toLocaleString('en-IN')}`;

      // Search & Filter
      var searchInputElem = document.getElementById('khataSearchInput');
      const searchQ = ((searchInputElem ? searchInputElem.value : '') || '').trim().toLowerCase();

      let filteredKeys = phoneKeys.filter(phone => {
        const c = customers[phone];
        const matchSearch = !searchQ || 
          (c.name && c.name.toLowerCase().includes(searchQ)) || 
          phone.includes(searchQ) || 
          (c.address && c.address.toLowerCase().includes(searchQ));

        if (!matchSearch) return false;

        const due = (Number(c.total_due) || 0);
        if (currentKhataFilter === 'due') return due > 0;
        if (currentKhataFilter === 'paid') return due <= 0;
        return true;
      });

      if (filteredKeys.length === 0) {
        listContainer.innerHTML = `
          <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:30px 16px; text-align:center; color:#64748b;">
            <i class="fa-solid fa-folder-open" style="font-size:2.2rem; color:#94a3b8; margin-bottom:8px; display:block;"></i>
            <div style="font-weight:700; font-size:0.9rem;">No Customer Ledger Found!</div>
            <div style="font-size:0.75rem; margin-top:4px;">Tap <strong>'+ New Customer'</strong> above to add a client ledger.</div>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = filteredKeys.map(phone => {
        const c = customers[phone];
        const due = (Number(c.total_due) || 0);
        const billed = (Number(c.total_billed) || 0);
        const paid = (Number(c.total_paid) || 0);
        const hasDue = (due > 0);

        const initials = c.name ? c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'SW';

        return `
          <div style="background:#ffffff; border:1.5px solid ${hasDue ? '#fecaca' : '#bbf7d0'}; border-radius:14px; padding:14px; box-shadow:0 2px 6px rgba(0,0,0,0.04); transition:all 0.15s;">
            <!-- Top Row: Name, Site & Due Badge -->
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
              <div style="display:flex; align-items:center; gap:10px;">
                <div style="width:42px; height:42px; border-radius:12px; background:linear-gradient(135deg, ${hasDue ? '#ef4444' : '#10b981'}, ${hasDue ? '#b91c1c' : '#059669'}); color:#fff; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:1rem; box-shadow:0 2px 6px rgba(0,0,0,0.15);">
                  ${escapeHtml(initials)}
                </div>
                <div>
                  <h4 style="font-size:1rem; font-weight:800; color:#0f172a; line-height:1.2;">${escapeHtml(c.name)}</h4>
                  <div style="font-size:0.75rem; color:#64748b; margin-top:2px;">
                    <i class="fa-solid fa-location-dot" style="color:#0284c7;"></i> ${escapeHtml(c.address || 'West Bengal')}
                  </div>
                </div>
              </div>

              <div>
                ${hasDue ? `
                  <span style="background:#fef2f2; color:#dc2626; border:1px solid #f87171; padding:3px 8px; border-radius:8px; font-size:0.75rem; font-weight:800;">
                    🔴 Due: ₹${due.toLocaleString('en-IN')}
                  </span>
                ` : `
                  <span style="background:#f0fdf4; color:#15803d; border:1px solid #86efac; padding:3px 8px; border-radius:8px; font-size:0.75rem; font-weight:800;">
                    🟢 Fully Paid
                  </span>
                `}
              </div>
            </div>

            <!-- Financial Summary Bar -->
            <div style="background:#f8fafc; border-radius:8px; padding:8px 12px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-bottom:12px; text-align:center;">
              <div>
                <span style="font-size:0.68rem; color:#64748b; display:block;">Total Work</span>
                <strong style="font-size:0.85rem; color:#0284c7;">₹${billed.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <span style="font-size:0.68rem; color:#64748b; display:block;">Received</span>
                <strong style="font-size:0.85rem; color:#16a34a;">₹${paid.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <span style="font-size:0.68rem; color:#64748b; display:block;">Balance Due</span>
                <strong style="font-size:0.85rem; color:${hasDue ? '#dc2626' : '#16a34a'};">₹${due.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <!-- Action Buttons -->
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" onclick="openCustomerLedger('${phone}')" style="flex:1; background:#0f172a; color:#fff; border:none; padding:8px 10px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">
                <i class="fa-solid fa-book-open"></i> Open Ledger
              </button>
              <button type="button" onclick="quickAddPayment('${phone}')" style="background:#16a34a; color:#fff; border:none; padding:8px 12px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:5px;">
                <i class="fa-solid fa-hand-holding-dollar"></i> + Payment
              </button>
              <a href="tel:${phone}" style="background:#f1f5f9; color:#334155; border:1px solid #cbd5e1; padding:8px 10px; border-radius:8px; font-size:0.78rem; font-weight:700; text-decoration:none; display:flex; align-items:center; gap:4px;">
                <i class="fa-solid fa-phone" style="color:#0284c7;"></i> Call
              </a>
              <button type="button" onclick="sendKhataWhatsAppDirect('${phone}')" style="background:#25D366; color:#fff; border:none; padding:8px 10px; border-radius:8px; font-size:0.78rem; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:4px;" title="Send WhatsApp Reminder">
                <i class="fa-brands fa-whatsapp"></i>
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function handleKhataSearch(val) {
      renderCustomerKhataScreen();
    }

    function filterKhataCustomers(filterType, btn) {
      currentKhataFilter = filterType;
      document.querySelectorAll('.khata-filter-pill').forEach(b => {
        b.style.background = '#fff';
        b.style.color = '#475569';
        b.style.borderColor = '#cbd5e1';
      });
      if (btn) {
        btn.style.background = '#e0f2fe';
        btn.style.color = '#0369a1';
        btn.style.borderColor = '#0284c7';
      }
      renderCustomerKhataScreen();
    }

    // Add New Customer Modal
    function openAddCustomerModal() {
      document.getElementById('addCustomerModal').style.display = 'flex';
      document.getElementById('new_cust_name').focus();
    }

    function closeAddCustomerModal() {
      document.getElementById('addCustomerModal').style.display = 'none';
    }

    function handleSaveNewCustomer(e) {
      e.preventDefault();
      const name = document.getElementById('new_cust_name').value.trim();
      const phone = document.getElementById('new_cust_phone').value.trim();
      const site = document.getElementById('new_cust_site').value.trim() || 'Local Site';
      const openDue = parseFloat(document.getElementById('new_cust_opening_due').value) || 0;

      if (!name || !phone) {
        alert("Customer Name and Mobile Number are required!");
        return;
      }

      const customers = getKhataCustomers();
      if (!customers[phone]) {
        customers[phone] = {
          name: name,
          phone: phone,
          address: site,
          total_billed: openDue,
          total_paid: 0,
          total_due: openDue,
          transactions: openDue > 0 ? [
            { id: Date.now(), date: new Date().toLocaleDateString('en-GB'), type: 'OPENING', desc: 'Opening Balance Due', debit: openDue, credit: 0, balance: openDue }
          ] : []
        };
      } else {
        customers[phone].name = name;
        customers[phone].address = site;
      }

      saveKhataCustomers(customers);
      closeAddCustomerModal();
      document.getElementById('new_cust_name').value = '';
      document.getElementById('new_cust_phone').value = '';
      document.getElementById('new_cust_site').value = '';
      document.getElementById('new_cust_opening_due').value = '0';
      renderCustomerKhataScreen();
      alert(`🎉 Customer ledger for '${name}' created successfully!`);
    }

    // Open Customer Detailed Ledger
    function openCustomerLedger(phone) {
      currentActiveKhataPhone = phone;
      const customers = getKhataCustomers();
      const c = customers[phone];
      if (!c) return;

      document.getElementById('ledgerCustName').textContent = c.name;
      document.getElementById('ledgerCustSub').innerHTML = `📞 ${phone} | 📍 ${c.address || 'Site'}`;

      const billed = Number(c.total_billed) || 0;
      const paid = Number(c.total_paid) || 0;
      const due = Number(c.total_due) || 0;

      document.getElementById('ledgerTotalBilled').textContent = `₹${billed.toLocaleString('en-IN')}`;
      document.getElementById('ledgerTotalPaid').textContent = `₹${paid.toLocaleString('en-IN')}`;
      document.getElementById('ledgerNetDue').textContent = `₹${due.toLocaleString('en-IN')}`;

      const txContainer = document.getElementById('ledgerTransactionsContainer');
      const txList = c.transactions || [];

      if (!txList.length) {
        txContainer.innerHTML = `<div style="text-align:center; color:#94a3b8; padding:20px; font-size:0.8rem;">No transactions recorded yet. Use '+ Record Payment' above to add an entry.</div>`;
      } else {
        txContainer.innerHTML = `
          <table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
            <thead>
              <tr style="background:#f1f5f9; color:#475569; text-align:left; border-bottom:1px solid #cbd5e1;">
                <th style="padding:6px;">Date</th>
                <th style="padding:6px;">Description</th>
                <th style="padding:6px; text-align:right;">Bill (+)</th>
                <th style="padding:6px; text-align:right;">Paid (-)</th>
                <th style="padding:6px; text-align:right;">Balance</th>
              </tr>
            </thead>
            <tbody>
              ${txList.map(t => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:6px; color:#64748b; white-space:nowrap;">${t.date}</td>
                  <td style="padding:6px; font-weight:600; color:#0f172a;">${t.desc}</td>
                  <td style="padding:6px; text-align:right; font-weight:700; color:${t.debit > 0 ? '#0284c7' : '#94a3b8'};">${t.debit > 0 ? '₹' + t.debit.toLocaleString('en-IN') : '-'}</td>
                  <td style="padding:6px; text-align:right; font-weight:700; color:${t.credit > 0 ? '#16a34a' : '#94a3b8'};">${t.credit > 0 ? '₹' + t.credit.toLocaleString('en-IN') : '-'}</td>
                  <td style="padding:6px; text-align:right; font-weight:800; color:#dc2626;">₹${(t.balance || 0).toLocaleString('en-IN')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      document.getElementById('customerLedgerModal').style.display = 'flex';
    }

    function closeCustomerLedgerModal() {
      document.getElementById('customerLedgerModal').style.display = 'none';
      currentActiveKhataPhone = null;
    }

    // Payment Entry
    function quickAddPayment(phone) {
      currentActiveKhataPhone = phone;
      openRecordPaymentModal();
    }

    function openRecordPaymentModal() {
      if (!currentActiveKhataPhone) return;
      document.getElementById('pay_date').value = new Date().toISOString().split('T')[0];
      document.getElementById('recordPaymentModal').style.display = 'flex';
      document.getElementById('pay_amount').focus();
    }

    function closeRecordPaymentModal() {
      document.getElementById('recordPaymentModal').style.display = 'none';
    }

    function handleSavePayment(e) {
      e.preventDefault();
      const amount = parseFloat(document.getElementById('pay_amount').value);
      if (!amount || amount <= 0) {
        alert("Please enter a valid payment amount!");
        return;
      }

      const mode = document.getElementById('pay_mode').value;
      const rawDate = document.getElementById('pay_date').value;
      const dateStr = rawDate ? new Date(rawDate).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB');
      const note = document.getElementById('pay_note').value.trim() || `Payment Received (${mode})`;

      const customers = getKhataCustomers();
      const c = customers[currentActiveKhataPhone];
      if (!c) return;

      c.total_paid = (Number(c.total_paid) || 0) + amount;
      c.total_due = Math.max(0, (Number(c.total_due) || 0) - amount);

      if (!c.transactions) c.transactions = [];
      c.transactions.push({
        id: Date.now(),
        date: dateStr,
        type: 'PAYMENT',
        desc: `${note} [${mode}]`,
        debit: 0,
        credit: amount,
        balance: c.total_due
      });

      saveKhataCustomers(customers);
      syncToGoogleSheet('Payments', [new Date().toLocaleDateString('en-GB'), c.name || 'Customer', currentActiveKhataPhone, amount, mode, note]);
      closeRecordPaymentModal();
      openCustomerLedger(currentActiveKhataPhone);
      renderCustomerKhataScreen();
      alert(`✅ ₹${amount.toLocaleString('en-IN')} payment recorded! Current Balance Due: ₹${c.total_due.toLocaleString('en-IN')}`);
    }

    // WhatsApp Reminder / Statement
    function sendKhataWhatsAppDirect(phone) {
      const customers = getKhataCustomers();
      const c = customers[phone];
      if (!c) return;

      const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
      const shop = profile.shop_name || 'SMART WORKER ALUMINIUM';
      const myPhone = profile.phone || 'N/A';

      let msg = `*${shop} - CUSTOMER ACCOUNT STATEMENT*\n`;
      msg += `Client: *${c.name}*\n`;
      msg += `Site: ${c.address || 'N/A'}\n`;
      msg += `--------------------------------\n`;
      msg += `Total Billed Amount: ₹${(c.total_billed || 0).toLocaleString('en-IN')}\n`;
      msg += `Total Paid Amount: ₹${(c.total_paid || 0).toLocaleString('en-IN')}\n`;
      msg += `*Balance Due: ₹${(c.total_due || 0).toLocaleString('en-IN')}*\n`;
      msg += `--------------------------------\n`;
      msg += `Kindly arrange payment for the balance due.\nThank you!\n*${shop}* (📞 ${myPhone})`;

      window.open(`https://wa.me/91${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
    }

    function shareLedgerWhatsApp() {
      if (currentActiveKhataPhone) {
        sendKhataWhatsAppDirect(currentActiveKhataPhone);
      }
    }

    // Download Ledger PDF
    function downloadLedgerPdf() {
      if (!currentActiveKhataPhone) return;
      const customers = getKhataCustomers();
      const c = customers[currentActiveKhataPhone];
      if (!c) return;

      var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null); if (!jsPDF) { alert("PDF library is loading, please try again in a few seconds."); return; }
      const doc = new jsPDF();

      const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
      const shop = (profile.shop_name || 'SMART WORKER ALUMINIUM').toUpperCase();
      const myPhone = profile.phone || 'N/A';
      const myAddr = profile.address || '';

      drawDocHeaderWithLogo(doc, "CUSTOMER KHATA & LEDGER STATEMENT", "Client: " + c.name + " (" + c.phone + ")", [15, 23, 42]);

      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("CLIENT DETAILS:", 14, 42);
      doc.setFont("helvetica", "normal");
      doc.text(`Name: ${c.name}`, 14, 48);
      doc.text(`Phone: ${c.phone}`, 14, 54);
      doc.text(`Site: ${c.address || 'N/A'}`, 14, 60);

      doc.text(`Statement Date: ${new Date().toLocaleDateString('en-GB')}`, 140, 48);
      doc.text(`Total Billed: Rs. ${(c.total_billed || 0).toLocaleString('en-IN')}`, 140, 54);
      doc.text(`Total Paid: Rs. ${(c.total_paid || 0).toLocaleString('en-IN')}`, 140, 60);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(220, 38, 38);
      doc.text(`NET DUE: Rs. ${(c.total_due || 0).toLocaleString('en-IN')}`, 140, 66);

      const rows = (c.transactions || []).map((t, i) => [
        i + 1,
        t.date,
        t.desc,
        t.debit > 0 ? `Rs. ${t.debit.toLocaleString('en-IN')}` : '-',
        t.credit > 0 ? `Rs. ${t.credit.toLocaleString('en-IN')}` : '-',
        `Rs. ${(t.balance || 0).toLocaleString('en-IN')}`
      ]);

      doc.autoTable({
        head: [['#', 'Date', 'Description / Particulars', 'Bill (+)', 'Paid (-)', 'Balance']],
        body: rows,
        startY: 72,
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' }
      });

      doc.save(`${c.name.replace(/\s+/g, '_')}_Khata_Statement.pdf`);
    }

    // Auto-update Khata when Bill is Saved in saveBillToDb()
    const originalSaveBillToDb = window.saveBillToDb;



 // ========================================================
 // 11. DASHBOARD, HISTORY & PROFILE MANAGEMENT
 // ========================================================
 function loadDashboard() {
 const dmEl = document.getElementById('dash_month');
 const targetMonth = dmEl ? dmEl.value.trim() : "";
 const labelMonth = targetMonth || "ALL RECORDS";
 const invoices = JSON.parse(localStorage.getItem('sw_invoices') || '[]');
 const expenses = JSON.parse(localStorage.getItem('sw_expenses') || '[]');

 let sales_sum = 0.0, exp_sum = 0.0;
 let details_txt = `--- DETAILS FOR ${labelMonth} ---\n\n>> CUSTOMER BILLS (INCOME):\n`;

 invoices.forEach(inv => {
 if (targetMonth && targetMonth.toLowerCase() !== "all" && String(inv.date || "").indexOf(targetMonth) === -1) return;
 details_txt += `- ${inv.date} | ${inv.client} | Rs ${parseFloat(inv.amount).toFixed(2)}\n`;
 sales_sum += parseFloat(inv.amount) || 0;
 });

 details_txt += `\n>> MATERIAL PURCHASES (EXPENSE):\n`;
 expenses.forEach(exp => {
 if (targetMonth && targetMonth.toLowerCase() !== "all" && String(exp.date || "").indexOf(targetMonth) === -1) return;
 details_txt += `- ${exp.date} | ${exp.category} | ${exp.supplier} (Memo:${exp.memo_no}) | Rs ${parseFloat(exp.amount).toFixed(2)}\n`;
 exp_sum += parseFloat(exp.amount) || 0;
 });

 document.getElementById('dashTotalSales').textContent = `Rs ${sales_sum.toLocaleString('en-IN', {minimumFractionDigits:2})}`;
 document.getElementById('dashTotalPurchases').textContent = `Rs ${exp_sum.toLocaleString('en-IN', {minimumFractionDigits:2})}`;
 document.getElementById('dashNetBalance').textContent = `Rs ${(sales_sum - exp_sum).toLocaleString('en-IN', {minimumFractionDigits:2})}`;
 document.getElementById('dash_details').textContent = details_txt;
 }

 function openExpenseModal() {
 document.getElementById('exp_supplier').value = "";
 document.getElementById('exp_memo').value = "";
 document.getElementById('exp_amt').value = "";
 document.getElementById('expenseModal').classList.add('active');
 }

 function closeExpenseModal() {
 document.getElementById('expenseModal').classList.remove('active');
 }

 function saveExpense() {
 const cat = document.getElementById('exp_cat').value;
 const supplier = document.getElementById('exp_supplier').value.trim() || "Unknown";
 const memo = document.getElementById('exp_memo').value.trim() || "N/A";
 const amt = safeEval(document.getElementById('exp_amt').value);
 if (amt === 0) { alert("Please enter a valid amount."); return; }

 const today = new Date().toLocaleDateString('en-GB');
 const expenses = JSON.parse(localStorage.getItem('sw_expenses') || '[]');
 expenses.unshift({ date: today, category: cat, supplier: supplier, memo_no: memo, amount: amt });
 localStorage.setItem('sw_expenses', JSON.stringify(expenses));

 closeExpenseModal();
 alert("Purchase saved successfully!");
 loadDashboard();
 }

 function loadHistory() {
 const h_type = document.getElementById('hist_spinner').value;
 let out_text = "";
 if (h_type === "Saved Measurements") {
 const rows = JSON.parse(localStorage.getItem('sw_measurements') || '[]');
 if (rows.length === 0) out_text = "No saved measurements found.";
 rows.forEach(row => {
 out_text += `Project ID #${row.id} | Date: ${row.date} | Type: ${row.project_type}\n---------------------------------------------\n${row.details}\n=============================================\n\n`;
 });
 } else {
 const rows = JSON.parse(localStorage.getItem('sw_invoices') || '[]');
 if (rows.length === 0) out_text = "No saved bills found.";
 rows.forEach(row => {
 out_text += `Invoice #${row.id} | Date: ${row.date} | Client: ${row.client} | Total: Rs ${parseFloat(row.amount).toFixed(2)}\n---------------------------------------------\n${row.bill_text}\n=============================================\n\n`;
 });
 }
 document.getElementById('history_out').textContent = out_text;
 }

 function backupDb() {
 const data = {
 profile: JSON.parse(localStorage.getItem('sw_profile') || '{}'),
 bill_settings: JSON.parse(localStorage.getItem('sw_bill_settings') || '{}'),
 measurements: JSON.parse(localStorage.getItem('sw_measurements') || '[]'),
 invoices: JSON.parse(localStorage.getItem('sw_invoices') || '[]'),
 customers: JSON.parse(localStorage.getItem('sw_customers') || '{}'),
 expenses: JSON.parse(localStorage.getItem('sw_expenses') || '[]')
 };
 const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
 const a = document.createElement('a');
 a.href = URL.createObjectURL(blob);
 a.download = `smartworker_backup_${Date.now()}.json`;
 a.click();
 }

 function confirmDeleteHistory() {
 const h_type = document.getElementById('hist_spinner').value;
 if (confirm(`Are you sure you want to delete all ${h_type}?`)) {
 if (h_type === "Saved Measurements") localStorage.removeItem('sw_measurements');
 else localStorage.removeItem('sw_invoices');
 loadHistory();
 }
 }

 function searchCustomer() {
 const pinEl = document.getElementById('lookup_pin');
 const pin = pinEl ? pinEl.value.trim() : "";
 if (!pin || pin.length < 4) { alert("Please enter at least a 4-digit PIN."); return; }
 const customers = JSON.parse(localStorage.getItem('sw_customers') || '{}');
 const invoices = JSON.parse(localStorage.getItem('sw_invoices') || '[]');

 let out_text = "";
 let found = false;
 for (const phone in customers) {
 if (phone.endsWith(pin)) {
 found = true;
 const cust = customers[phone];
 out_text += `--- CUSTOMER DETAILS ---\nName: ${cust.name}\nPhone: ${phone}\nAddress: ${cust.address}\n\n--- PREVIOUS BILLS ---\n`;
 const custBills = invoices.filter(inv => inv.phone === phone);
 if (custBills.length > 0) {
 custBills.forEach(b => {
 out_text += `Date: ${b.date} | Total: Rs ${parseFloat(b.amount).toFixed(2)}\n${b.bill_text}\n========================================\n\n`;
 });
 } else {
 out_text += "No saved bills found for this customer.\n\n";
 }
 }
 }
 if (!found) out_text = "No customer found with this PIN.";
 const lrEl = document.getElementById('lookup_results'); if (lrEl) lrEl.textContent = out_text;
 }

 


// --- WORKSHOP PROFIT & WORKER ATTENDANCE (HAZIRA) TRACKER ---
var SW_PROFIT_ATT_KEY = 'sw_profit_attendance_v1';

function loadProfitAttData() {
  try {
    var raw = localStorage.getItem(SW_PROFIT_ATT_KEY);
    var d = raw ? JSON.parse(raw) : {};
    if (!Array.isArray(d.workers)) d.workers = [];
    if (!Array.isArray(d.tx)) d.tx = [];
    return d;
  } catch (e) { return { workers: [], tx: [] }; }
}

function saveProfitAttData(d) {
  try { localStorage.setItem(SW_PROFIT_ATT_KEY, JSON.stringify(d)); } catch (e) {}
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud(currentCloudUser ? currentCloudUser.uid : null);
  renderProfitAttendanceScreen();
}

function paAddWorker() {
  var name = (document.getElementById('pa_worker_name')?.value || '').trim();
  var wage = parseFloat(document.getElementById('pa_worker_wage')?.value) || 0;
  if (!name || wage <= 0) { alert("Enter Worker Name and Daily Wage (₹)."); return; }
  var d = loadProfitAttData();
  d.workers.push({ id: 'W' + Date.now(), name: name, wage: wage, logs: {} });
  if (document.getElementById('pa_worker_name')) document.getElementById('pa_worker_name').value = '';
  saveProfitAttData(d);
}

function paMarkAttendance(wIdx, status) {
  var d = loadProfitAttData();
  if (!d.workers[wIdx]) return;
  var todayKey = new Date().toISOString().slice(0, 10);
  if (!d.workers[wIdx].logs) d.workers[wIdx].logs = {};
  d.workers[wIdx].logs[todayKey] = status; // 'P' = 1, 'H' = 0.5, 'A' = 0
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('Attendance', [todayKey, d.workers[wIdx].name, status, d.workers[wIdx].wage]);
  saveProfitAttData(d);
}

function paDeleteWorker(wIdx) {
  if (!confirm("Remove this worker?")) return;
  var d = loadProfitAttData();
  d.workers.splice(wIdx, 1);
  saveProfitAttData(d);
}

function paAddTransaction() {
  var type = document.getElementById('pa_tx_type')?.value || 'INCOME';
  var note = (document.getElementById('pa_tx_note')?.value || '').trim() || (type === 'INCOME' ? 'Project Payment' : 'Material Expense');
  var amt = parseFloat(document.getElementById('pa_tx_amt')?.value) || 0;
  if (amt <= 0) { alert("Enter valid amount (₹)."); return; }
  var d = loadProfitAttData();
  var dateStr = new Date().toLocaleDateString('en-GB');
  d.tx.unshift({ date: dateStr, type: type, note: note, amt: amt });
  if (document.getElementById('pa_tx_note')) document.getElementById('pa_tx_note').value = '';
  if (document.getElementById('pa_tx_amt')) document.getElementById('pa_tx_amt').value = '';
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('WorkshopProfit', [dateStr, type, note, amt]);
  saveProfitAttData(d);
}

function paDeleteTx(idx) {
  var d = loadProfitAttData();
  d.tx.splice(idx, 1);
  saveProfitAttData(d);
}

function renderProfitAttendanceScreen() {
  var wBox = document.getElementById('pa_workers_list');
  var tBox = document.getElementById('pa_tx_list');
  if (!wBox && !tBox) return;
  var d = loadProfitAttData();
  var todayKey = new Date().toISOString().slice(0, 10);

  var totalWages = 0;
  if (wBox) {
    if (!d.workers.length) {
      wBox.innerHTML = 'No workers added yet. Add your mistri/helper above to track daily Hazira!';
    } else {
      wBox.innerHTML = d.workers.map(function(w, idx) {
        var logs = w.logs || {};
        var daysWorked = 0;
        Object.keys(logs).forEach(function(k) {
          if (logs[k] === 'P') daysWorked += 1;
          else if (logs[k] === 'H') daysWorked += 0.5;
        });
        var payable = Math.round(daysWorked * (w.wage || 0));
        totalWages += payable;
        var stToday = logs[todayKey] || '';
        return '<div style="background:#fff; border:1px solid #e2e8f0; border-radius:7px; padding:6px 8px; margin-bottom:5px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
            '<span><b>' + escapeHtml(w.name) + '</b> (₹' + w.wage + '/day) • <b>' + daysWorked + 'd = ₹' + payable.toLocaleString('en-IN') + '</b></span>' +
            '<button type="button" onclick="paDeleteWorker(' + idx + ')" style="background:#fee2e2; color:#dc2626; border:none; border-radius:4px; padding:2px 6px; font-size:0.65rem; font-weight:800; cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px;">' +
            '<button type="button" onclick="paMarkAttendance(' + idx + ',\'P\')" style="background:' + (stToday==='P'?'#16a34a':'#f1f5f9') + '; color:' + (stToday==='P'?'#fff':'#0f172a') + '; border:1px solid #cbd5e1; border-radius:5px; padding:4px; font-size:0.67rem; font-weight:800; cursor:pointer;">Present ✓</button>' +
            '<button type="button" onclick="paMarkAttendance(' + idx + ',\'H\')" style="background:' + (stToday==='H'?'#f59e0b':'#f1f5f9') + '; color:' + (stToday==='H'?'#fff':'#0f172a') + '; border:1px solid #cbd5e1; border-radius:5px; padding:4px; font-size:0.67rem; font-weight:800; cursor:pointer;">Half Day</button>' +
            '<button type="button" onclick="paMarkAttendance(' + idx + ',\'A\')" style="background:' + (stToday==='A'?'#dc2626':'#f1f5f9') + '; color:' + (stToday==='A'?'#fff':'#0f172a') + '; border:1px solid #cbd5e1; border-radius:5px; padding:4px; font-size:0.67rem; font-weight:800; cursor:pointer;">Absent ✕</button>' +
          '</div></div>';
      }).join('');
    }
  }

  var totInc = 0, totExp = 0;
  d.tx.forEach(function(t) {
    if (t.type === 'INCOME') totInc += (t.amt || 0);
    else totExp += (t.amt || 0);
  });
  var totalOut = totExp + totalWages;
  var netProfit = totInc - totalOut;

  if (document.getElementById('pa_tot_inc')) document.getElementById('pa_tot_inc').textContent = '₹' + Math.round(totInc).toLocaleString('en-IN');
  if (document.getElementById('pa_tot_exp')) document.getElementById('pa_tot_exp').textContent = '₹' + Math.round(totalOut).toLocaleString('en-IN');
  var netEl = document.getElementById('pa_net_profit');
  if (netEl) {
    netEl.textContent = (netProfit < 0 ? '-₹' : '₹') + Math.round(Math.abs(netProfit)).toLocaleString('en-IN');
    netEl.style.color = netProfit < 0 ? '#dc2626' : '#065f46';
  }

  if (tBox) {
    if (!d.tx.length) {
      tBox.innerHTML = 'No income/expense entries yet.';
    } else {
      tBox.innerHTML = d.tx.slice(0, 30).map(function(t, idx) {
        var isInc = (t.type === 'INCOME');
        return '<div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid ' + (isInc?'#bbf7d0':'#fecaca') + '; border-radius:6px; padding:5px 7px; margin-bottom:4px;">' +
          '<span><b style="color:' + (isInc?'#15803d':'#b91c1c') + ';">' + (isInc?'+₹':'-₹') + Math.round(t.amt).toLocaleString('en-IN') + '</b> • ' + escapeHtml(t.note) + ' <span style="color:#94a3b8; font-size:0.64rem;">(' + t.date + ')</span></span>' +
          '<button type="button" onclick="paDeleteTx(' + idx + ')" style="background:#fee2e2; color:#dc2626; border:none; border-radius:4px; padding:2px 6px; font-size:0.64rem; font-weight:800; cursor:pointer;">✕</button>' +
          '</div>';
      }).join('');
    }
  }
}



// ==================== v141: "+ NEW PROJECT" & SAVED PROJECTS SWITCHER (ZERO FORMULA CHANGES) ====================
(function () {
  var PROJ_STORAGE_KEY = 'sw_saved_projects_v1';
  var ACTIVE_PROJ_KEY = 'sw_active_project_id_v1';

  var NP_I18N = {
    en: {
      active_proj_lbl: 'ACTIVE PROJECT',
      default_proj: 'Current Project',
      btn_projects: 'Projects',
      btn_new_proj: 'New Project',
      modal_new_title: 'Start New Project',
      modal_new_hint: 'Your current work will be auto-saved in Projects. Calculators will start fresh at 0. Profile, Rates, Khata & Stock remain safe.',
      lbl_proj_name: 'Project / Customer Name *',
      lbl_proj_site: 'Site / Location (Optional)',
      lbl_proj_phone: 'Phone Number (Optional)',
      btn_cancel: 'Cancel',
      btn_start_proj: 'Start New Project',
      modal_list_title: 'Saved Projects',
      ph_name: 'e.g. Mr. Sharma 2nd Floor',
      ph_site: 'e.g. Amta, Howrah',
      ph_phone: 'e.g. 9876543210',
      badge_active: 'ACTIVE',
      btn_open: 'Open',
      btn_delete: 'Delete',
      empty_list: 'No saved projects yet. Tap "+ New Project" to create your first project.',
      err_name_req: 'Please enter a Project / Customer Name.',
      confirm_del: 'Delete this saved project?',
      toast_started: 'New project started:',
      toast_switched: 'Switched to project:'
    },
    bn: {
      active_proj_lbl: 'চলতি প্রজেক্ট',
      default_proj: 'বর্তমান প্রজেক্ট',
      btn_projects: 'প্রজেক্ট',
      btn_new_proj: 'নতুন প্রজেক্ট',
      modal_new_title: 'নতুন প্রজেক্ট শুরু করুন',
      modal_new_hint: 'আপনার আগের কাজ অটোমেটিক প্রজেক্ট লিস্টে সেভ থাকবে। ক্যালকুলেটর 0 থেকে ফ্রেশ শুরু হবে। প্রোফাইল, রেট, খাতা ও স্টক নিরাপদ থাকবে।',
      lbl_proj_name: 'প্রজেক্ট / কাস্টমারের নাম *',
      lbl_proj_site: 'সাইট / ঠিকানা (ঐচ্ছিক)',
      lbl_proj_phone: 'ফোন নম্বর (ঐচ্ছিক)',
      btn_cancel: 'বাতিল',
      btn_start_proj: 'নতুন প্রজেক্ট শুরু করুন',
      modal_list_title: 'সেভ করা প্রজেক্টসমূহ',
      ph_name: 'যেমন: শর্মা বাবু 2nd ফ্লোর',
      ph_site: 'যেমন: আমতা, হাওড়া',
      ph_phone: 'যেমন: 9876543210',
      badge_active: 'চলছে',
      btn_open: 'খুলুন',
      btn_delete: 'মুছুন',
      empty_list: 'এখনো কোনো প্রজেক্ট সেভ নেই। "+ নতুন প্রজেক্ট" চেপে প্রথম প্রজেক্ট শুরু করুন।',
      err_name_req: 'অনুগ্রহ করে প্রজেক্ট বা কাস্টমারের নাম লিখুন।',
      confirm_del: 'এই সেভ করা প্রজেক্টটি মুছে ফেলবেন?',
      toast_started: 'নতুন প্রজেক্ট শুরু হয়েছে:',
      toast_switched: 'প্রজেক্ট লোড হয়েছে:'
    },
    hi: {
      active_proj_lbl: 'सक्रिय प्रोजेक्ट',
      default_proj: 'वर्तमान प्रोजेक्ट',
      btn_projects: 'प्रोजेक्ट्स',
      btn_new_proj: 'नया प्रोजेक्ट',
      modal_new_title: 'नया प्रोजेक्ट शुरू करें',
      modal_new_hint: 'आपका पिछला काम प्रोजेक्ट लिस्ट में ऑटो-सेव रहेगा। कैलकुलेटर 0 से शुरू होंगे। प्रोफाइल, रेट्स, खाता और स्टॉक सुरक्षित रहेंगे।',
      lbl_proj_name: 'प्रोजेक्ट / कस्टमर का नाम *',
      lbl_proj_site: 'साइट / लोकेशन (वैकल्पिक)',
      lbl_proj_phone: 'फोन नंबर (वैकल्पिक)',
      btn_cancel: 'रद्द करें',
      btn_start_proj: 'नया प्रोजेक्ट शुरू करें',
      modal_list_title: 'सेव किए गए प्रोजेक्ट्स',
      ph_name: 'जैसे: शर्मा जी 2nd फ्लोर',
      ph_site: 'जैसे: हावड़ा, कोलकाता',
      ph_phone: 'जैसे: 9876543210',
      badge_active: 'सक्रिय',
      btn_open: 'खोलें',
      btn_delete: 'हटाएँ',
      empty_list: 'अभी कोई प्रोजेक्ट सेव नहीं है। "+ नया प्रोजेक्ट" दबाकर शुरू करें।',
      err_name_req: 'कृपया प्रोजेक्ट या कस्टमर का नाम लिखें।',
      confirm_del: 'क्या आप इस सेव प्रोजेक्ट को हटाना चाहते हैं?',
      toast_started: 'नया प्रोजेक्ट शुरू हुआ:',
      toast_switched: 'प्रोजेक्ट लोड हुआ:'
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function tNp(key) {
    var l = getLang();
    return (NP_I18N[l] && NP_I18N[l][key]) || NP_I18N.en[key] || key;
  }

  var OUT_DOM_IDS = [
    'dm_alu_out', 'dm_mat_out', 'sl_out', 'sl_mat_out', 'cc_out', 'cc_mat_out',
    'dr_out', 'dr_mat_out', 'pt_out', 'pt_mat_out', 'uc_out', 'uc_mat_out',
    'us_out', 'us_mat_out', 'ud_out', 'ud_mat_out', 'bc_out', 'gc_out'
  ];

  function safeClone(val) {
    try { return JSON.parse(JSON.stringify(val)); } catch (e) { return null; }
  }

  function loadSavedProjects() {
    try {
      var raw = localStorage.getItem(PROJ_STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveProjectsList(list) {
    try { localStorage.setItem(PROJ_STORAGE_KEY, JSON.stringify(list || [])); } catch (e) {}
  }

  function getActiveProjectId() {
    try { return localStorage.getItem(ACTIVE_PROJ_KEY) || ''; } catch (e) { return ''; }
  }

  function setActiveProjectId(id) {
    try { localStorage.setItem(ACTIVE_PROJ_KEY, String(id || '')); } catch (e) {}
  }

  window.getActiveProjectRecord = function () {
    var list = loadSavedProjects();
    var actId = getActiveProjectId();
    return list.find(function (p) { return p.id === actId; }) || null;
  };

  function captureCurrentWorkspaceSnapshot() {
    var domOutputs = {};
    OUT_DOM_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) domOutputs[id] = el.textContent || '';
    });

    var globals = {};
    var gNames = [
      'dm_buckets', 'dm_glass_dict', 'sl_buckets', 'sl_glass_dict',
      'cc_buckets', 'cc_glass_dict', 'dr_buckets', 'dr_glass_dict',
      'pt_buckets', 'pt_glass_dict', 'uc_buckets', 'uc_glass_dict',
      'us_buckets', 'us_glass_dict', 'ud_buckets', 'ud_glass_dict',
      'bc_items_list', 'gc_items_list', 'bc_last_plan_summary'
    ];
    gNames.forEach(function (name) {
      if (typeof window[name] !== 'undefined') {
        globals[name] = safeClone(window[name]);
      }
    });

    var phaseState = null;
    try {
      var rawPh = localStorage.getItem('sw_bc_phase_orders_v1');
      if (rawPh) phaseState = JSON.parse(rawPh);
    } catch (e) {}

    return { domOutputs: domOutputs, globals: globals, phaseState: phaseState };
  }

  function hasMeaningfulWork(snap) {
    if (!snap) return false;
    var dom = snap.domOutputs || {};
    var keys = Object.keys(dom);
    for (var i = 0; i < keys.length; i++) {
      var txt = String(dom[keys[i]] || '').trim();
      if (txt.length > 40 && !txt.includes('here') && !txt.startsWith('Cleared.')) return true;
    }
    if (snap.globals && Array.isArray(snap.globals.bc_items_list) && snap.globals.bc_items_list.length > 0) return true;
    if (snap.globals && Array.isArray(snap.globals.gc_items_list) && snap.globals.gc_items_list.length > 0) return true;
    return false;
  }

  function applyWorkspaceSnapshot(snap, projName) {
    clearActiveCalculatorsOnly();
    if (!snap) return;

    if (snap.globals) {
      Object.keys(snap.globals).forEach(function (name) {
        if (snap.globals[name] !== null && typeof snap.globals[name] !== 'undefined') {
          window[name] = safeClone(snap.globals[name]);
        }
      });
    }

    if (snap.domOutputs) {
      Object.keys(snap.domOutputs).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = snap.domOutputs[id] || '';
      });
    }

    if (snap.phaseState) {
      try { localStorage.setItem('sw_bc_phase_orders_v1', JSON.stringify(snap.phaseState)); } catch (e) {}
    } else if (projName) {
      try {
        localStorage.setItem('sw_bc_phase_orders_v1', JSON.stringify({
          projectName: projName,
          phases: [],
          orderCode: (typeof generateNextPhaseCode === 'function') ? generateNextPhaseCode() : 'PO-101'
        }));
      } catch (e) {}
    }

    var phInp = document.getElementById('bc_phase_proj_name');
    if (phInp && projName) phInp.value = projName;
    try { if (typeof renderPhaseMaterialBox === 'function') renderPhaseMaterialBox(); } catch (e) {}
    try { if (typeof recalculateBarCuttingPlan === 'function' && window.bc_items_list && window.bc_items_list.length) recalculateBarCuttingPlan(); } catch (e) {}
    try { if (typeof recalculateGlassCuttingSheets === 'function' && window.gc_items_list && window.gc_items_list.length) recalculateGlassCuttingSheets(); } catch (e) {}
  }

  function clearActiveCalculatorsOnly() {
    var clearFns = [
      'clearDomal', 'clearSliding', 'clearCasement', 'clearDoor', 'clearPartition',
      'clearUpvcCasement', 'clearUpvcSliding', 'clearUpvcDoor',
      'clearBarCutting', 'clearGlassCutting'
    ];
    clearFns.forEach(function (fnName) {
      try {
        if (typeof window[fnName] === 'function') window[fnName]();
      } catch (e) {}
    });
    // Reset Phase Order state cleanly without confirm popup
    try {
      var nextCode = (typeof generateNextPhaseCode === 'function') ? generateNextPhaseCode() : 'PO-101';
      localStorage.setItem('sw_bc_phase_orders_v1', JSON.stringify({ projectName: '', phases: [], orderCode: nextCode }));
      if (typeof renderPhaseMaterialBox === 'function') renderPhaseMaterialBox();
    } catch (e) {}
  }

  function autoSaveCurrentProjectIfNeeded() {
    var list = loadSavedProjects();
    var actId = getActiveProjectId();
    var snap = captureCurrentWorkspaceSnapshot();
    var today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    if (actId) {
      var idx = list.findIndex(function (p) { return p.id === actId; });
      if (idx !== -1) {
        list[idx].snapshot = snap;
        list[idx].updatedAt = today;
        saveProjectsList(list);
        return list;
      }
    }
    if (hasMeaningfulWork(snap)) {
      var autoId = 'PRJ_' + Date.now();
      list.unshift({
        id: autoId,
        name: 'Previous Work (' + today + ')',
        site: '',
        phone: '',
        createdAt: today,
        updatedAt: today,
        snapshot: snap
      });
      saveProjectsList(list);
    }
    return list;
  }

  window.applyNewProjectV141I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      document.querySelectorAll('[data-np-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-np-i18n');
        if (!k) return;
        var next = tNp(k);
        if (el.textContent !== next) el.textContent = next;
      });
      var nIn = document.getElementById('sw_np_name');
      if (nIn && nIn.placeholder !== tNp('ph_name')) nIn.placeholder = tNp('ph_name');
      var sIn = document.getElementById('sw_np_site');
      if (sIn && sIn.placeholder !== tNp('ph_site')) sIn.placeholder = tNp('ph_site');
      var pIn = document.getElementById('sw_np_phone');
      if (pIn && pIn.placeholder !== tNp('ph_phone')) pIn.placeholder = tNp('ph_phone');
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  window.renderActiveProjectBar = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      var list = loadSavedProjects();
      var act = window.getActiveProjectRecord();
      var nameEl = document.getElementById('sw_active_proj_name');
      var siteEl = document.getElementById('sw_active_proj_site');
      var cntEl = document.getElementById('sw_saved_proj_count');

      if (nameEl) {
        var nextName = act ? act.name : tNp('default_proj');
        if (nameEl.textContent !== nextName) nameEl.textContent = nextName;
      }
      if (siteEl) {
        var subTxt = act ? [act.site, act.phone].filter(Boolean).join(' • ') : '';
        if (subTxt) {
          if (siteEl.textContent !== subTxt) siteEl.textContent = subTxt;
          siteEl.style.display = 'block';
        } else {
          siteEl.style.display = 'none';
        }
      }
      if (cntEl) {
        var nextCnt = String(list.length);
        if (cntEl.textContent !== nextCnt) cntEl.textContent = nextCnt;
      }
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  window.openNewProjectModal = function () {
    window.applyNewProjectV141I18n();
    var m = document.getElementById('swNewProjectModal');
    if (m) m.style.display = 'flex';
    var n = document.getElementById('sw_np_name');
    if (n) { n.value = ''; setTimeout(function () { try { n.focus(); } catch (e) {} }, 60); }
    if (document.getElementById('sw_np_site')) document.getElementById('sw_np_site').value = '';
    if (document.getElementById('sw_np_phone')) document.getElementById('sw_np_phone').value = '';
  };

  window.closeNewProjectModal = function () {
    var m = document.getElementById('swNewProjectModal');
    if (m) m.style.display = 'none';
  };

  window.confirmStartNewProject = function () {
    var name = (document.getElementById('sw_np_name') ? document.getElementById('sw_np_name').value : '').trim();
    var site = (document.getElementById('sw_np_site') ? document.getElementById('sw_np_site').value : '').trim();
    var phone = (document.getElementById('sw_np_phone') ? document.getElementById('sw_np_phone').value : '').trim();
    if (!name) {
      alert(tNp('err_name_req'));
      return;
    }

    // 1. Auto-save current active project before clearing
    var list = autoSaveCurrentProjectIfNeeded();

    // 2. Clear ONLY active calculators (never Profile, Rates, Stock, Khata, License)
    clearActiveCalculatorsOnly();

    // 3. Create & activate new project
    var today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    var newProj = {
      id: 'PRJ_' + Date.now(),
      name: name,
      site: site,
      phone: phone,
      createdAt: today,
      updatedAt: today,
      snapshot: null
    };
    list.unshift(newProj);
    saveProjectsList(list);
    setActiveProjectId(newProj.id);

    // 4. Sync Phase Order project name
    try {
      var phSt = JSON.parse(localStorage.getItem('sw_bc_phase_orders_v1') || '{}');
      phSt.projectName = name;
      localStorage.setItem('sw_bc_phase_orders_v1', JSON.stringify(phSt));
      var phInp = document.getElementById('bc_phase_proj_name');
      if (phInp) phInp.value = name;
    } catch (e) {}

    window.closeNewProjectModal();
    window.renderActiveProjectBar();
  };

  window.openSavedProjectsModal = function () {
    // Save latest state of active project before displaying list
    autoSaveCurrentProjectIfNeeded();
    window.applyNewProjectV141I18n();
    renderSavedProjectsList();
    var m = document.getElementById('swSavedProjectsModal');
    if (m) m.style.display = 'flex';
  };

  window.closeSavedProjectsModal = function () {
    var m = document.getElementById('swSavedProjectsModal');
    if (m) m.style.display = 'none';
  };

  function renderSavedProjectsList() {
    var box = document.getElementById('sw_saved_projects_list');
    if (!box) return;
    var list = loadSavedProjects();
    var actId = getActiveProjectId();

    if (!list.length) {
      box.innerHTML = '<div style="text-align:center; padding:18px 10px; color:#64748b; font-size:0.78rem; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:10px;">' + tNp('empty_list') + '</div>';
      return;
    }

    box.innerHTML = list.map(function (p) {
      var isAct = (p.id === actId);
      var meta = [p.site, p.phone, p.updatedAt || p.createdAt].filter(Boolean).join(' • ');
      return '<div style="background:' + (isAct ? '#f0fdfa' : '#f8fafc') + '; border:1.5px solid ' + (isAct ? '#0f766e' : '#cbd5e1') + '; border-radius:11px; padding:9px 10px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:3px;">' +
          '<span style="font-size:0.84rem; font-weight:800; color:#0f172a;">' + p.name.replace(/</g, '&lt;') + '</span>' +
          (isAct ? '<span style="font-size:0.62rem; font-weight:800; background:#0f766e; color:#fff; padding:2px 7px; border-radius:99px;">' + tNp('badge_active') + '</span>' : '') +
        '</div>' +
        (meta ? '<div style="font-size:0.69rem; color:#475569; margin-bottom:7px;">' + meta.replace(/</g, '&lt;') + '</div>' : '<div style="height:4px;"></div>') +
        '<div style="display:flex; justify-content:flex-end; gap:6px;">' +
          (!isAct ? '<button type="button" onclick="switchToSavedProject(\'' + p.id + '\')" style="background:#0284c7; color:#fff; border:none; border-radius:7px; padding:5px 12px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-folder-open"></i> ' + tNp('btn_open') + '</button>' : '') +
          '<button type="button" onclick="deleteSavedProject(\'' + p.id + '\')" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; border-radius:7px; padding:5px 10px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-trash"></i> ' + tNp('btn_delete') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  window.switchToSavedProject = function (projId) {
    autoSaveCurrentProjectIfNeeded();
    var list = loadSavedProjects();
    var target = list.find(function (p) { return p.id === projId; });
    if (!target) return;
    setActiveProjectId(target.id);
    applyWorkspaceSnapshot(target.snapshot, target.name);
    window.closeSavedProjectsModal();
    window.renderActiveProjectBar();
  };

  window.deleteSavedProject = function (projId) {
    if (!confirm(tNp('confirm_del'))) return;
    var list = loadSavedProjects().filter(function (p) { return p.id !== projId; });
    saveProjectsList(list);
    if (getActiveProjectId() === projId) {
      setActiveProjectId(list.length ? list[0].id : '');
    }
    renderSavedProjectsList();
    window.renderActiveProjectBar();
  };



  // Hook language switching safely under _swI18nApplying guard
  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      window.applyNewProjectV141I18n();
      window.renderActiveProjectBar();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.applyNewProjectV141I18n();
    window.renderActiveProjectBar();
  });
})();




// ==================== v142: FULL PROJECT-TO-BILL WORKSPACE + NON-DESTRUCTIVE SYNC + STATUS + WHATSAPP ====================
(function () {
  var PROJ_STORAGE_KEY = 'sw_saved_projects_v1';
  var ACTIVE_PROJ_KEY = 'sw_active_project_id_v1';

  var STATUS_CYCLE = ['Measurement', 'Quotation', 'Cutting', 'Fitting', 'Completed'];
  var STATUS_STYLES = {
    Measurement: { bg: '#e0f2fe', col: '#0369a1' },
    Quotation:   { bg: '#f3e8ff', col: '#7c3aed' },
    Cutting:     { bg: '#fef3c7', col: '#b45309' },
    Fitting:     { bg: '#ffedd5', col: '#c2410c' },
    Completed:   { bg: '#dcfce7', col: '#15803d' }
  };

  var NP_V142_I18N = {
    en: {
      btn_bill: 'Bill',
      btn_new_proj: 'New',
      q_sync_lbl: 'ACTIVE PROJECT SYNC',
      btn_sync_bill: 'Sync Project to Bill',
      edit_bill_title: 'EDIT BILL RATES & QTY',
      lbl_total: 'Total',
      lbl_adv: 'Adv',
      lbl_due: 'Due',
      btn_wa: 'WhatsApp',
      sync_added: 'Synced {n} new item(s) into Bill! You can edit Rate, Qty, Discount & Advance freely.',
      sync_none: 'All calculated project items are already in the Bill (manual edits preserved).',
      st_Measurement: 'Measurement',
      st_Quotation: 'Quotation',
      st_Cutting: 'Cutting',
      st_Fitting: 'Fitting',
      st_Completed: 'Completed'
    },
    bn: {
      btn_bill: 'বিল',
      btn_new_proj: 'নতুন',
      q_sync_lbl: 'চলতি প্রজেক্ট সিঙ্ক',
      btn_sync_bill: 'প্রজেক্ট থেকে বিলে আনুন',
      edit_bill_title: 'বিলের রেট ও সংখ্যা এডিট করুন',
      lbl_total: 'মোট',
      lbl_adv: 'জমা',
      lbl_due: 'বাকি',
      btn_wa: 'হোয়াটসঅ্যাপ',
      sync_added: '{n}টি নতুন আইটেম বিলে যোগ হয়েছে! এখন রেট, সংখ্যা, ডিসকাউন্ট ও অ্যাডভান্স ইচ্ছেমতো বদলাতে পারবেন।',
      sync_none: 'প্রজেক্টের সব আইটেম আগেই বিলে আছে (আপনার এডিট করা রেট অক্ষত রাখা হয়েছে)।',
      st_Measurement: 'মাপ নেওয়া',
      st_Quotation: 'কোটেশন',
      st_Cutting: 'কাটিং চলছে',
      st_Fitting: 'ফিটিং চলছে',
      st_Completed: 'সম্পূর্ণ'
    },
    hi: {
      btn_bill: 'बिल',
      btn_new_proj: 'नया',
      q_sync_lbl: 'सक्रिय प्रोजेक्ट सिंक',
      btn_sync_bill: 'प्रोजेक्ट से बिल में लाएँ',
      edit_bill_title: 'बिल रेट और मात्रा एडिट करें',
      lbl_total: 'कुल',
      lbl_adv: 'जमा',
      lbl_due: 'बाकी',
      btn_wa: 'व्हाट्सएप',
      sync_added: '{n} नए आइटम बिल में जुड़ गए! आप रेट, मात्रा, डिस्काउंट और एडवांस बदल सकते हैं।',
      sync_none: 'प्रोजेक्ट के सभी आइटम पहले से बिल में हैं (आपका एडिट सुरक्षित है)।',
      st_Measurement: 'माप',
      st_Quotation: 'कोटेशन',
      st_Cutting: 'कटिंग',
      st_Fitting: 'फिटिंग',
      st_Completed: 'पूर्ण'
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function t142(key) {
    var l = getLang();
    return (NP_V142_I18N[l] && NP_V142_I18N[l][key]) || NP_V142_I18N.en[key] || key;
  }

  var BILL_INPUT_IDS = [
    'q_stage', 'q_name', 'q_phone', 'q_addr', 'q_site_addr', 'q_advance',
    'q_gst_mode', 'q_install_rate', 'q_manual_disc', 'q_extra_charge', 'q_remarks'
  ];

  function loadProjects() {
    try {
      var raw = localStorage.getItem(PROJ_STORAGE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveProjects(list) {
    try { localStorage.setItem(PROJ_STORAGE_KEY, JSON.stringify(list || [])); } catch (e) {}
  }

  function getActiveId() {
    try { return localStorage.getItem(ACTIVE_PROJ_KEY) || ''; } catch (e) { return ''; }
  }

  function setActiveId(id) {
    try { localStorage.setItem(ACTIVE_PROJ_KEY, String(id || '')); } catch (e) {}
  }

  function safeClone(v) {
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
  }

  function computeBillFinancials(itemsArr, billInputs) {
    var items = Array.isArray(itemsArr) ? itemsArr : [];
    var subTotal = items.reduce(function (s, it) { return s + (parseFloat(it.price) || 0); }, 0);
    var extra = parseFloat(billInputs && billInputs.q_extra_charge) || 0;
    var disc = parseFloat(billInputs && billInputs.q_manual_disc) || 0;
    var gstMode = (billInputs && billInputs.q_gst_mode) || '';
    var taxable = Math.max(0, subTotal + extra - disc);
    var gstAmt = (gstMode && gstMode.indexOf('18') !== -1) ? (taxable * 0.18) : 0;
    var grandTotal = Math.round(taxable + gstAmt);
    var adv = Math.round(parseFloat(billInputs && billInputs.q_advance) || 0);
    var due = Math.max(0, grandTotal - adv);
    return { total: grandTotal, adv: adv, due: due, itemCount: items.length };
  }

  function captureBillAndKhataExtras() {
    var billInputs = {};
    BILL_INPUT_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) billInputs[id] = el.value;
    });
    var billOutEl = document.getElementById('bill_output');
    var itemsCopy = (typeof billItems !== 'undefined' && Array.isArray(billItems)) ? safeClone(billItems) : [];
    var khataCopy = (typeof siteKhataItems !== 'undefined' && Array.isArray(siteKhataItems)) ? safeClone(siteKhataItems) : [];
    return {
      billItems: itemsCopy,
      billInputs: billInputs,
      billOutput: billOutEl ? (billOutEl.textContent || '') : '',
      siteKhataItems: khataCopy,
      summary: computeBillFinancials(itemsCopy, billInputs)
    };
  }

  function restoreBillAndKhataExtras(extras, projRec) {
    if (typeof clearBillItems === 'function') {
      try { clearBillItems(); } catch (e) {}
    } else if (typeof billItems !== 'undefined') {
      billItems = [];
    }

    if (extras && Array.isArray(extras.billItems) && typeof billItems !== 'undefined') {
      billItems = safeClone(extras.billItems) || [];
    }
    if (extras && Array.isArray(extras.siteKhataItems) && typeof siteKhataItems !== 'undefined') {
      siteKhataItems = safeClone(extras.siteKhataItems) || [];
      try { if (typeof renderSiteKhataList === 'function') renderSiteKhataList(); } catch (e) {}
    }
    if (extras && extras.billInputs) {
      BILL_INPUT_IDS.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && typeof extras.billInputs[id] !== 'undefined') el.value = extras.billInputs[id];
      });
    }
    // Always ensure customer Name / Site / Phone filled from project if empty
    if (projRec) {
      var qn = document.getElementById('q_name');
      var qp = document.getElementById('q_phone');
      var qa = document.getElementById('q_addr');
      var qs = document.getElementById('q_site_addr');
      if (qn && !qn.value.trim() && projRec.name) qn.value = projRec.name;
      if (qp && !qp.value.trim() && projRec.phone) qp.value = projRec.phone;
      if (qa && !qa.value.trim() && projRec.site) qa.value = projRec.site;
      if (qs && !qs.value.trim() && projRec.site) qs.value = projRec.site;
    }

    var bo = document.getElementById('bill_output');
    if (bo && extras && typeof extras.billOutput === 'string') bo.textContent = extras.billOutput;

    try { if (typeof refreshQueueText === 'function') refreshQueueText(); } catch (e) {}
    try { if (typeof updateLiveDue === 'function') updateLiveDue(); } catch (e) {}
    window.renderEditableBillRows();
  }

  function persistActiveExtrasToProject() {
    var actId = getActiveId();
    if (!actId) return;
    var list = loadProjects();
    var idx = list.findIndex(function (p) { return p.id === actId; });
    if (idx === -1) return;
    var extras = captureBillAndKhataExtras();
    list[idx].billExtras = extras;
    list[idx].summary = extras.summary;
    if (!list[idx].status) list[idx].status = 'Measurement';
    saveProjects(list);
  }

  // Parse calculated windows/doors/partitions/uPVC from calculator output boxes cleanly (non-destructive)
  function extractProjectItemsForBill() {
    var extracted = [];
    var sources = [
      { id: 'dm_alu_out', cat: 'Euro / Domal Window', rate: 360 },
      { id: 'sl_out',     cat: 'Aluminium Sliding Window', rate: 320 },
      { id: 'cc_out',     cat: 'Aluminium Casement Window', rate: 380 },
      { id: 'dr_out',     cat: 'Aluminium Door', rate: 420 },
      { id: 'pt_out',     cat: 'Aluminium Partition', rate: 280 },
      { id: 'uc_out',     cat: 'uPVC Casement Window', rate: 520 },
      { id: 'us_out',     cat: 'uPVC Sliding Window', rate: 480 },
      { id: 'ud_out',     cat: 'uPVC Door', rate: 580 }
    ];

    sources.forEach(function (src) {
      var el = document.getElementById(src.id);
      if (!el) return;
      var txt = el.textContent || '';
      if (!txt || txt.length < 25 || txt.startsWith('Cleared.')) return;

      // Match headers like: [uPVC 60mm Win #1 [Hall] | Size: 1200 mm x 1200 mm (Qty: 2)] or [Domal Win #1 [Bedroom] - H:48" x W:48"]
      var lines = txt.split('\n');
      lines.forEach(function (line, lineIdx) {
        var trimmed = line.trim();
        if (!trimmed.startsWith('[') || trimmed.indexOf(']') === -1) return;
        // Skip sub-section tags like [OPENABLE Z-SASH ...] or [FIXED GLASS ...]
        if (/^\[(OPENABLE|FIXED|BOT |Panel #|TRACK|SASH|GLASS)/i.test(trimmed)) return;

        var mDim = trimmed.match(/(?:H:\s*)?(\d+(?:\.\d+)?)\s*(mm|"|in|ft)?\s*[x×]\s*(?:W:\s*)?(\d+(?:\.\d+)?)\s*(mm|"|in|ft)?/i);
        if (!mDim) return;

        var hVal = parseFloat(mDim[1]) || 0;
        var wVal = parseFloat(mDim[3]) || 0;
        if (hVal <= 0 || wVal <= 0) return;

        var unitHint = (mDim[2] || mDim[4] || '').toLowerCase();
        var isMm = unitHint === 'mm' || (hVal > 200 || wVal > 200);
        var hFt = isMm ? (hVal / 304.8) : (unitHint === 'ft' ? hVal : (hVal / 12.0));
        var wFt = isMm ? (wVal / 304.8) : (unitHint === 'ft' ? wVal : (wVal / 12.0));

        var mQty = trimmed.match(/Qty:\s*(\d+)/i);
        var qty = mQty ? Math.max(1, parseInt(mQty[1], 10)) : 1;

        var mLoc = trimmed.match(/\[([^\[\]]+)\]\s*(?:\||-)/);
        var loc = mLoc ? mLoc[1].trim() : ('Item #' + (extracted.length + 1));

        var area = Math.max(1, hFt * wFt) * qty;
        var syncKey = src.id + '|' + trimmed.slice(0, 70);

        extracted.push({
          _projSyncKey: syncKey,
          type: src.cat,
          location: loc,
          color: src.id.startsWith('u') ? 'uPVC Classic White' : 'Powder Coated',
          thickness: src.id.startsWith('u') ? 'uPVC Profile' : '1.2 mm',
          glass_thick: '5 mm',
          glass_type: 'Clear',
          toughened: false,
          h: Math.round(hFt * 100) / 100,
          w: Math.round(wFt * 100) / 100,
          unit: 'ft',
          qty: qty,
          rate: src.rate,
          area: Math.round(area * 100) / 100,
          price: Math.round(area * src.rate)
        });
      });
    });

    // Also include Glass Cutting items if present
    if (typeof gc_items_list !== 'undefined' && Array.isArray(gc_items_list)) {
      gc_items_list.forEach(function (g, idx) {
        var hFt = (parseFloat(g.h_in) || 0) / 12.0;
        var wFt = (parseFloat(g.w_in) || 0) / 12.0;
        if (hFt <= 0 || wFt <= 0) return;
        var qty = Math.max(1, parseInt(g.qty, 10) || 1);
        var area = hFt * wFt * qty;
        var rate = 95;
        extracted.push({
          _projSyncKey: 'gc|' + (g.rowTag || idx) + '|' + g.h_in + 'x' + g.w_in + '|' + (g.spec || ''),
          type: 'Glass Supply & Cutting',
          location: g.rowTag || ('Glass #' + (idx + 1)),
          color: 'Glass',
          thickness: '5 mm',
          glass_thick: '5 mm',
          glass_type: g.spec || 'Clear',
          toughened: String(g.spec || '').toLowerCase().indexOf('tough') !== -1,
          h: Math.round(hFt * 100) / 100,
          w: Math.round(wFt * 100) / 100,
          unit: 'ft',
          qty: qty,
          rate: rate,
          area: Math.round(area * 100) / 100,
          price: Math.round(area * rate)
        });
      });
    }

    // Also include Site Khata items if present
    if (typeof siteKhataItems !== 'undefined' && Array.isArray(siteKhataItems)) {
      siteKhataItems.forEach(function (sk, idx) {
        var hFt = (parseFloat(sk.h) || 0) / 12.0;
        var wFt = (parseFloat(sk.w) || 0) / 12.0;
        if (hFt <= 0 || wFt <= 0) return;
        var qty = Math.max(1, parseInt(sk.qty, 10) || 1);
        var area = hFt * wFt * qty;
        var rate = 350;
        extracted.push({
          _projSyncKey: 'sk|' + (sk.tag || idx) + '|' + sk.h + 'x' + sk.w + '|' + (sk.category || ''),
          type: sk.category || 'Window / Door',
          location: (sk.room || 'Site') + (sk.tag ? (' [' + sk.tag + ']') : ''),
          color: sk.alu_color || 'Powder Coated',
          thickness: sk.alu_thick || '1.2 mm',
          glass_thick: sk.glass_thick || '5 mm',
          glass_type: sk.glass_type || sk.glass || 'Clear',
          toughened: String(sk.glass || '').indexOf('Toughened') !== -1,
          h: Math.round(hFt * 100) / 100,
          w: Math.round(wFt * 100) / 100,
          unit: 'ft',
          qty: qty,
          rate: rate,
          area: Math.round(area * 100) / 100,
          price: Math.round(area * rate)
        });
      });
    }

    return extracted;
  }

  // Smart Non-Destructive Sync: appends ONLY newly added items, preserves ALL manual edits!
  window.syncActiveProjectToBill = function (silent) {
    var act = typeof window.getActiveProjectRecord === 'function' ? window.getActiveProjectRecord() : null;
    if (act) {
      var qn = document.getElementById('q_name');
      var qp = document.getElementById('q_phone');
      var qa = document.getElementById('q_addr');
      var qs = document.getElementById('q_site_addr');
      if (qn && act.name) qn.value = act.name;
      if (qp && act.phone) qp.value = act.phone;
      if (qa && act.site) qa.value = act.site;
      if (qs && act.site) qs.value = act.site;
      var qLbl = document.getElementById('sw_q_active_proj_label');
      if (qLbl) qLbl.textContent = act.name + (act.site ? (' • ' + act.site) : '');
    }

    if (typeof billItems === 'undefined' || !Array.isArray(billItems)) window.billItems = [];
    var existingKeys = {};
    billItems.forEach(function (it) {
      if (it && it._projSyncKey) existingKeys[it._projSyncKey] = true;
    });

    var candidates = extractProjectItemsForBill();
    var addedCount = 0;
    candidates.forEach(function (item) {
      if (!existingKeys[item._projSyncKey]) {
        billItems.push(item);
        existingKeys[item._projSyncKey] = true;
        addedCount++;
      }
    });

    try { if (typeof refreshQueueText === 'function') refreshQueueText(); } catch (e) {}
    try { if (typeof autoCalcAdvance === 'function') autoCalcAdvance(); } catch (e) {}
    try { if (typeof updateLiveDue === 'function') updateLiveDue(); } catch (e) {}
    window.renderEditableBillRows();
    persistActiveExtrasToProject();

    var stEl = document.getElementById('sw_q_sync_status');
    if (stEl && !silent) {
      stEl.style.display = 'block';
      stEl.textContent = addedCount > 0 ? t142('sync_added').replace('{n}', String(addedCount)) : t142('sync_none');
    }
    return addedCount;
  };

  // Live Editable Bill Rows Panel inside Quotation Screen (Edit Rate, Qty, or Delete any row!)
  window.renderEditableBillRows = function () {
    var box = document.getElementById('sw_editable_bill_box');
    var rowsEl = document.getElementById('sw_editable_bill_rows');
    var totEl = document.getElementById('sw_edit_bill_total');
    if (!box || !rowsEl) return;
    if (typeof billItems === 'undefined' || !Array.isArray(billItems) || !billItems.length) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    var grand = 0;
    rowsEl.innerHTML = billItems.map(function (it, idx) {
      var area = parseFloat(it.area) || Math.max(1, (parseFloat(it.h) || 0) * (parseFloat(it.w) || 0) * (parseInt(it.qty, 10) || 1));
      var rate = parseFloat(it.rate) || 0;
      var price = Math.round(area * rate);
      it.area = Math.round(area * 100) / 100;
      it.price = price;
      grand += price;
      return '<div style="display:grid; grid-template-columns:1fr 64px 48px auto; gap:5px; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:6px 7px;">' +
        '<div style="min-width:0;">' +
          '<div style="font-size:0.72rem; font-weight:800; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (idx + 1) + '. ' + String(it.type || 'Item').replace(/</g, '&lt;') + '</div>' +
          '<div style="font-size:0.64rem; color:#475569;">' + String(it.location || '').replace(/</g, '&lt;') + ' • ' + it.area + ' Sq.Ft • <b style="color:#0f766e;">₹' + price.toLocaleString('en-IN') + '</b></div>' +
        '</div>' +
        '<input type="number" value="' + rate + '" onchange="updateEditableBillRow(' + idx + ',\'rate\',this.value)" title="Rate/Sq.Ft" style="width:100%; box-sizing:border-box; padding:5px 4px; border:1px solid #93c5fd; border-radius:6px; font-size:0.72rem; font-weight:800; text-align:center;">' +
        '<input type="number" min="1" value="' + (it.qty || 1) + '" onchange="updateEditableBillRow(' + idx + ',\'qty\',this.value)" title="Qty" style="width:100%; box-sizing:border-box; padding:5px 4px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.72rem; font-weight:800; text-align:center;">' +
        '<button type="button" onclick="deleteEditableBillRow(' + idx + ')" style="background:#fee2e2; color:#dc2626; border:none; border-radius:6px; padding:5px 7px; font-size:0.7rem; font-weight:800; cursor:pointer;">✕</button>' +
      '</div>';
    }).join('');
    if (totEl) totEl.textContent = '₹' + Math.round(grand).toLocaleString('en-IN');
  };

  window.updateEditableBillRow = function (idx, field, val) {
    if (typeof billItems === 'undefined' || !billItems[idx]) return;
    var it = billItems[idx];
    var num = parseFloat(val);
    if (isNaN(num) || num < 0) return;
    if (field === 'rate') {
      it.rate = num;
    } else if (field === 'qty') {
      var oldQty = Math.max(1, parseInt(it.qty, 10) || 1);
      var newQty = Math.max(1, parseInt(num, 10) || 1);
      var singleArea = (parseFloat(it.area) || 1) / oldQty;
      it.qty = newQty;
      it.area = Math.round(singleArea * newQty * 100) / 100;
    }
    it.price = Math.round((parseFloat(it.area) || 0) * (parseFloat(it.rate) || 0));
    try { if (typeof refreshQueueText === 'function') refreshQueueText(); } catch (e) {}
    try { if (typeof updateLiveDue === 'function') updateLiveDue(); } catch (e) {}
    window.renderEditableBillRows();
    persistActiveExtrasToProject();
  };

  window.deleteEditableBillRow = function (idx) {
    if (typeof billItems === 'undefined' || !billItems[idx]) return;
    billItems.splice(idx, 1);
    try { if (typeof refreshQueueText === 'function') refreshQueueText(); } catch (e) {}
    try { if (typeof updateLiveDue === 'function') updateLiveDue(); } catch (e) {}
    window.renderEditableBillRows();
    persistActiveExtrasToProject();
  };

  window.openActiveProjectBill = function () {
    persistActiveExtrasToProject();
    if (typeof openScreen === 'function') openScreen('quotation', 'QUOTATION & BILLING');
    setTimeout(function () {
      window.syncActiveProjectToBill(true);
      window.applyProjectV142I18n();
    }, 60);
  };

  window.openSavedProjectBill = function (projId) {
    if (projId && projId !== getActiveId() && typeof window.switchToSavedProject === 'function') {
      window.switchToSavedProject(projId);
    } else if (typeof window.closeSavedProjectsModal === 'function') {
      window.closeSavedProjectsModal();
    }
    window.openActiveProjectBill();
  };

  window.cycleProjectStatus = function (projId) {
    var list = loadProjects();
    var p = list.find(function (x) { return x.id === projId; });
    if (!p) return;
    var cur = p.status || 'Measurement';
    var nextIdx = (STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length;
    p.status = STATUS_CYCLE[nextIdx];
    saveProjects(list);
    window.renderEnhancedSavedProjectsList();
  };

  window.shareProjectWhatsApp = function (projId) {
    var list = loadProjects();
    var p = list.find(function (x) { return x.id === projId; });
    if (!p) return;
    var sum = p.summary || { total: 0, adv: 0, due: 0, itemCount: 0 };
    var digits = String(p.phone || '').replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    var msg = '*PROJECT SUMMARY — SMART WORKER PRO*\n' +
      'Customer: ' + p.name + (p.site ? (' (' + p.site + ')') : '') + '\n' +
      'Status: ' + (p.status || 'Measurement') + '\n' +
      (sum.total > 0 ? ('Total Bill: Rs. ' + sum.total.toLocaleString('en-IN') + '\nAdvance Paid: Rs. ' + sum.adv.toLocaleString('en-IN') + '\nBalance Due: Rs. ' + sum.due.toLocaleString('en-IN') + '\n') : '') +
      'Thank you!';
    var url = digits ? ('https://wa.me/' + digits + '?text=' + encodeURIComponent(msg)) : ('https://wa.me/?text=' + encodeURIComponent(msg));
    window.open(url, '_blank');
  };

  window.renderEnhancedSavedProjectsList = function () {
    var box = document.getElementById('sw_saved_projects_list');
    if (!box) return;
    persistActiveExtrasToProject();
    var list = loadProjects();
    var actId = getActiveId();

    if (!list.length) {
      box.innerHTML = '<div style="text-align:center; padding:18px 10px; color:#64748b; font-size:0.78rem; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:10px;">No saved projects yet.</div>';
      return;
    }

    box.innerHTML = list.map(function (p) {
      var isAct = (p.id === actId);
      var st = p.status || 'Measurement';
      var stStyle = STATUS_STYLES[st] || STATUS_STYLES.Measurement;
      var sum = p.summary || { total: 0, adv: 0, due: 0, itemCount: 0 };
      var meta = [p.site, p.phone, p.updatedAt || p.createdAt].filter(Boolean).join(' • ');

      return '<div style="background:' + (isAct ? '#f0fdfa' : '#f8fafc') + '; border:1.5px solid ' + (isAct ? '#0f766e' : '#cbd5e1') + '; border-radius:12px; padding:10px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
          '<span style="font-size:0.86rem; font-weight:800; color:#0f172a;">' + String(p.name || '').replace(/</g, '&lt;') + '</span>' +
          '<div style="display:flex; gap:4px; align-items:center;">' +
            '<button type="button" onclick="cycleProjectStatus(\'' + p.id + '\')" style="background:' + stStyle.bg + '; color:' + stStyle.col + '; border:1px solid ' + stStyle.col + '; border-radius:99px; padding:2px 8px; font-size:0.62rem; font-weight:800; cursor:pointer;">' + t142('st_' + st) + ' ↻</button>' +
            (isAct ? '<span style="font-size:0.6rem; font-weight:800; background:#0f766e; color:#fff; padding:2px 7px; border-radius:99px;">ACTIVE</span>' : '') +
          '</div>' +
        '</div>' +
        (meta ? '<div style="font-size:0.68rem; color:#475569; margin-bottom:6px;">' + meta.replace(/</g, '&lt;') + '</div>' : '') +
        '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px; background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:5px; text-align:center; margin-bottom:8px;">' +
          '<div><div style="font-size:0.58rem; color:#64748b; font-weight:700;">' + t142('lbl_total') + '</div><div style="font-size:0.74rem; font-weight:800; color:#0f172a;">₹' + (sum.total || 0).toLocaleString('en-IN') + '</div></div>' +
          '<div><div style="font-size:0.58rem; color:#15803d; font-weight:700;">' + t142('lbl_adv') + '</div><div style="font-size:0.74rem; font-weight:800; color:#15803d;">₹' + (sum.adv || 0).toLocaleString('en-IN') + '</div></div>' +
          '<div><div style="font-size:0.58rem; color:#b91c1c; font-weight:700;">' + t142('lbl_due') + '</div><div style="font-size:0.74rem; font-weight:800; color:#b91c1c;">₹' + (sum.due || 0).toLocaleString('en-IN') + '</div></div>' +
        '</div>' +
        '<div style="display:flex; justify-content:flex-end; gap:5px; flex-wrap:wrap;">' +
          (!isAct ? '<button type="button" onclick="switchToSavedProject(\'' + p.id + '\')" style="background:#0284c7; color:#fff; border:none; border-radius:7px; padding:6px 10px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-folder-open"></i> Open</button>' : '') +
          '<button type="button" onclick="openSavedProjectBill(\'' + p.id + '\')" style="background:#7c3aed; color:#fff; border:none; border-radius:7px; padding:6px 10px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-file-invoice-dollar"></i> ' + t142('btn_bill') + '</button>' +
          '<button type="button" onclick="shareProjectWhatsApp(\'' + p.id + '\')" style="background:#16a34a; color:#fff; border:none; border-radius:7px; padding:6px 9px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i></button>' +
          '<button type="button" onclick="deleteSavedProject(\'' + p.id + '\')" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; border-radius:7px; padding:6px 9px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>' +
        '</div>' +
      '</div>';
    }).join('');
  };

  window.applyProjectV142I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      document.querySelectorAll('[data-np-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-np-i18n');
        if (!k) return;
        var l = getLang();
        if (NP_V142_I18N[l] && NP_V142_I18N[l][k]) {
          var next = NP_V142_I18N[l][k];
          if (el.textContent !== next) el.textContent = next;
        }
      });
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  // Wrap v141 functions cleanly via IIFE (zero hoisting conflict!)
  var _origConfirmNew = window.confirmStartNewProject;
  if (typeof _origConfirmNew === 'function') {
    window.confirmStartNewProject = function () {
      persistActiveExtrasToProject();
      var res = _origConfirmNew.apply(this, arguments);
      // Clear Bill & Site Khata for the brand new project, and prefill customer details
      var act = typeof window.getActiveProjectRecord === 'function' ? window.getActiveProjectRecord() : null;
      restoreBillAndKhataExtras(null, act);
      persistActiveExtrasToProject();
      return res;
    };
  }

  var _origSwitch = window.switchToSavedProject;
  if (typeof _origSwitch === 'function') {
    window.switchToSavedProject = function (projId) {
      persistActiveExtrasToProject();
      var res = _origSwitch.apply(this, arguments);
      var list = loadProjects();
      var target = list.find(function (p) { return p.id === projId; });
      restoreBillAndKhataExtras(target ? target.billExtras : null, target);
      return res;
    };
  }

  var _origOpenList = window.openSavedProjectsModal;
  if (typeof _origOpenList === 'function') {
    window.openSavedProjectsModal = function () {
      persistActiveExtrasToProject();
      var res = _origOpenList.apply(this, arguments);
      window.renderEnhancedSavedProjectsList();
      return res;
    };
  }

  var _origDelProj = window.deleteSavedProject;
  if (typeof _origDelProj === 'function') {
    window.deleteSavedProject = function (projId) {
      var res = _origDelProj.apply(this, arguments);
      window.renderEnhancedSavedProjectsList();
      return res;
    };
  }

  var _origOpenScreen = window.openScreen;
  if (typeof _origOpenScreen === 'function') {
    window.openScreen = function (screenName, title) {
      var res = _origOpenScreen.apply(this, arguments);
      if (screenName === 'quotation') {
        try {
          var act = typeof window.getActiveProjectRecord === 'function' ? window.getActiveProjectRecord() : null;
          var qLbl = document.getElementById('sw_q_active_proj_label');
          if (qLbl && act) qLbl.textContent = act.name + (act.site ? (' • ' + act.site) : '');
          window.renderEditableBillRows();
          window.applyProjectV142I18n();
        } catch (e) {}
      }
      return res;
    };
  }

  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      window.applyProjectV142I18n();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.applyProjectV142I18n();
    // Auto-persist bill changes whenever user edits advance/discount/gst/extra charge
    BILL_INPUT_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', persistActiveExtrasToProject);
    });
  });
})();



// ==================== v143: SEPARATE QUOTATION vs BILL/INVOICE + FULL ITEM EDITOR + CORPORATE NAVY SLATE PDF ====================
(function () {
  var _docMode = 'quotation'; // 'quotation' | 'bill'

  var QB_I18N = {
    en: {
      tab_quote: 'QUOTATION',
      tab_bill: 'BILL / INVOICE',
      lbl_rev: 'Revision:',
      lbl_stage: 'Bill Stage:',
      btn_quote_pdf: 'QUOTATION PDF',
      btn_bill_pdf: 'INVOICE / BILL PDF',
      edit_modal_title: 'Edit Bill / Quotation Item',
      eb_type: 'Item Type / Description:',
      eb_loc: 'Room / Location:',
      eb_h: 'Height (ft):',
      eb_w: 'Width (ft):',
      eb_qty: 'Qty (Pcs):',
      eb_alu: 'Alu / uPVC Color:',
      eb_thick: 'Profile Thickness:',
      eb_glass: 'Glass / Panel Spec:',
      eb_rate: 'Rate (₹ / Sq.Ft):',
      btn_cancel: 'Cancel',
      btn_save_item: 'Save Changes',
      btn_edit: 'Edit'
    },
    bn: {
      tab_quote: 'কোটেশন',
      tab_bill: 'বিল / ইনভয়েস',
      lbl_rev: 'রিভিশন:',
      lbl_stage: 'বিলের ধাপ:',
      btn_quote_pdf: 'কোটেশন PDF',
      btn_bill_pdf: 'বিল / ইনভয়েস PDF',
      edit_modal_title: 'বিল / কোটেশন আইটেম এডিট করুন',
      eb_type: 'আইটেমের ধরন / বিবরণ:',
      eb_loc: 'রুম / লোকেশন:',
      eb_h: 'উচ্চতা (ফুট):',
      eb_w: 'চওড়া (ফুট):',
      eb_qty: 'সংখ্যা (পিস):',
      eb_alu: 'অ্যালুমিনিয়াম / uPVC কালার:',
      eb_thick: 'প্রোফাইল থিকনেস:',
      eb_glass: 'গ্লাস / প্যানেল বিবরণ:',
      eb_rate: 'রেট (₹ / Sq.Ft):',
      btn_cancel: 'বাতিল',
      btn_save_item: 'পরিবর্তন সেভ করুন',
      btn_edit: 'এডিট'
    },
    hi: {
      tab_quote: 'कोटेशन',
      tab_bill: 'बिल / इनवॉइस',
      lbl_rev: 'रिविजन:',
      lbl_stage: 'बिल चरण:',
      btn_quote_pdf: 'कोटेशन PDF',
      btn_bill_pdf: 'बिल / इनवॉइस PDF',
      edit_modal_title: 'बिल / कोटेशन आइटम एडिट करें',
      eb_type: 'आइटम का नाम / विवरण:',
      eb_loc: 'कमरा / लोकेशन:',
      eb_h: 'ऊँचाई (फुट):',
      eb_w: 'चौड़ाई (फुट):',
      eb_qty: 'मात्रा (पीस):',
      eb_alu: 'एल्युमीनियम / uPVC कलर:',
      eb_thick: 'प्रोफाइल थिकनेस:',
      eb_glass: 'ग्लास / पैनल विवरण:',
      eb_rate: 'रेट (₹ / Sq.Ft):',
      btn_cancel: 'रद्द करें',
      btn_save_item: 'बदलाव सेव करें',
      btn_edit: 'एडिट'
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function tQb(key) {
    var l = getLang();
    return (QB_I18N[l] && QB_I18N[l][key]) || QB_I18N.en[key] || key;
  }

  window.getBillingDocMode = function () { return _docMode; };

  window.syncRunningStageToQStage = function () {
    var rs = document.getElementById('q_running_stage');
    var qs = document.getElementById('q_stage');
    if (!rs || !qs) return;
    var val = rs.value;
    if (val.indexOf('1st') !== -1) qs.value = 'First Bill';
    else if (val.indexOf('2nd') !== -1) qs.value = 'Second Bill';
    else if (val.indexOf('3rd') !== -1) qs.value = 'Third Bill';
    else qs.value = 'Final Bill';
  };

  window.setBillingDocMode = function (mode) {
    _docMode = (mode === 'bill') ? 'bill' : 'quotation';
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      var bQ = document.getElementById('btnDocModeQuotation');
      var bB = document.getElementById('btnDocModeBill');
      if (bQ && bB) {
        if (_docMode === 'quotation') {
          bQ.style.background = '#0284c7'; bQ.style.color = '#ffffff';
          bB.style.background = 'transparent'; bB.style.color = '#334155';
        } else {
          bB.style.background = '#0f172a'; bB.style.color = '#ffffff';
          bQ.style.background = 'transparent'; bQ.style.color = '#334155';
        }
      }
      var revWrap = document.getElementById('sw_quote_rev_wrap');
      var stWrap = document.getElementById('sw_bill_stage_wrap');
      if (revWrap) revWrap.style.display = (_docMode === 'quotation') ? 'flex' : 'none';
      if (stWrap) stWrap.style.display = (_docMode === 'bill') ? 'flex' : 'none';

      var qs = document.getElementById('q_stage');
      if (qs) {
        if (_docMode === 'quotation') qs.value = 'Quotation / Estimate';
        else window.syncRunningStageToQStage();
      }

      // Hide Advance & Due clutter in Quotation mode; show in Bill / Invoice mode
      var advEl = document.getElementById('q_advance');
      if (advEl && advEl.closest) {
        var advGrp = advEl.closest('.form-group');
        if (advGrp) advGrp.style.display = (_docMode === 'bill') ? '' : 'none';
      }
      var dueEl = document.getElementById('q_due_label');
      if (dueEl) dueEl.style.display = (_docMode === 'bill') ? '' : 'none';

      var topLbl = document.getElementById('sw_top_export_pdf_lbl');
      if (topLbl) topLbl.textContent = (_docMode === 'quotation') ? tQb('btn_quote_pdf') : tQb('btn_bill_pdf');
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  window.applyBillingV143I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      document.querySelectorAll('[data-qb-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-qb-i18n');
        if (!k) return;
        var next = tQb(k);
        if (el.textContent !== next) el.textContent = next;
      });
      var topLbl = document.getElementById('sw_top_export_pdf_lbl');
      if (topLbl) {
        var nextBtn = (_docMode === 'quotation') ? tQb('btn_quote_pdf') : tQb('btn_bill_pdf');
        if (topLbl.textContent !== nextBtn) topLbl.textContent = nextBtn;
      }
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  // Full Item Edit Modal
  window.openEditBillItemModal = function (idx) {
    if (typeof billItems === 'undefined' || !billItems[idx]) return;
    var it = billItems[idx];
    window.applyBillingV143I18n();
    document.getElementById('sw_eb_idx').value = String(idx);
    document.getElementById('sw_eb_type').value = it.type || '';
    document.getElementById('sw_eb_loc').value = it.location || '';
    document.getElementById('sw_eb_h').value = it.h || 0;
    document.getElementById('sw_eb_w').value = it.w || 0;
    document.getElementById('sw_eb_qty').value = it.qty || 1;
    document.getElementById('sw_eb_color').value = it.color || '';
    document.getElementById('sw_eb_thick').value = it.thickness || '';
    document.getElementById('sw_eb_glass').value = [it.glass_thick, it.glass_type].filter(Boolean).join(' ').trim();
    document.getElementById('sw_eb_rate').value = it.rate || 0;
    var m = document.getElementById('swEditBillItemModal');
    if (m) m.style.display = 'flex';
  };

  window.closeEditBillItemModal = function () {
    var m = document.getElementById('swEditBillItemModal');
    if (m) m.style.display = 'none';
  };

  window.saveEditedBillItem = function () {
    var idx = parseInt(document.getElementById('sw_eb_idx').value, 10);
    if (isNaN(idx) || typeof billItems === 'undefined' || !billItems[idx]) return;
    var it = billItems[idx];
    var h = parseFloat(document.getElementById('sw_eb_h').value) || 0;
    var w = parseFloat(document.getElementById('sw_eb_w').value) || 0;
    var qty = Math.max(1, parseInt(document.getElementById('sw_eb_qty').value, 10) || 1);
    var rate = Math.max(0, parseFloat(document.getElementById('sw_eb_rate').value) || 0);
    var gFull = (document.getElementById('sw_eb_glass').value || '').trim();

    it.type = (document.getElementById('sw_eb_type').value || '').trim() || it.type;
    it.location = (document.getElementById('sw_eb_loc').value || '').trim();
    it.h = Math.round(h * 100) / 100;
    it.w = Math.round(w * 100) / 100;
    it.qty = qty;
    it.color = (document.getElementById('sw_eb_color').value || '').trim();
    it.thickness = (document.getElementById('sw_eb_thick').value || '').trim();
    it.glass_thick = '';
    it.glass_type = gFull || '5 mm Clear';
    it.rate = rate;
    it.area = Math.round(Math.max(1, it.h * it.w) * qty * 100) / 100;
    it.price = Math.round(it.area * rate);

    window.closeEditBillItemModal();
    try { if (typeof refreshQueueText === 'function') refreshQueueText(); } catch (e) {}
    try { if (typeof updateLiveDue === 'function') updateLiveDue(); } catch (e) {}
    window.renderEditableBillRows();
  };

  // Enhance v142 renderEditableBillRows to include crisp "Edit" button on EVERY row!
  window.renderEditableBillRows = function () {
    var box = document.getElementById('sw_editable_bill_box');
    var rowsEl = document.getElementById('sw_editable_bill_rows');
    var totEl = document.getElementById('sw_edit_bill_total');
    if (!box || !rowsEl) return;
    if (typeof billItems === 'undefined' || !Array.isArray(billItems) || !billItems.length) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';
    var grand = 0;
    rowsEl.innerHTML = billItems.map(function (it, idx) {
      var area = parseFloat(it.area) || Math.max(1, (parseFloat(it.h) || 0) * (parseFloat(it.w) || 0) * (parseInt(it.qty, 10) || 1));
      var rate = parseFloat(it.rate) || 0;
      var price = Math.round(area * rate);
      it.area = Math.round(area * 100) / 100;
      it.price = price;
      grand += price;
      return '<div style="display:grid; grid-template-columns:1fr 56px 40px auto auto; gap:4px; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:6px 7px;">' +
        '<div style="min-width:0;">' +
          '<div style="font-size:0.72rem; font-weight:800; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + (idx + 1) + '. ' + String(it.type || 'Item').replace(/</g, '&lt;') + '</div>' +
          '<div style="font-size:0.63rem; color:#475569;">' + String(it.location || '').replace(/</g, '&lt;') + ' • ' + it.h + '×' + it.w + ' ft (' + it.area + ' Sq.Ft) • <b style="color:#0f766e;">₹' + price.toLocaleString('en-IN') + '</b></div>' +
        '</div>' +
        '<input type="number" value="' + rate + '" onchange="updateEditableBillRow(' + idx + ',\'rate\',this.value)" title="Rate/Sq.Ft" style="width:100%; box-sizing:border-box; padding:5px 3px; border:1px solid #93c5fd; border-radius:6px; font-size:0.7rem; font-weight:800; text-align:center;">' +
        '<input type="number" min="1" value="' + (it.qty || 1) + '" onchange="updateEditableBillRow(' + idx + ',\'qty\',this.value)" title="Qty" style="width:100%; box-sizing:border-box; padding:5px 3px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.7rem; font-weight:800; text-align:center;">' +
        '<button type="button" onclick="openEditBillItemModal(' + idx + ')" style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; border-radius:6px; padding:5px 7px; font-size:0.68rem; font-weight:800; cursor:pointer;" title="Full Edit"><i class="fa-solid fa-pen"></i></button>' +
        '<button type="button" onclick="deleteEditableBillRow(' + idx + ')" style="background:#fee2e2; color:#dc2626; border:none; border-radius:6px; padding:5px 7px; font-size:0.68rem; font-weight:800; cursor:pointer;">✕</button>' +
      '</div>';
    }).join('');
    if (totEl) totEl.textContent = '₹' + Math.round(grand).toLocaleString('en-IN');
  };

  // ==================== EXECUTIVE CORPORATE NAVY SLATE PDF (SEPARATE QUOTATION vs BILL/INVOICE) ====================
  function safePdfStr(s) {
    if (typeof toEnglishPdfSafe === 'function') return toEnglishPdfSafe(String(s || ''));
    return String(s || '').replace(/[^\x20-\x7E]/g, '').trim();
  }

  function formatINR(num) {
    var n = Math.round(Number(num) || 0);
    return 'Rs. ' + n.toLocaleString('en-IN');
  }

  window.exportBillPdf = function () {
    if (typeof isAppActivated === 'function' && !isAppActivated()) {
      alert('PRO activation is required to generate PDF documents.');
      if (typeof openScreen === 'function') openScreen('activation', 'PRO UPGRADE & PLANS');
      return;
    }

    var items = (typeof billItems !== 'undefined' && Array.isArray(billItems)) ? billItems : [];
    if (!items.length) {
      alert('Please add at least one item (or tap "Sync Project to Bill") first!');
      return;
    }

    var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    if (!jsPDF) {
      alert('PDF library is loading, please try again in a moment.');
      return;
    }

    var isQuote = (_docMode === 'quotation');
    var doc = new jsPDF('p', 'mm', 'a4');
    var pageW = 210;
    var margin = 14;
    var contentW = pageW - margin * 2; // 182mm

    // Load Workshop Profile cleanly
    var profile = {};
    try { profile = JSON.parse(localStorage.getItem('sw_profile') || '{}'); } catch (e) {}
    var shopName = safePdfStr(profile.shop_name || profile.companyName || 'ALUMINIUM & uPVC FABRICATION WORKSHOP').toUpperCase();
    var shopPhone = safePdfStr(profile.phone || '');
    var shopEmail = (profile.email && profile.email.indexOf('@smartworker.app') === -1) ? safePdfStr(profile.email) : '';
    var shopAddr = (profile.address && profile.address !== 'Fabrication Workshop') ? safePdfStr(profile.address) : '';
    var shopGst = safePdfStr(profile.gst || '');
    var customLogo = null;
    try { customLogo = localStorage.getItem('sw_custom_logo'); } catch (e) {}
    var customUpiQr = null;
    try { customUpiQr = localStorage.getItem('sw_custom_qr'); } catch (e) {}

    // Load Customer & Project info
    var actProj = (typeof window.getActiveProjectRecord === 'function') ? window.getActiveProjectRecord() : null;
    var cName = safePdfStr((document.getElementById('q_name') ? document.getElementById('q_name').value : '') || (actProj ? actProj.name : 'Valued Customer'));
    var cPhone = safePdfStr((document.getElementById('q_phone') ? document.getElementById('q_phone').value : '') || (actProj ? actProj.phone : ''));
    var cAddr = safePdfStr((document.getElementById('q_addr') ? document.getElementById('q_addr').value : '') || (actProj ? actProj.site : ''));
    var cSite = safePdfStr((document.getElementById('q_site_addr') ? document.getElementById('q_site_addr').value : '') || '');
    var cGst = safePdfStr(document.getElementById('q_client_gst') ? document.getElementById('q_client_gst').value : '');
    var projTitle = safePdfStr(actProj ? actProj.name : '');

    var today = new Date().toLocaleDateString('en-GB');
    var docSeq = String(Date.now()).slice(-4);
    var quoteRev = document.getElementById('q_quote_rev') ? document.getElementById('q_quote_rev').value : 'Rev-1';
    var billStage = document.getElementById('q_running_stage') ? document.getElementById('q_running_stage').value : 'Final Invoice';
    var validDays = (document.getElementById('q_validity_days') && document.getElementById('q_validity_days').value) || '15';
    var delivDays = (document.getElementById('q_delivery_days') && document.getElementById('q_delivery_days').value) || '15';
    var payTerms = safePdfStr((document.getElementById('q_payment_terms') && document.getElementById('q_payment_terms').value) || '40% Advance, 40% on Material Delivery, 20% on Handover');
    var remarks = safePdfStr(document.getElementById('q_remarks') ? document.getElementById('q_remarks').value : '');

    var docNo = isQuote ? ('QT-' + docSeq + ' (' + quoteRev + ')') : ('INV-' + docSeq);
    var docBigTitle = isQuote ? 'QUOTATION' : 'TAX INVOICE / BILL';

    // ==================== 1. NON-OVERLAPPING 2-COLUMN EXECUTIVE HEADER ====================
    doc.setFillColor(15, 23, 42); // Deep Navy Slate #0F172A
    doc.rect(0, 0, pageW, 34, 'F');
    doc.setFillColor(2, 132, 199); // Steel Blue Accent #0284C7
    doc.rect(0, 34, pageW, 1.5, 'F');

    var leftTextX = margin;
    if (customLogo) {
      try {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(margin, 5, 24, 24, 2.5, 2.5, 'F');
        var fmt = customLogo.indexOf('image/png') !== -1 ? 'PNG' : 'JPEG';
        doc.addImage(customLogo, fmt, margin + 1.2, 6.2, 21.6, 21.6);
        leftTextX = margin + 28;
      } catch (e) {}
    }

    // Left column strictly bounded to max width so it NEVER collides with right box!
    var leftMaxW = 128 - leftTextX;
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    var shopLines = doc.splitTextToSize(shopName, leftMaxW);
    doc.text(shopLines.slice(0, 2), leftTextX, 12);

    var subY = (shopLines.length > 1) ? 21 : 17.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(186, 230, 253);
    doc.text('Aluminium, uPVC & Architectural Glass Solutions', leftTextX, subY);

    var contactBits = [shopPhone ? ('Ph: ' + shopPhone) : '', shopEmail].filter(Boolean).join('  |  ');
    if (contactBits) {
      doc.setTextColor(226, 232, 240);
      doc.setFontSize(7.6);
      doc.text(doc.splitTextToSize(contactBits, leftMaxW).slice(0, 1), leftTextX, subY + 4.8);
    }
    if (shopAddr) {
      doc.setTextColor(203, 213, 225);
      doc.setFontSize(7.4);
      doc.text(doc.splitTextToSize(shopAddr, leftMaxW).slice(0, 1), leftTextX, subY + 9.2);
    }

    // Right Column Document Badge Box (x = 132..196)
    doc.setFillColor(30, 41, 59);
    doc.setDrawColor(56, 189, 248);
    doc.setLineWidth(0.4);
    doc.roundedRect(132, 4.5, 64, 25, 2.5, 2.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isQuote ? 12 : 10.5);
    doc.setTextColor(251, 191, 36); // Warm Gold #FBBF24
    doc.text(docBigTitle, 164, 11.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(255, 255, 255);
    doc.text(docNo, 164, 17.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(203, 213, 225);
    doc.text('Date: ' + today, 164, 22, { align: 'center' });
    doc.setTextColor(125, 211, 252);
    doc.text(isQuote ? ('Valid: ' + validDays + ' Days') : ('Stage: ' + safePdfStr(billStage)), 164, 26.6, { align: 'center' });

    // ==================== 2. CLEAN CUSTOMER & PROJECT DETAILS CARD (ZERO EMPTY BLANKS) ====================
    var y = 41;
    var leftCardLines = [];
    leftCardLines.push(['Name:', cName || 'Valued Customer']);
    if (cPhone) leftCardLines.push(['Phone:', cPhone]);
    if (cAddr) leftCardLines.push(['Address:', cAddr]);
    if (cSite && cSite.toLowerCase() !== cAddr.toLowerCase()) leftCardLines.push(['Site:', cSite]);
    if (cGst) leftCardLines.push(['Client GSTIN:', cGst]);

    var totalQty = 0, totalArea = 0, itemsSubTotal = 0;
    items.forEach(function (it) {
      totalQty += (parseInt(it.qty, 10) || 1);
      var a = parseFloat(it.area) || Math.max(1, (parseFloat(it.h) || 0) * (parseFloat(it.w) || 0) * (parseInt(it.qty, 10) || 1));
      totalArea += a;
      itemsSubTotal += Math.round(a * (parseFloat(it.rate) || 0));
    });

    var rightCardLines = [];
    if (projTitle) rightCardLines.push(['Project:', projTitle]);
    rightCardLines.push(['Total Units:', totalQty + ' Pcs  |  Area: ' + totalArea.toFixed(1) + ' Sq.Ft']);
    if (isQuote) {
      rightCardLines.push(['Delivery Time:', delivDays + ' Days']);
    } else {
      rightCardLines.push(['Bill Stage:', safePdfStr(billStage)]);
    }
    if (shopGst) rightCardLines.push(['Workshop GSTIN:', shopGst]);

    var cardRows = Math.max(leftCardLines.length, rightCardLines.length);
    var cardH = 10 + cardRows * 5.2;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentW, cardH, 2.5, 2.5, 'FD');

    // Divider line down middle
    doc.setDrawColor(226, 232, 240);
    doc.line(108, y + 3, 108, y + cardH - 3);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(2, 132, 199);
    doc.text(isQuote ? 'QUOTATION PREPARED FOR' : 'BILL TO (CUSTOMER)', margin + 4, y + 6);
    doc.text(isQuote ? 'PROJECT & ESTIMATE SUMMARY' : 'INVOICE & PROJECT DETAILS', 112, y + 6);

    doc.setFontSize(8.2);
    leftCardLines.forEach(function (row, i) {
      var ry = y + 11.5 + i * 5.2;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(71, 85, 105);
      doc.text(row[0], margin + 4, ry);
      doc.setFont('helvetica', i === 0 ? 'bold' : 'normal'); doc.setTextColor(15, 23, 42);
      doc.text(doc.splitTextToSize(row[1], 66).slice(0, 1), margin + 24, ry);
    });

    rightCardLines.forEach(function (row, i) {
      var ry = y + 11.5 + i * 5.2;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(71, 85, 105);
      doc.text(row[0], 112, ry);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(15, 23, 42);
      doc.text(doc.splitTextToSize(row[1], 56).slice(0, 1), 138, ry);
    });

    y += cardH + 6;

    // ==================== 3. CORPORATE ITEM TABLE WITH SCHEMATIC DRAWING ====================
    var tableBody = items.map(function (it, idx) {
      var q = parseInt(it.qty, 10) || 1;
      var a = parseFloat(it.area) || Math.max(1, (parseFloat(it.h) || 0) * (parseFloat(it.w) || 0) * q);
      var r = parseFloat(it.rate) || 0;
      var amt = Math.round(a * r);
      var specLines = [];
      specLines.push((it.location ? ('[' + safePdfStr(it.location) + '] ') : '') + safePdfStr(it.type || 'Window / Door'));
      var profLine = [safePdfStr(it.thickness), safePdfStr(it.color)].filter(Boolean).join(' | ');
      if (profLine) specLines.push('Profile: ' + profLine);
      var glLine = [safePdfStr(it.glass_thick), safePdfStr(it.glass_type)].filter(Boolean).join(' ');
      if (glLine) specLines.push('Glass / Panel: ' + glLine);
      specLines.push('Size: ' + (it.h || 0) + ' x ' + (it.w || 0) + ' ft');

      return [
        String(idx + 1),
        '', // Vector schematic drawn in didDrawCell
        specLines.join('\n'),
        String(q),
        a.toFixed(1),
        formatINR(r),
        formatINR(amt)
      ];
    });

    doc.autoTable({
      startY: y,
      head: [['#', 'Drawing', 'Description & Specifications', 'Qty', 'Sq.Ft', 'Rate', 'Amount']],
      body: tableBody,
      theme: 'grid',
      margin: { left: margin, right: margin },
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.2,
        cellPadding: 3
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      styles: {
        fontSize: 8,
        textColor: [15, 23, 42],
        lineColor: [226, 232, 240],
        lineWidth: 0.25,
        valign: 'middle',
        cellPadding: 2.8,
        minCellHeight: 22
      },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 26, halign: 'center' },
        2: { cellWidth: 76 },
        3: { cellWidth: 12, halign: 'center' },
        4: { cellWidth: 16, halign: 'right' },
        5: { cellWidth: 18, halign: 'right' },
        6: { cellWidth: 24, halign: 'right', fontStyle: 'bold' }
      },
      didDrawCell: function (data) {
        if (data.section === 'body' && data.column.index === 1) {
          var itm = items[data.row.index];
          if (itm && typeof drawPdfWindowSchematic === 'function') {
            var pad = 2;
            drawPdfWindowSchematic(doc, itm, data.cell.x + pad, data.cell.y + pad, data.cell.width - pad * 2, data.cell.height - pad * 2);
          }
        }
      }
    });

    var fy = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? (doc.lastAutoTable.finalY + 7) : (y + 40);
    if (fy > 220) { doc.addPage(); fy = 18; }

    // ==================== 4. FINANCIAL TOTALS (STRICTLY SEPARATED FOR QUOTATION vs BILL) ====================
    var extraCharge = parseFloat(document.getElementById('q_extra_charge') ? document.getElementById('q_extra_charge').value : 0) || 0;
    var discAmt = parseFloat(document.getElementById('q_manual_disc') ? document.getElementById('q_manual_disc').value : 0) || 0;
    var gstMode = document.getElementById('q_gst_mode') ? document.getElementById('q_gst_mode').value : '';
    var hasGst = (gstMode && gstMode.indexOf('18') !== -1);
    var taxable = Math.max(0, itemsSubTotal + extraCharge - discAmt);
    var gstAmt = hasGst ? Math.round(taxable * 0.18) : 0;
    var grandTotal = Math.round(taxable + gstAmt);
    var advPaid = isQuote ? 0 : Math.round(parseFloat(document.getElementById('q_advance') ? document.getElementById('q_advance').value : 0) || 0);
    var balanceDue = Math.max(0, grandTotal - advPaid);

    // Right Column Summary Box (x = 120..196)
    var rx = 120, rw = 76, ry = fy;
    var sumRows = [['Items Sub-Total', formatINR(itemsSubTotal)]];
    if (extraCharge > 0) sumRows.push(['Fitting / Extra Charges', formatINR(extraCharge)]);
    if (discAmt > 0) sumRows.push(['Discount (-)', '- ' + formatINR(discAmt)]);
    if (hasGst) sumRows.push(['GST (18%)', formatINR(gstAmt)]);

    doc.setFontSize(8.4);
    sumRows.forEach(function (sr) {
      doc.setFont('helvetica', 'normal'); doc.setTextColor(71, 85, 105);
      doc.text(sr[0], rx + 2, ry + 4);
      doc.setFont('helvetica', 'bold'); doc.setTextColor(15, 23, 42);
      doc.text(sr[1], rx + rw - 2, ry + 4, { align: 'right' });
      ry += 6;
    });

    // Highlighted Total Bar
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(rx, ry + 1, rw, 9, 1.8, 1.8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(255, 255, 255);
    doc.text(isQuote ? 'ESTIMATED TOTAL' : 'GRAND TOTAL', rx + 3, ry + 6.8);
    doc.setTextColor(251, 191, 36);
    doc.text(formatINR(grandTotal), rx + rw - 3, ry + 6.8, { align: 'right' });
    ry += 12.5;

    // ONLY show Advance Paid & Net Balance Due on BILL / INVOICE (NEVER on Quotation!)
    if (!isQuote) {
      doc.setFontSize(8.4);
      doc.setFont('helvetica', 'normal'); doc.setTextColor(21, 128, 61);
      doc.text('Advance / Paid (-)', rx + 2, ry + 3.5);
      doc.setFont('helvetica', 'bold');
      doc.text('- ' + formatINR(advPaid), rx + rw - 2, ry + 3.5, { align: 'right' });
      ry += 6.5;

      doc.setFillColor(balanceDue > 0 ? 254 : 220, balanceDue > 0 ? 242 : 252, balanceDue > 0 ? 242 : 231);
      doc.setDrawColor(balanceDue > 0 ? 220 : 22, balanceDue > 0 ? 38 : 163, balanceDue > 0 ? 38 : 74);
      doc.roundedRect(rx, ry, rw, 8.5, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
      doc.setTextColor(balanceDue > 0 ? 185 : 22, balanceDue > 0 ? 28 : 101, balanceDue > 0 ? 28 : 52);
      doc.text('NET BALANCE DUE', rx + 3, ry + 5.8);
      doc.text(formatINR(balanceDue), rx + rw - 3, ry + 5.8, { align: 'right' });
      ry += 11;
    }

    // Left Column: Amount in Words + Terms (Quotation) OR Filled Bank/UPI Details (Invoice)
    var ly = fy;
    var wordsStr = (typeof numberToWordsINR === 'function') ? numberToWordsINR(grandTotal) : ('Rupees ' + grandTotal + ' Only');
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, ly, 100, 12, 1.8, 1.8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.4); doc.setTextColor(71, 85, 105);
    doc.text('AMOUNT IN WORDS:', margin + 3, ly + 4.5);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(15, 23, 42);
    doc.text(doc.splitTextToSize('INR ' + safePdfStr(wordsStr), 94).slice(0, 2), margin + 3, ly + 8.8);
    ly += 15;

    if (isQuote) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(2, 132, 199);
      doc.text('TERMS & CONDITIONS', margin, ly + 3);
      ly += 6.5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(51, 65, 85);
      var qTerms = [
        '1. Payment Schedule: ' + payTerms,
        '2. Quote Validity: ' + validDays + ' Days  |  Est. Delivery: ' + delivDays + ' Days',
        '3. Warranty: 12 Months Workmanship Warranty on Fabrication & Fitting.',
        '4. Drawings shown are schematic (Inside View) for reference.'
      ];
      if (remarks) qTerms.push('5. Note: ' + remarks);
      qTerms.forEach(function (line) {
        var wrapped = doc.splitTextToSize(line, 100);
        doc.text(wrapped, margin, ly);
        ly += wrapped.length * 4.2;
      });
    } else {
      // ONLY print Bank/UPI fields that are ACTUALLY filled in Profile (zero ugly ____ lines!)
      var bankRows = [];
      if (profile.bank_name) bankRows.push('Bank: ' + safePdfStr(profile.bank_name));
      if (profile.ac_holder) bankRows.push('A/C Holder: ' + safePdfStr(profile.ac_holder));
      if (profile.ac_no) bankRows.push('A/C No: ' + safePdfStr(profile.ac_no) + (profile.ifsc ? ('  |  IFSC: ' + safePdfStr(profile.ifsc)) : ''));
      if (profile.upi_id) bankRows.push('UPI ID: ' + safePdfStr(profile.upi_id));

      if (bankRows.length || customUpiQr) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(2, 132, 199);
        doc.text('PAYMENT / BANK DETAILS', margin, ly + 3);
        ly += 6.5;
        var textMaxW = customUpiQr ? 72 : 100;
        var qrStartY = ly - 2;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(51, 65, 85);
        bankRows.forEach(function (br) {
          var wl = doc.splitTextToSize(br, textMaxW);
          doc.text(wl, margin, ly);
          ly += wl.length * 4.3;
        });
        if (customUpiQr) {
          try {
            var qFmt = customUpiQr.indexOf('image/png') !== -1 ? 'PNG' : 'JPEG';
            doc.addImage(customUpiQr, qFmt, margin + 76, qrStartY, 22, 22);
            doc.setFontSize(6.5); doc.setTextColor(71, 85, 105);
            doc.text('Scan to Pay', margin + 87, qrStartY + 25, { align: 'center' });
            ly = Math.max(ly, qrStartY + 27);
          } catch (e) {}
        }
      }
      if (remarks) {
        doc.setFont('helvetica', 'italic'); doc.setFontSize(7.4); doc.setTextColor(71, 85, 105);
        doc.text(doc.splitTextToSize('Note: ' + remarks, 100), margin, ly + 2);
        ly += 6;
      }
    }

    // ==================== 5. CLEAN SIGNATURE FOOTER (ZERO GLASS FABRICATOR QR!) ====================
    var sigY = Math.max(ly, ry) + 14;
    if (sigY > 272) { doc.addPage(); sigY = 30; }

    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.35);
    doc.line(margin, sigY, margin + 58, sigY);
    doc.line(pageW - margin - 68, sigY, pageW - margin, sigY);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text('Customer Signature', margin + 29, sigY + 4.5, { align: 'center' });
    doc.text('For ' + shopName.slice(0, 32), pageW - margin - 34, sigY + 4.5, { align: 'center' });

    var cleanClient = (cName || 'Customer').replace(/[^a-zA-Z0-9]+/g, '_');
    var fname = (isQuote ? 'Quotation_' : 'Invoice_') + cleanClient + '_' + docSeq + '.pdf';
    doc.save(fname);
  };

  // Hook into language switch & screen open safely
  var _origOpenScreen = window.openScreen;
  if (typeof _origOpenScreen === 'function') {
    window.openScreen = function (screenName, title) {
      var res = _origOpenScreen.apply(this, arguments);
      if (screenName === 'quotation') {
        try {
          window.setBillingDocMode(_docMode);
          window.applyBillingV143I18n();
          window.renderEditableBillRows();
        } catch (e) {}
      }
      return res;
    };
  }

  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      window.applyBillingV143I18n();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.setBillingDocMode('quotation');
    window.applyBillingV143I18n();
  });
})();




// ==================== v145: INSTANT AUTO-SAVE/RESTORE + FIREBASE PROJECTS BACKUP + PARTY-SAFE PDF HEADERS ====================
(function () {
  var LIVE_SNAP_KEY = 'sw_live_session_snapshot_v1';
  var PROJ_KEY = 'sw_saved_projects_v1';
  var ACT_KEY = 'sw_active_project_id_v1';

  var OUT_IDS = [
    'dm_alu_out', 'dm_mat_out', 'sl_out', 'sl_mat_out', 'cc_out', 'cc_mat_out',
    'dr_out', 'dr_mat_out', 'pt_out', 'pt_mat_out', 'uc_out', 'uc_mat_out',
    'us_out', 'us_mat_out', 'ud_out', 'ud_mat_out', 'bc_out', 'gc_out'
  ];

  var GLOBAL_STATE_NAMES = [
    'dm_buckets', 'dm_glass_dict', 'sl_buckets', 'sl_glass_dict',
    'cc_buckets', 'cc_glass_dict', 'dr_buckets', 'dr_glass_dict',
    'pt_buckets', 'pt_glass_dict', 'uc_buckets', 'uc_glass_dict',
    'us_buckets', 'us_glass_dict', 'ud_buckets', 'ud_glass_dict',
    'bc_items_list', 'gc_items_list', 'bc_last_plan_summary', 'billItems'
  ];

  function safeClone(v) {
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
  }

  function buildFullLiveSnapshot() {
    var domOutputs = {};
    OUT_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) domOutputs[id] = el.textContent || '';
    });
    var globals = {};
    GLOBAL_STATE_NAMES.forEach(function (name) {
      if (typeof window[name] !== 'undefined') {
        globals[name] = safeClone(window[name]);
      }
    });
    return {
      ts: Date.now(),
      activeProjectId: localStorage.getItem(ACT_KEY) || '',
      domOutputs: domOutputs,
      globals: globals
    };
  }

  function isSnapshotNonEmpty(snap) {
    if (!snap || !snap.globals) return false;
    if (Array.isArray(snap.globals.bc_items_list) && snap.globals.bc_items_list.length > 0) return true;
    if (Array.isArray(snap.globals.gc_items_list) && snap.globals.gc_items_list.length > 0) return true;
    if (Array.isArray(snap.globals.billItems) && snap.globals.billItems.length > 0) return true;
    var bucketKeys = ['dm_buckets', 'sl_buckets', 'cc_buckets', 'dr_buckets', 'pt_buckets', 'uc_buckets', 'us_buckets', 'ud_buckets'];
    for (var i = 0; i < bucketKeys.length; i++) {
      var b = snap.globals[bucketKeys[i]];
      if (b && typeof b === 'object') {
        var ks = Object.keys(b);
        for (var j = 0; j < ks.length; j++) {
          if (Array.isArray(b[ks[j]]) && b[ks[j]].length > 0) return true;
        }
      }
    }
    return false;
  }

  var _saveTimer = null;
  window.persistLiveSessionNow = function () {
    try {
      var snap = buildFullLiveSnapshot();
      localStorage.setItem(LIVE_SNAP_KEY, JSON.stringify(snap));
      // Also mirror into active saved project record if one is active
      var actId = localStorage.getItem(ACT_KEY) || '';
      if (actId) {
        var raw = localStorage.getItem(PROJ_KEY);
        var list = raw ? JSON.parse(raw) : [];
        if (Array.isArray(list)) {
          var idx = list.findIndex(function (p) { return p.id === actId; });
          if (idx !== -1) {
            list[idx].snapshot = list[idx].snapshot || {};
            list[idx].snapshot.domOutputs = snap.domOutputs;
            list[idx].snapshot.globals = snap.globals;
            localStorage.setItem(PROJ_KEY, JSON.stringify(list));
          }
        }
      }
    } catch (e) {}
  };

  function scheduleLiveSave() {
    if (_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(window.persistLiveSessionNow, 250);
  }

  window.restoreLiveSessionIfAvailable = function (forceBarRefresh) {
    try {
      var raw = localStorage.getItem(LIVE_SNAP_KEY);
      if (!raw) return false;
      var snap = JSON.parse(raw);
      if (!isSnapshotNonEmpty(snap)) return false;

      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
      try {
        if (snap.globals) {
          GLOBAL_STATE_NAMES.forEach(function (name) {
            if (snap.globals[name] !== null && typeof snap.globals[name] !== 'undefined') {
              window[name] = safeClone(snap.globals[name]);
            }
          });
        }
        if (snap.domOutputs) {
          OUT_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            if (el && snap.domOutputs[id] && (!el.textContent || el.textContent.trim().length < 25 || el.textContent.indexOf('Cleared.') === 0)) {
              el.textContent = snap.domOutputs[id];
            }
          });
        }
      } finally {
        if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
      }

      if (forceBarRefresh || (Array.isArray(window.bc_items_list) && window.bc_items_list.length > 0)) {
        try { if (typeof recalculateBarCuttingPlan === 'function') recalculateBarCuttingPlan(); } catch (e) {}
      }
      if (Array.isArray(window.gc_items_list) && window.gc_items_list.length > 0) {
        try { if (typeof recalculateGlassCuttingSheets === 'function') recalculateGlassCuttingSheets(); } catch (e) {}
      }
      return true;
    } catch (e) { return false; }
  };

  // ==================== SPARK-QUOTA-FRIENDLY FIREBASE BACKUP FOR SAVED PROJECTS ====================
  var _fbSyncCooldown = 0;
  window.syncSavedProjectsToFirebase = function (force) {
    try {
      var now = Date.now();
      if (!force && (now - _fbSyncCooldown) < 10000) return; // Max 1 write per 10s
      var db = window.fbDb || (typeof fbDb !== 'undefined' ? fbDb : null);
      if (!db) return;
      if (localStorage.getItem('sw_guest_mode') === 'true') return;
      var targetId = (typeof getIsolatedCloudDocId === 'function') ? getIsolatedCloudDocId() : (localStorage.getItem('sw_cloud_user') || '');
      if (!targetId) return;

      var projects = JSON.parse(localStorage.getItem(PROJ_KEY) || '[]');
      var activeId = localStorage.getItem(ACT_KEY) || '';
      _fbSyncCooldown = now;
      db.collection('users').doc(String(targetId)).set({
        saved_projects_v1: projects,
        active_project_id_v1: activeId,
        projects_updated_at: new Date().toISOString()
      }, { merge: true }).catch(function () {});
    } catch (e) {}
  };

  window.restoreSavedProjectsFromFirebaseIfEmpty = function () {
    try {
      var localList = JSON.parse(localStorage.getItem(PROJ_KEY) || '[]');
      if (Array.isArray(localList) && localList.length > 0) return;
      var db = window.fbDb || (typeof fbDb !== 'undefined' ? fbDb : null);
      if (!db) return;
      if (localStorage.getItem('sw_guest_mode') === 'true') return;
      var targetId = (typeof getIsolatedCloudDocId === 'function') ? getIsolatedCloudDocId() : (localStorage.getItem('sw_cloud_user') || '');
      if (!targetId) return;

      db.collection('users').doc(String(targetId)).get().then(function (doc) {
        if (!doc || !doc.exists) return;
        var d = doc.data() || {};
        if (Array.isArray(d.saved_projects_v1) && d.saved_projects_v1.length > 0) {
          localStorage.setItem(PROJ_KEY, JSON.stringify(d.saved_projects_v1));
          if (d.active_project_id_v1) localStorage.setItem(ACT_KEY, String(d.active_project_id_v1));
          if (typeof window.renderActiveProjectBar === 'function') window.renderActiveProjectBar();
        }
      }).catch(function () {});
    } catch (e) {}
  };



  // ==================== HOOK ALL CALCULATORS, BAR OPTIMIZER, PROJECT ACTIONS & NAVIGATION ====================
  var CALC_AND_OPT_FNS = [
    'calculateDomal', 'calculateSliding', 'calculateCasement', 'calculateDoor', 'calculatePartition',
    'calculateCeiling', 'calculateUpvcCasement', 'calculateUpvcSliding',
    'calculateUpvcDoor', 'addBarCuttingItem', 'importBucketsToBarOptimizer',
    'recalculateBarCuttingPlan'
  ];

  function wrapAutoSaveHooks() {
    CALC_AND_OPT_FNS.forEach(function (fnName) {
      var orig = window[fnName];
      if (typeof orig !== 'function' || orig._swAutoSaveV145) return;
      var wrapped = function () {
        var res = orig.apply(this, arguments);
        scheduleLiveSave();
        return res;
      };
      wrapped._swAutoSaveV145 = true;
      window[fnName] = wrapped;
    });

    // Hook project create/switch/delete to trigger Firebase cloud backup
    ['confirmStartNewProject', 'switchToSavedProject', 'deleteSavedProject'].forEach(function (pFn) {
      var origP = window[pFn];
      if (typeof origP !== 'function' || origP._swFbSyncV145) return;
      var wrappedP = function () {
        var res = origP.apply(this, arguments);
        window.persistLiveSessionNow();
        window.syncSavedProjectsToFirebase(true);
        return res;
      };
      wrappedP._swFbSyncV145 = true;
      window[pFn] = wrappedP;
    });

    // Hook openScreen so opening Bar Cutting Optimizer ALWAYS restores saved sections if RAM was wiped!
    var _origOpen = window.openScreen;
    if (typeof _origOpen === 'function' && !_origOpen._swRestoreV145) {
      var wrappedOpen = function (screenName, title) {
        if (screenName === 'bar_cutting') {
          var hasItems = Array.isArray(window.bc_items_list) && window.bc_items_list.length > 0;
          if (!hasItems) {
            window.restoreLiveSessionIfAvailable(true);
          }
        }
        var res = _origOpen.apply(this, arguments);
        if (screenName === 'bar_cutting' && Array.isArray(window.bc_items_list) && window.bc_items_list.length > 0) {
          try { if (typeof recalculateBarCuttingPlan === 'function') recalculateBarCuttingPlan(); } catch (e) {}
        }
        scheduleLiveSave();
        return res;
      };
      wrappedOpen._swRestoreV145 = true;
      window.openScreen = wrappedOpen;
    }
  }

  // Save immediately when user presses Back / switches apps / hides screen
  window.addEventListener('pagehide', window.persistLiveSessionNow);
  window.addEventListener('beforeunload', window.persistLiveSessionNow);
  window.addEventListener('popstate', window.persistLiveSessionNow);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') window.persistLiveSessionNow();
  });

  document.addEventListener('DOMContentLoaded', function () {
    wrapAutoSaveHooks();
    window.restoreLiveSessionIfAvailable(false);
    setTimeout(window.restoreSavedProjectsFromFirebaseIfEmpty, 1800);
  });
})();




