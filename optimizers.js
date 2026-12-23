// =========================================================================
// SMART WORKER PRO v172 - MODULE 7: optimizers.js
// 4x8 Glass Optimizer, 12'/16' Bar Optimizer, Glass Stock, Wastage/Glass Code Reader, 58mm Thermal Printer
// =========================================================================

// =========================================================================
// 1-CLICK BLUETOOTH & 58MM ROLL THERMAL QR STICKER PRINTER ENGINE (v68)
// Supports:
//  1. Direct Web Bluetooth ESC/POS Thermal Printers (58mm / 80mm)
//  2. Instant 58mm x 45mm Thermal Label Roll Print Dialog / RawBT / Thermal PDF
// =========================================================================
var btThermalDevice = null;
var btThermalChar = null;

function updateThermalPrinterBadge(isConnected, nameStr) {
  var badge = document.getElementById('thermalPrinterStatusBadge');
  if (!badge) return;
  if (isConnected) {
    badge.style.background = '#dcfce7';
    badge.style.color = '#166534';
    badge.style.borderColor = '#86efac';
    badge.innerHTML = '<i class="fa-brands fa-bluetooth"></i> Connected: ' + (nameStr || 'Thermal Printer');
  } else {
    badge.style.background = '#f1f5f9';
    badge.style.color = '#475569';
    badge.style.borderColor = '#cbd5e1';
    badge.innerHTML = '<i class="fa-brands fa-bluetooth-b"></i> Thermal Ready (58mm)';
  }
}

async function connectBluetoothThermalPrinter() {
  if (!navigator.bluetooth) {
    alert("Direct Bluetooth works in Chrome on Android. Using Instant 58mm Thermal Roll Print mode!");
    return false;
  }
  try {
    var device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
        '49535343-fe7d-4ae5-8fa9-9fafd205e455',
        0x18f0,
        0xff00,
        0xffe0
      ]
    });
    btThermalDevice = device;
    var server = await device.gatt.connect();
    var services = await server.getPrimaryServices();
    for (var s = 0; s < services.length; s++) {
      var chars = await services[s].getCharacteristics();
      for (var c = 0; c < chars.length; c++) {
        if (chars[c].properties.write || chars[c].properties.writeWithoutResponse) {
          btThermalChar = chars[c];
          break;
        }
      }
      if (btThermalChar) break;
    }
    if (btThermalChar) {
      updateThermalPrinterBadge(true, device.name || 'BT Printer');
      alert("Thermal Printer Connected: " + (device.name || 'Bluetooth Printer') + "! Now tap 1-Click Thermal QR Print anytime.");
      return true;
    } else {
      alert("Printer found, using Instant 58mm Thermal Roll Print mode.");
      return false;
    }
  } catch (err) {
    return false;
  }
}

// Encodes ESC/POS commands for a 58mm Thermal QR Sticker (Native ESC/POS QR + Bold Size/ID Text)
function buildEscPosQrStickerBytes(item) {
  var payload = buildQrPayloadForItem(item);
  var enc = new TextEncoder();
  var chunks = [];
  function pushArr(arr) { chunks.push(new Uint8Array(arr)); }
  function pushStr(str) { chunks.push(enc.encode(str)); }

  // Initialize printer & center align
  pushArr([0x1B, 0x40]);       // ESC @
  pushArr([0x1B, 0x61, 0x01]); // ESC a 1 (Center)

  // Bold Header: ID & Material
  pushArr([0x1B, 0x45, 0x01]); // Bold ON
  pushArr([0x1D, 0x21, 0x11]); // Double height & width
  pushStr("#" + item.code + " (" + item.mat.split(' ')[0] + ")\n");

  // Normal size bold for Size
  pushArr([0x1D, 0x21, 0x01]); // Double height
  pushStr("SIZE: " + item.sizeStr + "\n");

  pushArr([0x1D, 0x21, 0x00]); // Normal size
  pushStr(item.spec + " | " + item.sqft + " Sq.Ft\n");

  // ESC/POS Native QR Code: GS ( k
  var qrBytes = enc.encode(payload);
  var storeLen = qrBytes.length + 3;
  var pL = storeLen & 0xFF;
  var pH = (storeLen >> 8) & 0xFF;

  // 1. Select QR model 2
  pushArr([0x1D, 0x28, 0x6B, 0x04, 0x00, 0x31, 0x41, 0x32, 0x00]);
  // 2. Set module size (size 6 for crisp 58mm scan)
  pushArr([0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x43, 0x06]);
  // 3. Set ECC level L (48)
  pushArr([0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x45, 0x30]);
  // 4. Store QR data
  pushArr([0x1D, 0x28, 0x6B, pL, pH, 0x31, 0x50, 0x30]);
  chunks.push(qrBytes);
  // 5. Print QR code
  pushArr([0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x51, 0x30]);

  pushStr("\nFrom: " + item.source + " (" + item.date + ")\n");
  pushStr("--------------------------------\n\n\n");

  // Merge chunks
  var totalLen = 0;
  chunks.forEach(function(c) { totalLen += c.length; });
  var out = new Uint8Array(totalLen);
  var offset = 0;
  chunks.forEach(function(c) {
    out.set(c, offset);
    offset += c.length;
  });
  return out;
}

async function sendBytesToBtPrinter(dataBytes) {
  if (!btThermalChar) return false;
  try {
    var chunkSize = 120;
    for (var i = 0; i < dataBytes.length; i += chunkSize) {
      var slice = dataBytes.slice(i, i + chunkSize);
      if (btThermalChar.properties.writeWithoutResponse) {
        await btThermalChar.writeValueWithoutResponse(slice);
      } else {
        await btThermalChar.writeValue(slice);
      }
    }
    return true;
  } catch (e) {
    btThermalChar = null;
    updateThermalPrinterBadge(false);
    return false;
  }
}

// Instant 58mm x 45mm Thermal Roll Print (Works with ALL Bluetooth/USB Thermal Printers via Android Print / RawBT / Browser Print!)
function print58mmThermalRollDirect(itemsToPrint) {
  if (!itemsToPrint || itemsToPrint.length === 0) return;

  // Also generate a exact 58mm x 50mm Thermal Label Roll PDF (1 sticker per page) so it opens in any Thermal Printer app or prints directly!
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (jsPDF) {
    // 58mm wide x 50mm high thermal label roll!
    var doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: [58, 50]
    });

    itemsToPrint.forEach(function(item, idx) {
      if (idx > 0) doc.addPage([58, 50], 'p');

      // Top Black Header Bar for Thermal Contrast
      doc.setFillColor(0, 0, 0);
      doc.rect(2, 1.5, 54, 5.5, 'F');
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text("#" + item.code + "  •  " + item.mat.toUpperCase(), 29, 5.3, { align: "center" });

      // Huge Size Text right below header
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10.5);
      doc.text("SIZE: " + item.sizeStr, 29, 11.2, { align: "center" });

      // High-Contrast Black & White Vector QR Code in Center (26mm x 26mm)
      var payload = buildQrPayloadForItem(item);
      var mat = generateQrMatrix(payload);
      var n = mat.length;
      var qrSize = 26.0;
      var cellMm = qrSize / (n + 2);
      var qx = (58.0 - qrSize) / 2.0;
      var qy = 12.5;

      doc.setFillColor(0, 0, 0);
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          if (mat[r][c]) {
            doc.rect(qx + (c + 1) * cellMm, qy + (r + 1) * cellMm, cellMm + 0.05, cellMm + 0.05, 'F');
          }
        }
      }

      // Bottom Spec & Area line
      doc.setFontSize(7.5);
      doc.text(item.spec + " (" + item.sqft + " Sq.Ft)", 29, 42.5, { align: "center" });
      doc.setFontSize(6.5);
      doc.text(item.source + " | " + item.date, 29, 46.5, { align: "center" });
    });

    var fName = itemsToPrint.length === 1 ? ("Thermal_QR_" + itemsToPrint[0].code + ".pdf") : "Thermal_58mm_QR_Roll.pdf";
    doc.save(fName);
  }
}

// 1-Click Print Single or Multiple Wastage Items to Thermal Printer
async function oneClickThermalPrintItems(itemsList) {
  if (!itemsList || itemsList.length === 0) {
    alert("No offcut QR items to print!");
    return;
  }

  // If Bluetooth Thermal Printer is connected, send ESC/POS bytes directly in 1 click!
  if (btThermalChar) {
    for (var i = 0; i < itemsList.length; i++) {
      var bytes = buildEscPosQrStickerBytes(itemsList[i]);
      var ok = await sendBytesToBtPrinter(bytes);
      if (!ok) {
        print58mmThermalRollDirect(itemsList);
        return;
      }
    }
    alert("Printed " + itemsList.length + " QR Sticker(s) on Bluetooth Thermal Printer!");
    return;
  }

  // Otherwise, immediately output the 58mm x 50mm Thermal Label Roll PDF (ready for any 2-inch/58mm Thermal Printer!)
  print58mmThermalRollDirect(itemsList);
}

function oneClickThermalPrintSingle(code) {
  var stock = getWastageQrStock();
  var found = stock.filter(function(item) { return item.code === code; });
  oneClickThermalPrintItems(found);
}

function oneClickThermalPrintStock() {
  var stock = getWastageQrStock().filter(function(item) { return item.status !== 'USED'; });
  if (stock.length === 0) {
    alert("No available offcuts in stock to print!");
    return;
  }
  oneClickThermalPrintItems(stock);
}

// 1-CLICK INSTANT OFFCUT QR PRINT RIGHT FROM GLASS CUTTING, PARTITION OR DOOR CHART!
function instantPrintChartOffcutQr(modPrefix) {
  var sheets = [];
  var matName = 'ACP Board';
  var specStr = 'Standard';
  var srcPrefix = 'Partition';

  if (modPrefix === 'gc') {
    if (gc_items_list.length === 0) { alert("Please calculate a Glass Sheet first!"); return; }
    var stockDim = getSelectedGlassStockSheetDims();
    sheets = packGlassPanelsMinWaste(gc_items_list, stockDim.sL, stockDim.sW);
    var gt = document.getElementById('gc_g_type') ? document.getElementById('gc_g_type').value : 'Clear';
    var gth = document.getElementById('gc_g_thick') ? document.getElementById('gc_g_thick').value : '5 mm';
    matName = (gt === 'ACP Board') ? 'ACP Board' : 'Glass Piece';
    specStr = gth + ' ' + gt;
    srcPrefix = 'Glass Sheet';
  } else {
    var acpList = (modPrefix === 'dr') ? dr_acp_list : pt_acp_list;
    sheets = packPanelsOn4x8Sheets(acpList);
    if (sheets.length === 0) { alert("Please calculate a Partition or Door with ACP Board first!"); return; }
    matName = 'ACP Board';
    specStr = getModuleAluLabel(modPrefix);
    srcPrefix = (modPrefix === 'dr') ? 'Door' : 'Partition';
  }

  var stock = getWastageQrStock();
  var today = new Date().toLocaleDateString('en-GB');
  var newlyCreated = [];

  sheets.forEach(function(sh) {
    var sW = sh.sheetW || 48.0;
    if (sh.wasteRight >= 2.0) {
      var code1 = generateNextWastageCode(stock);
      var h1 = Number(sh.wasteRight.toFixed(2));
      var w1 = Number(sW.toFixed(2));
      var item1 = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        code: code1,
        mat: matName,
        spec: specStr,
        h_in: h1,
        w_in: w1,
        sizeStr: toFractionInch(h1) + ' x ' + toFractionInch(w1),
        sqft: Number(((h1 * w1) / 144.0).toFixed(2)),
        source: srcPrefix + ' #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      };
      stock.unshift(item1);
      newlyCreated.push(item1);
    }
    if (sh.wasteBot >= 2.0 && sh.maxRightX >= 6.0) {
      var code2 = generateNextWastageCode(stock);
      var h2 = Number(sh.wasteBot.toFixed(2));
      var w2 = Number(sh.maxRightX.toFixed(2));
      var item2 = {
        id: Date.now() + Math.floor(Math.random() * 1000) + 1,
        code: code2,
        mat: matName,
        spec: specStr,
        h_in: h2,
        w_in: w2,
        sizeStr: toFractionInch(h2) + ' x ' + toFractionInch(w2),
        sqft: Number(((h2 * w2) / 144.0).toFixed(2)),
        source: srcPrefix + ' #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      };
      stock.unshift(item2);
      newlyCreated.push(item2);
    }
  });

  if (newlyCreated.length === 0) {
    alert("Zero waste/offcut left on this sheet (100% of sheet used)!");
    return;
  }

  saveWastageQrStock(stock);
  // Immediately print the newly created offcut QR stickers to the Thermal Printer!
  oneClickThermalPrintItems(newlyCreated);
}



// =========================================================================
// 7B. DEDICATED GLASS CUTTING & 4'x8' SHEET MINIMUM-WASTE OPTIMIZER (v67)
// =========================================================================
var gc_items_list = [];
var gc_glass_dict = {};

function getSelectedGlassStockSheetDims() {
  var sel = document.getElementById('gc_sheet_size');
  var val = sel ? sel.value : '96x48';
  var parts = val.split('x');
  var sL = parseFloat(parts[0]) || 96.0;
  var sW = parseFloat(parts[1]) || 48.0;
  var label = Math.round(sW / 12) + "'x" + Math.round(sL / 12) + "' (" + sL + '" x ' + sW + '")';
  return { sL: sL, sW: sW, label: label };
}

// Minimum-Waste 2D Guillotine Sheet Packer for Glass & ACP Sheets
// Tests both Normal and Rotated-first strategies to ensure MAXIMUM pieces per sheet and MINIMUM offcut waste!
function packGlassPanelsMinWaste(itemsList, sheetL, sheetW) {
  sheetL = Number(sheetL) || 96.0;
  sheetW = Number(sheetW) || 48.0;
  var allPieces = [];
  (itemsList || []).forEach(function(grp) {
    var h = Math.max(1, Number(grp.h_in) || 0);
    var w = Math.max(1, Number(grp.w_in) || 0);
    var q = Math.max(1, parseInt(grp.qty) || 1);
    var tag = grp.rowTag || 'Glass';
    for (var i = 0; i < q; i++) {
      allPieces.push({
        h: h,
        w: w,
        tag: tag,
        spec: grp.spec || '5 mm Clear',
        cutStr: grp.cutStr || (toFractionInch(h) + ' x ' + toFractionInch(w)),
        idx: allPieces.length + 1
      });
    }
  });

  if (allPieces.length === 0) return [];

  // Helper: Run a single pass of Guillotine packing with a given orientation preference ('AUTO_BEST', 'FORCE_NORM', 'FORCE_ROT')
  function runGuillotinePass(piecesInput, mode) {
    var remList = piecesInput.slice();
    remList.sort(function(a, b) { return (b.h * b.w) - (a.h * a.w); });
    var sheetsOut = [];

    while (remList.length > 0) {
      var placed = [];
      var freeRects = [{ x: 0, y: 0, w: sheetL, h: sheetW }];
      var progress = true;

      while (progress && remList.length > 0) {
        progress = false;
        for (var i = 0; i < remList.length; i++) {
          var pc = remList[i];
          var bestIdx = -1;
          var bestRot = false;
          var bestScore = 9999999;

          for (var f = 0; f < freeRects.length; f++) {
            var fr = freeRects[f];
            // Check how many identical pieces of `pc` could tile inside `fr` in Normal vs Rotated
            var gridNorm = Math.floor((fr.w + 0.01) / pc.h) * Math.floor((fr.h + 0.01) / pc.w);
            var gridRot  = Math.floor((fr.w + 0.01) / pc.w) * Math.floor((fr.h + 0.01) / pc.h);

            var tries = [
              { dx: pc.h, dy: pc.w, rot: false, gridFit: gridNorm },
              { dx: pc.w, dy: pc.h, rot: true,  gridFit: gridRot }
            ];

            for (var t = 0; t < tries.length; t++) {
              var tr = tries[t];
              if (tr.dx <= fr.w + 0.01 && tr.dy <= fr.h + 0.01) {
                var remX = fr.w - tr.dx;
                var remY = fr.h - tr.dy;
                // Avoid awkward 8.5"..20" waste strips when another orientation leaves <= 8" or fits more pieces!
                var wastePen = 0;
                if (remX > 8.0 && remX < 18.0) wastePen += 35;
                if (remY > 8.0 && remY < 18.0) wastePen += 35;
                if (mode === 'FORCE_NORM' && tr.rot) wastePen += 15;
                if (mode === 'FORCE_ROT' && !tr.rot) wastePen += 15;

                // Strongly reward the orientation that tiles MORE pieces onto this free rectangle!
                var fitBonus = Math.min(remList.length, tr.gridFit) * 60;
                var score = (fr.x * 5) + fr.y + wastePen - fitBonus;
                if (score < bestScore) {
                  bestScore = score;
                  bestIdx = f;
                  bestRot = tr.rot;
                }
              }
            }
          }

          if (bestIdx !== -1) {
            var chosenFr = freeRects.splice(bestIdx, 1)[0];
            var useDx = bestRot ? pc.w : pc.h;
            var useDy = bestRot ? pc.h : pc.w;

            placed.push({
              pieceNum: pc.idx,
              tag: pc.tag,
              spec: pc.spec,
              x: chosenFr.x,
              y: chosenFr.y,
              w: useDx,
              h: useDy,
              cutStr: pc.cutStr + (bestRot ? ' (Rot)' : ''),
              dimXStr: toFractionInch(useDx),
              dimYStr: toFractionInch(useDy)
            });

            var rightW = chosenFr.w - useDx;
            var botH = chosenFr.h - useDy;
            if (botH >= 3.0) {
              freeRects.push({ x: chosenFr.x, y: chosenFr.y + useDy, w: useDx, h: botH });
            }
            if (rightW >= 3.0) {
              freeRects.push({ x: chosenFr.x + useDx, y: chosenFr.y, w: rightW, h: chosenFr.h });
            }

            remList.splice(i, 1);
            progress = true;
            break;
          }
        }
      }

      if (placed.length === 0 && remList.length > 0) {
        var huge = remList.shift();
        var ux = Math.min(sheetL, Math.max(huge.h, huge.w));
        var uy = Math.min(sheetW, Math.min(huge.h, huge.w));
        placed.push({
          pieceNum: huge.idx,
          tag: huge.tag,
          spec: huge.spec,
          x: 0,
          y: 0,
          w: ux,
          h: uy,
          cutStr: huge.cutStr,
          dimXStr: toFractionInch(ux),
          dimYStr: toFractionInch(uy)
        });
      }

      var maxRightX = 0, maxBotY = 0, usedArea = 0;
      placed.forEach(function(pr) {
        if (pr.x + pr.w > maxRightX) maxRightX = pr.x + pr.w;
        if (pr.y + pr.h > maxBotY) maxBotY = pr.y + pr.h;
        usedArea += (pr.w * pr.h);
      });

      var wasteRight = Math.max(0, sheetL - maxRightX);
      var wasteBot = Math.max(0, sheetW - maxBotY);
      var isHalfSheetOnly = (maxRightX <= (sheetL / 2.0));

      sheetsOut.push({
        sheetNo: sheetsOut.length + 1,
        sheetL: sheetL,
        sheetW: sheetW,
        placed: placed,
        maxRightX: maxRightX,
        maxBotY: maxBotY,
        wasteRight: wasteRight,
        wasteBot: wasteBot,
        usedSqFt: usedArea / 144.0,
        sheetSqFt: (sheetL * sheetW) / 144.0,
        isHalfSheetOnly: isHalfSheetOnly
      });
    }
    return sheetsOut;
  }

  // Run all 3 strategies and pick the one that uses the fewest sheets and smallest bounding width!
  var p1 = runGuillotinePass(allPieces, 'AUTO_BEST');
  var p2 = runGuillotinePass(allPieces, 'FORCE_NORM');
  var p3 = runGuillotinePass(allPieces, 'FORCE_ROT');

  var best = p1;
  [p2, p3].forEach(function(cand) {
    if (cand.length < best.length) {
      best = cand;
    } else if (cand.length === best.length && cand.length > 0) {
      var lastCand = cand[cand.length - 1];
      var lastBest = best[best.length - 1];
      if (lastCand.maxRightX < lastBest.maxRightX) best = cand;
    }
  });

  return best;
}

function addGlassCuttingItem() {
  var raw_h = safeEval(document.getElementById('gc_h') ? document.getElementById('gc_h').value : '0');
  var raw_w = safeEval(document.getElementById('gc_w') ? document.getElementById('gc_w').value : '0');
  if (raw_h <= 0 || raw_w <= 0) {
    alert("Please enter Glass Height and Width.");
    return;
  }

  var is_mm = document.getElementById('gc_unit') && document.getElementById('gc_unit').value.indexOf('Millimeter') !== -1;
  var h_in = is_mm ? (raw_h / 25.4) : raw_h;
  var w_in = is_mm ? (raw_w / 25.4) : raw_w;
  var qty = Math.max(1, parseInt(safeEval(document.getElementById('gc_qty') ? document.getElementById('gc_qty').value : '1')) || 1);
  var tag = document.getElementById('gc_tag') ? document.getElementById('gc_tag').value.trim() : '';
  var gType = document.getElementById('gc_g_type') ? document.getElementById('gc_g_type').value : 'Clear';
  var gThick = document.getElementById('gc_g_thick') ? document.getElementById('gc_g_thick').value : '5 mm';
  var gSpec = gThick + ' ' + gType;

  var disp = function(v) { return is_mm ? toMmStr(v) : toFractionInch(v); };
  var rowTag = tag || ('G' + (gc_items_list.length + 1));

  gc_items_list.push({
    rowTag: rowTag,
    h_in: h_in,
    w_in: w_in,
    qty: qty,
    spec: gSpec,
    is_mm: is_mm,
    cutStr: disp(h_in) + ' x ' + disp(w_in)
  });

  if (document.getElementById('gc_h')) document.getElementById('gc_h').value = '';
  if (document.getElementById('gc_w')) document.getElementById('gc_w').value = '';
  if (document.getElementById('gc_qty')) document.getElementById('gc_qty').value = '1';
  if (document.getElementById('gc_tag')) document.getElementById('gc_tag').value = '';

  recalculateGlassCuttingSheets();
}

function removeLastGlassCuttingItem() {
  if (gc_items_list.length === 0) return;
  gc_items_list.pop();
  recalculateGlassCuttingSheets();
}

function clearGlassCutting() {
  gc_items_list = [];
  gc_glass_dict = {};
  if (document.getElementById('gc_h')) document.getElementById('gc_h').value = '';
  if (document.getElementById('gc_w')) document.getElementById('gc_w').value = '';
  if (document.getElementById('gc_out')) document.getElementById('gc_out').textContent = '';
  var box = document.getElementById('gc_sheet_layout_box');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
}

function recalculateGlassCuttingSheets() {
  gc_glass_dict = {};
  var box = document.getElementById('gc_sheet_layout_box');
  var outEl = document.getElementById('gc_out');
  if (gc_items_list.length === 0) {
    if (box) { box.style.display = 'none'; box.innerHTML = ''; }
    if (outEl) outEl.textContent = '';
    return;
  }

  var stockDim = getSelectedGlassStockSheetDims();
  var sheets = packGlassPanelsMinWaste(gc_items_list, stockDim.sL, stockDim.sW);

  // Build text summary and gc_glass_dict
  var totalPcs = 0, totalCutSqFt = 0, totalBillingSlabSqFt = 0;
  var out = "===================================\n";
  out += "4'x8' GLASS SHEET CUTTING SUMMARY\n";
  out += "Stock Sheet: " + stockDim.label + "\n";
  out += "===================================\n";

  gc_items_list.forEach(function(itm, idx) {
    var areaSqFt = (itm.h_in * itm.w_in * itm.qty) / 144.0;
    var hSlab = safeGlassSlabCap(itm.h_in).slab;
    var wSlab = safeGlassSlabCap(itm.w_in).slab;
    var slabSqFt = (hSlab * wSlab * itm.qty) / 144.0;

    totalPcs += itm.qty;
    totalCutSqFt += areaSqFt;
    totalBillingSlabSqFt += slabSqFt;

    out += (idx + 1) + ". [" + itm.rowTag + "] Cut Size: " + itm.cutStr + " (" + itm.qty + " Pcs) | " + itm.spec + "\n";
    out += "   Net Area: " + areaSqFt.toFixed(2) + " Sq.Ft | Billing Slab (" + hSlab + '\"x' + wSlab + '\"): ' + slabSqFt.toFixed(2) + " Sq.Ft\n";

    var gKey = itm.cutStr + " (" + itm.rowTag + ") || " + itm.spec;
    gc_glass_dict[gKey] = (gc_glass_dict[gKey] || 0) + itm.qty;
  });

  var lastSh = sheets[sheets.length - 1];
  var sheetsBuyLabel = sheets.length + (sheets.length === 1 ? " Full Sheet" : " Full Sheets");
  var totalSheetArea = sheets.length * ((stockDim.sL * stockDim.sW) / 144.0);
  if (sheets.length === 1 && lastSh.isHalfSheetOnly) {
    sheetsBuyLabel = "0.5 Sheet (Half Board " + Math.round(stockDim.sW) + '\"x' + Math.round(stockDim.sL / 2) + '\")';
    totalSheetArea = ((stockDim.sL * stockDim.sW) / 144.0) * 0.5;
  } else if (sheets.length > 1 && lastSh.isHalfSheetOnly) {
    sheetsBuyLabel = (sheets.length - 1) + ".5 Sheets (" + (sheets.length - 1) + " Full + 1 Half Sheet)";
    totalSheetArea = ((sheets.length - 0.5) * ((stockDim.sL * stockDim.sW) / 144.0));
  }
  var totalOffcutSqFt = Math.max(0, totalSheetArea - totalCutSqFt);

  out += "-----------------------------------\n";
  out += "• TOTAL PIECES TO CUT: " + totalPcs + " Pcs\n";
  out += "• TOTAL SHEETS REQUIRED: " + sheetsBuyLabel + " of " + stockDim.label + "\n";
  out += "• NET GLASS USED: " + totalCutSqFt.toFixed(2) + " Sq.Ft | REMAINING OFFCUT: " + totalOffcutSqFt.toFixed(2) + " Sq.Ft\n";
  out += "• SHOP BILLING SLAB AREA: " + totalBillingSlabSqFt.toFixed(2) + " Sq.Ft\n";

  sheets.forEach(function(sh) {
    out += "\n[SHEET #" + sh.sheetNo + " CUTTING PLAN - " + sh.placed.length + " Pcs]:\n";
    out += "  > Used Area: " + toFractionInch(sh.maxRightX) + " x " + toFractionInch(sh.maxBotY) + "\n";
    out += "  > Right Side Offcut (ছাঁট): " + toFractionInch(sh.wasteRight) + " x " + Math.round(sh.sheetW) + '\"\n';
    out += "  > Bottom Offcut (ছাঁট): " + toFractionInch(sh.wasteBot) + " x " + toFractionInch(sh.maxRightX) + "\n";
  });

  if (outEl) outEl.textContent = out;

  // Render Live SVG Visual Drawing Box for Glass Sheets
  if (box) {
    box.style.display = 'block';
    var html = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:6px; flex-wrap:wrap; gap:4px;">';
    html += '<div style="font-size:0.82rem; font-weight:800; color:#0f172a;"><i class="fa-solid fa-compass-drafting" style="color:#0284c7;"></i> GLASS SHEET CUTTING DRAWING (' + sheetsBuyLabel + ')</div>';
    html += '<span style="font-size:0.7rem; font-weight:800; background:#e0f2fe; color:#0369a1; padding:2px 7px; border-radius:6px;">' + stockDim.label + '</span>';
    html += '</div>';

    sheets.forEach(function(sh) {
      var badgeTxt = sh.isHalfSheetOnly ? 'Fits in Half Sheet (' + Math.round(sh.sheetL / 2) + '"x' + Math.round(sh.sheetW) + '")' : ('Full Sheet (' + Math.round(sh.sheetL) + '"x' + Math.round(sh.sheetW) + '")');
      html += '<div style="margin-bottom:12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:8px;">';
      html += '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.76rem; font-weight:800; color:#1e3a8a; margin-bottom:6px;">';
      html += '<span>SHEET #' + sh.sheetNo + ' CUTTING LAYOUT (' + sh.placed.length + ' Pcs)</span>';
      html += '<span style="color:#0f766e;">' + badgeTxt + '</span>';
      html += '</div>';

      var scale = 480.0 / sh.sheetL;
      var svgW = Math.round(sh.sheetL * scale);
      var svgH = Math.round(sh.sheetW * scale);
      html += '<svg viewBox="0 0 ' + (svgW + 20) + ' ' + (svgH + 28) + '" style="width:100%; height:auto; background:#ffffff; border:1px solid #94a3b8; border-radius:6px;">';
      html += '<rect x="10" y="18" width="' + svgW + '" height="' + svgH + '" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/>';
      html += '<text x="' + (10 + svgW / 2) + '" y="13" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">Sheet Length: ' + Math.round(sh.sheetL) + '" (' + (sh.sheetL / 12).toFixed(0) + ' Ft)  |  Height: ' + Math.round(sh.sheetW) + '" (' + (sh.sheetW / 12).toFixed(0) + ' Ft)</text>';

      sh.placed.forEach(function(p) {
        var rx = 10 + (p.x * scale);
        var ry = 18 + (p.y * scale);
        var rw = p.w * scale;
        var rh = p.h * scale;
        html += '<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/>';
        var cx = rx + rw / 2;
        var cy = ry + rh / 2;
        html += '<text x="' + cx + '" y="' + (cy - 4) + '" font-size="10.5" font-weight="bold" fill="#0369a1" text-anchor="middle">' + p.tag + ' #' + p.pieceNum + '</text>';
        html += '<text x="' + cx + '" y="' + (cy + 9) + '" font-size="9.5" font-weight="bold" fill="#0f172a" text-anchor="middle">' + p.dimXStr + ' x ' + p.dimYStr + '</text>';
      });

      if (sh.isHalfSheetOnly) {
        var hx = 10 + ((sh.sheetL / 2.0) * scale);
        html += '<line x1="' + hx + '" y1="18" x2="' + hx + '" y2="' + (18 + svgH) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,4"/>';
        html += '<text x="' + (hx + 6) + '" y="36" font-size="10" font-weight="bold" fill="#dc2626">Half Sheet Cut Line (' + Math.round(sh.sheetL / 2) + '")</text>';
      }

      if (sh.wasteRight >= 0.5) {
        var wx = 10 + (sh.maxRightX * scale) + (sh.wasteRight * scale / 2);
        var wy = 18 + (sh.maxBotY * scale / 2);
        var wLabel = sh.wasteRight >= 18.0 ? ('Offcut: ' + toFractionInch(sh.wasteRight) + ' x ' + Math.round(sh.sheetW) + '"') : ('Trim: ' + toFractionInch(sh.wasteRight));
        html += '<text x="' + wx + '" y="' + wy + '" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">' + wLabel + '</text>';
      }

      if (sh.wasteBot >= 0.5) {
        var bwx = 10 + (sh.maxRightX * scale / 2);
        var bwy = 18 + (sh.maxBotY * scale) + (sh.wasteBot * scale / 2) + 4;
        html += '<text x="' + bwx + '" y="' + bwy + '" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">Bottom Offcut: ' + toFractionInch(sh.wasteBot) + ' x ' + toFractionInch(sh.maxRightX) + '</text>';
      }

      html += '</svg>';
      html += '<div style="font-size:0.72rem; color:#334155; margin-top:4px; display:flex; justify-content:space-between; flex-wrap:wrap;">';
      html += '<span><b>Used:</b> ' + sh.usedSqFt.toFixed(1) + ' Sq.Ft / ' + sh.sheetSqFt.toFixed(1) + ' Sq.Ft</span>';
      html += '<span style="color:#b45309; font-weight:700;">Right Offcut: ' + toFractionInch(sh.wasteRight) + ' x ' + Math.round(sh.sheetW) + '" | Bot Offcut: ' + toFractionInch(sh.wasteBot) + '</span>';
      html += '</div>';
      html += '</div>';
    });

    var liveSheetCode = (Math.round(stockDim.sL) + 'x' + Math.round(stockDim.sW));
    var liveSwgPayload = (typeof buildGlassOrderQrPayload === 'function') ? buildGlassOrderQrPayload('SHEET ORDER', gc_glass_dict, liveSheetCode) : '';
    if (liveSwgPayload) {
      window.lastGeneratedGlassOrderCode = liveSwgPayload;
      var liveQrSvg = (typeof renderQrSvgString === 'function') ? renderQrSvgString(liveSwgPayload, 128) : '';
      html += '<div style="margin-top:10px; background:linear-gradient(135deg, #f0fdf4, #e0f2fe); border:1.5px solid #0284c7; border-radius:10px; padding:10px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">';
      html += '<div style="background:#fff; padding:6px; border-radius:8px; border:1px solid #cbd5e1; flex-shrink:0;">' + liveQrSvg + '</div>';
      html += '<div style="flex:1; min-width:170px;">';
      html += '<div style="font-size:0.78rem; font-weight:800; color:#0369a1; margin-bottom:3px;"><i class="fa-solid fa-qrcode"></i> SHEET QR CODE FOR GLASS FABRICATOR</div>';
      html += '<div style="font-size:0.7rem; color:#334155; line-height:1.35; margin-bottom:6px;">When the Glass Fabricator scans this QR (from screen, <b>Bill PDF</b>, <b>1. Sheet Drawing PDF</b>, or <b>2. Glass List PDF</b>), all sizes & this <b>' + stockDim.label + '</b> sheet layout load automatically!</div>';
      var liveShortId = generateShortGlassOrderId(liveSwgPayload);
      html += '<div style="font-size:0.85rem; font-weight:900; background:#fff; padding:5px 10px; border-radius:6px; border:1.5px solid #0284c7; color:#0369a1; margin-bottom:6px; display:inline-block;">4-DIGIT ORDER CODE: ' + liveShortId + '</div>';
      html += '<button type="button" onclick="shareCurrentGlassListToCutterWhatsApp()" style="background:#059669; color:#fff; border:none; border-radius:6px; padding:6px 10px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> Send Sheet QR & Details to Glass Fabricator</button>';
      html += '</div></div>';
    }
    html += '<div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px; margin-top:8px;">';
    html += '<button type="button" onclick="instantPrintChartOffcutQr(\'gc\')" style="background:#16a34a; color:#ffffff; border:none; border-radius:8px; padding:10px 6px; font-size:0.76rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">';
    html += '<i class="fa-solid fa-print"></i> <span>1-CLICK THERMAL QR PRINT</span>';
    html += '</button>';
    html += '<button type="button" onclick="saveGlassSheetOffcutsToQrStock()" style="background:#d97706; color:#ffffff; border:none; border-radius:8px; padding:10px 6px; font-size:0.76rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">';
    html += '<i class="fa-solid fa-qrcode"></i> <span>VIEW QR STOCK</span>';
    html += '</button>';
    html += '</div>';
    box.innerHTML = html;
  }
}

function exportGlassSheetDrawingPdf() {
  if (gc_items_list.length === 0) {
    alert("Please enter Glass Height & Width and tap + CALCULATE first!");
    return;
  }
  exportSheetLayoutPdf('Glass_Sheet_Cutting_Drawing', '4x8 Glass Sheet Cutting Plan', gc_items_list);
}

function saveGlassSheetOffcutsToQrStock() {
  if (gc_items_list.length === 0) {
    alert("Please calculate a Glass Sheet first!");
    return;
  }
  var stockDim = getSelectedGlassStockSheetDims();
  var sheets = packGlassPanelsMinWaste(gc_items_list, stockDim.sL, stockDim.sW);
  var stock = getWastageQrStock();
  var gType = document.getElementById('gc_g_type') ? document.getElementById('gc_g_type').value : 'Clear';
  var gThick = document.getElementById('gc_g_thick') ? document.getElementById('gc_g_thick').value : '5 mm';
  var gSpec = gThick + ' ' + gType;
  var today = new Date().toLocaleDateString('en-GB');
  var added = 0;

  sheets.forEach(function(sh) {
    if (sh.wasteRight >= 4.0) {
      var code1 = generateNextWastageCode(stock);
      var h1 = Number(sh.wasteRight.toFixed(2));
      var w1 = Number(sh.sheetW.toFixed(2));
      stock.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000),
        code: code1,
        mat: gType === 'ACP Board' ? 'ACP Board' : 'Glass Piece',
        spec: gSpec,
        h_in: h1,
        w_in: w1,
        sizeStr: toFractionInch(h1) + ' x ' + toFractionInch(w1),
        sqft: Number(((h1 * w1) / 144.0).toFixed(2)),
        source: 'Glass Sheet #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      });
      added++;
    }
    if (sh.wasteBot >= 4.0 && sh.maxRightX >= 6.0) {
      var code2 = generateNextWastageCode(stock);
      var h2 = Number(sh.wasteBot.toFixed(2));
      var w2 = Number(sh.maxRightX.toFixed(2));
      stock.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000) + 1,
        code: code2,
        mat: gType === 'ACP Board' ? 'ACP Board' : 'Glass Piece',
        spec: gSpec,
        h_in: h2,
        w_in: w2,
        sizeStr: toFractionInch(h2) + ' x ' + toFractionInch(w2),
        sqft: Number(((h2 * w2) / 144.0).toFixed(2)),
        source: 'Glass Sheet #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      });
      added++;
    }
  });

  saveWastageQrStock(stock);
  openScreen('wastage_qr', 'WASTAGE QR STOCK');
  renderWastageQrStockList();
  alert(added + " Glass Offcut Piece(s) saved with QR Codes!");
}

function sendGlassCuttingToBill() {
  if (gc_items_list.length === 0) {
    addGlassCuttingItem();
    if (gc_items_list.length === 0) return;
  }
  gc_items_list.forEach(function(itm) {
    var h_ft = Number((itm.h_in / 12.0).toFixed(2));
    var w_ft = Number((itm.w_in / 12.0).toFixed(2));
    var area = (itm.h_in * itm.w_in * itm.qty) / 144.0;
    var gParts = itm.spec.split(' ');
    var gThick = gParts[0] + ' ' + (gParts[1] || 'mm');
    var gType = gParts.slice(2).join(' ') || 'Clear';
    var rate = 95;
    if (gType.indexOf('Toughened') !== -1) rate = 145;
    else if (gType.indexOf('One Way') !== -1 || gType.indexOf('Tinted') !== -1) rate = 115;

    billItems.push({
      type: 'Glass Cutting & Supply',
      location: itm.rowTag,
      color: 'Glass Order',
      thickness: gThick,
      glass_thick: gThick,
      glass_type: gType,
      toughened: gType.indexOf('Toughened') !== -1,
      h: h_ft,
      w: w_ft,
      unit: 'ft',
      qty: itm.qty,
      rate: rate,
      area: area,
      price: area * rate
    });
  });

  refreshQueueText();
  autoCalcAdvance();
  openScreen('quotation', 'PRO QUOTATION');
}



// =========================================================================
// SMART WASTAGE / OFFCUT QR CODE GENERATOR, SCANNER & CUT-SIZE MATCHER (v64)
// =========================================================================

// Pure-JS ISO/IEC 18004 QR Code Matrix Generator (Versions 1 to 5, ECC Level L)
function generateQrMatrix(text) {
    const str = String(text || 'SW');
    const utf8 = [];
    for (let i = 0; i < str.length; i++) {
        let c = str.charCodeAt(i);
        if (c < 0x80) utf8.push(c);
        else if (c < 0x800) { utf8.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f)); }
        else { utf8.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f)); }
    }
    const V_TAB = [
        [1,  19,  7, 1, 19, 0,  0, []],
        [2,  34, 10, 1, 34, 0,  0, [6, 18]],
        [3,  55, 15, 1, 55, 0,  0, [6, 22]],
        [4,  80, 20, 1, 80, 0,  0, [6, 26]],
        [5, 108, 26, 1,108, 0,  0, [6, 30]],
        [6, 136, 18, 2, 68, 0,  0, [6, 34]],
        [7, 156, 20, 2, 78, 0,  0, [6, 22, 38]],
        [8, 194, 24, 2, 97, 0,  0, [6, 24, 42]],
        [9, 232, 30, 2,116, 0,  0, [6, 26, 46]],
        [10,274, 18, 2, 68, 2, 69, [6, 28, 50]]
    ];
    let vRow = V_TAB[V_TAB.length - 1];
    for (let i = 0; i < V_TAB.length; i++) {
        const lenBits = V_TAB[i][0] <= 9 ? 8 : 16;
        const maxBytes = V_TAB[i][1] - Math.ceil((4 + lenBits) / 8);
        if (utf8.length <= maxBytes) { vRow = V_TAB[i]; break; }
    }
    const ver = vRow[0], totalData = vRow[1], ecPerBlock = vRow[2];
    const nb1 = vRow[3], db1 = vRow[4], nb2 = vRow[5], db2 = vRow[6], align = vRow[7];
    const lenBits = ver <= 9 ? 8 : 16;
    const maxBytes = totalData - Math.ceil((4 + lenBits) / 8);
    const bytes = utf8.slice(0, maxBytes);

    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, lenBits);
    bytes.forEach(b => pushBits(b, 8));
    const maxDataBits = totalData * 8;
    pushBits(0, Math.min(4, maxDataBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const dataWords = [];
    for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        dataWords.push(b);
    }
    let padToggle = true;
    while (dataWords.length < totalData) {
        dataWords.push(padToggle ? 0xEC : 0x11);
        padToggle = !padToggle;
    }

    const gfExp = new Uint8Array(512);
    const gfLog = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
        gfExp[i] = x;
        gfLog[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : gfExp[gfLog[a] + gfLog[b]];

    let gen = [1];
    for (let i = 0; i < ecPerBlock; i++) {
        const next = new Array(gen.length + 1).fill(0);
        const factor = gfExp[i];
        for (let j = 0; j < gen.length; j++) {
            next[j] ^= gen[j];
            next[j + 1] ^= gfMul(gen[j], factor);
        }
        gen = next;
    }

    const computeEC = (block) => {
        const ec = new Array(ecPerBlock).fill(0);
        for (let i = 0; i < block.length; i++) {
            const factor = block[i] ^ ec[0];
            ec.shift();
            ec.push(0);
            for (let j = 0; j < ecPerBlock; j++) {
                ec[j] ^= gfMul(gen[j + 1], factor);
            }
        }
        return ec;
    };

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < nb1; b++) {
        const blk = dataWords.slice(offset, offset + db1);
        offset += db1;
        dataBlocks.push(blk);
        ecBlocks.push(computeEC(blk));
    }
    for (let b = 0; b < nb2; b++) {
        const blk = dataWords.slice(offset, offset + db2);
        offset += db2;
        dataBlocks.push(blk);
        ecBlocks.push(computeEC(blk));
    }

    const allWords = [];
    const maxBlkLen = Math.max(db1, db2);
    for (let i = 0; i < maxBlkLen; i++) {
        for (let b = 0; b < dataBlocks.length; b++) {
            if (i < dataBlocks[b].length) allWords.push(dataBlocks[b][i]);
        }
    }
    for (let i = 0; i < ecPerBlock; i++) {
        for (let b = 0; b < ecBlocks.length; b++) {
            allWords.push(ecBlocks[b][i]);
        }
    }

    const size = 17 + 4 * ver;
    const matrix = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size).fill(0));
    const setMod = (r, c, val, func = true) => {
        if (r >= 0 && r < size && c >= 0 && c < size) {
            matrix[r][c] = val ? 1 : 0;
            if (func) isFunc[r][c] = 1;
        }
    };

    const drawFinder = (r0, c0) => {
        for (let dr = -1; dr <= 7; dr++) {
            for (let dc = -1; dc <= 7; dc++) {
                const r = r0 + dr, c = c0 + dc;
                if (r < 0 || r >= size || c < 0 || c >= size) continue;
                const inOuter = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) || (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6));
                const inInner = (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
                setMod(r, c, inOuter || inInner ? 1 : 0, true);
            }
        }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 0; i < align.length; i++) {
        for (let j = 0; j < align.length; j++) {
            if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) continue;
            const r0 = align[i], c0 = align[j];
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const dist = Math.max(Math.abs(dr), Math.abs(dc));
                    setMod(r0 + dr, c0 + dc, dist === 2 || dist === 0 ? 1 : 0, true);
                }
            }
        }
    }

    for (let i = 8; i < size - 8; i++) {
        if (!isFunc[6][i]) setMod(6, i, i % 2 === 0 ? 1 : 0, true);
        if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0 ? 1 : 0, true);
    }
    setMod(4 * ver + 9, 8, 1, true);

    if (ver >= 7) {
        let rem = ver;
        for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
        const vBits = (ver << 12) | rem;
        for (let i = 0; i < 18; i++) {
            const bit = (vBits >>> i) & 1;
            const a = size - 11 + (i % 3), b = Math.floor(i / 3);
            setMod(b, a, bit, true);
            setMod(a, b, bit, true);
        }
    }

    for (let i = 0; i < 9; i++) {
        if (!isFunc[8][i]) setMod(8, i, 0, true);
        if (!isFunc[i][8]) setMod(i, 8, 0, true);
    }
    for (let i = 0; i < 8; i++) {
        if (!isFunc[8][size - 1 - i]) setMod(8, size - 1 - i, 0, true);
        if (!isFunc[size - 1 - i][8]) setMod(size - 1 - i, 8, 0, true);
    }

    const streamBits = [];
    allWords.forEach(w => { for (let i = 7; i >= 0; i--) streamBits.push((w >>> i) & 1); });

    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) {
            const r = upward ? (size - 1 - vert) : vert;
            for (let j = 0; j < 2; j++) {
                const c = right - j;
                if (!isFunc[r][c]) {
                    const bit = bitIdx < streamBits.length ? streamBits[bitIdx++] : 0;
                    const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
                    matrix[r][c] = masked;
                }
            }
        }
        upward = !upward;
    }

    const fmt = 0x77c4;
    const fmtBits = [];
    for (let i = 0; i < 15; i++) fmtBits.push((fmt >>> i) & 1);
    const fCoords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const fCoords2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for (let i = 0; i < 15; i++) {
        matrix[fCoords1[i][0]][fCoords1[i][1]] = fmtBits[i];
        matrix[fCoords2[i][0]][fCoords2[i][1]] = fmtBits[i];
    }
    return matrix.map(row => Array.from(row, v => v === 1 ? 1 : 0));
}

function renderQrSvgString(payloadText, pxSize) {
  pxSize = pxSize || 84;
  var mat = generateQrMatrix(payloadText);
  var n = mat.length;
  var pad = 2;
  var total = n + pad * 2;
  var svg = '<svg viewBox="0 0 ' + total + ' ' + total + '" width="' + pxSize + '" height="' + pxSize + '" style="background:#ffffff; border:1px solid #cbd5e1; border-radius:6px; display:block;">';
  for (var r = 0; r < n; r++) {
    for (var c = 0; c < n; c++) {
      if (mat[r][c]) {
        svg += '<rect x="' + (c + pad) + '" y="' + (r + pad) + '" width="1" height="1" fill="#0f172a"/>';
      }
    }
  }
  svg += '</svg>';
  return svg;
}


function generateNextWastageCode(list) {
  var maxNum = 100;
  (list || []).forEach(function(item) {
    var m = String(item.code || '').match(/W-(\d+)/i);
    if (m && parseInt(m[1]) > maxNum) maxNum = parseInt(m[1]);
  });
  return 'W-' + (maxNum + 1);
}

// Compute what standard & custom panels can be cut from a leftover piece (h_in x w_in)
function getPossibleCutsFromOffcut(h_in, w_in, needH, needW) {
  var h = Number(h_in) || 0;
  var w = Number(w_in) || 0;
  var suggestions = [];

  // 1. If user typed a specific required size (needH x needW), check if it fits!
  var fitsTargetCount = 0;
  var targetRemTxt = '';
  if (needH > 0 && needW > 0) {
    var fitNorm = Math.floor(h / needH) * Math.floor(w / needW);
    var fitRot = Math.floor(h / needW) * Math.floor(w / needH);
    fitsTargetCount = Math.max(fitNorm, fitRot);
    if (fitsTargetCount > 0) {
      var useRot = (fitRot > fitNorm);
      var remH = useRot ? (h - Math.floor(h / needW) * needW) : (h - Math.floor(h / needH) * needH);
      var remW = useRot ? (w - Math.floor(w / needH) * needH) : (w - Math.floor(w / needW) * needW);
      targetRemTxt = fitsTargetCount + ' Pcs of ' + toFractionInch(needH) + ' x ' + toFractionInch(needW) + ' will come out! (Rem Trim: ' + toFractionInch(remH) + ' / ' + toFractionInch(remW) + ')';
    }
  }

  // 2. Standard useful cuts that can come out of this leftover piece
  var stdPanels = [
    { name: 'Door Kickplate (30"x24")', ph: 30, pw: 24 },
    { name: 'Partition Box (24"x24")', ph: 24, pw: 24 },
    { name: 'Partition Box (30"x30")', ph: 30, pw: 30 },
    { name: 'Top Box (15"x30")', ph: 15, pw: 30 },
    { name: 'Top Box (12"x24")', ph: 12, pw: 24 },
    { name: 'Small Panel (18"x24")', ph: 18, pw: 24 }
  ];
  stdPanels.forEach(function(sp) {
    var c1 = Math.floor(h / sp.ph) * Math.floor(w / sp.pw);
    var c2 = Math.floor(h / sp.pw) * Math.floor(w / sp.ph);
    var cMax = Math.max(c1, c2);
    if (cMax > 0) {
      suggestions.push(cMax + ' Pc x ' + sp.name);
    }
  });

  if (suggestions.length === 0) {
    suggestions.push('Max Single Cut: ' + toFractionInch(h) + ' x ' + toFractionInch(w));
  }

  return {
    fitsTargetCount: fitsTargetCount,
    targetRemTxt: targetRemTxt,
    suggestionsTxt: suggestions.slice(0, 3).join('  |  ')
  };
}

// Auto-saves all usable offcuts (>= 4" width) from the current Partition or Door 4'x8' Sheet Layout into Wastage QR Stock!
function saveSheetOffcutsToQrStock(modPrefix) {
  var acpList = (modPrefix === 'dr') ? dr_acp_list : pt_acp_list;
  var sheets = packPanelsOn4x8Sheets(acpList);
  if (sheets.length === 0) {
    alert("Please calculate a Partition or Door with ACP Board first!");
    return;
  }

  var stock = getWastageQrStock();
  var aluSpec = getModuleAluLabel(modPrefix);
  var today = new Date().toLocaleDateString('en-GB');
  var addedCount = 0;

  sheets.forEach(function(sh) {
    // 1. Right-side Offcut (wasteRight x 48")
    if (sh.wasteRight >= 4.0) {
      var code1 = generateNextWastageCode(stock);
      var h1 = Number(sh.wasteRight.toFixed(2));
      var w1 = 48.0;
      stock.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000),
        code: code1,
        mat: 'ACP Board',
        spec: aluSpec,
        h_in: h1,
        w_in: w1,
        sizeStr: toFractionInch(h1) + ' x 48"',
        sqft: Number(((h1 * w1) / 144.0).toFixed(2)),
        source: (modPrefix === 'dr' ? 'Door' : 'Partition') + ' Sheet #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      });
      addedCount++;
    }
    // 2. Bottom Offcut under the used columns (wasteBot x maxRightX)
    if (sh.wasteBot >= 4.0 && sh.maxRightX >= 6.0) {
      var code2 = generateNextWastageCode(stock);
      var h2 = Number(sh.wasteBot.toFixed(2));
      var w2 = Number(sh.maxRightX.toFixed(2));
      stock.unshift({
        id: Date.now() + Math.floor(Math.random() * 1000) + 1,
        code: code2,
        mat: 'ACP Board',
        spec: aluSpec,
        h_in: h2,
        w_in: w2,
        sizeStr: toFractionInch(h2) + ' x ' + toFractionInch(w2),
        sqft: Number(((h2 * w2) / 144.0).toFixed(2)),
        source: (modPrefix === 'dr' ? 'Door' : 'Partition') + ' Sheet #' + sh.sheetNo,
        date: today,
        status: 'AVAILABLE'
      });
      addedCount++;
    }
  });

  if (addedCount === 0) {
    alert("Zero big offcuts left on this sheet (all material was used within < 4 inches!). You can also add any offcut manually.");
    openScreen('wastage_qr', 'WASTAGE QR STOCK');
    renderWastageQrStockList();
    return;
  }

  saveWastageQrStock(stock);
  openScreen('wastage_qr', 'WASTAGE QR STOCK');
  renderWastageQrStockList();
  alert(addedCount + " Leftover Offcut Piece(s) saved with QR Codes! You can now print their QR Stickers or scan them anytime.");
}


function toggleWastageItemStatus(code) {
  var stock = getWastageQrStock();
  stock.forEach(function(item) {
    if (item.code === code) {
      item.status = (item.status === 'USED') ? 'AVAILABLE' : 'USED';
    }
  });
  saveWastageQrStock(stock);
  renderWastageQrStockList();
}


function clearUsedWastageStock() {
  var stock = getWastageQrStock().filter(function(item) { return item.status !== 'USED'; });
  saveWastageQrStock(stock);
  renderWastageQrStockList();
}


// Printable A4 QR Code Stickers PDF (Draws Vector QR Matrix + Piece Size & Spec)
function exportWastageQrStickersPdf(singleCodeFilter) {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }

  var stock = getWastageQrStock().filter(function(item) {
    if (singleCodeFilter) return item.code === singleCodeFilter;
    return item.status !== 'USED';
  });

  if (stock.length === 0) {
    alert("No available offcut pieces in stock to print QR stickers!");
    return;
  }

  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) {
    alert("PDF library is loading, please try again in a moment.");
    return;
  }

  var doc = new jsPDF('p', 'mm', 'a4');
  drawDocHeaderWithLogo(doc, "WORKSHOP WASTAGE / OFFCUT QR STICKERS", "Cut & Stick on Leftover Boards / Pipes", [217, 119, 6]);

  // 2 columns x 4 rows = 8 stickers per A4 page
  var colW = 88, rowH = 52;
  var startX = 14, startY = 38;
  var gapX = 6, gapY = 6;

  stock.forEach(function(item, idx) {
    var posOnPage = idx % 8;
    if (idx > 0 && posOnPage === 0) {
      doc.addPage('a4', 'p');
      drawDocHeaderWithLogo(doc, "WORKSHOP WASTAGE / OFFCUT QR STICKERS", "Cut & Stick on Leftover Boards / Pipes", [217, 119, 6]);
    }

    var col = posOnPage % 2;
    var row = Math.floor(posOnPage / 2);
    var x = startX + col * (colW + gapX);
    var y = startY + row * (rowH + gapY);

    // Sticker dashed border
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.4);
    doc.roundedRect(x, y, colW, rowH, 2, 2, 'FD');

    // Draw Vector QR Matrix inside sticker (34mm x 34mm)
    var payload = buildQrPayloadForItem(item);
    var mat = generateQrMatrix(payload);
    var n = mat.length;
    var qrBoxSize = 34.0;
    var cellMm = qrBoxSize / (n + 2);
    var qx = x + 4;
    var qy = y + 9;

    doc.setFillColor(255, 255, 255);
    doc.rect(qx, qy, qrBoxSize, qrBoxSize, 'F');
    doc.setFillColor(15, 23, 42);
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          doc.rect(qx + (c + 1) * cellMm, qy + (r + 1) * cellMm, cellMm + 0.04, cellMm + 0.04, 'F');
        }
      }
    }

    // Top Header Banner on Sticker
    doc.setFillColor(217, 119, 6);
    doc.rect(x, y, colW, 6.5, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text("SMART WORKER OFFCUT TAG  •  #" + item.code, x + 4, y + 4.5);

    // Right side text details
    var tx = x + 41;
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text("ID: #" + item.code, tx, y + 15);

    doc.setFontSize(9.5);
    doc.setTextColor(190, 18, 60);
    doc.text("SIZE: " + item.sizeStr, tx, y + 22);

    doc.setFontSize(8.5);
    doc.setTextColor(15, 118, 110);
    doc.text("AREA: " + item.sqft + " Sq.Ft (" + item.mat + ")", tx, y + 28);

    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    var shortSpec = String(item.spec || '').substring(0, 26);
    doc.text("Spec: " + shortSpec, tx, y + 34);
    doc.text("From: " + item.source, tx, y + 39);
    doc.text("Date: " + item.date, tx, y + 44);
  });

  doc.save((singleCodeFilter ? ("QR_Sticker_" + singleCodeFilter) : "Workshop_Wastage_QR_Stickers") + ".pdf");
}



// =========================================================================
// 4'x8' (48" x 96") SHEET 2"-8" WASTE OPTIMIZER, 2D PACKER & LABOUR DRAWING ENGINE
// =========================================================================

// Evaluates how cleanly a panel (pH x pW) cuts from a 48"x96" sheet so edge trim is <= 8" (never ~12" 1-ft waste!)
function scoreAcpCutWaste(pH, pW) {
  var bestScore = 999;
  var orientations = [
    { w48: pW, l96: pH, rotated: false },
    { w48: pH, l96: pW, rotated: true }
  ];
  orientations.forEach(function(o) {
    if (o.w48 > 48.0 || o.l96 > 96.0) return;
    var nx = Math.max(1, Math.floor(48.0 / o.w48));
    var ny = Math.max(1, Math.floor(96.0 / o.l96));
    var remW = 48.0 - (nx * o.w48);
    var remL = 96.0 - (ny * o.l96);

    // Penalty if remainder is in the awkward 8.25" .. 21.5" (~1 foot) unusable range
    var penW = (remW > 8.0 && remW < 22.0) ? (40.0 + remW) : remW;
    // Note: if remL >= 23.5" (e.g. 24" = 2'x4' reusable block), it is reusable!
    var penL = (remL > 8.0 && remL < 22.0) ? (50.0 + remL) : (remL >= 23.5 ? (Math.abs(remL - 24.0) * 0.5) : remL);

    // Prefer 2" to 8" waste along the cut edges
    var totalPen = penL + (penW * 0.5) - (nx * ny * 3.0);
    if (totalPen < bestScore) bestScore = totalPen;
  });
  return bestScore;
}

// Finds the best Bottom ACP clear opening height (bottom_h) so Top Glass >= 12.25" (1 ft) AND ACP waste is within 2"-8"
function findBestPartitionHeights(total_open_h, cut_w, panel_mode) {
  var MIN_TOP_OPEN = 12.25; // Guarantees Top Glass cut >= 12.0" (1 Foot)
  var bottom_h = 30.0, mid_h = 36.0, top_h = 14.0;

  if (panel_mode === "CUSTOM_BOTTOM_3FT") {
    bottom_h = 36.0;
  } else if (panel_mode === "CUSTOM_BOTTOM_2.5FT") {
    // 31.0" clear -> 30.75" cut -> 3 pcs = 92.25" out of 96" -> only 3.75" waste (within 2"-8"!)
    bottom_h = 31.0;
  } else if (panel_mode === "CUSTOM_BOTTOM_2FT") {
    // 23.75" clear -> 23.5" cut -> 2 pcs = 47" out of 48" (1" waste) or 4 pcs = 94" out of 96" (2" waste!)
    bottom_h = 23.75;
  } else {
    // OPTIMIZED_4X8: Search candidate bottom_h values (in 0.5" steps) that leave >= 12.25" Top Glass and minimize 1-ft waste
    var candidates = [23.5, 24.0, 30.0, 30.5, 31.0, 31.5, 32.0, 36.0];
    var bestCand = 31.0;
    var bestCandScore = 9999;
    candidates.forEach(function(cand) {
      var remGlass = total_open_h - cand;
      if (remGlass < (MIN_TOP_OPEN + 20.0)) return; // Ensure enough room for Middle Glass + 12.25" Top Glass
      var cutH = cand - 0.25;
      var sc = scoreAcpCutWaste(cutH, cut_w);
      // Prefer standard waist height around 30"-32" when wall is tall enough
      if (total_open_h >= 74.0 && cand < 29.0) sc += 8.0;
      if (sc < bestCandScore) {
        bestCandScore = sc;
        bestCand = cand;
      }
    });
    bottom_h = bestCand;
  }

  // Now compute Middle Glass (mid_h) and Top Header Glass (top_h >= 12.25")
  var rem = total_open_h - bottom_h;
  if (rem < (MIN_TOP_OPEN + 18.0)) {
    // Wall is short: scale bottom_h down to 23.5" so Top Glass stays >= 12.25"
    bottom_h = Math.min(bottom_h, 23.5);
    rem = total_open_h - bottom_h;
  }

  // Also check if Middle Glass height can avoid 1-ft waste on glass slabs (multiples of 6" minus 0.25" or clean 30"/36"/42")
  var preferredMidCuts = [35.75, 29.75, 41.75, 33.75, 27.75, 23.75];
  var chosenMid = 0;
  for (var i = 0; i < preferredMidCuts.length; i++) {
    var mClear = preferredMidCuts[i] + 0.25;
    var tClear = rem - mClear;
    if (tClear >= MIN_TOP_OPEN && tClear <= 22.0) {
      chosenMid = mClear;
      break;
    }
  }
  if (chosenMid > 0) {
    mid_h = chosenMid;
    top_h = rem - mid_h;
  } else {
    top_h = Math.max(MIN_TOP_OPEN, Math.min(18.25, rem * 0.30));
    mid_h = rem - top_h;
  }

  return { bottom_h: bottom_h, mid_h: mid_h, top_h: top_h };
}

// Packs a list of ACP cut panels (including multi-row Bottom ACP + Top ACP of different sizes!) onto 4'x8' (96" x 48") sheets
function packPanelsOn4x8Sheets(acpList) {
  var allPieces = [];
  (acpList || []).forEach(function(grp) {
    var h = Math.max(1, Number(grp.h_in) || 0);
    var w = Math.max(1, Number(grp.w_in) || 0);
    var q = Math.max(1, parseInt(grp.qty) || 1);
    var tag = grp.rowTag || 'ACP';
    for (var i = 0; i < q; i++) {
      allPieces.push({
        h: h,
        w: w,
        tag: tag,
        cutStr: grp.cutStr || (toFractionInch(h) + ' x ' + toFractionInch(w)),
        idx: allPieces.length + 1
      });
    }
  });

  if (allPieces.length === 0) return [];

  // Sort pieces largest area first so main panels place first and smaller Top ACP panels nest into the remaining spaces!
  allPieces.sort(function(a, b) { return (b.h * b.w) - (a.h * a.w); });

  var SHEET_L = 96.0;
  var SHEET_W = 48.0;
  var sheets = [];
  var remaining = allPieces.slice();

  while (remaining.length > 0) {
    var placed = [];
    // Maintain a list of free rectangular spaces on this 96" x 48" sheet
    var freeRects = [{ x: 0, y: 0, w: SHEET_L, h: SHEET_W }];

    var madeProgress = true;
    while (madeProgress && remaining.length > 0) {
      madeProgress = false;
      for (var i = 0; i < remaining.length; i++) {
        var pc = remaining[i];
        var bestRectIdx = -1;
        var bestRot = false;
        var bestScore = 999999;

        for (var f = 0; f < freeRects.length; f++) {
          var fr = freeRects[f];
          // Try Normal (pc.h along X, pc.w along Y) and Rotated (pc.w along X, pc.h along Y)
          var tries = [
            { dx: pc.h, dy: pc.w, rot: false },
            { dx: pc.w, dy: pc.h, rot: true }
          ];
          for (var t = 0; t < tries.length; t++) {
            var tr = tries[t];
            if (tr.dx <= fr.w + 0.01 && tr.dy <= fr.h + 0.01) {
              var remX = fr.w - tr.dx;
              var remY = fr.h - tr.dy;
              // Prefer orientations where remainder is either <= 8" (small trim) or big enough (>= 12") to fit another piece!
              var penX = (remX > 8.0 && remX < 12.0) ? 50 : 0;
              var penY = (remY > 8.0 && remY < 12.0) ? 50 : 0;
              var score = (fr.x * 10) + fr.y + penX + penY;
              if (score < bestScore) {
                bestScore = score;
                bestRectIdx = f;
                bestRot = tr.rot;
              }
            }
          }
        }

        if (bestRectIdx !== -1) {
          var chosenFr = freeRects.splice(bestRectIdx, 1)[0];
          var useDx = bestRot ? pc.w : pc.h;
          var useDy = bestRot ? pc.h : pc.w;

          placed.push({
            pieceNum: pc.idx,
            tag: pc.tag,
            x: chosenFr.x,
            y: chosenFr.y,
            w: useDx,
            h: useDy,
            cutStr: pc.cutStr,
            dimXStr: toFractionInch(useDx),
            dimYStr: toFractionInch(useDy)
          });

          // Split chosenFr into two remaining free rectangles (Guillotine split)
          var rightW = chosenFr.w - useDx;
          var botH = chosenFr.h - useDy;

          // Split along the axis that leaves the largest usable rectangle for remaining pieces
          if (botH >= 4.0) {
            freeRects.push({ x: chosenFr.x, y: chosenFr.y + useDy, w: useDx, h: botH });
          }
          if (rightW >= 4.0) {
            freeRects.push({ x: chosenFr.x + useDx, y: chosenFr.y, w: rightW, h: chosenFr.h });
          }

          remaining.splice(i, 1);
          madeProgress = true;
          break;
        }
      }
    }

    // Safety fallback if a piece is larger than 96" x 48"
    if (placed.length === 0 && remaining.length > 0) {
      var huge = remaining.shift();
      var ux = Math.min(SHEET_L, Math.max(huge.h, huge.w));
      var uy = Math.min(SHEET_W, Math.min(huge.h, huge.w));
      placed.push({
        pieceNum: huge.idx,
        tag: huge.tag,
        x: 0,
        y: 0,
        w: ux,
        h: uy,
        cutStr: huge.cutStr,
        dimXStr: toFractionInch(ux),
        dimYStr: toFractionInch(uy)
      });
    }

    var maxRightX = 0, maxBotY = 0;
    placed.forEach(function(pr) {
      if (pr.x + pr.w > maxRightX) maxRightX = pr.x + pr.w;
      if (pr.y + pr.h > maxBotY) maxBotY = pr.y + pr.h;
    });

    var wasteRight = Math.max(0, SHEET_L - maxRightX);
    var wasteBot = Math.max(0, SHEET_W - maxBotY);
    var isHalfSheetOnly = (maxRightX <= 48.0);

    sheets.push({
      sheetNo: sheets.length + 1,
      sheetL: SHEET_L,
      sheetW: SHEET_W,
      placed: placed,
      maxRightX: maxRightX,
      maxBotY: maxBotY,
      wasteRight: wasteRight,
      wasteBot: wasteBot,
      isHalfSheetOnly: isHalfSheetOnly
    });
  }

  return sheets;
}

// Renders the Live Visual Sheet Cutting Drawing Box inside the App UI (SVG)
function renderSheetLayoutBoxUI(containerId, acpList, titleLabel) {
  var box = document.getElementById(containerId);
  if (!box) return;
  var sheets = packPanelsOn4x8Sheets(acpList);
  if (sheets.length === 0) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  box.style.display = 'block';
  var html = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:6px;">';
  html += '<div style="font-size:0.82rem; font-weight:800; color:#0f172a;"><i class="fa-solid fa-compass-drafting" style="color:#be123c;"></i> 4x8 ACP SHEET CUTTING LABOUR DRAWING (' + sheets.length + (sheets.length === 1 ? ' SHEET' : ' SHEETS') + ')</div>';
  html += '<span style="font-size:0.7rem; font-weight:800; background:#ffe4e6; color:#be123c; padding:2px 7px; border-radius:6px;">96" x 48" Board</span>';
  html += '</div>';

  sheets.forEach(function(sh) {
    var badgeTxt = sh.isHalfSheetOnly ? 'Fits in Half Sheet (4x4 / 48"x48")' : 'Full 4x8 Sheet (96" x 48")';
    html += '<div style="margin-bottom:12px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:8px;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.76rem; font-weight:800; color:#1e3a8a; margin-bottom:6px;">';
    html += '<span>SHEET #' + sh.sheetNo + ' CUTTING LAYOUT (' + sh.placed.length + ' Pcs)</span>';
    html += '<span style="color:#0f766e;">' + badgeTxt + '</span>';
    html += '</div>';

    // Responsive SVG representing 96" x 48" (2:1 aspect ratio)
    var svgW = 480, svgH = 240;
    var scale = 5.0; // 96 * 5 = 480, 48 * 5 = 240
    html += '<svg viewBox="0 0 ' + (svgW + 20) + ' ' + (svgH + 28) + '" style="width:100%; height:auto; background:#ffffff; border:1px solid #94a3b8; border-radius:6px;">';

    // Outer 96" x 48" sheet background (Waste/Offcut area shaded light amber/grey)
    html += '<rect x="10" y="18" width="' + svgW + '" height="' + svgH + '" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/>';

    // Top & Left board dimension labels
    html += '<text x="' + (10 + svgW / 2) + '" y="13" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">8 Feet / 96" Sheet Length</text>';

    // Draw each placed ACP piece
    sh.placed.forEach(function(p) {
      var rx = 10 + (p.x * scale);
      var ry = 18 + (p.y * scale);
      var rw = p.w * scale;
      var rh = p.h * scale;
      html += '<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="none"/>';
      var cx = rx + rw / 2;
      var cy = ry + rh / 2;
      html += '<text x="' + cx + '" y="' + (cy - 5) + '" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="middle">ACP #' + p.pieceNum + '</text>';
      html += '<text x="' + cx + '" y="' + (cy + 9) + '" font-size="10" font-weight="bold" fill="#0f172a" text-anchor="middle">' + p.dimXStr + ' x ' + p.dimYStr + '</text>';
    });

    // Draw Half-Sheet (48") center line if it fits in Half Sheet
    if (sh.isHalfSheetOnly) {
      var hx = 10 + (48.0 * scale);
      html += '<line x1="' + hx + '" y1="18" x2="' + hx + '" y2="' + (18 + svgH) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5,4"/>';
      html += '<text x="' + (hx + 6) + '" y="36" font-size="10" font-weight="bold" fill="#dc2626">4x4 Half Cut Line</text>';
    }

    // Label Right Waste / Offcut strip if >= 0.5"
    if (sh.wasteRight >= 0.5) {
      var wx = 10 + (sh.maxRightX * scale) + (sh.wasteRight * scale / 2);
      var wy = 18 + (sh.maxBotY * scale / 2);
      var wLabel = sh.wasteRight >= 23.5 ? ('Reusable: ' + toFractionInch(sh.wasteRight) + ' x 48"') : ('Trim: ' + toFractionInch(sh.wasteRight));
      html += '<text x="' + wx + '" y="' + wy + '" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">' + wLabel + '</text>';
    }

    // Label Bottom Waste / Offcut strip if >= 0.5"
    if (sh.wasteBot >= 0.5) {
      var bwx = 10 + (sh.maxRightX * scale / 2);
      var bwy = 18 + (sh.maxBotY * scale) + (sh.wasteBot * scale / 2) + 4;
      html += '<text x="' + bwx + '" y="' + bwy + '" font-size="10" font-weight="bold" fill="#92400e" text-anchor="middle">Bottom Trim: ' + toFractionInch(sh.wasteBot) + ' x ' + toFractionInch(sh.maxRightX) + '</text>';
    }

    html += '</svg>';
    html += '<div style="font-size:0.72rem; color:#334155; margin-top:4px; display:flex; justify-content:space-between; flex-wrap:wrap;">';
    html += '<span><b>Cut Size:</b> ' + (sh.placed[0] ? sh.placed[0].cutStr : '') + '</span>';
    html += '<span style="color:#b45309; font-weight:700;">Edge Trim: ' + toFractionInch(sh.wasteRight) + ' (Length) | ' + toFractionInch(sh.wasteBot) + ' (Width)</span>';
    html += '</div>';
    html += '</div>';
  });

  var modPfx = (containerId.indexOf('dr_') === 0) ? 'dr' : 'pt';
  html += '<div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px; margin-top:6px;">';
  html += '<button type="button" onclick="instantPrintChartOffcutQr(\'' + modPfx + '\')" style="background:#16a34a; color:#ffffff; border:none; border-radius:8px; padding:10px 6px; font-size:0.76rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">';
  html += '<i class="fa-solid fa-print"></i> <span>1-CLICK THERMAL QR PRINT</span>';
  html += '</button>';
  html += '<button type="button" onclick="saveSheetOffcutsToQrStock(\'' + modPfx + '\')" style="background:#d97706; color:#ffffff; border:none; border-radius:8px; padding:10px 6px; font-size:0.76rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:5px;">';
  html += '<i class="fa-solid fa-qrcode"></i> <span>VIEW QR STOCK</span>';
  html += '</button>';
  html += '</div>';
  box.innerHTML = html;
}


// ============================================================================
// B2B FABRICATOR-TO-GLASS-SHOP SMART QR & 4-DIGIT SHORT CODE BRIDGE
// ============================================================================
window.lastGeneratedGlassOrderCode = '';
window.lastGeneratedShortOrderId = '';

function generateShortGlassOrderId(swgPayload) {
    // Deterministic 4-digit code (1000-9999) from payload so same order gets same 4-digit code
    let hash = 0;
    const s = String(swgPayload || Date.now());
    for (let i = 0; i < s.length; i++) {
        hash = ((hash << 5) - hash) + s.charCodeAt(i);
        hash |= 0;
    }
    // v104: 6-char high-entropy alphanumeric code (no confusing 0/O/1/I)
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code6 = '';
    let h = Math.abs(hash) ^ (Date.now() & 0xFFFFFF);
    for (let k = 0; k < 6; k++) {
      code6 += chars[Math.abs(h + k * 7) % chars.length];
      h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0;
    }
    return code6;
}

function saveShortGlassOrderToCloud(shortId, swgPayload) {
    shortId = String(shortId || '').toUpperCase().replace(/^SW[-_]?/i, '').trim();
    if (!shortId || !swgPayload) return;
    window.lastGeneratedShortOrderId = shortId;
    window.lastGeneratedGlassOrderCode = swgPayload;
    // 1. Save locally
    try {
        const map = JSON.parse(localStorage.getItem('sw_short_glass_orders') || '{}');
        map[shortId] = { payload: swgPayload, ts: Date.now() };
        localStorage.setItem('sw_short_glass_orders', JSON.stringify(map));
    } catch (e) {}
    // 2. Save to Firebase Firestore & RTDB so another phone can fetch with just 4 digits!
    try {
        const db = window.fbDb || (window.firebase && firebase.apps.length ? firebase.firestore() : null);
        if (db) {
            db.collection('glass_orders').doc(shortId).set({
                code: shortId,
                payload: String(swgPayload || '').replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, ''),
                createdAt: Date.now(),
                expiresAt: Date.now() + (48 * 60 * 60 * 1000)
            }).catch(() => {});
        }
    } catch (e) {}
    try {
        const rtdb = window.fbRtdb || (window.firebase && firebase.apps.length && firebase.database ? firebase.database() : null);
        if (rtdb) {
            rtdb.ref('glass_orders/' + shortId).set({
                code: shortId,
                payload: String(swgPayload || '').replace(/\b(?:\+?91[-\s]?)?[6-9]\d{9}\b/g, ''),
                createdAt: Date.now(),
                expiresAt: Date.now() + (48 * 60 * 60 * 1000)
            }).catch(() => {});
        }
    } catch (e) {}
}

async function fetchShortGlassOrderFromCloud(shortId) {
    const cleanId = String(shortId || '').toUpperCase().replace(/^SW[-_]?/i, '').trim();
    if (!cleanId) return null;
    // 1. Check localStorage first
    try {
        const map = JSON.parse(localStorage.getItem('sw_short_glass_orders') || '{}');
        if (map[cleanId] && map[cleanId].payload) { if (map[cleanId].expiresAt && Date.now() > map[cleanId].expiresAt) { alert('This glass order code has expired (valid for 48 hours).'); return null; } return map[cleanId].payload; }
    } catch (e) {}
    // 2. Check Firebase Firestore
    try {
        const db = window.fbDb || (window.firebase && firebase.apps.length ? firebase.firestore() : null);
        if (db) {
            const snap = await db.collection('glass_orders').doc(cleanId).get();
            if (snap.exists && snap.data() && snap.data().payload) {
                return snap.data().payload;
            }
        }
    } catch (e) {}
    // 3. Check Firebase RTDB
    try {
        const rtdb = window.fbRtdb || (window.firebase && firebase.apps.length && firebase.database ? firebase.database() : null);
        if (rtdb) {
            const snap = await rtdb.ref('glass_orders/' + cleanId).once('value');
            const val = snap.val();
            if (val && val.payload) return val.payload;
        }
    } catch (e) {}
    return null;
}

function parseGlassKeyDimensionToInch(dimToken) {
    if (!dimToken) return 0;
    const s = String(dimToken).trim();
    if (s.toLowerCase().includes('mm')) {
        const num = parseFloat(s.replace(/[^0-9.]/g, '')) || 0;
        return parseFloat((num / 25.4).toFixed(2));
    }
    const clean = s.replace(/"/g, '').trim();
    const parts = clean.split(/\s+/);
    let total = 0;
    parts.forEach(p => {
        if (p.includes('/')) {
            const [n, d] = p.split('/').map(Number);
            if (d) total += (n / d);
        } else {
            const v = parseFloat(p);
            if (!isNaN(v)) total += v;
        }
    });
    return parseFloat(total.toFixed(2));
}

function parseGlassDictToStructuredItems(glassDict) {
    const items = [];
    for (const [rawKey, qty] of Object.entries(glassDict || {})) {
        if (rawKey.toUpperCase().includes('ACP BOARD')) continue;
        let sizeText = rawKey;
        let specText = '5 mm Clear';
        if (rawKey.includes('||')) {
            const parts = rawKey.split('||');
            sizeText = parts[0].trim();
            specText = parts[1].trim() || '5 mm Clear';
        }
        let rowTag = '';
        const tagMatch = sizeText.match(/\(([^)]+)\)/);
        if (tagMatch) {
            rowTag = tagMatch[1].replace(/Glass/i, '').trim();
            sizeText = sizeText.replace(/\([^)]+\)/g, '').trim();
        }
        const hwParts = sizeText.split(/\s*[xX×]\s*/);
        const hIn = parseGlassKeyDimensionToInch(hwParts[0] || '0');
        const wIn = parseGlassKeyDimensionToInch(hwParts[1] || '0');
        if (hIn > 0 && wIn > 0 && qty > 0) {
            items.push({
                h_in: hIn,
                w_in: wIn,
                qty: parseInt(qty, 10) || 1,
                spec: specText,
                tag: rowTag || ('G' + (items.length + 1))
            });
        }
    }
    return items;
}

function buildGlassOrderQrPayload(title, glassDict, sheetSizeCode) {
    const items = parseGlassDictToStructuredItems(glassDict);
    if (!items.length) return '';
    const shortTitle = String(title || 'GLASS ORDER')
        .replace(/GLASS CUTTING/i, '')
        .replace(/[^A-Za-z0-9 _-]/g, '')
        .trim()
        .slice(0, 18) || 'ORDER';
    const stockCode = sheetSizeCode || (document.getElementById('gc_sheet_size')?.value || '96x48');
    const firstSpec = (items[0].spec || '5 mm Clear') + '#' + stockCode;
    const baseSpecOnly = items[0].spec || '5 mm Clear';
    const itemTokens = items.map(it => {
        const hStr = Number(it.h_in.toFixed(2));
        const wStr = Number(it.w_in.toFixed(2));
        const specCode = (it.spec && it.spec !== baseSpecOnly) ? `~${it.spec}` : '';
        const tagCode = it.tag ? `@${it.tag.slice(0, 10)}` : '';
        return `${hStr}x${wStr}*${it.qty}${specCode}${tagCode}`;
    });
    const payload = `SWG|${shortTitle}|${firstSpec}|${itemTokens.join(';')}`;
    const shortId = generateShortGlassOrderId(payload);
    saveShortGlassOrderToCloud(shortId, payload);
    return payload;
}

function buildGlassOrderQrPayloadFromBillItems(billItemsList, customerName) {
    const dict = {};
    const dispInch = (v) => (typeof toFractionInch === 'function' ? toFractionInch(v) : (v + '"'));
    (billItemsList || []).forEach((itm, idx) => {
        if (!itm) return;
        const gType = String(itm.glass_type || 'Clear').replace(/\+\s*Bottom ACP Board/i, '').replace(/\+\s*ACP Board/i, '').trim();
        if (gType.toUpperCase() === 'FULL ACP BOARD' || gType.toUpperCase() === 'ACP BOARD') return;
        const gThick = String(itm.glass_thick || '5 mm').trim();
        const spec = `${gThick} ${gType}`;
        const unit = String(itm.unit || 'ft').toLowerCase();
        let hIn = parseFloat(itm.h) || 0;
        let wIn = parseFloat(itm.w) || 0;
        if (unit === 'ft' || unit === 'feet') {
            hIn = parseFloat((hIn * 12.0).toFixed(2));
            wIn = parseFloat((wIn * 12.0).toFixed(2));
        } else if (unit === 'mm') {
            hIn = parseFloat((hIn / 25.4).toFixed(2));
            wIn = parseFloat((wIn / 25.4).toFixed(2));
        }
        const qty = Math.max(1, parseInt(itm.qty, 10) || 1);
        const typeStr = String(itm.type || '');
        const tag = (itm.location || typeStr.split(' ')[0] || ('G' + (idx + 1))).slice(0, 10);
        if (typeStr.includes('3-Track')) {
            const gh = Math.max(4, parseFloat((hIn - 4.5).toFixed(2)));
            const gw = Math.max(4, parseFloat(((wIn - 3.0) / 3.0).toFixed(2)));
            const key = `${dispInch(gh)} x ${dispInch(gw)} (${tag}) || ${spec}`;
            dict[key] = (dict[key] || 0) + (qty * 3);
        } else if (typeStr.includes('4-Track')) {
            const gh = Math.max(4, parseFloat((hIn - 4.5).toFixed(2)));
            const gw = Math.max(4, parseFloat(((wIn - 4.0) / 4.0).toFixed(2)));
            const key = `${dispInch(gh)} x ${dispInch(gw)} (${tag}) || ${spec}`;
            dict[key] = (dict[key] || 0) + (qty * 4);
        } else if (typeStr.includes('2-Track') || typeStr.includes('Sliding') || typeStr.includes('Domal')) {
            const gh = Math.max(4, parseFloat((hIn - 4.5).toFixed(2)));
            const gw = Math.max(4, parseFloat(((wIn - 2.5) / 2.0).toFixed(2)));
            const key = `${dispInch(gh)} x ${dispInch(gw)} (${tag}) || ${spec}`;
            dict[key] = (dict[key] || 0) + (qty * 2);
        } else if (hIn > 0 && wIn > 0) {
            const key = `${dispInch(hIn)} x ${dispInch(wIn)} (${tag}) || ${spec}`;
            dict[key] = (dict[key] || 0) + qty;
        }
    });
    const stockCode = document.getElementById('gc_sheet_size')?.value || '96x48';
    return buildGlassOrderQrPayload(customerName || 'BILL ORDER', dict, stockCode);
}

function shareGlassOrderCodeWhatsApp(orderCode, title) {
    const code = orderCode || window.lastGeneratedGlassOrderCode;
    if (!code) {
        alert('Please calculate or generate a Glass Cutting list first.');
        return;
    }
    const shortId = generateShortGlassOrderId(code);
    saveShortGlassOrderToCloud(shortId, code);
    const parsed = parseSwgOrderPayload(code);
    if (!parsed) return;
    let msg = `*SMART WORKER PRO - GLASS & 4'x8' SHEET ORDER*\n`;
    msg += `*ORDER CODE:* *${shortId}* (Just 4 Digits!)\n`;
    msg += `*Job / Party:* ${parsed.title || title || 'Glass Order'}\n`;
    msg += `*Glass Spec:* ${parsed.defaultSpec || '5 mm Clear'} | *Sheet:* ${parsed.sheetSizeCode || '96x48'}\n`;
    msg += `--------------------------------\n`;
    let totalPcs = 0;
    parsed.items.forEach((it, idx) => {
        totalPcs += it.qty;
        const hDisp = typeof toFractionInch === 'function' ? toFractionInch(it.h_in) : (it.h_in + '"');
        const wDisp = typeof toFractionInch === 'function' ? toFractionInch(it.w_in) : (it.w_in + '"');
        msg += `${idx + 1}. *${hDisp} x ${wDisp}*  -->  *${it.qty} Pcs* ${it.tag ? '(' + it.tag + ')' : ''}\n`;
    });
    msg += `--------------------------------\n`;
    msg += `*Total Glass:* ${totalPcs} Pcs\n\n`;
    msg += `*Open Smart Worker Pro -> Glass Cutting -> Tap "ENTER 4-DIGIT CODE" and type:* *${shortId}*`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
}

function parseSwgOrderPayload(rawText) {
    if (!rawText) return null;
    const text = String(rawText).trim();
    const swgIndex = text.indexOf('SWG|');
    if (swgIndex === -1) return null;
    const cleanLine = text.slice(swgIndex).split(/[\r\n]+/)[0].trim();
    const parts = cleanLine.split('|');
    if (parts.length < 4 || parts[0] !== 'SWG') return null;
    const title = parts[1] || 'Glass Order';
    let rawSpecField = parts[2] || '5 mm Clear';
    let sheetSizeCode = '96x48';
    if (rawSpecField.includes('#')) {
        const spParts = rawSpecField.split('#');
        rawSpecField = spParts[0].trim() || '5 mm Clear';
        sheetSizeCode = spParts[1].trim() || '96x48';
    }
    const defaultSpec = rawSpecField;
    const itemsRaw = parts.slice(3).join('|').split(';');
    const items = [];
    itemsRaw.forEach(tok => {
        const t = tok.trim();
        if (!t) return;
        let mainPart = t;
        let tag = '';
        if (mainPart.includes('@')) {
            const atSplit = mainPart.split('@');
            mainPart = atSplit[0];
            tag = atSplit[1] || '';
        }
        let spec = defaultSpec;
        if (mainPart.includes('~')) {
            const tildeSplit = mainPart.split('~');
            mainPart = tildeSplit[0];
            spec = tildeSplit[1] || defaultSpec;
        }
        const [hwPart, qtyPart] = mainPart.split('*');
        if (!hwPart) return;
        const [hVal, wVal] = hwPart.split(/[xX×]/).map(Number);
        const qtyVal = parseInt(qtyPart || '1', 10) || 1;
        if (hVal > 0 && wVal > 0) {
            items.push({
                h_in: parseFloat(hVal.toFixed(2)),
                w_in: parseFloat(wVal.toFixed(2)),
                qty: qtyVal,
                spec: spec,
                tag: tag
            });
        }
    });
    if (!items.length) return null;
    return { title, defaultSpec, sheetSizeCode, items, rawCode: cleanLine };
}

async function importGlassOrderQrPayload(rawText) {
    let textInput = String(rawText || '').trim();
    // If user typed a short 4-digit Order Code (like "4829" or "SW-4829"), fetch from Firebase / localStorage!
    if (textInput && !textInput.includes('SWG|') && /^(SW[-_]?)?[A-Z0-9]{4,8}$/i.test(textInput)) {
        const fetched = await fetchShortGlassOrderFromCloud(textInput);
        if (fetched) {
            textInput = fetched;
        } else {
            alert('Glass Order Code "' + textInput + '" not found. Please check internet connection or scan the QR Code.');
            return false;
        }
    }

    const parsed = parseSwgOrderPayload(textInput);
    if (!parsed) {
        alert('Invalid Order Code. Enter the Glass Order Code (A-Z / 0-9, e.g. 4829 or A7K9P2) or scan the QR Code from the PDF.');
        return false;
    }
    const gcScreen = document.getElementById('screen-glass_cutting');
    if (gcScreen && !gcScreen.classList.contains('active')) {
        if (typeof openScreen === 'function') openScreen('glass_cutting', 'GLASS CUTTING (4x8 SHEET)');
        else if (typeof navTo === 'function') navTo('glass_cutting');
    }
    if (parsed.sheetSizeCode) {
        const sheetSel = document.getElementById('gc_sheet_size');
        if (sheetSel) {
            for (let i = 0; i < sheetSel.options.length; i++) {
                if (sheetSel.options[i].value === parsed.sheetSizeCode) {
                    sheetSel.selectedIndex = i;
                    break;
                }
            }
        }
    }
    const specStr = parsed.defaultSpec || '5 mm Clear';
    const thickMatch = specStr.match(/^([0-9.]+\s*mm)\s+(.*)$/i);
    if (thickMatch) {
        const thickVal = thickMatch[1].trim();
        const typeVal = thickMatch[2].trim();
        const thickSel = document.getElementById('gc_g_thick');
        const typeSel = document.getElementById('gc_g_type');
        if (thickSel) {
            for (let i = 0; i < thickSel.options.length; i++) {
                if (thickSel.options[i].value.toLowerCase() === thickVal.toLowerCase()) {
                    thickSel.selectedIndex = i;
                    break;
                }
            }
        }
        if (typeSel) {
            for (let i = 0; i < typeSel.options.length; i++) {
                if (typeSel.options[i].value.toLowerCase() === typeVal.toLowerCase()) {
                    typeSel.selectedIndex = i;
                    break;
                }
            }
        }
    }
    const dispInch = (v) => (typeof toFractionInch === 'function' ? toFractionInch(v) : (v + '"'));
    gc_items_list = parsed.items.map((it, idx) => ({
        rowTag: it.tag || ('G' + (idx + 1)),
        h_in: it.h_in,
        w_in: it.w_in,
        qty: it.qty,
        spec: it.spec || parsed.defaultSpec || '5 mm Clear',
        is_mm: false,
        cutStr: dispInch(it.h_in) + ' x ' + dispInch(it.w_in)
    }));
    const shortId = generateShortGlassOrderId(parsed.rawCode);
    window.lastGeneratedGlassOrderCode = parsed.rawCode;
    window.lastGeneratedShortOrderId = shortId;
    recalculateGlassCuttingSheets();

    const banner = document.getElementById('gc_qr_import_status');
    const totalPcs = parsed.items.reduce((s, i) => s + i.qty, 0);
    if (banner) {
        banner.style.display = 'block';
        banner.innerHTML = `<i class="fa-solid fa-circle-check"></i> <b>Auto-Loaded Order #${shortId}:</b> ${parsed.title} (${parsed.items.length} sizes, <b>${totalPcs} Pcs</b> of ${parsed.defaultSpec}) — 4'x8' Cutting Chart Ready!`;
    }
    const layoutBox = document.getElementById('gc_sheet_layout_box');
    if (layoutBox) layoutBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return true;
}

function promptImportGlassOrderCode() {
    const prefill = window.lastGeneratedShortOrderId || '';
    const input = prompt('Enter the 4-Digit Order Code printed on the PDF (e.g. 4829):', prefill);
    if (!input) return;
    importGlassOrderQrPayload(input);
}

function shareCurrentGlassListToCutterWhatsApp() {
    if (!gc_items_list || !gc_items_list.length) {
        alert('Please add glass sizes (+ CALCULATE) or enter a 4-Digit Order Code first.');
        return;
    }
    const gType = document.getElementById('gc_g_type')?.value || 'Clear';
    const gThick = document.getElementById('gc_g_thick')?.value || '5 mm';
    const defaultSpec = `${gThick} ${gType}`;
    const dispInch = (v) => (typeof toFractionInch === 'function' ? toFractionInch(v) : (v + '"'));
    const dict = {};
    gc_items_list.forEach((it, idx) => {
        const tag = it.rowTag ? ` (${it.rowTag})` : ` (G${idx + 1})`;
        const spec = it.spec || defaultSpec;
        const key = `${dispInch(it.h_in)} x ${dispInch(it.w_in)}${tag} || ${spec}`;
        dict[key] = (dict[key] || 0) + (it.qty || 1);
    });
    const stockCode = document.getElementById('gc_sheet_size')?.value || '96x48';
    const code = buildGlassOrderQrPayload('SHEET ORDER', dict, stockCode);
    shareGlassOrderCodeWhatsApp(code, 'GLASS SHEET CUTTING ORDER');
}



// Auto-ensure 4-Digit Order Code Bridge UI exists in Glass Cutting & initialize builders cleanly
(function ensureGlassCodeBridgeAndInitBuilders() {
    const injectBridgeIfNeeded = () => {
        try {
            if (typeof renderDoorRowBuilder === 'function') renderDoorRowBuilder();
            if (typeof renderCasementSectionDesigner === 'function') renderCasementSectionDesigner();
        } catch (e) {}
        if (document.getElementById('gc_qr_bridge_box')) return;
        const gcScreen = document.getElementById('screen-glass_cutting');
        if (!gcScreen) return;
        const formGrid = gcScreen.querySelector('.form-grid');
        if (!formGrid) return;
        const wrap = document.createElement('div');
        wrap.id = 'gc_qr_bridge_box';
        wrap.style.cssText = 'background:linear-gradient(135deg, #f0fdf4, #e0f2fe); border:1.5px solid #0284c7; border-radius:11px; padding:9px 10px; margin-bottom:12px;';
        wrap.innerHTML = `
          <div style="font-size:0.74rem; font-weight:800; color:#0369a1; margin-bottom:6px;">
            <i class="fa-solid fa-hashtag" style="color:#059669;"></i> 4-DIGIT ORDER CODE &amp; WHATSAPP SHARE
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
            <button type="button" class="action-btn" style="background:#4f46e5; color:#fff; padding:9px 6px; font-size:0.74rem; font-weight:800; border-radius:8px; display:flex; align-items:center; justify-content:center; gap:5px; margin:0;" onclick="promptImportGlassOrderCode()">
              <i class="fa-solid fa-keyboard"></i> <span>ENTER 4-DIGIT CODE</span>
            </button>
            <button type="button" class="action-btn" style="background:#0d9488; color:#fff; padding:9px 6px; font-size:0.74rem; font-weight:800; border-radius:8px; display:flex; align-items:center; justify-content:center; gap:5px; margin:0;" onclick="shareCurrentGlassListToCutterWhatsApp()">
              <i class="fa-brands fa-whatsapp"></i> <span>SEND TO CUTTER</span>
            </button>
          </div>
          <div id="gc_qr_import_status" style="display:none; margin-top:8px; background:#dcfce7; border:1px solid #16a34a; color:#14532d; padding:8px 10px; border-radius:8px; font-size:0.75rem; font-weight:700;"></div>
        `;
        formGrid.parentNode.insertBefore(wrap, formGrid);
    };
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectBridgeIfNeeded);
    } else {
        injectBridgeIfNeeded();
    }
})();


// =========================================================================
// 12 FT / 16 FT ALUMINIUM PIPE / BAR 1D CUTTING OPTIMIZER & VISUAL DRAWING (v80)
// =========================================================================
var bc_items_list = [];

function pack1DBarsBestFit(piecesInput, stockLenIn, kerfIn) {
  stockLenIn = Number(stockLenIn) || 144.0;
  kerfIn = Math.max(0, Number(kerfIn) || 0);
  // Expand quantities into individual pieces and sort descending (Best-Fit Decreasing)
  var pieces = [];
  (piecesInput || []).forEach(function(item) {
    var len = Number(item.len_in) || 0;
    var qty = Math.max(1, parseInt(item.qty, 10) || 1);
    if (len <= 0) return;
    for (var i = 0; i < qty; i++) {
      pieces.push({
        len: len,
        tag: item.tag || 'Cut',
        profile: item.profile || 'Aluminium Bar'
      });
    }
  });
  pieces.sort(function(a, b) { return b.len - a.len; });

  var bars = [];
  pieces.forEach(function(pc) {
    // Handle piece longer than stock bar gracefully (clamp or mark oversize)
    var bestBarIdx = -1;
    var minRemainingAfter = 999999;
    for (var b = 0; b < bars.length; b++) {
      var bar = bars[b];
      var extraKerf = (bar.cuts.length > 0) ? kerfIn : 0;
      var needed = pc.len + extraKerf;
      if (bar.remaining >= needed - 0.001) {
        var remAfter = bar.remaining - needed;
        if (remAfter < minRemainingAfter) {
          minRemainingAfter = remAfter;
          bestBarIdx = b;
        }
      }
    }
    if (bestBarIdx !== -1) {
      var targetBar = bars[bestBarIdx];
      var extraK = (targetBar.cuts.length > 0) ? kerfIn : 0;
      targetBar.cuts.push({ len: pc.len, tag: pc.tag, offset: targetBar.used + extraK });
      targetBar.used += (pc.len + extraK);
      targetBar.remaining = Math.max(0, stockLenIn - targetBar.used);
    } else {
      var clampedUsed = Math.min(stockLenIn, pc.len);
      bars.push({
        barNo: bars.length + 1,
        stockLen: stockLenIn,
        cuts: [{ len: pc.len, tag: pc.tag, offset: 0, oversize: pc.len > stockLenIn }],
        used: clampedUsed,
        remaining: Math.max(0, stockLenIn - clampedUsed)
      });
    }
  });
  return bars;
}

function addBarCuttingItem() {
  var rawLen = safeEval(document.getElementById('bc_len') ? document.getElementById('bc_len').value : '0');
  if (rawLen <= 0) {
    alert("Please enter Cut Piece Length first.");
    return;
  }
  var isMm = document.getElementById('bc_unit') && document.getElementById('bc_unit').value.indexOf('Millimeter') !== -1;
  var lenIn = isMm ? (rawLen / 25.4) : rawLen;
  var qty = Math.max(1, parseInt(safeEval(document.getElementById('bc_qty') ? document.getElementById('bc_qty').value : '1')) || 1);
  var profile = (document.getElementById('bc_profile') ? document.getElementById('bc_profile').value.trim() : '') || 'Aluminium Bar';
  var tag = (document.getElementById('bc_tag') ? document.getElementById('bc_tag').value.trim() : '') || ('P' + (bc_items_list.length + 1));

  bc_items_list.push({
    profile: profile,
    len_in: parseFloat(lenIn.toFixed(3)),
    qty: qty,
    tag: tag
  });

  if (document.getElementById('bc_len')) document.getElementById('bc_len').value = '';
  if (document.getElementById('bc_tag')) document.getElementById('bc_tag').value = '';
  recalculateBarCuttingPlan();
}

function removeLastBarCuttingItem() {
  if (!bc_items_list.length) return;
  bc_items_list.pop();
  recalculateBarCuttingPlan();
}

function clearBarCutting() {
  bc_items_list = [];
  if (document.getElementById('bc_len')) document.getElementById('bc_len').value = '';
  if (document.getElementById('bc_out')) document.getElementById('bc_out').textContent = '';
  var box = document.getElementById('bc_visual_layout_box');
  if (box) { box.style.display = 'none'; box.innerHTML = ''; }
}

function importBucketsToBarOptimizer(modPrefix) {
  var srcBuckets = null;
  var modName = '';
  if (modPrefix === 'dm' && typeof dm_buckets !== 'undefined') { srcBuckets = dm_buckets; modName = 'Domal'; }
  else if (modPrefix === 'sl' && typeof sl_buckets !== 'undefined') { srcBuckets = sl_buckets; modName = 'Sliding'; }
  else if (modPrefix === 'dr' && typeof dr_buckets !== 'undefined') { srcBuckets = dr_buckets; modName = 'Door'; }
  else if (modPrefix === 'pt' && typeof pt_buckets !== 'undefined') { srcBuckets = pt_buckets; modName = 'Partition'; }
  else if (modPrefix === 'cc') {
    modName = 'Casement';
    var hasCc = (typeof cc_buckets !== 'undefined' && Object.values(cc_buckets).some(function(a){ return a && a.length; }));
    if (hasCc) srcBuckets = cc_buckets;
  }
  else if (modPrefix === 'uc' && typeof uc_buckets !== 'undefined') { srcBuckets = uc_buckets; modName = 'uPVC Casement'; }
  else if (modPrefix === 'us' && typeof us_buckets !== 'undefined') { srcBuckets = us_buckets; modName = 'uPVC Sliding'; }
  else if (modPrefix === 'ud' && typeof ud_buckets !== 'undefined') { srcBuckets = ud_buckets; modName = 'uPVC Door'; }

  if (modPrefix === 'uc' || modPrefix === 'us' || modPrefix === 'ud') {
    var lenSel = document.getElementById('bc_stock_len');
    var unitSel = document.getElementById('bc_unit');
    if (lenSel) lenSel.value = '234.25';
    if (unitSel) unitSel.value = 'Millimeter';
  }

  var imported = [];
  if (srcBuckets) {
    Object.keys(srcBuckets).forEach(function(profName) {
      var arr = srcBuckets[profName] || [];
      if (!arr.length) return;
      // Group identical lengths
      var counts = {};
      arr.forEach(function(val) {
        var v = parseFloat(Number(val).toFixed(2));
        if (v > 0) counts[v] = (counts[v] || 0) + 1;
      });
      Object.keys(counts).forEach(function(lenKey) {
        imported.push({
          profile: profName,
          len_in: parseFloat(lenKey),
          qty: counts[lenKey],
          tag: modName
        });
      });
    });
  }

  if (!imported.length) {
    alert("No calculated " + (modName || "aluminium") + " pieces found yet! Please calculate a " + (modName || "window/door") + " first, or enter cut lengths manually below.");
    return;
  }
  bc_items_list = imported;
  recalculateBarCuttingPlan();
  var box = document.getElementById('bc_visual_layout_box');
  if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function groupBarItemsByProfile(items) {
  var groups = {};
  (items || []).forEach(function(it) {
    var p = it.profile || 'Aluminium Bar';
    if (/^Domal Sash (Top\/Bottom|Handle)\s*\(([^)]+)\)$/i.test(p)) {
      p = p.replace(/^Domal Sash (Top\/Bottom|Handle)\s*\(([^)]+)\)$/i, '27mm/40mm Series Sash (Handle + Top/Bottom) ($2)');
    }
    if (!groups[p]) groups[p] = [];
    groups[p].push(it);
  });
  return groups;
}

var BC_REMNANT_STORAGE_KEY = 'sw_workshop_remnants_v1';
var BC_MIN_USABLE_IN = 12.0; // Strictly < 12" (1 Foot) = SCRAP (No QR / Not Saved!)
var bc_last_plan_offcuts = []; // Usable offcuts (>= 12") from latest plan
var bc_last_used_remnants = []; // Remnants consumed from Workshop Stock in latest plan

function loadWorkshopRemnants() {
  try {
    var raw = localStorage.getItem(BC_REMNANT_STORAGE_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveWorkshopRemnants(arr) {
  try { localStorage.setItem(BC_REMNANT_STORAGE_KEY, JSON.stringify(arr || [])); } catch (e) {}
  renderWorkshopRemnantStockUI();
}

function nextRemnantId(list) {
  var maxN = 100;
  (list || []).forEach(function(r) {
    var m = String(r.id || '').match(/(?:REM-|#)(\d+)/);
    if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
  });
  return '#' + (maxN + 1);
}

function renderWorkshopRemnantStockUI() {
  var el = document.getElementById('bc_workshop_stock_list');
  if (!el) return;
  var qSearch = (document.getElementById('bc_stock_search')?.value || '').trim().toLowerCase();
  var list = loadWorkshopRemnants().filter(function(r) {
    if (!(r.qty > 0 && r.len_in >= BC_MIN_USABLE_IN)) return false;
    if (!qSearch) return true;
    return String(r.id).toLowerCase().includes(qSearch) || String(r.profile).toLowerCase().includes(qSearch);
  });
  if (!list.length) {
    el.innerHTML = 'No usable offcuts (≥12") in Workshop Stock yet. After cutting, tap <b>Save Offcuts (≥12")</b>!';
    return;
  }
  var isMm = document.getElementById('bc_unit') && document.getElementById('bc_unit').value.indexOf('Millimeter') !== -1;
  var disp = function(v) { return isMm ? toMmStr(v) : toFractionInch(v); };
  var totalPcs = list.reduce(function(s, r) { return s + (r.qty || 1); }, 0);
  var h = '<div style="font-weight:800; color:#065f46; margin-bottom:5px;">Total Available in Workshop: ' + totalPcs + ' Usable Piece(s) (≥12")</div>';
  list.forEach(function(r, idx) {
    h += '<div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid #fde68a; border-radius:6px; padding:5px 7px; margin-bottom:4px; gap:6px;">';
    h += '<div><span style="background:#0f766e; color:#fff; padding:1px 5px; border-radius:4px; font-size:0.63rem; font-weight:800; margin-right:5px;">' + r.id + '</span><b>' + escapeHtml(r.profile) + '</b><div style="font-size:0.67rem; color:#475569; margin-top:1px;">Length: <b style="color:#b45309;">' + disp(r.len_in) + '</b>  •  Qty: <b style="color:#059669;">' + r.qty + ' pc(s)</b></div></div>';
    h += '<button type="button" onclick="deleteWorkshopRemnant(' + idx + ')" style="background:#fee2e2; color:#b91c1c; border:none; border-radius:5px; padding:4px 7px; font-size:0.66rem; font-weight:800; cursor:pointer;">✕</button>';
    h += '</div>';
  });
  el.innerHTML = h;
}

function deleteWorkshopRemnant(idx) {
  var list = loadWorkshopRemnants();
  list.splice(idx, 1);
  saveWorkshopRemnants(list);
  recalculateBarCuttingPlan();
}

function clearAllWorkshopRemnants() {
  if (!confirm("Clear all saved Workshop Remnant Stock?")) return;
  saveWorkshopRemnants([]);
  recalculateBarCuttingPlan();
}

function saveUsableOffcutsToStock() {
  if (!bc_last_plan_offcuts.length) {
    alert("No usable offcuts (≥ 12\" / 1 Foot) found in the current cutting plan! Pieces under 12\" are treated as Scrap.");
    return;
  }
  var stock = loadWorkshopRemnants();
  var today = new Date().toLocaleDateString('en-GB');
  var addedPcs = 0;
  bc_last_plan_offcuts.forEach(function(off) {
    if (off.len_in < BC_MIN_USABLE_IN || off.qty <= 0) return;
    // Merge if same profile and exact same length (within 0.1")
    var existing = stock.find(function(s) {
      return s.profile.toLowerCase() === off.profile.toLowerCase() && Math.abs(s.len_in - off.len_in) < 0.1;
    });
    if (existing) {
      existing.qty += off.qty;
      existing.date = today;
      off.remId = existing.id;
    } else {
      var newId = nextRemnantId(stock);
      stock.push({ id: newId, profile: off.profile, len_in: parseFloat(off.len_in.toFixed(3)), qty: off.qty, date: today });
      off.remId = newId;
    }
    addedPcs += off.qty;
  });
  saveWorkshopRemnants(stock);
  alert("Saved " + addedPcs + " usable offcut piece(s) (≥12\") to Workshop Stock! Tap 'Offcut QR Stickers PDF' to print labels.");
}

function confirmDeductUsedWorkshopStock() {
  if (!bc_last_used_remnants.length) return;
  var stock = loadWorkshopRemnants();
  var deducted = 0;
  bc_last_used_remnants.forEach(function(u) {
    var rec = stock.find(function(s) { return s.id === u.remId; });
    if (rec && rec.qty > 0) {
      var take = Math.min(rec.qty, u.qty);
      rec.qty -= take;
      deducted += take;
    }
  });
  stock = stock.filter(function(s) { return s.qty > 0; });
  saveWorkshopRemnants(stock);
  alert("Deducted " + deducted + " used piece(s) from Workshop Stock!");
  recalculateBarCuttingPlan();
}

function pack1DBarsAutoMix(items, kerfIn) {
  // Automatically selects best stock bar length (12 Ft = 144", 15 Ft = 180", 16 Ft = 192") per bar for MINIMUM WASTE!
  var candidates = [144, 180, 192];
  var pieces = [];
  (items || []).forEach(function(it) {
    var q = Math.max(1, parseInt(it.qty, 10) || 1);
    for (var i = 0; i < q; i++) pieces.push({ len: parseFloat(it.len_in), tag: it.tag || '' });
  });
  pieces.sort(function(a, b) { return b.len - a.len; });

  var bars = [];
  var rem = pieces.slice();
  var barNo = 1;

  while (rem.length > 0) {
    var bestPlan = null;
    candidates.forEach(function(cLen) {
      if (rem[0].len > cLen + 0.01) return;
      var cuts = [], used = 0, usedIdx = [];
      for (var i = 0; i < rem.length; i++) {
        var need = rem[i].len + (cuts.length > 0 ? kerfIn : 0);
        if (used + need <= cLen + 0.001) {
          cuts.push({ len: rem[i].len, tag: rem[i].tag, offset: used + (cuts.length > 0 ? kerfIn : 0) });
          used += need;
          usedIdx.push(i);
        }
      }
      if (!cuts.length) return;
      var util = used / cLen;
      var waste = Math.max(0, cLen - used);
      // Prefer higher utilization %; on near-tie (within 1%), prefer smaller standard 12' bar
      if (!bestPlan || util > bestPlan.util + 0.008 || (Math.abs(util - bestPlan.util) <= 0.008 && cLen < bestPlan.stockLen)) {
        bestPlan = { stockLen: cLen, stockFt: Math.round(cLen / 12), cuts: cuts, used: used, remaining: waste, util: util, usedIdx: usedIdx };
      }
    });

    if (!bestPlan) {
      // Piece longer than 16' -> fallback to 20'
      var p0 = rem.shift();
      bars.push({ barNo: barNo++, stockLen: 240, stockFt: 20, cuts: [{ len: p0.len, tag: p0.tag, offset: 0 }], used: p0.len, remaining: Math.max(0, 240 - p0.len) });
      continue;
    }

    bars.push({ barNo: barNo++, stockLen: bestPlan.stockLen, stockFt: bestPlan.stockFt, cuts: bestPlan.cuts, used: bestPlan.used, remaining: bestPlan.remaining });
    // Remove used pieces from rem (reverse index order)
    for (var k = bestPlan.usedIdx.length - 1; k >= 0; k--) rem.splice(bestPlan.usedIdx[k], 1);
  }
  return bars;
}

function pack1DBarsWithWorkshopStock(items, stockLenIn, kerfIn, profileName, useWorkshopStock) {
  // Expand all cut pieces sorted descending
  var allPieces = [];
  (items || []).forEach(function(it) {
    var q = Math.max(1, parseInt(it.qty, 10) || 1);
    for (var i = 0; i < q; i++) allPieces.push({ len: parseFloat(it.len_in), tag: it.tag || '' });
  });
  allPieces.sort(function(a, b) { return b.len - a.len; });

  var stockUsedBars = [];
  var remainingPieces = [];

  if (useWorkshopStock) {
    var available = loadWorkshopRemnants()
      .filter(function(r) { return r.qty > 0 && r.len_in >= BC_MIN_USABLE_IN && r.profile.toLowerCase() === String(profileName || '').toLowerCase(); })
      .sort(function(a, b) { return a.len_in - b.len_in; }); // Prefer smallest remnant that fits (Best-Fit!)

    // Expand pool of individual remnants (cap at 500 for instant mobile performance)
    var remPool = [];
    available.forEach(function(r) {
      var cap = Math.min(500, parseInt(r.qty, 10) || 0);
      for (var k = 0; k < cap; k++) {
        remPool.push({ remId: r.id, stockLen: r.len_in, cuts: [], used: 0, remaining: r.len_in, fromStock: true });
      }
    });

    allPieces.forEach(function(pc) {
      var bestIdx = -1, bestRemAfter = 999999;
      for (var i = 0; i < remPool.length; i++) {
        var rb = remPool[i];
        var need = pc.len + (rb.cuts.length > 0 ? kerfIn : 0);
        if (rb.remaining + 0.001 >= need) {
          var after = rb.remaining - need;
          if (after < bestRemAfter) {
            bestRemAfter = after;
            bestIdx = i;
          }
        }
      }
      if (bestIdx !== -1) {
        var chosen = remPool[bestIdx];
        var off = chosen.used + (chosen.cuts.length > 0 ? kerfIn : 0);
        chosen.cuts.push({ len: pc.len, tag: pc.tag, offset: off });
        chosen.used = off + pc.len;
        chosen.remaining = Math.max(0, chosen.stockLen - chosen.used);
      } else {
        remainingPieces.push(pc);
      }
    });

    stockUsedBars = remPool.filter(function(rb) { return rb.cuts.length > 0; });
  } else {
    remainingPieces = allPieces;
  }

  // Pack remaining pieces into brand-new 12'/16' stock bars
  var newBars = [];
  if (remainingPieces.length > 0) {
    var remItems = remainingPieces.map(function(p) { return { len_in: p.len, qty: 1, tag: p.tag }; });
    if (stockLenIn === 'AUTO_MIX') {
      newBars = pack1DBarsAutoMix(remItems, kerfIn);
    } else {
      newBars = pack1DBarsBestFit(remItems, stockLenIn, kerfIn);
      newBars.forEach(function(b) { b.stockLen = stockLenIn; b.stockFt = Math.round(stockLenIn / 12); });
    }
  }
  return { stockUsedBars: stockUsedBars, newBars: newBars };
}

function groupIdenticalBars(bars) {
  var grouped = [];
  var map = {};
  (bars || []).forEach(function(bar) {
    var prefix = bar.fromStock ? ('STK|' + bar.remId + '|' + bar.stockLen.toFixed(2) + '|') : ('NEW|' + (bar.stockFt || 12) + '|');
    var sig = prefix + bar.cuts.map(function(c) { return c.len.toFixed(3); }).join('|') + '||' + bar.remaining.toFixed(3);
    if (map[sig]) {
      map[sig].qty += 1;
      map[sig].barNos.push(bar.barNo || 0);
    } else {
      var entry = { qty: 1, barNos: [bar.barNo || 0], bar: bar };
      map[sig] = entry;
      grouped.push(entry);
    }
  });
  return grouped;
}

var bc_last_plan_summary = [];
function recalculateBarCuttingPlan() {
  renderWorkshopRemnantStockUI();
  var box = document.getElementById('bc_visual_layout_box');
  var outEl = document.getElementById('bc_out');
  bc_last_plan_offcuts = [];
  bc_last_used_remnants = [];
  bc_last_plan_summary = [];

  if (!bc_items_list.length) {
    if (box) { box.style.display = 'none'; box.innerHTML = ''; }
    if (outEl) outEl.textContent = '';
    if (typeof renderPhaseMaterialBox === 'function') renderPhaseMaterialBox();
    return;
  }

  var rawStockVal = document.getElementById('bc_stock_len')?.value || 'AUTO_MIX';
  var isAutoMix = (rawStockVal === 'AUTO_MIX');
  var stockLenIn = isAutoMix ? 'AUTO_MIX' : (parseFloat(rawStockVal) || 144.0);
  var stockFt = isAutoMix ? '12/15/16' : Math.round(stockLenIn / 12);
  var kerfIn = parseFloat(document.getElementById('bc_kerf')?.value);
  if (isNaN(kerfIn)) kerfIn = 0.125;
  var isMm = document.getElementById('bc_unit') && document.getElementById('bc_unit').value.indexOf('Millimeter') !== -1;
  var useStock = document.getElementById('bc_use_stock_chk') ? document.getElementById('bc_use_stock_chk').checked : true;
  var disp = function(v) { return isMm ? toMmStr(v) : toFractionInch(v); };

  var groups = groupBarItemsByProfile(bc_items_list);
  var grandNewBars = 0, grandStockReused = 0, grandUsedLen = 0, grandStockLen = 0;
  var grandUsableOffcuts = 0, grandScrapCount = 0;

  var html = '';
  var textOut = "=== " + stockFt + " FT ALU BAR CUTTING PLAN (KERF: " + (kerfIn === 0 ? "0 mm" : toMmStr(kerfIn)) + ") ===\n";
  var palette = ['#0284c7', '#0f766e', '#7c3aed', '#2563eb', '#0891b2', '#d97706'];

  Object.keys(groups).forEach(function(pName) {
    var packed = pack1DBarsWithWorkshopStock(groups[pName], stockLenIn, kerfIn, pName, useStock);
    var stockUsed = packed.stockUsedBars;
    var newBars = packed.newBars;
    grandStockReused += stockUsed.length;
    grandNewBars += newBars.length;
    if (newBars.length > 0) {
      bc_last_plan_summary.push({ profile: pName, totalBars: newBars.length, stockFt: String(stockFt) });
    }

    var allBarsThisProfile = stockUsed.concat(newBars);
    var pUsed = 0, pStock = 0;
    allBarsThisProfile.forEach(function(b) {
      pUsed += b.used;
      pStock += (b.stockLen || (isAutoMix ? 144 : stockLenIn));
    });
    grandUsedLen += pUsed;
    grandStockLen += pStock;
    var pUtilPct = pStock > 0 ? ((pUsed / pStock) * 100).toFixed(1) : '0.0';

    textOut += "\n[" + pName.toUpperCase() + "] -> NEW BARS TO BUY: " + newBars.length + " (" + stockFt + " Ft)" + (stockUsed.length > 0 ? (" | REUSED FROM WORKSHOP STOCK: " + stockUsed.length + " pc(s)") : "") + "\n";

    html += '<div style="margin-bottom:12px; border:1px solid #cbd5e1; border-radius:9px; padding:8px; background:#f8fafc;">';
    html += '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; margin-bottom:6px; border-bottom:1px solid #e2e8f0; padding-bottom:4px;">';
    html += '<span style="font-size:0.78rem; font-weight:800; color:#0f172a;">' + pName + '</span>';
    html += '<span style="font-size:0.7rem; font-weight:800; color:#0f766e;">Buy ' + newBars.length + ' New Bar' + (newBars.length !== 1 ? 's' : '') + (stockUsed.length > 0 ? (' + <span style="color:#15803d;">' + stockUsed.length + ' From Stock</span>') : '') + ' • ' + pUtilPct + '% Used</span>';
    html += '</div>';

    // Track consumed remnants
    var groupedStock = groupIdenticalBars(stockUsed);
    groupedStock.forEach(function(gEntry) {
      var bar = gEntry.bar;
      var qty = gEntry.qty;
      bc_last_used_remnants.push({ remId: bar.remId, profile: pName, len_in: bar.stockLen, qty: qty });
      if (bar.remaining >= BC_MIN_USABLE_IN) {
        bc_last_plan_offcuts.push({ profile: pName, len_in: bar.remaining, qty: qty });
        grandUsableOffcuts += qty;
      } else if (bar.remaining > 0.1) {
        grandScrapCount += qty;
      }
      var qtyLabel = (qty > 1 ? ('× ' + qty + ' ') : '1 ') + 'FROM STOCK (' + bar.remId + ')';
      var cutListStr = bar.cuts.map(function(c) { return disp(c.len); }).join(' + ');
      textOut += "  ★ [" + qtyLabel + " • " + disp(bar.stockLen) + "] " + cutListStr + " | " + (bar.remaining >= BC_MIN_USABLE_IN ? ("Usable Offcut: " + disp(bar.remaining)) : ("Scrap: " + disp(bar.remaining))) + "\n";

      var svgW = 500, svgH = 34;
      var scale = (svgW - 12) / bar.stockLen;
      html += '<div style="margin-bottom:7px; background:#f0fdf4; border:1px solid #86efac; border-radius:6px; padding:4px 6px;">';
      html += '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.68rem; font-weight:700; color:#166534; margin-bottom:2px;">';
      html += '<span><span style="background:#16a34a; color:#fff; padding:1px 6px; border-radius:4px; font-weight:800; margin-right:5px;">★ ' + qtyLabel + '</span> (' + disp(bar.stockLen) + ')</span>';
      html += '<span style="color:' + (bar.remaining >= BC_MIN_USABLE_IN ? '#047857' : '#64748b') + ';">' + (bar.remaining >= BC_MIN_USABLE_IN ? ('Usable: ' + disp(bar.remaining)) : ('Scrap (<12"): ' + disp(bar.remaining))) + '</span>';
      html += '</div>';
      html += '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" style="width:100%; height:auto; background:#ffffff; border:1px solid #16a34a; border-radius:5px; display:block;">';
      html += '<rect x="6" y="3" width="' + (svgW - 12) + '" height="28" rx="3" fill="#dcfce7" stroke="#166534" stroke-width="1.1"/>';
      bar.cuts.forEach(function(c) {
        var rx = 6 + (c.offset * scale);
        var rw = Math.max(4, Math.min(svgW - 6 - rx, c.len * scale));
        html += '<rect x="' + rx + '" y="3" width="' + rw + '" height="28" fill="#15803d" stroke="#ffffff" stroke-width="1.4"/>';
        if (rw >= 34) html += '<text x="' + (rx + rw / 2) + '" y="20" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">' + disp(c.len) + '</text>';
      });
      html += '</svg></div>';
    });

    // Track new 12'/16' bars grouped by pattern
    var groupedNew = groupIdenticalBars(newBars);
    groupedNew.forEach(function(gEntry) {
      var bar = gEntry.bar;
      var qty = gEntry.qty;
      var isUsable = (bar.remaining >= BC_MIN_USABLE_IN);
      if (isUsable) {
        bc_last_plan_offcuts.push({ profile: pName, len_in: bar.remaining, qty: qty });
        grandUsableOffcuts += qty;
      } else if (bar.remaining > 0.1) {
        grandScrapCount += qty;
      }
      var bFt = bar.stockFt || (isAutoMix ? 12 : stockFt); var qtyLabel = (qty > 1 ? ('× ' + qty + ' Bars') : '1 Bar') + ' [' + bFt + "']";
      var cutListStr = bar.cuts.map(function(c) { return disp(c.len); }).join(' + ');
      textOut += "  [" + qtyLabel + "]  " + cutListStr + "  |  " + (isUsable ? ("Usable Offcut (≥12\"): " + disp(bar.remaining)) : ("Scrap (<12\"): " + disp(bar.remaining))) + "\n";

      var svgW = 500, svgH = 36;
      var scale = (svgW - 12) / (bar.stockLen || 144);
      html += '<div style="margin-bottom:8px;">';
      html += '<div style="display:flex; justify-content:space-between; align-items:center; font-size:0.69rem; font-weight:700; color:#334155; margin-bottom:2px;">';
      html += '<span><span style="background:#0f766e; color:#fff; padding:1px 6px; border-radius:4px; font-weight:800; margin-right:5px;">' + qtyLabel + '</span> (' + bar.cuts.length + ' cuts each)</span>';
      html += '<span style="color:' + (isUsable ? '#047857' : '#94a3b8') + '; font-weight:800;">' + (isUsable ? ('✓ Usable Offcut: ' + disp(bar.remaining)) : ('Scrap (<12"): ' + disp(bar.remaining))) + '</span>';
      html += '</div>';
      html += '<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" style="width:100%; height:auto; background:#ffffff; border:1px solid #94a3b8; border-radius:6px; display:block;">';
      html += '<rect x="6" y="4" width="' + (svgW - 12) + '" height="30" rx="3" fill="' + (isUsable ? '#fef3c7' : '#e2e8f0') + '" stroke="#0f172a" stroke-width="1.2"/>';
      bar.cuts.forEach(function(c, ci) {
        var rx = 6 + (c.offset * scale);
        var rw = Math.max(4, Math.min(svgW - 6 - rx, c.len * scale));
        var col = palette[ci % palette.length];
        html += '<rect x="' + rx + '" y="4" width="' + rw + '" height="30" fill="' + col + '" stroke="#ffffff" stroke-width="1.5"/>';
        if (rw >= 36) html += '<text x="' + (rx + rw / 2) + '" y="22" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">' + disp(c.len) + '</text>';
      });
      if (bar.remaining * scale >= 34) {
        var wx = 6 + (bar.used * scale) + ((bar.remaining * scale) / 2);
        html += '<text x="' + wx + '" y="22" font-size="9.5" font-weight="bold" fill="' + (isUsable ? '#92400e' : '#64748b') + '" text-anchor="middle">' + disp(bar.remaining) + '</text>';
      }
      html += '</svg></div>';
    });
    html += '</div>';
  });

  var totalUtil = grandStockLen > 0 ? ((grandUsedLen / grandStockLen) * 100).toFixed(1) : '0.0';
  var totalWaste = (100 - parseFloat(totalUtil)).toFixed(1);

  var stockBanner = '';
  if (grandStockReused > 0) {
    stockBanner = '<div style="background:#dcfce7; border:1.5px solid #16a34a; border-radius:8px; padding:8px; margin-bottom:9px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">' +
      '<div style="font-size:0.74rem; font-weight:800; color:#166534;"><i class="fa-solid fa-recycle"></i> WORKSHOP STOCK AUTO-USED: ' + grandStockReused + ' Piece(s) from your Workshop Stock!</div>' +
      '<button type="button" onclick="confirmDeductUsedWorkshopStock()" style="background:#16a34a; color:#fff; border:none; border-radius:6px; padding:5px 9px; font-size:0.69rem; font-weight:800; cursor:pointer;">Confirm &amp; Deduct Stock</button>' +
      '</div>';
  }

  html = stockBanner +
         '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-bottom:10px; text-align:center;">' +
         '<div style="background:#f0fdfa; border:1px solid #99f6e4; border-radius:8px; padding:6px;"><div style="font-size:0.63rem; color:#0f766e; font-weight:700;">NEW BARS TO BUY</div><div style="font-size:0.95rem; font-weight:900; color:#0f172a;">' + grandNewBars + ' (' + stockFt + ' Ft)</div></div>' +
         '<div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:6px;"><div style="font-size:0.63rem; color:#15803d; font-weight:700;">USABLE OFFCUTS</div><div style="font-size:0.95rem; font-weight:900; color:#166534;">' + grandUsableOffcuts + ' pc (≥12")</div></div>' +
         '<div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:6px;"><div style="font-size:0.63rem; color:#b45309; font-weight:700;">USED / WASTE</div><div style="font-size:0.95rem; font-weight:900; color:#b45309;">' + totalUtil + '% / ' + totalWaste + '%</div></div>' +
         '</div>' + html;

  textOut += "\n----------------------------------------\n";
  var mixCounts = {};
  Object.keys(groups).forEach(function(pn) {
    var pk = pack1DBarsWithWorkshopStock(groups[pn], stockLenIn, kerfIn, pn, useStock);
    pk.newBars.forEach(function(b) { var f = b.stockFt || 12; mixCounts[f] = (mixCounts[f] || 0) + 1; });
  });
  var mixSummaryStr = Object.keys(mixCounts).sort(function(a,b){return a-b;}).map(function(f){ return mixCounts[f] + " × " + f + " Ft"; }).join("  +  ") || "0 Bars";
  textOut += "• BUY BREAKDOWN: " + mixSummaryStr + "  (Total: " + grandNewBars + " New Bars)\n";
  if (grandStockReused > 0) textOut += "• REUSED FROM WORKSHOP STOCK: " + grandStockReused + " Remnant Piece(s)\n";
  textOut += "• USABLE OFFCUTS (≥12\" — Stock Tagged): " + grandUsableOffcuts + " pc(s)  |  SCRAP (<12\"): " + grandScrapCount + " pc(s)\n";
  textOut += "• OVERALL UTILIZATION: " + totalUtil + "%  |  WASTAGE: " + totalWaste + "%\n";

  if (box) { box.style.display = 'block'; box.innerHTML = html; }
  if (outEl) outEl.textContent = textOut;
  if (typeof renderPhaseMaterialBox === 'function') renderPhaseMaterialBox();
}

// ========================================================
// PHASE-WISE MATERIAL ORDER & PENDING BALANCE (STARTS 10%)
// ========================================================
var BC_PHASE_STORAGE_KEY = 'sw_bc_phase_orders_v1';
var bc_selected_phase_pct = 10;

function getBcPhaseState() {
  try {
    var raw = localStorage.getItem(BC_PHASE_STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.phases)) return parsed;
    }
  } catch (e) {}
  return { projectName: '', phases: [] };
}

function saveBcPhaseState(state) {
  try { localStorage.setItem(BC_PHASE_STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

function setBcPhasePct(pct) {
  var v = parseFloat(pct);
  if (isNaN(v) || v < 1) v = 10;
  if (v > 100) v = 100;
  bc_selected_phase_pct = v;
  var inp = document.getElementById('bc_phase_pct_inp');
  if (inp) inp.value = v;
  renderPhaseMaterialBox();
}

function getBcReceivedMap(phases) {
  var map = {};
  (phases || []).forEach(function(ph) {
    (ph.items || []).forEach(function(it) {
      map[it.profile] = (map[it.profile] || 0) + (parseInt(it.bars, 10) || 0);
    });
  });
  return map;
}

function computeNextPhaseItems(pct) {
  var st = getBcPhaseState();
  var recMap = getBcReceivedMap(st.phases);
  var out = [];
  (bc_last_plan_summary || []).forEach(function(row) {
    var total = row.totalBars || 0;
    var received = recMap[row.profile] || 0;
    var remaining = Math.max(0, total - received);
    var orderNow = 0;
    if (remaining > 0) {
      if (pct >= 100) {
        orderNow = remaining;
      } else {
        orderNow = Math.ceil((total * pct) / 100);
        if (orderNow < 1) orderNow = 1;
        if (orderNow > remaining) orderNow = remaining;
      }
    }
    out.push({
      profile: row.profile,
      stockFt: row.stockFt,
      totalBars: total,
      received: received,
      remaining: remaining,
      orderNow: orderNow
    });
  });
  return out;
}

function saveCurrentPhaseOrder() {
  if (!bc_last_plan_summary || !bc_last_plan_summary.length) return;
  var inp = document.getElementById('bc_phase_pct_inp');
  var pct = inp ? parseFloat(inp.value) : bc_selected_phase_pct;
  if (isNaN(pct) || pct < 1) pct = 10;
  if (pct > 100) pct = 100;

  var preview = computeNextPhaseItems(pct);
  var activeItems = preview.filter(function(x) { return x.orderNow > 0; });
  if (!activeItems.length) {
    alert("100% material for this project has already been ordered/received!");
    return;
  }

  var st = getBcPhaseState();
  var projInp = document.getElementById('bc_phase_proj_name');
  if (projInp && projInp.value.trim()) st.projectName = projInp.value.trim();

  var phaseNum = st.phases.length + 1;
  var totalNow = activeItems.reduce(function(s, x) { return s + x.orderNow; }, 0);
  var todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  st.phases.push({
    phaseNo: phaseNum,
    pct: pct,
    date: todayStr,
    totalBars: totalNow,
    items: activeItems.map(function(x) {
      return { profile: x.profile, stockFt: x.stockFt, bars: x.orderNow };
    })
  });
  saveBcPhaseState(st);
  renderPhaseMaterialBox();
}

function resetBcPhaseOrders() {
  if (!confirm("Reset all saved Phase Orders for a new building project?")) return;
  saveBcPhaseState({ projectName: '', phases: [] });
  bc_selected_phase_pct = 10;
  renderPhaseMaterialBox();
}

function exportBcPhasePdf(phaseIdx) {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert("PDF engine is loading. Please wait 2 seconds and try again.");
    return;
  }
  var st = getBcPhaseState();
  var projName = (document.getElementById('bc_phase_proj_name')?.value || st.projectName || 'Building Project').trim();
  var safeTxt = function(s) {
    if (typeof toEnglishPdfSafe === 'function') return toEnglishPdfSafe(String(s || ''));
    return String(s || '').replace(/[^\x20-\x7E]/g, '').trim() || 'Project';
  };
  var prof = (typeof getProfileData === 'function') ? getProfileData() : {};
  var shopName = safeTxt(prof.shopName || 'SMART WORKER ALUMINIUM');
  var shopPhone = safeTxt(prof.phone || '');

  var titleLabel = '';
  var dateLabel = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  var rows = [];
  var sumTotal = 0, sumOrderNow = 0, sumRecAfter = 0, sumRemAfter = 0;

  if (typeof phaseIdx === 'number' && st.phases[phaseIdx]) {
    var ph = st.phases[phaseIdx];
    titleLabel = "PHASE " + ph.phaseNo + " MATERIAL ORDER (" + ph.pct + "%)";
    dateLabel = ph.date || dateLabel;
    var recUpTo = {};
    for (var i = 0; i <= phaseIdx; i++) {
      (st.phases[i].items || []).forEach(function(it) {
        recUpTo[it.profile] = (recUpTo[it.profile] || 0) + (parseInt(it.bars, 10) || 0);
      });
    }
    var phMap = {};
    (ph.items || []).forEach(function(it) { phMap[it.profile] = it.bars; });
    (bc_last_plan_summary || []).forEach(function(r, idx) {
      var ord = phMap[r.profile] || 0;
      var recA = recUpTo[r.profile] || 0;
      var remA = Math.max(0, r.totalBars - recA);
      sumTotal += r.totalBars; sumOrderNow += ord; sumRecAfter += recA; sumRemAfter += remA;
      rows.push([idx + 1, safeTxt(r.profile), r.stockFt + " Ft", r.totalBars, ord, recA, remA]);
    });
  } else {
    var pct = parseFloat(document.getElementById('bc_phase_pct_inp')?.value || bc_selected_phase_pct) || 10;
    var nextNo = st.phases.length + 1;
    titleLabel = "PHASE " + nextNo + " ORDER PREVIEW (" + pct + "%)";
    var prevItems = computeNextPhaseItems(pct);
    prevItems.forEach(function(r, idx) {
      var recA = r.received + r.orderNow;
      var remA = Math.max(0, r.totalBars - recA);
      sumTotal += r.totalBars; sumOrderNow += r.orderNow; sumRecAfter += recA; sumRemAfter += remA;
      rows.push([idx + 1, safeTxt(r.profile), r.stockFt + " Ft", r.totalBars, r.orderNow, recA, remA]);
    });
  }

  rows.push(["", "TOTAL BARS", "", sumTotal, sumOrderNow, sumRecAfter, sumRemAfter]);

  var doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont(undefined, 'bold');
  doc.text(shopName.toUpperCase(), 14, 12);
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(titleLabel + "  |  Date: " + dateLabel, 14, 19);
  if (shopPhone) doc.text("Contact: " + shopPhone, 14, 24);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.setFont(undefined, 'bold');
  var pCode = (st && st.orderCode) ? st.orderCode : "PO-101";
  var _actP = (typeof window.getActiveProjectRecord === "function") ? window.getActiveProjectRecord() : null;
  var _partyStr = (_actP && _actP.name) ? ("Party: " + safeTxt(_actP.name) + (_actP.site ? (" | Site: " + safeTxt(_actP.site)) : "")) : ("Project: " + safeTxt(projName));
  doc.text("Order Code: " + pCode + "   |   " + _partyStr, 14, 36);

  doc.autoTable({
    startY: 41,
    head: [["#", "Aluminium Section", "Bar Len", "Total Needed", "Order Now", "Total Received", "Pending Left"]],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [29, 78, 216], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 3 },
    didParseCell: function(data) {
      if (data.row.index === rows.length - 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [239, 246, 255];
      }
    }
  });

  var fname = "SmartWorker_Phase_Order_" + Date.now() + ".pdf";
  doc.save(fname);
}

function renderPhaseMaterialBox() {
  var box = document.getElementById('bc_phase_order_box');
  if (!box) return;
  if (!bc_last_plan_summary || !bc_last_plan_summary.length) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }

  var st = getBcPhaseState();
  var pct = bc_selected_phase_pct || 10;
  var preview = computeNextPhaseItems(pct);

  var grandTotal = preview.reduce(function(s, x) { return s + x.totalBars; }, 0);
  var grandRec = preview.reduce(function(s, x) { return s + x.received; }, 0);
  var grandRem = preview.reduce(function(s, x) { return s + x.remaining; }, 0);
  var grandNow = preview.reduce(function(s, x) { return s + x.orderNow; }, 0);
  var donePct = grandTotal > 0 ? Math.min(100, Math.round((grandRec / grandTotal) * 100)) : 0;
  var nextPhaseNo = st.phases.length + 1;

  var chipPcts = [10, 20, 25, 30, 50, 100];
  var chipsHtml = chipPcts.map(function(p) {
    var active = (Math.round(pct) === p);
    var bg = active ? '#1d4ed8' : '#eff6ff';
    var col = active ? '#ffffff' : '#1e40af';
    var lbl = (p === 100) ? '100% বাকি' : (p + '%');
    return '<button type="button" onclick="setBcPhasePct(' + p + ')" style="background:' + bg + '; color:' + col + '; border:1px solid #93c5fd; border-radius:6px; padding:5px 8px; font-size:0.7rem; font-weight:800; cursor:pointer;">' + lbl + '</button>';
  }).join('');

  var rowsHtml = preview.map(function(x) {
    var remColor = x.remaining > 0 ? '#b45309' : '#15803d';
    return '<tr style="border-bottom:1px solid #e2e8f0;">' +
      '<td style="padding:5px 4px; font-weight:700; color:#0f172a; font-size:0.7rem;">' + x.profile + '</td>' +
      '<td style="padding:5px 3px; text-align:center; font-weight:700; font-size:0.72rem;">' + x.totalBars + '</td>' +
      '<td style="padding:5px 3px; text-align:center; font-weight:800; color:#15803d; font-size:0.72rem;">' + x.received + '</td>' +
      '<td style="padding:5px 3px; text-align:center; font-weight:800; color:#1d4ed8; background:#eff6ff; font-size:0.74rem;">+' + x.orderNow + '</td>' +
      '<td style="padding:5px 3px; text-align:center; font-weight:800; color:' + remColor + '; font-size:0.72rem;">' + Math.max(0, x.remaining - x.orderNow) + '</td>' +
    '</tr>';
  }).join('');

  var histHtml = '';
  if (st.phases.length > 0) {
    histHtml = '<div style="margin-top:9px; border-top:1px dashed #93c5fd; padding-top:7px;">' +
      '<div style="font-size:0.7rem; font-weight:800; color:#1e3a8a; margin-bottom:5px;">সেভ করা ধাপসমূহ (SAVED PHASES):</div>' +
      st.phases.map(function(ph, idx) {
        return '<div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:5px 8px; margin-bottom:4px; font-size:0.7rem;">' +
          '<span><b>ধাপ ' + ph.phaseNo + ' (' + ph.pct + '%)</b> • ' + ph.totalBars + ' বার <span style="color:#64748b;">(' + ph.date + ')</span></span>' +
          '<button type="button" onclick="exportBcPhasePdf(' + idx + ')" style="background:#be123c; color:#fff; border:none; border-radius:5px; padding:3px 7px; font-size:0.65rem; font-weight:800; cursor:pointer;">PDF</button>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  var safeProjVal = (st.projectName || '').replace(/"/g, '&quot;');

  box.innerHTML =
    '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px; flex-wrap:wrap;">' +
      '<span style="font-size:0.8rem; font-weight:800; color:#1e3a8a;"><i class="fa-solid fa-layer-group"></i> ধাপে ধাপে মাল আনা (PHASE ORDER)</span>' +
      '<span style="font-size:0.68rem; font-weight:800; background:#dbeafe; color:#1e40af; padding:2px 7px; border-radius:99px;">' + donePct + '% এসেছে (' + grandRec + '/' + grandTotal + ' বার)</span>' +
    '</div>' +
    '<div style="width:100%; height:7px; background:#e2e8f0; border-radius:99px; overflow:hidden; margin-bottom:8px;">' +
      '<div style="width:' + donePct + '%; height:100%; background:#16a34a; transition:width 0.25s;"></div>' +
    '</div>' +
    '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin-bottom:8px; text-align:center;">' +
      '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#475569; font-weight:700;">মোট দরকার</div><div style="font-size:0.85rem; font-weight:900; color:#0f172a;">' + grandTotal + ' বার</div></div>' +
      '<div style="background:#f0fdf4; border:1px solid #86efac; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#166534; font-weight:700;">এসেছে</div><div style="font-size:0.85rem; font-weight:900; color:#15803d;">' + grandRec + ' বার</div></div>' +
      '<div style="background:#fffbeb; border:1px solid #fcd34d; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#92400e; font-weight:700;">বাকি আছে</div><div style="font-size:0.85rem; font-weight:900; color:#b45309;">' + grandRem + ' বার</div></div>' +
    '</div>' +
    '<input type="text" id="bc_phase_proj_name" value="' + safeProjVal + '" placeholder="প্রজেক্টের নাম (যেমন: বড় বিল্ডিং কাজ)" style="width:100%; box-sizing:border-box; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:0.75rem; margin-bottom:7px;">' +
    '<div style="font-size:0.7rem; font-weight:800; color:#1e40af; margin-bottom:5px;">ধাপ ' + nextPhaseNo + '-এ কত % মাল আনবেন? (10% থেকে শুরু):</div>' +
    '<div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center; margin-bottom:8px;">' +
      chipsHtml +
      '<input type="number" id="bc_phase_pct_inp" min="1" max="100" value="' + pct + '" onchange="setBcPhasePct(this.value)" style="width:54px; padding:4px 6px; border:1.5px solid #1d4ed8; border-radius:6px; font-size:0.74rem; font-weight:800; text-align:center;">' +
      '<span style="font-size:0.72rem; font-weight:800; color:#1e40af;">%</span>' +
    '</div>' +
    '<div style="overflow-x:auto; margin-bottom:8px;">' +
      '<table style="width:100%; border-collapse:collapse; font-size:0.7rem;">' +
        '<thead><tr style="background:#1e3a8a; color:#fff;">' +
          '<th style="padding:5px 4px; text-align:left;">সেকশন</th>' +
          '<th style="padding:5px 3px;">মোট</th>' +
          '<th style="padding:5px 3px;">এসেছে</th>' +
          '<th style="padding:5px 3px; background:#2563eb;">ধাপ ' + nextPhaseNo + '</th>' +
          '<th style="padding:5px 3px;">বাকি থাকবে</th>' +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +
    '</div>' +
    '<div style="display:grid; grid-template-columns: 1.2fr 1fr 0.7fr; gap:5px;">' +
      '<button type="button" onclick="saveCurrentPhaseOrder()" style="background:#15803d; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;">+ ধাপ ' + nextPhaseNo + ' সেভ (' + grandNow + ' বার)</button>' +
      '<button type="button" onclick="exportBcPhasePdf()" style="background:#be123c; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-file-pdf"></i> Phase PDF</button>' +
      '<button type="button" onclick="resetBcPhaseOrders()" style="background:#64748b; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;">রিসেট</button>' +
    '</div>' +
    histHtml;

  box.style.display = 'block';
}

function exportRemnantQrStickersPdf() {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  var stock = loadWorkshopRemnants().filter(function(r) { return r.qty > 0 && r.len_in >= BC_MIN_USABLE_IN; });
  var sourceList = stock.length > 0 ? stock : bc_last_plan_offcuts.filter(function(o) { return o.len_in >= BC_MIN_USABLE_IN; }).map(function(o, i) {
    return { id: o.remId || ('#' + (101 + i)), profile: o.profile, len_in: o.len_in, qty: o.qty, date: new Date().toLocaleDateString('en-GB') };
  });

  if (!sourceList.length) {
    alert("No usable offcuts (≥ 12\" / 1 Foot) found! Pieces below 12\" are Scrap.");
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) { alert("PDF library is loading, please try again."); return; }

  var isMm = document.getElementById('bc_unit') && document.getElementById('bc_unit').value.indexOf('Millimeter') !== -1;
  var disp = function(v) { return isMm ? toMmStr(v) : toFractionInch(v); };

  var doc = new jsPDF('p', 'mm', 'a4');
  drawDocHeaderWithLogo(doc, "WORKSHOP PIPE NUMBER TAG STICKERS (≥12\" ONLY)", "Slim Pipe Labels — Print, Cut & Stick on Leftover Pipes", [15, 118, 110]);

  // 3 cols x 10 rows = 30 slim pipe stickers per A4 page (60mm x 22mm each!)
  var cols = 3, cardW = 59, cardH = 22, gapX = 3.5, gapY = 3;
  var startX = 14, startY = 34;
  var col = 0, row = 0;

  sourceList.forEach(function(item) {
    var x = startX + col * (cardW + gapX);
    var y = startY + row * (cardH + gapY);
    if (y + cardH > 286) {
      doc.addPage('a4', 'p');
      startY = 14; row = 0; col = 0;
      x = startX; y = startY;
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, y, cardW, cardH, 1.8, 1.8, 'FD');

    // Bold Left Number Tag Box (#101)
    doc.setFillColor(15, 118, 110);
    doc.roundedRect(x, y, 19, cardH, 1.8, 1.8, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(String(item.id), x + 9.5, y + 11, { align: "center" });
    doc.setFontSize(6.5);
    doc.setTextColor(204, 251, 241);
    doc.text("QTY: " + item.qty, x + 9.5, y + 17.5, { align: "center" });

    // Right Side: Huge Length + Profile Name
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    doc.text(disp(item.len_in), x + 22, y + 9.5);

    doc.setFontSize(6.8);
    doc.setTextColor(51, 65, 85);
    var pLines = doc.splitTextToSize(item.profile, 35);
    doc.text(pLines.slice(0, 2), x + 22, y + 14.8);

    col++;
    if (col >= cols) { col = 0; row++; }
  });

  doc.save("Pipe_Number_Tag_Stickers_" + Date.now() + ".pdf");
}

function exportBarCuttingPdf() {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  if (!bc_items_list.length) {
    alert("Please add cut lengths or import from a calculator first!");
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) { alert("PDF library is loading, please try again."); return; }

  var rawStockVal = document.getElementById('bc_stock_len')?.value || 'AUTO_MIX';
  var isAutoMix = (rawStockVal === 'AUTO_MIX');
  var stockLenIn = isAutoMix ? 'AUTO_MIX' : (parseFloat(rawStockVal) || 144.0);
  var stockFt = isAutoMix ? 'AUTO MIX (12/15/16)' : Math.round(stockLenIn / 12);
  var kerfIn = parseFloat(document.getElementById('bc_kerf')?.value);
  if (isNaN(kerfIn)) kerfIn = 0.125;
  var isMm = document.getElementById('bc_unit') && document.getElementById('bc_unit').value.indexOf('Millimeter') !== -1;
  var useStock = document.getElementById('bc_use_stock_chk') ? document.getElementById('bc_use_stock_chk').checked : true;
  var disp = function(v) { return isMm ? toMmStr(v) : toFractionInch(v); };

  var doc = new jsPDF('l', 'mm', 'a4');
  drawDocHeaderWithLogo(doc, stockFt + " FT ALUMINIUM BAR / PIPE CUTTING DRAWING", "Compact Plan • Workshop Stock Reused First", [15, 118, 110]);

  var groups = groupBarItemsByProfile(bc_items_list);
  var y = 34;
  var startX = 42;
  var barDrawW = 208;
  var colors = [[2,132,199], [15,118,110], [124,58,237], [37,99,235], [8,145,178]];
  var grandNewBars = 0, grandStockReused = 0;

  Object.keys(groups).forEach(function(pName) {
    var packed = pack1DBarsWithWorkshopStock(groups[pName], stockLenIn, kerfIn, pName, useStock);
    var groupedStock = groupIdenticalBars(packed.stockUsedBars);
    var groupedNew = groupIdenticalBars(packed.newBars);
    grandStockReused += packed.stockUsedBars.length;
    grandNewBars += packed.newBars.length;

    if (y > 174) { doc.addPage('a4', 'l'); y = 16; }
    doc.setFillColor(240, 253, 250);
    doc.setDrawColor(15, 118, 110);
    doc.roundedRect(14, y, 269, 7, 1.5, 1.5, 'FD');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    doc.setTextColor(15, 118, 110);
    var hdrTxt = pName.toUpperCase() + "  —  BUY " + packed.newBars.length + " NEW BAR(S) OF " + stockFt + " FT" + (packed.stockUsedBars.length > 0 ? ("  +  REUSE " + packed.stockUsedBars.length + " FROM WORKSHOP STOCK") : "");
    doc.text(hdrTxt, 17, y + 4.9);
    y += 9.5;

    groupedStock.forEach(function(gEntry) {
      var bar = gEntry.bar, qty = gEntry.qty;
      if (y > 186) { doc.addPage('a4', 'l'); y = 16; }
      doc.setFillColor(22, 163, 74);
      doc.roundedRect(14, y, 25.5, 9, 1.5, 1.5, 'F');
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.1); doc.setTextColor(255, 255, 255);
      doc.text("STK x" + qty + " " + bar.remId, 26.75, y + 5.7, { align: "center" });

      var sc = barDrawW / bar.stockLen;
      doc.setFillColor(220, 252, 231); doc.setDrawColor(22, 101, 52); doc.setLineWidth(0.35);
      doc.rect(startX, y, barDrawW, 9, 'FD');
      bar.cuts.forEach(function(c) {
        var rx = startX + (c.offset * sc), rw = Math.max(2, Math.min(startX + barDrawW - rx, c.len * sc));
        doc.setFillColor(21, 128, 61); doc.setDrawColor(255, 255, 255);
        doc.rect(rx, y, rw, 9, 'FD');
        if (rw >= 13) { doc.setFontSize(7.1); doc.setTextColor(255, 255, 255); doc.text(disp(c.len), rx + rw / 2, y + 5.8, { align: "center" }); }
      });
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(22, 101, 52);
      doc.text((bar.remaining >= BC_MIN_USABLE_IN ? "Usable: " : "Scrap: ") + disp(bar.remaining), startX + barDrawW + 3, y + 5.8);
      y += 11.5;
    });

    var scale = barDrawW / 192;
    groupedNew.forEach(function(gEntry) {
      var bar = gEntry.bar, qty = gEntry.qty;
      if (y > 186) { doc.addPage('a4', 'l'); y = 16; }
      doc.setFillColor(qty > 1 ? 15 : 71, qty > 1 ? 118 : 85, qty > 1 ? 110 : 105);
      doc.roundedRect(14, y, 25.5, 9, 1.5, 1.5, 'F');
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.6); doc.setTextColor(255, 255, 255);
      var bFt = bar.stockFt || 12; var bScale = barDrawW / (bar.stockLen || 144); scale = bScale; doc.text((qty > 1 ? ("x" + qty) : "1") + " (" + bFt + "')", 26.75, y + 5.8, { align: "center" });

      var isUsable = (bar.remaining >= BC_MIN_USABLE_IN);
      doc.setFillColor(isUsable ? 254 : 226, isUsable ? 243 : 232, isUsable ? 199 : 240);
      doc.setDrawColor(15, 23, 42); doc.setLineWidth(0.35);
      doc.rect(startX, y, barDrawW, 9, 'FD');
      bar.cuts.forEach(function(c, ci) {
        var rx = startX + (c.offset * scale), rw = Math.max(2, Math.min(startX + barDrawW - rx, c.len * scale));
        var col = colors[ci % colors.length];
        doc.setFillColor(col[0], col[1], col[2]); doc.setDrawColor(255, 255, 255);
        doc.rect(rx, y, rw, 9, 'FD');
        if (rw >= 13) { doc.setFontSize(7.2); doc.setTextColor(255, 255, 255); doc.text(disp(c.len), rx + rw / 2, y + 5.8, { align: "center" }); }
      });
      doc.setFont("helvetica", "bold"); doc.setFontSize(7.2); doc.setTextColor(isUsable ? 180 : 100, isUsable ? 83 : 116, isUsable ? 9 : 139);
      doc.text((isUsable ? "Usable: " : "Scrap: ") + disp(bar.remaining), startX + barDrawW + 3, y + 5.8);
      y += 11.5;
    });
    y += 3;
  });

  if (y > 188) { doc.addPage('a4', 'l'); y = 16; }
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(14, y, 269, 8.5, 1.5, 1.5, 'F');
  doc.setFont("helvetica", "bold"); doc.setFontSize(8.6); doc.setTextColor(254, 240, 138);
  doc.text("GRAND TOTAL TO BUY: " + grandNewBars + " NEW BAR(S) (" + stockFt + " FT)" + (grandStockReused > 0 ? ("  |  REUSED FROM WORKSHOP STOCK: " + grandStockReused + " PC(S)") : ""), 18, y + 5.7);

  doc.save("Alu_Bar_Cutting_" + stockFt + "ft_" + Date.now() + ".pdf");
}




// =========================================================================
// v104: CUSTOM GLASS TYPES (SETTINGS) + GLASS SHOP STOCK + #G101 REMNANTS
// =========================================================================
var SW_CUSTOM_GLASS_KEY = 'sw_custom_glass_types_v1';
var SW_GLASS_SHOP_STOCK_KEY = 'sw_glass_shop_stock_v1';
var SW_GLASS_REMNANT_KEY = 'sw_glass_remnants_v1';
var gc_last_plan_offcuts = [];

function loadCustomGlassTypes() {
  try {
    var raw = localStorage.getItem(SW_CUSTOM_GLASS_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function syncCustomGlassDropdowns() {
  var customList = loadCustomGlassTypes();
  var selectIds = ['dm_g_type', 'sl_g_type', 'cc_g_type', 'dr_g_type', 'pt_g_type', 'gc_g_type', 'gc_shop_stock_type'];
  selectIds.forEach(function(sid) {
    var sel = document.getElementById(sid);
    if (!sel) return;
    // Remove previously injected custom options
    Array.from(sel.options).forEach(function(opt) {
      if (opt.getAttribute && opt.getAttribute('data-custom-glass') === '1') opt.remove();
    });
    customList.forEach(function(name) {
      var o = document.createElement('option');
      o.value = name;
      o.textContent = name + ' (Custom)';
      o.setAttribute('data-custom-glass', '1');
      sel.appendChild(o);
    });
  });
  renderCustomGlassSettingsList();
  if (typeof applyLanguageTranslations === 'function' && typeof currentAppLang !== 'undefined' && currentAppLang !== 'en') applyLanguageTranslations(currentAppLang);
}

function renderCustomGlassSettingsList() {
  var box = document.getElementById('custom_glass_types_list');
  if (!box) return;
  var list = loadCustomGlassTypes();
  if (!list.length) {
    box.innerHTML = '<span style="font-size:0.71rem; color:#94a3b8;">No custom glass added yet.</span>';
    return;
  }
  box.innerHTML = list.map(function(name, idx) {
    return '<span style="display:inline-flex; align-items:center; gap:5px; background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; border-radius:99px; padding:3px 9px; font-size:0.72rem; font-weight:800;">' +
      escapeHtml(name) + ' <button type="button" onclick="deleteCustomGlassType(' + idx + ')" style="background:none; border:none; color:#dc2626; font-weight:900; cursor:pointer; padding:0;">✕</button></span>';
  }).join('');
}

function addCustomGlassType() {
  var inp = document.getElementById('custom_glass_name_inp');
  var name = (inp ? inp.value : '').trim();
  if (!name) { alert("Please enter a custom glass name (e.g. 5mm Fluted)."); return; }
  var list = loadCustomGlassTypes();
  if (list.some(function(x) { return x.toLowerCase() === name.toLowerCase(); })) {
    alert("This glass name already exists!");
    return;
  }
  list.push(name);
  try { localStorage.setItem(SW_CUSTOM_GLASS_KEY, JSON.stringify(list)); } catch (e) {}
  if (inp) inp.value = '';
  syncCustomGlassDropdowns();
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('CustomGlass', [new Date().toLocaleDateString('en-GB'), name]);
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud(currentCloudUser ? currentCloudUser.uid : null);
}

function deleteCustomGlassType(idx) {
  var list = loadCustomGlassTypes();
  list.splice(idx, 1);
  try { localStorage.setItem(SW_CUSTOM_GLASS_KEY, JSON.stringify(list)); } catch (e) {}
  syncCustomGlassDropdowns();
}

// --- v104: COMPLETE GLASS STOCK MANAGEMENT (LOCAL NAMES + RATE + STOCK IN + AUTO-MINUS + BILL PDF) ---
var SW_GLASS_INWARD_LOG_KEY = 'sw_glass_inward_log_v1';
var gc_last_needed_sheets = {};

function loadGlassShopStock() {
  try {
    var raw = localStorage.getItem(SW_GLASS_SHOP_STOCK_KEY);
    var obj = raw ? JSON.parse(raw) : {};
    // Normalize legacy numeric entries into rich objects { qty, rate, sheetSqFt }
    Object.keys(obj).forEach(function(k) {
      if (typeof obj[k] === 'number') obj[k] = { qty: obj[k], rate: 55, sheetSqFt: 32 };
    });
    return obj;
  } catch (e) { return {}; }
}

function saveGlassShopStockObj(obj) {
  try { localStorage.setItem(SW_GLASS_SHOP_STOCK_KEY, JSON.stringify(obj || {})); } catch (e) {}
}

function addIncomingGlassStock() {
  var nameInp = document.getElementById('gc_stock_name_inp');
  var rateInp = document.getElementById('gc_stock_rate_inp');
  var qtyInp = document.getElementById('gc_stock_add_qty');
  var name = (nameInp ? nameInp.value : '').trim();
  var rate = parseFloat(rateInp ? rateInp.value : 55) || 0;
  var addQty = parseInt(qtyInp ? qtyInp.value : 0, 10) || 0;
  if (!name) { alert("Please enter Glass Name (e.g. 5mm Ghosa Kach, 5mm Clear)."); return; }
  if (addQty <= 0) { alert("Please enter valid incoming sheet quantity (+Sheets)."); return; }

  var stockDim = (typeof getSelectedGlassStockSheetDims === 'function') ? getSelectedGlassStockSheetDims() : { sL: 96, sW: 48 };
  var sheetSqFt = (stockDim.sL * stockDim.sW) / 144.0;
  var stock = loadGlassShopStock();

  // Case-insensitive match existing glass name
  var matchKey = Object.keys(stock).find(function(k) { return k.toLowerCase() === name.toLowerCase(); }) || name;
  if (!stock[matchKey]) stock[matchKey] = { qty: 0, rate: rate, sheetSqFt: sheetSqFt };
  stock[matchKey].qty += addQty;
  if (rate > 0) stock[matchKey].rate = rate;
  stock[matchKey].sheetSqFt = sheetSqFt;
  saveGlassShopStockObj(stock);

  // Also register this local glass name into Custom Glass Types so it appears in all calculators!
  var customList = loadCustomGlassTypes();
  if (!customList.some(function(x) { return x.toLowerCase() === matchKey.toLowerCase(); })) {
    customList.push(matchKey);
    try { localStorage.setItem(SW_CUSTOM_GLASS_KEY, JSON.stringify(customList)); } catch (e) {}
    syncCustomGlassDropdowns();
  }

  // Record Stock Inward entry for Purchase Bill
  try {
    var logs = JSON.parse(localStorage.getItem(SW_GLASS_INWARD_LOG_KEY) || '[]');
    logs.unshift({
      date: new Date().toLocaleDateString('en-GB'),
      name: matchKey,
      addedQty: addQty,
      sheetSqFt: sheetSqFt,
      rate: stock[matchKey].rate,
      amount: Math.round(addQty * sheetSqFt * stock[matchKey].rate)
    });
    localStorage.setItem(SW_GLASS_INWARD_LOG_KEY, JSON.stringify(logs.slice(0, 60)));
  } catch (e) {}

  if (nameInp) nameInp.value = '';
  renderGlassShopStockUI(gc_last_needed_sheets);
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('GlassStock', [new Date().toLocaleDateString('en-GB'), 'STOCK_IN', matchKey, addQty, stock[matchKey].qty, stock[matchKey].rate]);
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud(currentCloudUser ? currentCloudUser.uid : null);
  alert("✅ Added +" + addQty + " Sheet(s) of '" + matchKey + "'! Total in Stock: " + stock[matchKey].qty + " Sheet(s).");
}

function adjustGlassStockQty(name, delta) {
  var stock = loadGlassShopStock();
  if (!stock[name]) return;
  stock[name].qty = Math.max(0, (stock[name].qty || 0) + delta);
  saveGlassShopStockObj(stock);
  renderGlassShopStockUI(gc_last_needed_sheets);
}

function deleteGlassStockEntry(name) {
  if (!confirm("Remove '" + name + "' from Glass Stock?")) return;
  var stock = loadGlassShopStock();
  delete stock[name];
  saveGlassShopStockObj(stock);
  renderGlassShopStockUI(gc_last_needed_sheets);
}

function confirmGlassCutAndDeductStock() {
  var keys = Object.keys(gc_last_needed_sheets || {});
  if (!keys.length && (!gc_items_list || !gc_items_list.length)) {
    alert("Please add glass cutting sizes first before confirming cut!");
    return;
  }
  var stock = loadGlassShopStock();
  var deductedSummary = [];
  keys.forEach(function(gName) {
    var need = gc_last_needed_sheets[gName] || 0;
    if (need <= 0) return;
    var matchKey = Object.keys(stock).find(function(k) {
      return k.toLowerCase() === gName.toLowerCase() || k.toLowerCase().includes(gName.toLowerCase()) || gName.toLowerCase().includes(k.toLowerCase());
    });
    if (matchKey) {
      var prev = stock[matchKey].qty || 0;
      stock[matchKey].qty = Math.max(0, prev - need);
      deductedSummary.push(matchKey + ": -" + need + " Sheet(s) (Left: " + stock[matchKey].qty + ")");
    }
  });
  saveGlassShopStockObj(stock);

  // Also auto-save usable offcuts (>= 12" x 12") if any
  var savedOff = 0;
  if (gc_last_plan_offcuts && gc_last_plan_offcuts.length) {
    savedOff = saveUsableGlassOffcuts(true);
  }
  renderGlassShopStockUI(gc_last_needed_sheets);
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('GlassStock', [new Date().toLocaleDateString('en-GB'), 'CUT_DEDUCT', deductedSummary.join('; '), 0, 0, 0]);
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud(currentCloudUser ? currentCloudUser.uid : null);
  alert(
    "✂️ Cut Confirmed!\n" +
    (deductedSummary.length ? ("Auto-Deducted from Stock:\n• " + deductedSummary.join("\n• ")) : "No matching full-sheet stock entry found (add Glass Name in Stock Management to auto-deduct).") +
    (savedOff > 0 ? ("\n\n✅ Also saved " + savedOff + " usable offcut(s) (≥12\") with Number Tags!") : "")
  );
}

function renderGlassShopStockUI(neededSheetsByType) {
  var box = document.getElementById('gc_shop_stock_list');
  if (!box) return;
  var stock = loadGlassShopStock();
  var keys = Object.keys(stock);
  if (!keys.length) {
    box.innerHTML = 'No glass stock added yet. Enter Glass Name (e.g. <b>5mm Ghosa Kach</b>), Rate &amp; +Sheets above!';
    return;
  }
  var grandVal = 0;
  var html = '';
  keys.forEach(function(k) {
    var rec = stock[k];
    var have = rec.qty || 0;
    var rate = rec.rate || 0;
    var sq = have * (rec.sheetSqFt || 32);
    var val = Math.round(sq * rate);
    grandVal += val;

    // Match needed sheets case-insensitively
    var need = 0;
    if (neededSheetsByType) {
      Object.keys(neededSheetsByType).forEach(function(nk) {
        if (nk.toLowerCase() === k.toLowerCase() || k.toLowerCase().includes(nk.toLowerCase()) || nk.toLowerCase().includes(k.toLowerCase())) {
          need += neededSheetsByType[nk];
        }
      });
    }
    var buyMore = Math.max(0, need - have);
    var statusBadge = '';
    if (need > 0) {
      statusBadge = buyMore > 0
        ? ('<div style="margin-top:3px;"><span style="background:#fee2e2; color:#b91c1c; padding:2px 6px; border-radius:4px; font-weight:800; font-size:0.66rem;">Job Needs ' + need + ' → BUY ' + buyMore + ' MORE</span></div>')
        : ('<div style="margin-top:3px;"><span style="background:#dcfce7; color:#166534; padding:2px 6px; border-radius:4px; font-weight:800; font-size:0.66rem;">Job Needs ' + need + ' → IN STOCK (Left: ' + (have - need) + ')</span></div>');
    }
    var safeK = k.replace(/'/g, "\\'");
    html += '<div style="display:flex; justify-content:space-between; align-items:center; background:#fff; border:1px solid #bae6fd; border-radius:7px; padding:6px 8px; margin-bottom:5px; gap:6px;">';
    html += '<div><b style="color:#0f172a;">' + escapeHtml(k) + '</b> <span style="color:#0369a1; font-weight:800;">(' + have + ' Sh • ' + sq.toFixed(0) + ' Sq.Ft)</span><div style="font-size:0.66rem; color:#64748b;">Rate: ₹' + rate + '/Sq.Ft  •  Value: <b>₹' + val.toLocaleString('en-IN') + '</b></div>' + statusBadge + '</div>';
    html += '<div style="display:flex; gap:3px; align-items:center;">' +
      '<button type="button" onclick="adjustGlassStockQty(\'' + safeK + '\', -1)" style="background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; border-radius:4px; width:24px; height:24px; font-weight:900; cursor:pointer;">-</button>' +
      '<button type="button" onclick="adjustGlassStockQty(\'' + safeK + '\', 1)" style="background:#e0f2fe; color:#0369a1; border:1px solid #7dd3fc; border-radius:4px; width:24px; height:24px; font-weight:900; cursor:pointer;">+</button>' +
      '<button type="button" onclick="deleteGlassStockEntry(\'' + safeK + '\')" style="background:#fee2e2; color:#dc2626; border:none; border-radius:4px; width:24px; height:24px; font-weight:800; cursor:pointer;">✕</button>' +
      '</div></div>';
  });
  html += '<div style="text-align:right; font-size:0.72rem; font-weight:900; color:#0369a1; padding-top:2px;">Total Stock Value: ₹' + grandVal.toLocaleString('en-IN') + '</div>';
  box.innerHTML = html;
}

function exportGlassStockBillPdf() {
  if (!isAppActivated()) { alert("PRO activation is required."); openScreen('activation', 'PRO UPGRADE & PLANS'); return; }
  var stock = loadGlassShopStock();
  var keys = Object.keys(stock);
  var rems = loadGlassRemnants().filter(function(r) { return r.qty > 0 && r.h_in >= 12 && r.w_in >= 12; });
  if (!keys.length && !rems.length) { alert("No glass stock or offcuts saved yet!"); return; }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) return;

  var doc = new jsPDF('p', 'mm', 'a4');
  var today = new Date().toLocaleDateString('en-GB');
  drawDocHeaderWithLogo(doc, "GLASS STOCK & PURCHASE INVENTORY BILL", "Date: " + today + " • Full Sheets + Usable Offcuts Inventory", [3, 105, 161]);

  var y = 35;
  if (keys.length) {
    var rows = [];
    var grandAmt = 0;
    keys.forEach(function(k, idx) {
      var rec = stock[k];
      var sq = (rec.qty || 0) * (rec.sheetSqFt || 32);
      var amt = Math.round(sq * (rec.rate || 0));
      grandAmt += amt;
      rows.push([idx + 1, k, (rec.qty || 0) + " Sheets", sq.toFixed(1) + " Sq.Ft", "Rs." + (rec.rate || 0), "Rs." + amt.toLocaleString('en-IN')]);
    });
    rows.push(["", "GRAND TOTAL STOCK VALUE", "", "", "", "Rs." + grandAmt.toLocaleString('en-IN')]);

    doc.autoTable({
      startY: y,
      head: [["#", "Glass Name (Local / Type)", "In Stock", "Total Sq.Ft", "Rate/Sq.Ft", "Stock Value"]],
      body: rows,
      theme: 'grid',
      margin: { left: 14, right: 14 },
      headStyles: { fillColor: [3, 105, 161], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8 }
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  if (rems.length) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(9); doc.setTextColor(6, 95, 70);
    doc.text("USABLE GLASS OFFCUTS / CHHAT IN SHOP (≥12\" NUMBER TAGS):", 14, y);
    y += 3;
    doc.autoTable({
      startY: y,
      head: [["Tag #", "Glass Type", "Offcut Size (H x W)", "Qty"]],
      body: rems.map(function(r) { return [r.id, r.spec, toFractionInch(r.h_in) + " x " + toFractionInch(r.w_in), r.qty + " pc"]; }),
      theme: 'grid',
      margin: { left: 14, right: 14 },
      headStyles: { fillColor: [5, 150, 105], textColor: 255, fontSize: 8, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8 }
    });
  }

  doc.save("Glass_Stock_Bill_" + Date.now() + ".pdf");
}

// --- GLASS OFFCUT / CHHAT STOCK (#G101 OR USER CUSTOM NUMBER — NO QR!) ---
function loadGlassRemnants() {
  try {
    var raw = localStorage.getItem(SW_GLASS_REMNANT_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveGlassRemnants(arr) {
  try { localStorage.setItem(SW_GLASS_REMNANT_KEY, JSON.stringify(arr || [])); } catch (e) {}
  renderGlassRemnantStockUI();
}

function nextGlassRemId(list) {
  var maxN = 100;
  (list || []).forEach(function(r) {
    var m = String(r.id || '').match(/#G(\d+)/);
    if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
  });
  return '#G' + (maxN + 1);
}

function renderGlassRemnantStockUI(matchedIds) {
  var box = document.getElementById('gc_remnant_stock_list');
  if (!box) return;
  var q = (document.getElementById('gc_remnant_search')?.value || '').trim().toLowerCase();
  var list = loadGlassRemnants().filter(function(r) {
    if (!(r.qty > 0 && r.h_in >= 12 && r.w_in >= 12)) return false;
    if (!q) return true;
    return String(r.id).toLowerCase().includes(q) || String(r.spec).toLowerCase().includes(q);
  });
  if (!list.length) {
    box.innerHTML = 'No usable glass offcuts (≥12" × 12") saved yet. Pieces below 12" are treated as Scrap.';
    return;
  }
  var h = '';
  list.forEach(function(r, idx) {
    var isHit = matchedIds && matchedIds.indexOf(r.id) !== -1;
    h += '<div style="display:flex; justify-content:space-between; align-items:center; background:' + (isHit ? '#dcfce7' : '#fff') + '; border:1px solid ' + (isHit ? '#16a34a' : '#bbf7d0') + '; border-radius:6px; padding:5px 7px; margin-bottom:4px;">';
    h += '<div><span style="background:#059669; color:#fff; padding:1px 6px; border-radius:4px; font-size:0.66rem; font-weight:800; margin-right:5px;">' + r.id + '</span><b>' + toFractionInch(r.h_in) + ' × ' + toFractionInch(r.w_in) + '</b> (' + escapeHtml(r.spec) + ') • Qty: <b>' + r.qty + '</b>' + (isHit ? ' <b style="color:#15803d;">★ USE THIS CHHAT!</b>' : '') + '</div>';
    h += '<button type="button" onclick="deleteGlassRemnant(' + idx + ')" style="background:#fee2e2; color:#b91c1c; border:none; border-radius:4px; padding:3px 6px; font-size:0.65rem; font-weight:800; cursor:pointer;">✕</button>';
    h += '</div>';
  });
  box.innerHTML = h;
}

function deleteGlassRemnant(idx) {
  var list = loadGlassRemnants();
  list.splice(idx, 1);
  saveGlassRemnants(list);
}

function saveUsableGlassOffcuts(silent) {
  if (!gc_last_plan_offcuts.length) {
    if (!silent) alert("No usable glass offcuts (≥ 12\" × 12\") found in current sheet layout! Smaller pieces are treated as Scrap.");
    return 0;
  }
  var customTagInp = document.getElementById('gc_custom_tag_inp');
  var customTag = (customTagInp ? customTagInp.value : '').trim();
  if (customTag && !customTag.startsWith('#')) customTag = '#' + customTag;

  var list = loadGlassRemnants();
  var added = 0;
  gc_last_plan_offcuts.forEach(function(o, i) {
    if (o.h_in < 12 || o.w_in < 12) return;
    var tagId = customTag ? (i === 0 ? customTag : (customTag + '-' + (i + 1))) : nextGlassRemId(list);
    var ex = !customTag && list.find(function(r) { return r.spec === o.spec && Math.abs(r.h_in - o.h_in) < 0.5 && Math.abs(r.w_in - o.w_in) < 0.5; });
    if (ex) ex.qty += (o.qty || 1);
    else list.push({ id: tagId, spec: o.spec, h_in: o.h_in, w_in: o.w_in, qty: o.qty || 1 });
    added += (o.qty || 1);
  });
  if (customTagInp) customTagInp.value = '';
  saveGlassRemnants(list);
  if (typeof syncToGoogleSheet === 'function') syncToGoogleSheet('GlassOffcuts', [new Date().toLocaleDateString('en-GB'), added + ' pcs saved', list.slice(-3).map(function(x){return x.id+':'+x.spec;}).join(', ')]);
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud(currentCloudUser ? currentCloudUser.uid : null);
  if (!silent) alert("Saved " + added + " usable glass offcut(s) (≥12\" × 12\") with Number Tags!");
  return added;
}

function exportGlassNumberStickersPdf() {
  if (!isAppActivated()) { alert("PRO activation is required."); openScreen('activation', 'PRO UPGRADE & PLANS'); return; }
  var list = loadGlassRemnants().filter(function(r) { return r.qty > 0 && r.h_in >= 12 && r.w_in >= 12; });
  if (!list.length) { alert("No saved usable glass offcuts (≥12\" × 12\") yet!"); return; }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) return;

  var doc = new jsPDF('p', 'mm', 'a4');
  drawDocHeaderWithLogo(doc, "GLASS OFFCUT NUMBER TAG STICKERS (≥12\" ONLY)", "Bold Custom / Auto Number Tags for Glass Offcuts", [2, 132, 199]);
  var cols = 3, cardW = 59, cardH = 22, gapX = 3.5, gapY = 3, startX = 14, startY = 34, col = 0, row = 0;

  list.forEach(function(item) {
    var x = startX + col * (cardW + gapX), y = startY + row * (cardH + gapY);
    if (y + cardH > 286) { doc.addPage('a4', 'p'); startY = 14; row = 0; col = 0; x = startX; y = startY; }
    doc.setFillColor(255, 255, 255); doc.setDrawColor(100, 116, 139); doc.setLineWidth(0.35);
    doc.roundedRect(x, y, cardW, cardH, 1.8, 1.8, 'FD');
    doc.setFillColor(2, 132, 199);
    doc.roundedRect(x, y, 19, cardH, 1.8, 1.8, 'F');
    doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.setTextColor(255, 255, 255);
    doc.text(String(item.id), x + 9.5, y + 11, { align: "center" });
    doc.setFontSize(6.5); doc.setTextColor(224, 242, 254);
    doc.text("QTY: " + item.qty, x + 9.5, y + 17.5, { align: "center" });

    doc.setTextColor(15, 23, 42); doc.setFontSize(10);
    doc.text(toFractionInch(item.h_in) + " x " + toFractionInch(item.w_in), x + 22, y + 9.5);
    doc.setFontSize(6.8); doc.setTextColor(51, 65, 85);
    doc.text(String(item.spec || 'Glass').slice(0, 26), x + 22, y + 15.5);
    col++; if (col >= cols) { col = 0; row++; }
  });
  doc.save("Glass_Number_Tag_Stickers_" + Date.now() + ".pdf");
}

// v104: MULTI-GLASS-TYPE PER-SPEC 4x8 SHEET PACKING + EXACT OFFCUT SPEC + PER-TYPE STOCK AUTO-MINUS
(function() {
  if (typeof recalculateGlassCuttingSheets === 'function') {
    var _origRecalcGlass = recalculateGlassCuttingSheets;
    recalculateGlassCuttingSheets = function() {
      _origRecalcGlass();
      gc_last_plan_offcuts = [];
      gc_last_needed_sheets = {};
      if (!gc_items_list || !gc_items_list.length) {
        renderGlassShopStockUI({});
        renderGlassRemnantStockUI([]);
        return;
      }

      var stockDim = getSelectedGlassStockSheetDims();
      // Group items strictly by Glass Spec so each glass type packs onto its OWN 4'x8' sheets!
      var itemsBySpec = {};
      gc_items_list.forEach(function(it) {
        var sp = (it.spec || '5 mm Clear').trim() || '5 mm Clear';
        if (!itemsBySpec[sp]) itemsBySpec[sp] = [];
        itemsBySpec[sp].push(it);
      });

      var matchedRemIds = [];
      var remList = loadGlassRemnants();
      var specNames = Object.keys(itemsBySpec);
      var breakdownLines = [];

      specNames.forEach(function(spName) {
        var spItems = itemsBySpec[spName];
        var spSheets = packGlassPanelsMinWaste(spItems, stockDim.sL, stockDim.sW);
        gc_last_needed_sheets[spName] = spSheets.length;
        breakdownLines.push("• " + spName + ": " + spSheets.length + " Full Sheet(s) (" + spItems.reduce(function(s,x){return s+(x.qty||1);}, 0) + " Pcs)");

        // Match usable remnants strictly for THIS glass spec!
        spItems.forEach(function(it) {
          remList.forEach(function(r) {
            var sameSpec = !r.spec || r.spec.toLowerCase() === spName.toLowerCase() || r.spec.toLowerCase().includes(spName.toLowerCase()) || spName.toLowerCase().includes(r.spec.toLowerCase());
            if (sameSpec && r.qty > 0 && ((r.h_in >= it.h_in && r.w_in >= it.w_in) || (r.h_in >= it.w_in && r.w_in >= it.h_in))) {
              if (matchedRemIds.indexOf(r.id) === -1) matchedRemIds.push(r.id);
            }
          });
        });

        // Compute exact usable offcuts (>= 12" x 12") tagged with THIS exact glass spec!
        spSheets.forEach(function(sh) {
          var usedL = 0, usedW = 0;
          (sh.rects || []).forEach(function(rc) {
            usedL = Math.max(usedL, (rc.x || 0) + (rc.w || 0));
            usedW = Math.max(usedW, (rc.y || 0) + (rc.h || 0));
          });
          var remL = stockDim.sL - usedL;
          var remW = stockDim.sW - usedW;
          if (remL >= 12 && stockDim.sW >= 12) gc_last_plan_offcuts.push({ spec: spName, h_in: stockDim.sW, w_in: remL, qty: 1 });
          if (remW >= 12 && usedL >= 12) gc_last_plan_offcuts.push({ spec: spName, h_in: remW, w_in: usedL, qty: 1 });
        });
      });

      renderGlassShopStockUI(gc_last_needed_sheets);
      renderGlassRemnantStockUI(matchedRemIds);

      var outEl = document.getElementById('gc_out');
      if (outEl) {
        var prefix = "";
        if (specNames.length > 1) {
          prefix += "=== PER-GLASS-TYPE 4'x8' SHEET BREAKDOWN ===\n" + breakdownLines.join("\n") + "\n\n";
        }
        if (matchedRemIds.length > 0) {
          prefix += "★ MATCHING CHHAT / OFFCUT TAGS IN SHOP: " + matchedRemIds.join(", ") + " (Check green list below!)\n\n";
        }
        if (prefix) outEl.textContent = prefix + outEl.textContent;
      }
    };
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('DOMContentLoaded', function() {
      syncCustomGlassDropdowns();
      renderWorkshopRemnantStockUI();
      renderGlassShopStockUI();
      renderGlassRemnantStockUI();
      renderProfitAttendanceScreen();
    });
  }
})();

// =========================================================================
// v104: 1-CLICK CUT GLASS PIECE DELIVERY STICKERS PDF (NO QR — 1 PER PIECE)
// =========================================================================
function exportCutGlassPieceStickersPdf() {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  if (!gc_items_list || !gc_items_list.length) {
    alert("Please add glass cutting sizes first to generate stickers!");
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) { alert("PDF library is loading, please try again."); return; }

  var autoInfo = getActiveGlassOrderCustomerInfo();
  var partyName = prompt("Customer Name / Order Code for Stickers (Auto-Filled — Edit if needed):", autoInfo) || "";
  partyName = partyName.trim();
  var shopName = toEnglishPdfSafe((document.getElementById('homeShop')?.textContent || 'SMART WORKER ALUMINIUM').trim());
  var today = new Date().toLocaleDateString('en-GB');

  // Expand every glass item by its Qty so EVERY physical glass sheet gets its own sticker!
  var allPieces = [];
  gc_items_list.forEach(function(it, idx) {
    var q = Math.max(1, parseInt(it.qty, 10) || 1);
    for (var k = 1; k <= q; k++) {
      allPieces.push({
        tag: it.rowTag || ('Glass #' + (idx + 1)),
        cutStr: it.cutStr || (toFractionInch(it.h_in) + ' x ' + toFractionInch(it.w_in)),
        hStr: toFractionInch(it.h_in),
        wStr: toFractionInch(it.w_in),
        spec: it.spec || '5 mm Clear',
        copyNo: k,
        copyTotal: q
      });
    }
  });

  var totalPcs = allPieces.length;
  var doc = new jsPDF('p', 'mm', 'a4');
  drawDocHeaderWithLogo(
    doc,
    "CUT GLASS PIECE STICKERS (" + totalPcs + " LABELS)",
    (partyName ? ("Customer: " + partyName + "  •  ") : "") + "Stick 1 Label on Each Cut Glass Piece • Date: " + today,
    [124, 58, 237]
  );

  // 3 cols x 7 rows = 21 crisp stickers per A4 page (59mm x 32mm each)
  var cols = 3, cardW = 59, cardH = 32, gapX = 3.5, gapY = 3.5;
  var startX = 14, startY = 34;
  var col = 0, row = 0;

  allPieces.forEach(function(pc, pIdx) {
    var x = startX + col * (cardW + gapX);
    var y = startY + row * (cardH + gapY);
    if (y + cardH > 286) {
      doc.addPage('a4', 'p');
      startY = 14; row = 0; col = 0;
      x = startX; y = startY;
    }

    // Outer cut border
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, y, cardW, cardH, 2, 2, 'FD');

    // Top Header Band: Piece # + Location/Tag
    doc.setFillColor(124, 58, 237);
    doc.roundedRect(x, y, cardW, 7, 2, 2, 'F');
    doc.rect(x, y + 4.5, cardW, 2.5, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);
    doc.text("#" + (pIdx + 1) + "/" + totalPcs + "  •  " + String(pc.tag).slice(0, 16), x + 2.5, y + 4.8);

    // HUGE BOLD GLASS SIZE (H x W) — readable from 5 feet away!
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(pc.hStr + " H x " + pc.wStr + " W", x + cardW / 2, y + 14.5, { align: "center" });

    // Glass Type / Local Name Pill
    doc.setFillColor(240, 249, 255);
    doc.setDrawColor(125, 211, 252);
    doc.roundedRect(x + 2.5, y + 17, cardW - 5, 6.2, 1.2, 1.2, 'FD');
    doc.setFontSize(7.6);
    doc.setTextColor(3, 105, 161);
    doc.text(String(pc.spec).slice(0, 26), x + cardW / 2, y + 21.3, { align: "center" });

    // Footer: Customer Name / Shop Name + Piece Copy Info
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.3);
    doc.setTextColor(71, 85, 105);
    var footL = partyName ? ("To: " + partyName.slice(0, 16)) : shopName.slice(0, 18);
    doc.text(footL, x + 2.5, y + 28.8);
    doc.text("Pc " + pc.copyNo + "/" + pc.copyTotal + " • " + today, x + cardW - 2.5, y + 28.8, { align: "right" });

    col++;
    if (col >= cols) { col = 0; row++; }
  });

  doc.save("Cut_Glass_Stickers_" + totalPcs + "pcs_" + Date.now() + ".pdf");
}


// =========================================================================
// v104: AUTO-FILL CUSTOMER/ORDER + 58MM THERMAL STICKERS + VOICE + PROFIT/ATTENDANCE
// =========================================================================
function getActiveGlassOrderCustomerInfo() {
  var cName = '';
  var orderCode = '';
  try {
    // 1. Check imported 4-digit glass order status banner
    var stEl = document.getElementById('gc_qr_import_status');
    if (stEl && stEl.textContent) {
      var mCode = stEl.textContent.match(/(?:Code[:\s#]+|#)([A-Z0-9]{4,8})\b/i) || stEl.textContent.match(/\b([A-Z0-9]{4,8})\b/);
      if (mCode) orderCode = '#' + mCode[1];
    }
    // 2. Check active Site Khata customer
    var skCust = document.getElementById('sk_cust_name') || document.getElementById('sk_client_name');
    if (skCust && skCust.value && skCust.value.trim()) cName = skCust.value.trim();
    if (!cName) {
      var khata = JSON.parse(localStorage.getItem('sw_site_khata') || '[]');
      if (Array.isArray(khata) && khata.length && khata[0].customer) cName = String(khata[0].customer).trim();
    }
    // 3. Check Quotation / Bill customer
    if (!cName) {
      var qEl = document.getElementById('q_cust_name') || document.getElementById('bill_cust_name');
      if (qEl && qEl.value && qEl.value.trim()) cName = qEl.value.trim();
    }
  } catch (e) {}
  if (cName && orderCode) return cName + ' (' + orderCode + ')';
  return cName || orderCode || '';
}

async function printCutGlassStickersThermal58mm() {
  if (!isAppActivated()) {
    alert("PRO activation is required to print stickers.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  if (!gc_items_list || !gc_items_list.length) {
    alert("Please add glass cutting sizes first!");
    return;
  }
  var autoInfo = getActiveGlassOrderCustomerInfo();
  var partyName = toEnglishPdfSafe((prompt("Customer Name / Order Code for 58mm Thermal Stickers:", autoInfo) || "").trim());
  var shopName = toEnglishPdfSafe((document.getElementById('homeShop')?.textContent || 'SMART WORKER ALUMINIUM').trim());
  var today = new Date().toLocaleDateString('en-GB');

  var allPieces = [];
  gc_items_list.forEach(function(it, idx) {
    var q = Math.max(1, parseInt(it.qty, 10) || 1);
    for (var k = 1; k <= q; k++) {
      allPieces.push({
        tag: it.rowTag || ('Glass #' + (idx + 1)),
        hStr: toFractionInch(it.h_in),
        wStr: toFractionInch(it.w_in),
        spec: it.spec || '5 mm Clear',
        copyNo: k,
        copyTotal: q
      });
    }
  });

  // Try direct Bluetooth ESC/POS 58mm Thermal Printer if connected (or available)
  if (typeof btThermalChar !== 'undefined' && btThermalChar) {
    try {
      var enc = new TextEncoder();
      var esc = "";
      allPieces.forEach(function(pc, idx) {
        esc += "\x1B\x40\x1B\x61\x01"; // Init + Center
        esc += "================================\n";
        esc += "\x1B\x45\x01#" + (idx + 1) + "/" + allPieces.length + " | " + pc.tag + "\x1B\x45\x00\n";
        esc += "\x1D\x21\x11" + pc.hStr + " x " + pc.wStr + "\x1D\x21\x00\n";
        esc += pc.spec + "\n";
        if (partyName) esc += "To: " + partyName + "\n";
        esc += shopName.slice(0, 28) + " | " + today + "\n";
        esc += "--------------------------------\n\n\n";
      });
      var bytes = enc.encode(esc);
      for (var off = 0; off < bytes.length; off += 180) {
        await btThermalChar.writeValue(bytes.slice(off, off + 180));
      }
      alert("✅ Sent " + allPieces.length + " Cut Glass Sticker(s) directly to 58mm Bluetooth Printer!");
      return;
    } catch (btErr) {
      console.warn("BT Thermal write fallback:", btErr);
    }
  }

  // Universal 58mm Thermal Roll Print Preview (works with any Bluetooth/USB 58mm printer app on Android!)
  var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>58mm Cut Glass Stickers</title>' +
    '<style>@page{size:58mm auto;margin:0;}body{width:54mm;margin:0 auto;font-family:Arial,sans-serif;color:#000;}' +
    '.st{border:1.5px dashed #000;border-radius:4px;padding:5px;margin:4px 0;text-align:center;page-break-inside:avoid;}' +
    '.hdr{font-size:10px;font-weight:800;border-bottom:1px solid #000;padding-bottom:2px;margin-bottom:3px;}' +
    '.sz{font-size:16px;font-weight:900;margin:3px 0;}' +
    '.sp{font-size:11px;font-weight:700;background:#eee;padding:2px;border-radius:3px;}' +
    '.ft{font-size:9px;margin-top:3px;}</style></head><body>';
  allPieces.forEach(function(pc, idx) {
    html += '<div class="st">' +
      '<div class="hdr">#' + (idx + 1) + '/' + allPieces.length + ' • ' + pc.tag + ' (Pc ' + pc.copyNo + '/' + pc.copyTotal + ')</div>' +
      '<div class="sz">' + pc.hStr + ' H × ' + pc.wStr + ' W</div>' +
      '<div class="sp">' + pc.spec + '</div>' +
      '<div class="ft">' + (partyName ? ('<b>' + partyName + '</b><br>') : '') + shopName + ' • ' + today + '</div>' +
      '</div>';
  });
  html += '<script>window.onload=function(){window.print();};</script></body></html>';
  var w = window.open('', '_blank', 'width=320,height=600');
  if (w) { w.document.write(html); w.document.close(); }
  else alert("Pop-up blocked! Please allow pop-ups to open 58mm Thermal Print view.");
}


var SW_PHASE_I18N = {
  en: {
    title: 'PHASE MATERIAL ORDER',
    received_badge: 'Received',
    bars: 'Bars',
    total_need: 'Total Needed',
    received: 'Received',
    remaining: 'Remaining',
    code_lbl: 'Order Code:',
    code_ph: 'Enter Code (e.g. PO-101)',
    btn_load: 'Load Code',
    proj_ph: 'Project Name (e.g. Main Building)',
    ask_pct: 'Phase {n} — How much % to order now? (Remaining: {rem}%)',
    rem_100: '100% Left',
    th_sec: 'Section',
    th_tot: 'Total',
    th_rec: 'Recvd',
    th_ph: 'Phase {n}',
    th_left: 'Left After',
    btn_save: '+ Save Phase {n} ({bars} Bars)',
    btn_pdf: 'Phase PDF',
    btn_reset: 'Reset',
    saved_hdr: 'SAVED PHASES (CODE: {code}):',
    phase_lbl: 'Phase',
    code_not_found: 'Order Code not found! Please check saved codes.',
    code_loaded: 'Loaded {code}! Remaining {rem}% auto-selected.',
    all_done: '100% material already received for this code!'
  },
  bn: {
    title: 'ধাপে ধাপে মাল আনা (PHASE ORDER)',
    received_badge: 'এসেছে',
    bars: 'বার',
    total_need: 'মোট দরকার',
    received: 'এসেছে',
    remaining: 'বাকি আছে',
    code_lbl: 'অর্ডার কোড:',
    code_ph: 'কোড লিখুন (যেমন: PO-101)',
    btn_load: 'কোড লোড',
    proj_ph: 'প্রজেক্টের নাম (যেমন: বড় বিল্ডিং কাজ)',
    ask_pct: 'ধাপ {n}-এ কত % মাল আনবেন? (বাকি আছে: {rem}%)',
    rem_100: '100% বাকি',
    th_sec: 'সেকশন',
    th_tot: 'মোট',
    th_rec: 'এসেছে',
    th_ph: 'ধাপ {n}',
    th_left: 'বাকি থাকবে',
    btn_save: '+ ধাপ {n} সেভ ({bars} বার)',
    btn_pdf: 'Phase PDF',
    btn_reset: 'রিসেট',
    saved_hdr: 'সেভ করা ধাপসমূহ (কোড: {code}):',
    phase_lbl: 'ধাপ',
    code_not_found: 'এই অর্ডার কোডটি পাওয়া যায়নি! সঠিক কোড দিন।',
    code_loaded: '{code} লোড হয়েছে! বাকি {rem}% অটো সিলেক্ট করা হয়েছে।',
    all_done: 'এই কোডের 100% মাল আগেই চলে এসেছে!'
  },
  hi: {
    title: 'चरणबद्ध माल ऑर्डर (PHASE ORDER)',
    received_badge: 'आया',
    bars: 'बार',
    total_need: 'कुल ज़रूरत',
    received: 'आ चुका',
    remaining: 'बाकी है',
    code_lbl: 'ऑर्डर कोड:',
    code_ph: 'कोड डालें (जैसे: PO-101)',
    btn_load: 'कोड लोड',
    proj_ph: 'प्रोजेक्ट का नाम (जैसे: बिल्डिंग वर्क)',
    ask_pct: 'चरण {n} में कितना % माल मंगाएं? (बाकी: {rem}%)',
    rem_100: '100% बाकी',
    th_sec: 'सेक्शन',
    th_tot: 'कुल',
    th_rec: 'आया',
    th_ph: 'चरण {n}',
    th_left: 'शेष रहेगा',
    btn_save: '+ चरण {n} सेव ({bars} बार)',
    btn_pdf: 'Phase PDF',
    btn_reset: 'रीसेट',
    saved_hdr: 'सेव किए गए चरण (कोड: {code}):',
    phase_lbl: 'चरण',
    code_not_found: 'यह ऑर्डर कोड नहीं मिला! सही कोड डालें।',
    code_loaded: '{code} लोड हो गया! बाकी {rem}% ऑटो सेलेक्ट हो गया।',
    all_done: 'इस कोड का 100% माल पहले ही आ चुका है!'
  }
};

function _phT(key) {
  var lang = (typeof currentAppLang !== 'undefined' && SW_PHASE_I18N[currentAppLang]) ? currentAppLang : 'en';
  return SW_PHASE_I18N[lang][key] || SW_PHASE_I18N.en[key] || key;
}

function getPhaseCodeRegistry() {
  try { return JSON.parse(localStorage.getItem('sw_phase_code_registry') || '{}'); } catch (e) { return {}; }
}
function savePhaseCodeRegistry(reg) {
  try { localStorage.setItem('sw_phase_code_registry', JSON.stringify(reg)); } catch (e) {}
}
function generateNextPhaseCode() {
  var reg = getPhaseCodeRegistry();
  var maxNo = 100;
  Object.keys(reg).forEach(function(k) {
    var m = k.match(/^PO-(\d+)$/i);
    if (m) maxNo = Math.max(maxNo, parseInt(m[1], 10));
  });
  return 'PO-' + (maxNo + 1);
}

function syncCurrentPhaseToRegistry(st) {
  if (!st) st = getBcPhaseState();
  if (!st.orderCode) {
    st.orderCode = generateNextPhaseCode();
    saveBcPhaseState(st);
  }
  var reg = getPhaseCodeRegistry();
  reg[st.orderCode] = {
    orderCode: st.orderCode,
    projectName: st.projectName || '',
    phases: st.phases || [],
    summary: bc_last_plan_summary || [],
    updatedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  };
  savePhaseCodeRegistry(reg);
  return st.orderCode;
}

function loadPhaseByOrderCode(codeInput) {
  var raw = (codeInput || (document.getElementById('bc_phase_code_inp') ? document.getElementById('bc_phase_code_inp').value : '') || '').trim().toUpperCase();
  if (!raw) return;
  if (/^\d+$/.test(raw)) raw = 'PO-' + raw;
  var reg = getPhaseCodeRegistry();
  var rec = reg[raw];
  if (!rec) { alert(_phT('code_not_found')); return; }

  if (rec.summary && rec.summary.length) {
    bc_last_plan_summary = rec.summary;
  }
  saveBcPhaseState({ orderCode: rec.orderCode, projectName: rec.projectName || '', phases: rec.phases || [] });

  // Auto-calculate remaining % and auto-select it!
  var previewCheck = computeNextPhaseItems(100);
  var grandTotal = previewCheck.reduce(function(s, x) { return s + x.totalBars; }, 0);
  var grandRec = previewCheck.reduce(function(s, x) { return s + x.received; }, 0);
  var remPct = grandTotal > 0 ? Math.max(0, 100 - Math.round((grandRec / grandTotal) * 100)) : 100;

  if (remPct <= 0) {
    bc_selected_phase_pct = 0;
    renderPhaseMaterialBox();
    alert(_phT('all_done'));
  } else {
    // Auto-select remaining percentage (if remaining is 100% of remaining bars, set to 100 so all remaining bars are selected, or exact remaining % of total)
    bc_selected_phase_pct = remPct;
    renderPhaseMaterialBox();
    alert(_phT('code_loaded').replace('{code}', rec.orderCode).replace('{rem}', remPct));
  }
}

(function() {
  var origSavePhase = window.saveCurrentPhaseOrder;
  window.saveCurrentPhaseOrder = function() {
    var st = getBcPhaseState();
    if (!st.orderCode) { st.orderCode = generateNextPhaseCode(); saveBcPhaseState(st); }
    if (origSavePhase) origSavePhase();
    var after = getBcPhaseState();
    after.orderCode = after.orderCode || st.orderCode;
    saveBcPhaseState(after);
    syncCurrentPhaseToRegistry(after);
    renderPhaseMaterialBox();
  };

  var origResetPhase = window.resetBcPhaseOrders;
  window.resetBcPhaseOrders = function() {
    if (origResetPhase) origResetPhase();
    var st = getBcPhaseState();
    st.orderCode = generateNextPhaseCode();
    saveBcPhaseState(st);
    renderPhaseMaterialBox();
  };

  var origApplyLang = window.applyLanguageTranslations;
  window.applyLanguageTranslations = function(lang) {
    if (origApplyLang) origApplyLang(lang);
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      var bcBox = document.getElementById('bc_phase_order_box');
      if (bcBox && bcBox.style.display !== 'none' && typeof renderPhaseMaterialBox === 'function') renderPhaseMaterialBox();
    } catch (e) {}
    finally { if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false; }
  };

  // Override renderPhaseMaterialBox with 100% 3-Language UI + Unique Order Code + Auto-Remaining-% Lookup
  window.renderPhaseMaterialBox = function() {
    var box = document.getElementById('bc_phase_order_box');
    if (!box) return;
    if (!bc_last_plan_summary || !bc_last_plan_summary.length) {
      box.style.display = 'none';
      box.innerHTML = '';
      return;
    }

    var st = getBcPhaseState();
    var activeCode = syncCurrentPhaseToRegistry(st);
    var pct = (typeof bc_selected_phase_pct === 'number' && !isNaN(bc_selected_phase_pct)) ? bc_selected_phase_pct : 50;
    var preview = computeNextPhaseItems(pct > 0 ? pct : 100);

    var grandTotal = preview.reduce(function(s, x) { return s + x.totalBars; }, 0);
    var grandRec = preview.reduce(function(s, x) { return s + x.received; }, 0);
    var grandRem = preview.reduce(function(s, x) { return s + x.remaining; }, 0);
    var grandNow = pct > 0 ? preview.reduce(function(s, x) { return s + x.orderNow; }, 0) : 0;
    var donePct = grandTotal > 0 ? Math.min(100, Math.round((grandRec / grandTotal) * 100)) : 0;
    var remPct = Math.max(0, 100 - donePct);
    var nextPhaseNo = (st.phases || []).length + 1;

    var chipPcts = [10, 20, 25, 30, 50, 100];
    var chipsHtml = chipPcts.map(function(p) {
      var active = (Math.round(pct) === p);
      var bg = active ? '#1d4ed8' : '#eff6ff';
      var col = active ? '#ffffff' : '#1e40af';
      var lbl = (p === 100) ? _phT('rem_100') : (p + '%');
      return '<button type="button" onclick="setBcPhasePct(' + p + ')" style="background:' + bg + '; color:' + col + '; border:1px solid #93c5fd; border-radius:6px; padding:5px 8px; font-size:0.7rem; font-weight:800; cursor:pointer;">' + lbl + '</button>';
    }).join('');

    var rowsHtml = preview.map(function(x) {
      var ordNow = pct > 0 ? x.orderNow : 0;
      var remColor = x.remaining > 0 ? '#b45309' : '#15803d';
      return '<tr style="border-bottom:1px solid #e2e8f0;">' +
        '<td style="padding:5px 4px; font-weight:700; color:#0f172a; font-size:0.7rem;">' + x.profile + '</td>' +
        '<td style="padding:5px 3px; text-align:center; font-weight:700; font-size:0.72rem;">' + x.totalBars + '</td>' +
        '<td style="padding:5px 3px; text-align:center; font-weight:800; color:#15803d; font-size:0.72rem;">' + x.received + '</td>' +
        '<td style="padding:5px 3px; text-align:center; font-weight:800; color:#1d4ed8; background:#eff6ff; font-size:0.74rem;">+' + ordNow + '</td>' +
        '<td style="padding:5px 3px; text-align:center; font-weight:800; color:' + remColor + '; font-size:0.72rem;">' + Math.max(0, x.remaining - ordNow) + '</td>' +
      '</tr>';
    }).join('');

    var reg = getPhaseCodeRegistry();
    var savedCodesHtml = Object.keys(reg).slice(-6).reverse().map(function(k) {
      var isAct = (k === activeCode);
      return '<button type="button" onclick="loadPhaseByOrderCode(\'' + k + '\')" style="background:' + (isAct ? '#0f172a' : '#f1f5f9') + '; color:' + (isAct ? '#fbbf24' : '#334155') + '; border:1px solid #cbd5e1; border-radius:6px; padding:3px 7px; font-size:0.65rem; font-weight:800; cursor:pointer;">' + k + '</button>';
    }).join('');

    var histHtml = '';
    if (st.phases && st.phases.length > 0) {
      histHtml = '<div style="margin-top:9px; border-top:1px dashed #93c5fd; padding-top:7px;">' +
        '<div style="font-size:0.7rem; font-weight:800; color:#1e3a8a; margin-bottom:5px;">' + _phT('saved_hdr').replace('{code}', activeCode) + '</div>' +
        st.phases.map(function(ph, idx) {
          return '<div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:5px 8px; margin-bottom:4px; font-size:0.7rem;">' +
            '<span><b>' + _phT('phase_lbl') + ' ' + ph.phaseNo + ' (' + ph.pct + '%)</b> • ' + ph.totalBars + ' ' + _phT('bars') + ' <span style="color:#64748b;">(' + ph.date + ')</span></span>' +
            '<button type="button" onclick="exportBcPhasePdf(' + idx + ')" style="background:#be123c; color:#fff; border:none; border-radius:5px; padding:3px 7px; font-size:0.65rem; font-weight:800; cursor:pointer;">PDF</button>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    var safeProjVal = (st.projectName || '').replace(/"/g, '&quot;');
    box.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; gap:6px; flex-wrap:wrap;">' +
        '<span style="font-size:0.8rem; font-weight:800; color:#1e3a8a;"><i class="fa-solid fa-layer-group"></i> ' + _phT('title') + '</span>' +
        '<span style="font-size:0.68rem; font-weight:900; background:#0f172a; color:#fbbf24; padding:3px 8px; border-radius:99px;">' + _phT('code_lbl') + ' ' + activeCode + '</span>' +
      '</div>' +
      '<div style="display:flex; gap:5px; margin-bottom:6px;">' +
        '<input type="text" id="bc_phase_code_inp" placeholder="' + _phT('code_ph') + '" style="flex:1; padding:6px 8px; border:1.5px solid #93c5fd; border-radius:7px; font-size:0.74rem; font-weight:800; text-transform:uppercase;">' +
        '<button type="button" onclick="loadPhaseByOrderCode()" style="background:#0f172a; color:#fbbf24; border:none; border-radius:7px; padding:6px 10px; font-size:0.7rem; font-weight:800; cursor:pointer; white-space:nowrap;">' + _phT('btn_load') + '</button>' +
      '</div>' +
      (savedCodesHtml ? '<div style="display:flex; gap:4px; flex-wrap:wrap; margin-bottom:8px;">' + savedCodesHtml + '</div>' : '') +
      '<div style="width:100%; height:7px; background:#e2e8f0; border-radius:99px; overflow:hidden; margin-bottom:6px;">' +
        '<div style="width:' + donePct + '%; height:100%; background:#16a34a; transition:width 0.25s;"></div>' +
      '</div>' +
      '<div style="font-size:0.68rem; font-weight:800; color:#1e40af; text-align:right; margin-bottom:6px;">' + donePct + '% ' + _phT('received_badge') + ' (' + grandRec + '/' + grandTotal + ' ' + _phT('bars') + ')</div>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin-bottom:8px; text-align:center;">' +
        '<div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#475569; font-weight:700;">' + _phT('total_need') + '</div><div style="font-size:0.85rem; font-weight:900; color:#0f172a;">' + grandTotal + ' ' + _phT('bars') + '</div></div>' +
        '<div style="background:#f0fdf4; border:1px solid #86efac; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#166534; font-weight:700;">' + _phT('received') + '</div><div style="font-size:0.85rem; font-weight:900; color:#15803d;">' + grandRec + ' ' + _phT('bars') + '</div></div>' +
        '<div style="background:#fffbeb; border:1px solid #fcd34d; border-radius:7px; padding:5px;"><div style="font-size:0.62rem; color:#92400e; font-weight:700;">' + _phT('remaining') + '</div><div style="font-size:0.85rem; font-weight:900; color:#b45309;">' + grandRem + ' ' + _phT('bars') + '</div></div>' +
      '</div>' +
      '<input type="text" id="bc_phase_proj_name" value="' + safeProjVal + '" placeholder="' + _phT('proj_ph') + '" style="width:100%; box-sizing:border-box; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:0.75rem; margin-bottom:7px;">' +
      '<div style="font-size:0.7rem; font-weight:800; color:#1e40af; margin-bottom:5px;">' + _phT('ask_pct').replace('{n}', nextPhaseNo).replace('{rem}', remPct) + '</div>' +
      '<div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center; margin-bottom:8px;">' +
        chipsHtml +
        '<input type="number" id="bc_phase_pct_inp" min="1" max="100" value="' + pct + '" onchange="setBcPhasePct(this.value)" style="width:54px; padding:4px 6px; border:1.5px solid #1d4ed8; border-radius:6px; font-size:0.74rem; font-weight:800; text-align:center;">' +
        '<span style="font-size:0.72rem; font-weight:800; color:#1e40af;">%</span>' +
      '</div>' +
      '<div style="overflow-x:auto; margin-bottom:8px;">' +
        '<table style="width:100%; border-collapse:collapse; font-size:0.7rem;">' +
          '<thead><tr style="background:#1e3a8a; color:#fff;">' +
            '<th style="padding:5px 4px; text-align:left;">' + _phT('th_sec') + '</th>' +
            '<th style="padding:5px 3px;">' + _phT('th_tot') + '</th>' +
            '<th style="padding:5px 3px;">' + _phT('th_rec') + '</th>' +
            '<th style="padding:5px 3px; background:#2563eb;">' + _phT('th_ph').replace('{n}', nextPhaseNo) + '</th>' +
            '<th style="padding:5px 3px;">' + _phT('th_left') + '</th>' +
          '</tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div style="display:grid; grid-template-columns: 1.2fr 1fr 0.7fr; gap:5px;">' +
        '<button type="button" onclick="saveCurrentPhaseOrder()" style="background:#15803d; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;">' + _phT('btn_save').replace('{n}', nextPhaseNo).replace('{bars}', grandNow) + '</button>' +
        '<button type="button" onclick="exportBcPhasePdf()" style="background:#be123c; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-file-pdf"></i> ' + _phT('btn_pdf') + '</button>' +
        '<button type="button" onclick="resetBcPhaseOrders()" style="background:#64748b; color:#fff; border:none; border-radius:7px; padding:8px 5px; font-size:0.7rem; font-weight:800; cursor:pointer;">' + _phT('btn_reset') + '</button>' +
      '</div>' +
      histHtml;

    box.style.display = 'block';
  };
})();


// ==================== v136: ACCOUNT / WORKSHOP ID-LOCKED WASTAGE QR SECURITY ====================
function _swHashStr(str) {
  var h = 2166136261;
  var s = String(str || '');
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);
}

function getWastageOwnerKey() {
  var rawId = '';
  try {
    if (window.firebase && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.uid) {
      rawId = 'UID:' + firebase.auth().currentUser.uid;
    }
  } catch (e) {}
  if (!rawId) {
    try {
      var p = (typeof getProfileData === 'function') ? getProfileData() : JSON.parse(localStorage.getItem('sw_workshop_profile') || '{}');
      var phone = String(p.phone || localStorage.getItem('sw_auth_phone') || localStorage.getItem('sw_logged_in_phone') || '').replace(/\D/g, '');
      var email = String(p.email || localStorage.getItem('sw_auth_email') || '').trim().toLowerCase();
      if (phone) rawId = 'PH:' + phone;
      else if (email) rawId = 'EM:' + email;
    } catch (e) {}
  }
  if (!rawId) {
    var devId = localStorage.getItem('sw_private_device_owner_id');
    if (!devId) {
      devId = 'DEV-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      try { localStorage.setItem('sw_private_device_owner_id', devId); } catch (e) {}
    }
    rawId = devId;
  }
  return 'ID-' + _swHashStr('SWP_OWNER_SALT_2026|' + rawId);
}

function signWastageQrPayload(ownerKey, code, sizeStr) {
  return _swHashStr('SWP_SIG_KEY_99|' + ownerKey + '|' + code + '|' + sizeStr);
}

(function() {
  // Isolate Wastage QR stock per logged-in Workshop ID (migrate legacy stock once to current owner if empty)
  window.getWastageQrStock = function() {
    var oKey = getWastageOwnerKey();
    var storeKey = 'sw_wastage_qr_stock_' + oKey;
    try {
      var raw = localStorage.getItem(storeKey);
      if (raw !== null) return JSON.parse(raw || '[]');
      var legacy = localStorage.getItem('sw_wastage_qr_stock');
      if (legacy) {
        var parsed = JSON.parse(legacy || '[]');
        parsed.forEach(function(it) { it.ownerKey = oKey; });
        localStorage.setItem(storeKey, JSON.stringify(parsed));
        return parsed;
      }
      return [];
    } catch (e) { return []; }
  };

  window.saveWastageQrStock = function(list) {
    var oKey = getWastageOwnerKey();
    var tagged = (list || []).map(function(it) {
      it.ownerKey = oKey;
      return it;
    });
    try { localStorage.setItem('sw_wastage_qr_stock_' + oKey, JSON.stringify(tagged)); } catch (e) {}
  };

  // Build tamper-proof Account/ID-locked QR Payload: SWQR2|<OWNER_KEY>|<CODE>|<MAT>|<SIZE>|<SPEC>|<SIG>
  window.buildQrPayloadForItem = function(item) {
    var oKey = item.ownerKey || getWastageOwnerKey();
    var sig = signWastageQrPayload(oKey, item.code, item.sizeStr || '');
    return 'SWQR2|' + oKey + '|' + item.code + '|' + item.mat + '|' + item.sizeStr + '|' + item.spec + '|' + sig;
  };


  // STRICT ID-LOCKED DECODER: Only works on the EXACT Workshop ID that created the QR code!
  window.handleDecodedWastageQr = function(rawText) {
    var clean = String(rawText || '').trim();
    var myKey = getWastageOwnerKey();
    var resCard = document.getElementById('wq_scanned_result_card');

    function showBlockedCard(reason) {
      if (resCard) {
        resCard.style.display = 'block';
        resCard.style.background = '#fef2f2';
        resCard.style.borderColor = '#dc2626';
        resCard.innerHTML =
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
          '<span style="font-size:0.9rem; font-weight:900; color:#dc2626;"><i class="fa-solid fa-shield-halved"></i> ACCESS DENIED (LOCKED QR)</span>' +
          '<button type="button" onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none; border:none; font-weight:800; cursor:pointer; color:#991b1b;">✕</button>' +
          '</div>' +
          '<div style="font-size:0.78rem; font-weight:700; color:#7f1d1d;">' + reason + '</div>' +
          '<div style="font-size:0.7rem; color:#991b1b; margin-top:4px;">Active ID: <b>' + myKey + '</b></div>';
      } else {
        alert(reason);
      }
    }

    if (clean.indexOf('SWQR2|') === 0) {
      var parts = clean.split('|');
      var qrOwner = parts[1] || '';
      var qrCode = (parts[2] || '').toUpperCase();
      var qrMat = parts[3] || '';
      var qrSize = parts[4] || '';
      var qrSpec = parts[5] || '';
      var qrSig = parts[6] || '';
      var expectedSig = signWastageQrPayload(qrOwner, qrCode, qrSize);

      // Verify Owner ID & Cryptographic Signature
      if (qrOwner !== myKey || qrSig !== expectedSig) {
        showBlockedCard('This QR Code is locked to another Workshop ID (' + (qrOwner || 'Unknown') + '). Only the owner account can scan and use this code.');
        return;
      }

      var stock = getWastageQrStock();
      var found = stock.find(function(item) { return item.code.toUpperCase() === qrCode; });
      if (resCard) {
        resCard.style.display = 'block';
        resCard.style.background = '#f0fdf4';
        resCard.style.borderColor = '#16a34a';
        var cutTxt = found ? getPossibleCutsFromOffcut(found.h_in, found.w_in, 0, 0).suggestionsTxt : 'Verified Owner Stock Piece';
        resCard.innerHTML =
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
          '<span style="font-size:0.9rem; font-weight:800; color:#166534;"><i class="fa-solid fa-lock-open"></i> VERIFIED (' + myKey + '): #' + qrCode + ' (' + qrMat + ')</span>' +
          '<button type="button" onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none; border:none; font-weight:800; cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:0.98rem; font-weight:800; color:#be123c; margin-bottom:4px;">Size: ' + qrSize + (found ? ' (' + found.sqft + ' Sq.Ft)' : '') + '</div>' +
          '<div style="font-size:0.78rem; font-weight:700; color:#0f172a; margin-bottom:4px;">Spec: ' + qrSpec + '</div>' +
          '<div style="font-size:0.74rem; font-weight:800; color:#0369a1; background:#ffffff; padding:6px 8px; border-radius:6px; border:1px solid #bbf7d0;">Possible Cuts: ' + cutTxt + '</div>';
      }
      if (found && document.getElementById('wq_search_id')) {
        document.getElementById('wq_search_id').value = found.code;
        renderWastageQrStockList();
      }
      return;
    }

    // Legacy SWQR or manual W-101 lookup: ONLY allowed if it exists in THIS logged-in account's own private stock!
    var m = clean.match(/W-\d+/i);
    var lookupCode = m ? m[0].toUpperCase() : clean.toUpperCase();
    var myStock = getWastageQrStock();
    var myItem = myStock.find(function(item) { return item.code.toUpperCase() === lookupCode; });
    if (myItem) {
      var cInfo = getPossibleCutsFromOffcut(myItem.h_in, myItem.w_in, 0, 0);
      if (resCard) {
        resCard.style.display = 'block';
        resCard.style.background = '#f0fdf4';
        resCard.style.borderColor = '#16a34a';
        resCard.innerHTML =
          '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">' +
          '<span style="font-size:0.9rem; font-weight:800; color:#166534;"><i class="fa-solid fa-circle-check"></i> VERIFIED: #' + myItem.code + ' (' + myItem.mat + ')</span>' +
          '<button type="button" onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none; border:none; font-weight:800; cursor:pointer;">✕</button>' +
          '</div>' +
          '<div style="font-size:0.98rem; font-weight:800; color:#be123c; margin-bottom:4px;">Available Size: ' + myItem.sizeStr + ' (' + myItem.sqft + ' Sq.Ft)</div>' +
          '<div style="font-size:0.78rem; font-weight:700; color:#0f172a; margin-bottom:4px;">Spec: ' + myItem.spec + '</div>' +
          '<div style="font-size:0.74rem; font-weight:800; color:#0369a1; background:#ffffff; padding:6px 8px; border-radius:6px; border:1px solid #bbf7d0;">Possible Cuts: ' + cInfo.suggestionsTxt + '</div>';
      }
      if (document.getElementById('wq_search_id')) {
        document.getElementById('wq_search_id').value = myItem.code;
        renderWastageQrStockList();
      }
    } else {
      showBlockedCard('Code "' + lookupCode + '" does not belong to your Workshop ID (' + myKey + '). Unauthorized codes cannot be used.');
    }
  };
})();




// ==================== v137: GLASS FABRICATOR ONLY CODE + PDF + MODERN GLASSES + 3-LANG UI ====================
(function () {
  var GLASS_TYPE_CODES = [
    ['CL', 'Clear'],
    ['XC', 'Extra Clear'],
    ['BB', 'Blue Box / Decorative'],
    ['FL', 'Fluted / Reeded'],
    ['DP', 'Digital / UV Printed'],
    ['CS', 'Clear + Sticker / Film'],
    ['AE', 'Acid Etched'],
    ['BP', 'Back-Painted / Lacquered'],
    ['TB', 'Tinted Blue'],
    ['TK', 'Tinted Black'],
    ['TN', 'Tinted Brown'],
    ['TG', 'Tinted Grey'],
    ['TR', 'Tinted Green'],
    ['OB', 'One Way Blue'],
    ['OS', 'One Way Silver'],
    ['ON', 'One Way Brown'],
    ['OG', 'One Way Gold'],
    ['FR', 'Frosted'],
    ['PH', 'Pinhead / Bajri'],
    ['TC', 'Toughened Clear'],
    ['TT', 'Toughened Tinted'],
    ['LM', 'Laminated'],
    ['CU', 'Custom']
  ];

  var GLASS_THICK_CODES = [
    ['35', '3.5mm'], ['4', '4mm'], ['5', '5mm'], ['6', '6mm'],
    ['8', '8mm'], ['10', '10mm'], ['12', '12mm'], ['18D', '18mm DGU'], ['24D', '24mm DGU']
  ];

  var WQ_I18N = {
    en: {
      card_title: 'Glass & Offcut Code',
      card_sub: 'Fabricator Cut Code & PDF',
      hdr_title: 'GLASS CUTTING CODE & OFFCUT STOCK',
      hdr_sub: 'Offline Glass Fabricator Code (PDF) & Private Workshop Stock',
      badge_glass_only: 'Glass Only Code',
      reader_title: 'GLASS FABRICATOR CODE READER',
      reader_badge: 'GLASS CUTTING ONLY',
      reader_desc: 'Enter the GLC code from the Glass PDF to view exact glass sheet, print/sticker finish & cut size offline. Basic/non-glass codes are strictly blocked.',
      btn_verify_cut: 'VERIFY & SHOW GLASS CUT',
      btn_clear: 'Clear',
      add_title: 'CREATE GLASS CUT CODE / SAVE OFFCUT STOCK',
      lbl_mat: 'Material Type:',
      lbl_thick: 'Glass Thickness:',
      lbl_gtype: 'Glass Type / Design:',
      lbl_finish: 'Print / Sticker / Finish Note:',
      lbl_custom_glass: 'Custom Glass Name:',
      lbl_spec: 'Color / Spec:',
      lbl_sheet_h: 'Sheet / Stock Height (In):',
      lbl_sheet_w: 'Sheet / Stock Width (In):',
      cut_opt_title: 'Required Cut Size from Sheet (Optional) & Fabricator PIN:',
      cut_opt_hint: 'Leave Cut H/W blank to cut full size. Set a 4-digit PIN if only your assigned Glass Fabricator should unlock the PDF code.',
      btn_save_code: 'GENERATE CODE & SAVE TO STOCK',
      filter_title: 'Check Required Cut Size in Your Stock (Inches):',
      btn_reset: 'Reset',
      list_title: 'SAVED STOCK & GLASS CUTTING CODES:',
      btn_clear_used: 'Clear Used Items',
      ph_code: 'Enter GLC-... code from PDF',
      ph_pin: 'PIN (Opt)',
      ph_search: 'Search stock code (W-101 / GLC-...) or glass type...',
      denied_title: 'ACCESS DENIED — GLASS FABRICATORS ONLY',
      denied_non_glass: 'Basic or non-glass codes cannot be used here. Only verified Glass Cutting Codes (GLC-...) generated for glass fabricators are allowed.',
      denied_pin_req: 'This Glass Cutting Code is PIN-protected. Enter the 4-digit Fabricator PIN from the workshop to unlock.',
      denied_pin_bad: 'Invalid 4-digit Fabricator PIN. Access denied.',
      denied_sig: 'Invalid or tampered Glass Cutting Code. Please check the code on the PDF.',
      verified_glass: 'VERIFIED GLASS CUTTING CODE',
      btn_pdf: 'Glass Cut PDF',
      btn_wa: 'WhatsApp',
      btn_copy: 'Copy Code',
      private_only_tag: 'PRIVATE ID-LOCKED (NO FABRICATOR CODE)',
      glass_code_tag: 'GLASS FABRICATOR CODE',
      empty_stock: 'No stock items saved yet. Add a Glass Piece above to generate a Glass Fabricator Cut Code & PDF.'
    },
    bn: {
      card_title: 'গ্লাস ও অফকাট কোড',
      card_sub: 'ফ্যাব্রিকেটর কাটিং কোড ও PDF',
      hdr_title: 'গ্লাস কাটিং কোড ও অফকাট স্টক',
      hdr_sub: 'অফলাইন গ্লাস ফ্যাব্রিকেটর কোড (PDF) ও প্রাইভেট ওয়ার্কশপ স্টক',
      badge_glass_only: 'শুধু গ্লাস কোড',
      reader_title: 'গ্লাস ফ্যাব্রিকেটর কোড রিডার',
      reader_badge: 'শুধু গ্লাস কাটিং',
      reader_desc: 'গ্লাস PDF-এর GLC কোডটি বসালেই অফলাইনে গ্লাস শিট, প্রিন্ট/স্টিকার ও কাটিং সাইজ দেখাবে। সাধারণ বা নন-গ্লাস কোড এখানে কাজ করবে না।',
      btn_verify_cut: 'কোড যাচাই ও গ্লাস কাট দেখুন',
      btn_clear: 'মুছুন',
      add_title: 'গ্লাস কাটিং কোড বানান / অফকাট সেভ করুন',
      lbl_mat: 'ম্যাটেরিয়াল টাইপ:',
      lbl_thick: 'গ্লাস থিকনেস:',
      lbl_gtype: 'গ্লাসের ধরন / ডিজাইন:',
      lbl_finish: 'প্রিন্ট / স্টিকার / ফিনিশ নোট:',
      lbl_custom_glass: 'নতুন গ্লাসের নাম লিখুন:',
      lbl_spec: 'কালার / বিবরণ:',
      lbl_sheet_h: 'শিট / স্টক উচ্চতা (ইঞ্চি):',
      lbl_sheet_w: 'শিট / স্টক চওড়া (ইঞ্চি):',
      cut_opt_title: 'কতটুকু গ্লাস কাটতে হবে (অপশনাল) ও ফ্যাব্রিকেটর PIN:',
      cut_opt_hint: 'পুরো শিট কাটতে চাইলে Cut H/W খালি রাখুন। শুধু নির্দিষ্ট ফ্যাব্রিকেটর যাতে খুলতে পারেন তার জন্য 4-ডিজিট PIN দিন।',
      btn_save_code: 'কোড তৈরি ও স্টকে সেভ করুন',
      filter_title: 'স্টকে দরকারের কাটিং সাইজ খুঁজুন (ইঞ্চি):',
      btn_reset: 'রিসেট',
      list_title: 'সেভ করা স্টক ও গ্লাস কাটিং কোড:',
      btn_clear_used: 'ব্যবহৃত মুছুন',
      ph_code: 'PDF-এর GLC-... কোড লিখুন',
      ph_pin: 'PIN (যদি থাকে)',
      ph_search: 'কোড (W-101 / GLC-...) বা গ্লাস খুঁজুন...',
      denied_title: 'অনুমতি নেই — শুধুমাত্র গ্লাস ফ্যাব্রিকেটরদের জন্য',
      denied_non_glass: 'সাধারণ বা নন-গ্লাস কোড এখানে ব্যবহার করা যাবে না। শুধুমাত্র গ্লাস কাটিংয়ের ভেরিফায়েড GLC কোডই কাজ করবে।',
      denied_pin_req: 'এই গ্লাস কোডটি PIN দিয়ে লক করা আছে। খোলার জন্য 4-ডিজিটের ফ্যাব্রিকেটর PIN দিন।',
      denied_pin_bad: 'ভুল 4-ডিজিট ফ্যাব্রিকেটর PIN। কোড খোলা যায়নি।',
      denied_sig: 'ভুল বা পরিবর্তিত গ্লাস কোড। PDF দেখে সঠিক GLC কোডটি লিখুন।',
      verified_glass: 'ভেরিফায়েড গ্লাস কাটিং কোড',
      btn_pdf: 'গ্লাস কাট PDF',
      btn_wa: 'হোয়াটসঅ্যাপ',
      btn_copy: 'কোড কপি',
      private_only_tag: 'প্রাইভেট আইডি-লকড (ফ্যাব্রিকেটর কোড নয়)',
      glass_code_tag: 'গ্লাস ফ্যাব্রিকেটর কোড',
      empty_stock: 'এখনো কোনো স্টক সেভ করা হয়নি। উপরে Glass Piece যোগ করে ফ্যাব্রিকেটর কাটিং কোড ও PDF বানান।'
    },
    hi: {
      card_title: 'ग्लास और ऑफकट कोड',
      card_sub: 'फैब्रिकेटर कट कोड व PDF',
      hdr_title: 'ग्लास कटिंग कोड और ऑफकट स्टॉक',
      hdr_sub: 'ऑफलाइन ग्लास फैब्रिकेटर कोड (PDF) और प्राइवेट वर्कशॉप स्टॉक',
      badge_glass_only: 'केवल ग्लास कोड',
      reader_title: 'ग्लास फैब्रिकेटर कोड रीडर',
      reader_badge: 'केवल ग्लास कटिंग',
      reader_desc: 'ग्लास PDF से GLC कोड डालें और ऑफलाइन ग्लास शीट, प्रिंट/स्टिकर और कटिंग साइज देखें। सामान्य या नॉन-ग्लास कोड ब्लॉक रहेंगे।',
      btn_verify_cut: 'कोड जाँचें और ग्लास कट देखें',
      btn_clear: 'साफ करें',
      add_title: 'ग्लास कट कोड बनाएँ / ऑफकट सेव करें',
      lbl_mat: 'मटेरियल टाइप:',
      lbl_thick: 'ग्लास थिकनेस:',
      lbl_gtype: 'ग्लास टाइप / डिजाइन:',
      lbl_finish: 'प्रिंट / स्टिकर / फिनिश नोट:',
      lbl_custom_glass: 'नए ग्लास का नाम:',
      lbl_spec: 'कलर / विवरण:',
      lbl_sheet_h: 'शीट / स्टॉक ऊँचाई (इंच):',
      lbl_sheet_w: 'शीट / स्टॉक चौड़ाई (इंच):',
      cut_opt_title: 'शीट से कितना काटना है (वैकल्पिक) और फैब्रिकेटर PIN:',
      cut_opt_hint: 'पूरी शीट काटने के लिए Cut H/W खाली छोड़ें। केवल अपने फैब्रिकेटर को एक्सेस देने के लिए 4-अंकों का PIN सेट करें।',
      btn_save_code: 'कोड बनाएँ और स्टॉक में सेव करें',
      filter_title: 'अपने स्टॉक में जरूरी कट साइज खोजें (इंच):',
      btn_reset: 'रीसेट',
      list_title: 'सेव स्टॉक और ग्लास कटिंग कोड:',
      btn_clear_used: 'उपयोग किए हटाएँ',
      ph_code: 'PDF का GLC-... कोड लिखें',
      ph_pin: 'PIN (वैकल्पिक)',
      ph_search: 'कोड (W-101 / GLC-...) या ग्लास खोजें...',
      denied_title: 'अनुमति नहीं — केवल ग्लास फैब्रिकेटर के लिए',
      denied_non_glass: 'बेसिक या नॉन-ग्लास कोड यहाँ काम नहीं करेंगे। केवल ग्लास कटिंग का वेरिफाइड GLC कोड ही मान्य है।',
      denied_pin_req: 'यह ग्लास कटिंग कोड PIN से लॉक है। खोलने के लिए 4-अंकों का फैब्रिकेटर PIN डालें।',
      denied_pin_bad: 'गलत 4-अंकों का फैब्रिकेटर PIN। एक्सेस ब्लॉक है।',
      denied_sig: 'अमान्य या गलत ग्लास कटिंग कोड। कृपया PDF से सही GLC कोड जाँचें।',
      verified_glass: 'वेरिफाइड ग्लास कटिंग कोड',
      btn_pdf: 'ग्लास कट PDF',
      btn_wa: 'व्हाट्सएप',
      btn_copy: 'कोड कॉपी',
      private_only_tag: 'प्राइवेट आईडी-लॉक्ड (फैब्रिकेटर कोड नहीं)',
      glass_code_tag: 'ग्लास फैब्रिकेटर कोड',
      empty_stock: 'अभी कोई स्टॉक सेव नहीं है। ऊपर Glass Piece जोड़कर फैब्रिकेटर कट कोड और PDF बनाएँ।'
    }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function tWq(key) {
    var l = getLang();
    return (WQ_I18N[l] && WQ_I18N[l][key]) || WQ_I18N.en[key] || key;
  }

  function hash36(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0).toString(36).toUpperCase() + '000000').slice(0, 6);
  }

  function toB64Url(str) {
    try {
      var bytes = unescape(encodeURIComponent(str));
      return btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }

  function fromB64Url(b64) {
    try {
      var s = b64.replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      return decodeURIComponent(escape(atob(s)));
    } catch (e) { return ''; }
  }

  function cleanNumStr(n) {
    var v = parseFloat(n);
    if (isNaN(v) || v <= 0) return '0';
    return String(Math.round(v * 100) / 100);
  }

  function getGlassTypeShort(name) {
    for (var i = 0; i < GLASS_TYPE_CODES.length; i++) {
      if (GLASS_TYPE_CODES[i][1].toLowerCase() === String(name || '').toLowerCase()) return GLASS_TYPE_CODES[i][0];
    }
    return 'CU';
  }

  function getGlassTypeFull(shortCode) {
    for (var i = 0; i < GLASS_TYPE_CODES.length; i++) {
      if (GLASS_TYPE_CODES[i][0] === shortCode) return GLASS_TYPE_CODES[i][1];
    }
    return 'Custom Glass';
  }

  function getThickShort(th) {
    for (var i = 0; i < GLASS_THICK_CODES.length; i++) {
      if (GLASS_THICK_CODES[i][1] === th) return GLASS_THICK_CODES[i][0];
    }
    return '5';
  }

  function getThickFull(sc) {
    for (var i = 0; i < GLASS_THICK_CODES.length; i++) {
      if (GLASS_THICK_CODES[i][0] === sc) return GLASS_THICK_CODES[i][1];
    }
    return sc + 'mm';
  }

  function getWorkshopName() {
    try {
      var p = JSON.parse(localStorage.getItem('sw_profile') || '{}');
      return (p.companyName || p.shopName || p.name || 'Smart Worker Workshop').trim();
    } catch (e) { return 'Smart Worker Workshop'; }
  }

  function getWorkshopPhone() {
    try {
      var p = JSON.parse(localStorage.getItem('sw_profile') || '{}');
      return (p.phone || p.mobile || '').trim();
    } catch (e) { return ''; }
  }

  // Generate Offline Self-Decoding Glass-Fabricator-Only Code
  // Format: GLC-<THICK><GTYPE>-<SH>X<SW>-<CH>X<CW>-<PINFLAG>-<META_B64>-<SIG>
  // Strictly tagged with role = GLASS_FAB_ONLY inside signature!
  window.buildGlassFabricatorCode = function (item) {
    var thShort = getThickShort(item.thick || '5mm');
    var gtShort = getGlassTypeShort(item.glassType || 'Clear');
    var sh = cleanNumStr(item.h_in);
    var sw = cleanNumStr(item.w_in);
    var ch = cleanNumStr(item.cut_h_in || item.h_in);
    var cw = cleanNumStr(item.cut_w_in || item.w_in);
    var pin = String(item.pin || '').replace(/\D/g, '').slice(0, 4);
    var pinFlag = pin.length === 4 ? 'P1' : 'P0';
    var pinHash = pin.length === 4 ? hash36('SWGLPIN|' + pin + '|' + sh + '|' + sw) : '0';
    var metaObj = {
      g: gtShort === 'CU' ? (item.customGlass || item.glassType || 'Custom') : '',
      f: (item.finishNote || '').slice(0, 40),
      w: getWorkshopName().slice(0, 28),
      c: item.code || 'G-101',
      p: pinHash
    };
    var metaB64 = toB64Url(JSON.stringify(metaObj));
    var core = 'GLC-' + thShort + gtShort + '-' + sh + 'X' + sw + '-' + ch + 'X' + cw + '-' + pinFlag + '-' + metaB64;
    var sig = hash36('SW_GLASS_FAB_ONLY_V137|' + core);
    return core + '-' + sig;
  };

  window.verifyAndDecodeGlassCode = function (rawCode, enteredPin) {
    var clean = String(rawCode || '').trim().replace(/\s+/g, '');
    if (!clean) return { ok: false, reason: 'non_glass' };

    // Strictly reject ANY code that is not a GLC- Glass Fabricator code!
    if (!/^GLC-/i.test(clean)) {
      return { ok: false, reason: 'non_glass' };
    }
    var parts = clean.split('-');
    if (parts.length < 7) {
      return { ok: false, reason: 'sig' };
    }
    var sig = parts.pop().toUpperCase();
    var core = parts.join('-');
    // Re-normalize prefix and uppercase tokens except base64url meta
    var pPrefix = parts[0].toUpperCase();
    var pSpec = parts[1].toUpperCase();
    var pSheet = parts[2].toUpperCase();
    var pCut = parts[3].toUpperCase();
    var pPinFlag = parts[4].toUpperCase();
    var pMeta = parts.slice(5).join('-');
    var normCore = [pPrefix, pSpec, pSheet, pCut, pPinFlag, pMeta].join('-');

    var expectedSig = hash36('SW_GLASS_FAB_ONLY_V137|' + normCore);
    if (sig !== expectedSig) {
      return { ok: false, reason: 'sig' };
    }

    var metaStr = fromB64Url(pMeta);
    var meta = {};
    try { meta = JSON.parse(metaStr || '{}'); } catch (e) { return { ok: false, reason: 'sig' }; }

    var sheetParts = pSheet.split('X');
    var cutParts = pCut.split('X');
    var sh = parseFloat(sheetParts[0]) || 0;
    var sw = parseFloat(sheetParts[1]) || 0;
    var ch = parseFloat(cutParts[0]) || sh;
    var cw = parseFloat(cutParts[1]) || sw;

    if (pPinFlag === 'P1') {
      var cleanPin = String(enteredPin || '').replace(/\D/g, '').slice(0, 4);
      if (cleanPin.length !== 4) return { ok: false, reason: 'pin_req' };
      var checkPinHash = hash36('SWGLPIN|' + cleanPin + '|' + cleanNumStr(sh) + '|' + cleanNumStr(sw));
      if (checkPinHash !== meta.p) return { ok: false, reason: 'pin_bad' };
    }

    // Parse thick + gtype from pSpec (last 2 chars = gtype)
    var gtShort = pSpec.slice(-2);
    var thShort = pSpec.slice(0, -2);
    var glassType = (gtShort === 'CU' && meta.g) ? meta.g : getGlassTypeFull(gtShort);
    var thick = getThickFull(thShort);

    return {
      ok: true,
      code: normCore + '-' + sig,
      stockRef: meta.c || 'G-101',
      workshop: meta.w || 'Smart Worker Workshop',
      thick: thick,
      glassType: glassType,
      finishNote: meta.f || '',
      sheetH: sh,
      sheetW: sw,
      cutH: ch,
      cutW: cw,
      pinLocked: pPinFlag === 'P1'
    };
  };

  window.applyWastageV137I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      document.querySelectorAll('[data-wq-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-wq-i18n');
        if (!k) return;
        var next = tWq(k);
        if (el.textContent !== next) el.textContent = next;
      });
      var codeIn = document.getElementById('wq_fab_code_input');
      if (codeIn && codeIn.placeholder !== tWq('ph_code')) codeIn.placeholder = tWq('ph_code');
      var pinIn = document.getElementById('wq_fab_pin_input');
      if (pinIn && pinIn.placeholder !== tWq('ph_pin')) pinIn.placeholder = tWq('ph_pin');
      var srch = document.getElementById('wq_search_id');
      if (srch && srch.placeholder !== tWq('ph_search')) srch.placeholder = tWq('ph_search');
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  window.toggleWastageGlassFields = function () {
    var mat = document.getElementById('wq_mat_type') ? document.getElementById('wq_mat_type').value : 'Glass Piece';
    var isGlass = mat === 'Glass Piece';
    var idsShow = ['wq_glass_thick_wrap', 'wq_glass_extra_box', 'wq_glass_cut_box'];
    idsShow.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = isGlass ? '' : 'none';
    });
    var nonGlass = document.getElementById('wq_non_glass_spec_wrap');
    if (nonGlass) nonGlass.style.display = isGlass ? 'none' : '';
  };

  window.toggleWastageCustomGlass = function () {
    var gt = document.getElementById('wq_glass_type') ? document.getElementById('wq_glass_type').value : '';
    var wrap = document.getElementById('wq_custom_glass_wrap');
    if (wrap) wrap.style.display = (gt === 'Custom') ? '' : 'none';
  };

  window.clearGlassFabricatorReader = function () {
    var a = document.getElementById('wq_fab_code_input');
    var b = document.getElementById('wq_fab_pin_input');
    var c = document.getElementById('wq_scanned_result_card');
    if (a) a.value = '';
    if (b) b.value = '';
    if (c) c.style.display = 'none';
  };

  window.decodeGlassFabricatorCode = function () {
    var raw = document.getElementById('wq_fab_code_input') ? document.getElementById('wq_fab_code_input').value : '';
    var pin = document.getElementById('wq_fab_pin_input') ? document.getElementById('wq_fab_pin_input').value : '';
    var resCard = document.getElementById('wq_scanned_result_card');
    if (!resCard) return;

    var dec = window.verifyAndDecodeGlassCode(raw, pin);
    if (!dec.ok) {
      var msgKey = dec.reason === 'pin_req' ? 'denied_pin_req'
        : dec.reason === 'pin_bad' ? 'denied_pin_bad'
        : dec.reason === 'sig' ? 'denied_sig'
        : 'denied_non_glass';
      resCard.style.display = 'block';
      resCard.style.background = '#fef2f2';
      resCard.style.borderColor = '#dc2626';
      resCard.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">' +
        '<span style="font-size:0.84rem; font-weight:800; color:#b91c1c;"><i class="fa-solid fa-ban"></i> ' + tWq('denied_title') + '</span>' +
        '<button type="button" onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none; border:none; font-weight:800; color:#b91c1c; cursor:pointer;">✕</button>' +
        '</div>' +
        '<div style="font-size:0.76rem; font-weight:700; color:#7f1d1d;">' + tWq(msgKey) + '</div>';
      return;
    }

    var sheetSqft = ((dec.sheetH * dec.sheetW) / 144).toFixed(2);
    var cutSqft = ((dec.cutH * dec.cutW) / 144).toFixed(2);
    var shMm = Math.round(dec.sheetH * 25.4);
    var swMm = Math.round(dec.sheetW * 25.4);
    var chMm = Math.round(dec.cutH * 25.4);
    var cwMm = Math.round(dec.cutW * 25.4);
    var remH = Math.max(0, Math.round((dec.sheetH - dec.cutH) * 100) / 100);
    var remW = Math.max(0, Math.round((dec.sheetW - dec.cutW) * 100) / 100);
    var fits = (dec.cutH <= dec.sheetH && dec.cutW <= dec.sheetW) || (dec.cutH <= dec.sheetW && dec.cutW <= dec.sheetH);
    var pcs = fits ? Math.max(1, Math.floor(dec.sheetH / dec.cutH) * Math.floor(dec.sheetW / dec.cutW)) : 0;

    // Simple proportional SVG cutting diagram
    var pctH = dec.sheetH > 0 ? Math.min(100, Math.round((dec.cutH / dec.sheetH) * 100)) : 100;
    var pctW = dec.sheetW > 0 ? Math.min(100, Math.round((dec.cutW / dec.sheetW) * 100)) : 100;

    resCard.style.display = 'block';
    resCard.style.background = '#f0fdf4';
    resCard.style.borderColor = '#16a34a';
    resCard.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px;">' +
      '<span style="font-size:0.84rem; font-weight:800; color:#166534;"><i class="fa-solid fa-circle-check"></i> ' + tWq('verified_glass') + ' (' + dec.stockRef + ')</span>' +
      '<button type="button" onclick="this.parentElement.parentElement.style.display=\'none\'" style="background:none; border:none; font-weight:800; cursor:pointer;">✕</button>' +
      '</div>' +
      '<div style="font-size:0.72rem; font-weight:700; color:#475569; margin-bottom:6px;">Workshop: <b>' + dec.workshop + '</b>' + (dec.pinLocked ? ' • <span style="color:#0369a1;"><i class="fa-solid fa-key"></i> PIN Verified</span>' : '') + '</div>' +
      '<div style="background:#fff; border:1px solid #bbf7d0; border-radius:9px; padding:9px; margin-bottom:8px;">' +
      '<div style="font-size:0.9rem; font-weight:800; color:#0f172a; margin-bottom:3px;">' + dec.thick + ' • ' + dec.glassType + '</div>' +
      (dec.finishNote ? '<div style="font-size:0.78rem; font-weight:800; color:#7c3aed; margin-bottom:4px;"><i class="fa-solid fa-wand-magic-sparkles"></i> Finish / Print / Sticker: ' + dec.finishNote + '</div>' : '') +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:6px;">' +
      '<div style="background:#f8fafc; padding:6px 8px; border-radius:7px; border:1px solid #e2e8f0;">' +
      '<div style="font-size:0.64rem; color:#64748b; font-weight:700;">GLASS SHEET SIZE</div>' +
      '<div style="font-size:0.84rem; font-weight:800; color:#0f172a;">' + dec.sheetH + '" × ' + dec.sheetW + '"</div>' +
      '<div style="font-size:0.66rem; color:#475569;">' + shMm + ' × ' + swMm + ' mm (' + sheetSqft + ' Sq.Ft)</div>' +
      '</div>' +
      '<div style="background:#eff6ff; padding:6px 8px; border-radius:7px; border:1px solid #93c5fd;">' +
      '<div style="font-size:0.64rem; color:#1d4ed8; font-weight:800;">CUT SIZE REQUIRED</div>' +
      '<div style="font-size:0.84rem; font-weight:800; color:#be123c;">' + dec.cutH + '" × ' + dec.cutW + '"</div>' +
      '<div style="font-size:0.66rem; color:#1e40af;">' + chMm + ' × ' + cwMm + ' mm (' + cutSqft + ' Sq.Ft)</div>' +
      '</div></div></div>' +
      '<div style="background:#fff; border:1px dashed #0284c7; border-radius:9px; padding:8px; margin-bottom:6px;">' +
      '<div style="font-size:0.68rem; font-weight:800; color:#0369a1; margin-bottom:5px;">GLASS CUTTING PREVIEW (' + (fits ? (pcs + ' Pc(s) Fit') : 'Check Sheet Size') + '):</div>' +
      '<div style="position:relative; width:100%; height:64px; background:#e2e8f0; border:1.5px solid #64748b; border-radius:6px; overflow:hidden;">' +
      '<div style="position:absolute; top:0; left:0; width:' + pctW + '%; height:' + pctH + '%; background:#38bdf8; border-right:2px dashed #0369a1; border-bottom:2px dashed #0369a1; display:flex; align-items:center; justify-content:center; color:#0f172a; font-size:0.7rem; font-weight:800;">CUT: ' + dec.cutH + '"×' + dec.cutW + '"</div>' +
      '</div>' +
      '<div style="font-size:0.68rem; font-weight:700; color:#334155; margin-top:5px;">Offcut Leftover: <b>' + (remH > 0 || remW > 0 ? ('H-Rem ' + remH + '" / W-Rem ' + remW + '"') : 'Full Sheet Cut (0" Leftover)') + '</b></div>' +
      '</div>';
  };

  // Override addManualWastagePiece to support modern glass fields + Glass-Only Fabricator Code
  window.addManualWastagePiece = function () {
    var mat = document.getElementById('wq_mat_type') ? document.getElementById('wq_mat_type').value : 'Glass Piece';
    var hRaw = document.getElementById('wq_h') ? document.getElementById('wq_h').value.trim() : '';
    var wRaw = document.getElementById('wq_w') ? document.getElementById('wq_w').value.trim() : '';
    var hIn = typeof parseInputToInches === 'function' ? parseInputToInches(hRaw, 'in') : (parseFloat(hRaw) || 0);
    var wIn = typeof parseInputToInches === 'function' ? parseInputToInches(wRaw, 'in') : (parseFloat(wRaw) || 0);

    if (!hIn || hIn <= 0 || !wIn || wIn <= 0) {
      alert('Please enter valid Height and Width in Inches!');
      return;
    }

    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    var isGlass = (mat === 'Glass Piece');
    var nextNum = 101 + stock.length;
    var code = (isGlass ? 'G-' : 'W-') + nextNum;
    while (stock.some(function (x) { return x.code === code; })) {
      nextNum++;
      code = (isGlass ? 'G-' : 'W-') + nextNum;
    }

    var item = {
      id: 'SW_' + Date.now(),
      code: code,
      mat: mat,
      h_in: hIn,
      w_in: wIn,
      sizeStr: cleanNumStr(hIn) + '" × ' + cleanNumStr(wIn) + '"',
      sqft: ((hIn * wIn) / 144).toFixed(2),
      used: false,
      date: new Date().toLocaleDateString('en-GB'),
      ownerKey: typeof getWastageOwnerKey === 'function' ? getWastageOwnerKey() : 'ID-LOCAL'
    };

    if (isGlass) {
      var thick = document.getElementById('wq_glass_thick') ? document.getElementById('wq_glass_thick').value : '5mm';
      var gType = document.getElementById('wq_glass_type') ? document.getElementById('wq_glass_type').value : 'Clear';
      var customName = document.getElementById('wq_custom_glass_name') ? document.getElementById('wq_custom_glass_name').value.trim() : '';
      var finishNote = document.getElementById('wq_glass_finish') ? document.getElementById('wq_glass_finish').value.trim() : '';
      var reqCutH = parseFloat(document.getElementById('wq_req_cut_h') ? document.getElementById('wq_req_cut_h').value : '') || hIn;
      var reqCutW = parseFloat(document.getElementById('wq_req_cut_w') ? document.getElementById('wq_req_cut_w').value : '') || wIn;
      var setPin = (document.getElementById('wq_set_pin') ? document.getElementById('wq_set_pin').value : '').replace(/\D/g, '').slice(0, 4);

      var displayGlass = (gType === 'Custom' && customName) ? customName : gType;
      item.thick = thick;
      item.glassType = gType;
      item.customGlass = customName;
      item.finishNote = finishNote;
      item.cut_h_in = reqCutH;
      item.cut_w_in = reqCutW;
      item.pin = setPin;
      item.spec = thick + ' ' + displayGlass + (finishNote ? ' (' + finishNote + ')' : '');
      item.fabCode = window.buildGlassFabricatorCode(item);
    } else {
      var spec = document.getElementById('wq_spec') ? document.getElementById('wq_spec').value.trim() : '';
      item.spec = spec || mat;
      item.fabCode = ''; // Strictly NO Fabricator Code for non-glass materials!
    }

    stock.unshift(item);
    if (typeof saveWastageQrStock === 'function') saveWastageQrStock(stock);

    ['wq_h', 'wq_w', 'wq_req_cut_h', 'wq_req_cut_w', 'wq_glass_finish', 'wq_spec', 'wq_custom_glass_name'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = '';
    });
    window.renderWastageQrStockList();
  };

  // Generate Professional English-Only Glass Cutting PDF for Glass Fabricator
  window.downloadGlassFabricatorPdf = function (itemId) {
    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    var item = stock.find(function (x) { return x.id === itemId; });
    if (!item || item.mat !== 'Glass Piece') {
      alert('Glass Cutting PDF is only available for Glass items.');
      return;
    }
    if (!item.fabCode) {
      item.fabCode = window.buildGlassFabricatorCode(item);
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine not ready. Please refresh once.');
      return;
    }

    var doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var shop = getWorkshopName();
    var phone = getWorkshopPhone();
    var sh = parseFloat(item.h_in) || 0;
    var sw = parseFloat(item.w_in) || 0;
    var ch = parseFloat(item.cut_h_in) || sh;
    var cw = parseFloat(item.cut_w_in) || sw;
    var shMm = Math.round(sh * 25.4), swMm = Math.round(sw * 25.4);
    var chMm = Math.round(ch * 25.4), cwMm = Math.round(cw * 25.4);
    var remH = Math.max(0, Math.round((sh - ch) * 100) / 100);
    var remW = Math.max(0, Math.round((sw - cw) * 100) / 100);

    // Header Banner
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(shop.toUpperCase(), 14, 14);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(148, 163, 184);
    var _actFabP = (typeof window.getActiveProjectRecord === 'function') ? window.getActiveProjectRecord() : null;
    var _fabParty = (_actFabP && _actFabP.name) ? ('Party: ' + _actFabP.name + (_actFabP.site ? (' | Site: ' + _actFabP.site) : '')) : 'SMART WORKER PRO';
    doc.text('GLASS FABRICATOR CUTTING SLIP  |  ' + _fabParty, 14, 21);
    if (phone) doc.text('Contact: ' + phone + '   |   Date: ' + (item.date || ''), 14, 27);
    else doc.text('Date: ' + (item.date || ''), 14, 27);

    // Glass Fabricator Only Code Box
    doc.setFillColor(240, 249, 255);
    doc.setDrawColor(2, 132, 199);
    doc.setLineWidth(0.7);
    doc.roundedRect(14, 40, 182, 34, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(3, 105, 161);
    doc.text('GLASS FABRICATOR CUTTING CODE (FOR GLASS FABRICATORS ONLY):', 20, 48);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    var codeLines = doc.splitTextToSize(item.fabCode, 170);
    doc.text(codeLines, 20, 56);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(71, 85, 105);
    doc.text('Open Smart Worker Pro -> Glass & Offcut Code -> Enter this GLC code to auto-load cutting plan offline.' + (item.pin ? ' (PIN Protected)' : ''), 20, 69);

    // Glass Specification Table
    var y = 84;
    doc.setFillColor(241, 245, 249);
    doc.rect(14, y, 182, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('GLASS SPECIFICATION & CUTTING DETAILS', 18, y + 6.2);
    y += 14;

    var rows = [
      ['Stock Ref No.', item.code],
      ['Glass Thickness', item.thick || '5mm'],
      ['Glass Type / Design', (item.glassType === 'Custom' && item.customGlass) ? item.customGlass : (item.glassType || item.spec)],
      ['Print / Sticker / Finish', item.finishNote || 'Standard (No Extra Print/Sticker)'],
      ['Available Sheet Size', cleanNumStr(sh) + '" x ' + cleanNumStr(sw) + '"  (' + shMm + ' x ' + swMm + ' mm)  |  ' + ((sh * sw) / 144).toFixed(2) + ' Sq.Ft'],
      ['Required Cut Size', cleanNumStr(ch) + '" x ' + cleanNumStr(cw) + '"  (' + chMm + ' x ' + cwMm + ' mm)  |  ' + ((ch * cw) / 144).toFixed(2) + ' Sq.Ft'],
      ['Remaining Offcut', (remH > 0 || remW > 0) ? ('H-Rem ' + remH + '" / W-Rem ' + remW + '"') : 'Full Sheet Cut (0" Offcut)'],
      ['Access Mode', item.pin ? 'Glass Fabricator Only (4-Digit PIN Locked)' : 'Glass Fabricator Only (GLC Verified)']
    ];

    doc.setFontSize(9.5);
    rows.forEach(function (r, idx) {
      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(14, y - 4.5, 182, 8.5, 'F');
      }
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(51, 65, 85);
      doc.text(r[0], 18, y + 1);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(String(r[1]), 72, y + 1);
      y += 9;
    });

    // Visual Cutting Diagram on PDF
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(3, 105, 161);
    doc.text('SHEET CUTTING DIAGRAM (PROPORTIONAL):', 14, y);
    y += 5;

    var boxW = 120, boxH = 55;
    doc.setFillColor(226, 232, 240);
    doc.setDrawColor(100, 116, 139);
    doc.rect(14, y, boxW, boxH, 'FD');

    var cutDrawW = sw > 0 ? Math.min(boxW, Math.max(24, (cw / sw) * boxW)) : boxW;
    var cutDrawH = sh > 0 ? Math.min(boxH, Math.max(18, (ch / sh) * boxH)) : boxH;
    doc.setFillColor(186, 230, 253);
    doc.setDrawColor(2, 132, 199);
    doc.rect(14, y, cutDrawW, cutDrawH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('CUT: ' + cleanNumStr(ch) + '" x ' + cleanNumStr(cw) + '"', 18, y + Math.min(cutDrawH - 4, 12));
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('FULL SHEET: ' + cleanNumStr(sh) + '" x ' + cleanNumStr(sw) + '"', 14, y + boxH + 6);

    doc.save('Glass_Cut_' + item.code + '.pdf');
  };

  window.copyGlassFabCode = function (codeStr) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(codeStr).then(function () {
        alert('Glass Fabricator Code Copied!');
      }).catch(function () { prompt('Copy Glass Fabricator Code:', codeStr); });
    } else {
      prompt('Copy Glass Fabricator Code:', codeStr);
    }
  };

  window.shareGlassFabWhatsApp = function (itemId) {
    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    var item = stock.find(function (x) { return x.id === itemId; });
    if (!item || item.mat !== 'Glass Piece') return;
    if (!item.fabCode) item.fabCode = window.buildGlassFabricatorCode(item);
    var msg = '*GLASS CUTTING CODE (Glass Fabricators Only)*\n' +
      'Workshop: ' + getWorkshopName() + '\n' +
      'Glass: ' + item.spec + '\n' +
      'Sheet: ' + item.sizeStr + '\n' +
      'Cut Required: ' + cleanNumStr(item.cut_h_in || item.h_in) + '" x ' + cleanNumStr(item.cut_w_in || item.w_in) + '"\n' +
      'Code: ' + item.fabCode + '\n' +
      (item.pin ? '(PIN Protected - Ask workshop for 4-digit PIN)\n' : '') +
      'Enter this code in Smart Worker Pro -> Glass & Offcut Code.';
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
  };

  // Override renderWastageQrStockList with Clean No-QR Code Cards + PDF & WhatsApp actions
  window.renderWastageQrStockList = function () {
    var container = document.getElementById('wq_stock_list_container');
    if (!container) return;
    if (typeof updateWastageOwnerBadge === 'function') updateWastageOwnerBadge();
    window.applyWastageV137I18n();

    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    var searchQ = (document.getElementById('wq_search_id') ? document.getElementById('wq_search_id').value : '').trim().toLowerCase();
    var reqH = parseFloat(document.getElementById('wq_check_h') ? document.getElementById('wq_check_h').value : '') || 0;
    var reqW = parseFloat(document.getElementById('wq_check_w') ? document.getElementById('wq_check_w').value : '') || 0;

    var filtered = stock.filter(function (item) {
      if (searchQ) {
        var hay = ((item.code || '') + ' ' + (item.fabCode || '') + ' ' + (item.mat || '') + ' ' + (item.spec || '')).toLowerCase();
        if (hay.indexOf(searchQ) === -1) return false;
      }
      if (reqH > 0 && reqW > 0) {
        var fit1 = (item.h_in >= reqH && item.w_in >= reqW);
        var fit2 = (item.h_in >= reqW && item.w_in >= reqH);
        if (!fit1 && !fit2) return false;
      }
      return true;
    });

    if (!filtered.length) {
      container.innerHTML = '<div style="text-align:center; padding:18px 12px; color:#64748b; font-size:0.78rem; background:#f8fafc; border:1.5px dashed #cbd5e1; border-radius:10px;">' + tWq('empty_stock') + '</div>';
      return;
    }

    container.innerHTML = filtered.map(function (item) {
      var isGlass = (item.mat === 'Glass Piece');
      if (isGlass && !item.fabCode) {
        item.fabCode = window.buildGlassFabricatorCode(item);
      }
      var borderCol = item.used ? '#cbd5e1' : (isGlass ? '#0284c7' : '#64748b');
      var bgCol = item.used ? '#f8fafc' : '#ffffff';
      var badgeHtml = isGlass
        ? '<span style="font-size:0.62rem; font-weight:800; background:#e0f2fe; color:#0369a1; padding:2px 7px; border-radius:99px;">' + tWq('glass_code_tag') + (item.pin ? ' • PIN' : '') + '</span>'
        : '<span style="font-size:0.62rem; font-weight:800; background:#f1f5f9; color:#475569; padding:2px 7px; border-radius:99px;"><i class="fa-solid fa-lock"></i> ' + tWq('private_only_tag') + '</span>';

      var fabBox = isGlass
        ? '<div style="background:#f0f9ff; border:1px dashed #0284c7; border-radius:8px; padding:7px 8px; margin:7px 0;">' +
          '<div style="font-size:0.66rem; font-weight:800; color:#0369a1; margin-bottom:2px;">GLASS CUT CODE:</div>' +
          '<div style="font-family:monospace; font-size:0.72rem; font-weight:800; color:#0f172a; word-break:break-all;">' + escapeHtml(item.fabCode) + '</div>' +
          '<div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:7px;">' +
          '<button type="button" onclick="downloadGlassFabricatorPdf(\'' + escapeHtml(item.id) + '\')" style="flex:1; min-width:95px; background:#dc2626; color:#fff; border:none; padding:7px 8px; border-radius:7px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-file-pdf"></i> ' + tWq('btn_pdf') + '</button>' +
          '<button type="button" onclick="shareGlassFabWhatsApp(\'' + escapeHtml(item.id) + '\')" style="flex:1; min-width:85px; background:#16a34a; color:#fff; border:none; padding:7px 8px; border-radius:7px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-brands fa-whatsapp"></i> ' + tWq('btn_wa') + '</button>' +
          '<button type="button" onclick="copyGlassFabCode(\'' + escapeHtml(String(item.fabCode || '').replace(/'/g, '')) + '\')" style="background:#0f172a; color:#fff; border:none; padding:7px 9px; border-radius:7px; font-size:0.72rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-copy"></i> ' + tWq('btn_copy') + '</button>' +
          '</div></div>'
        : '';

      return '<div style="background:' + bgCol + '; border:1.5px solid ' + borderCol + '; border-radius:11px; padding:10px; opacity:' + (item.used ? '0.65' : '1') + ';">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">' +
        '<span style="font-size:0.86rem; font-weight:800; color:#0f172a;">#' + escapeHtml(item.code) + ' • ' + escapeHtml(item.mat) + '</span>' +
        badgeHtml +
        '</div>' +
        '<div style="font-size:0.82rem; font-weight:800; color:#be123c;">Sheet: ' + escapeHtml(item.sizeStr) + ' (' + escapeHtml(item.sqft) + ' Sq.Ft)' +
        (isGlass && (item.cut_h_in || item.cut_w_in) ? ' &nbsp;|&nbsp; <span style="color:#0369a1;">Cut: ' + cleanNumStr(item.cut_h_in) + '" × ' + cleanNumStr(item.cut_w_in) + '"</span>' : '') +
        '</div>' +
        '<div style="font-size:0.74rem; font-weight:700; color:#334155; margin-top:2px;">' + escapeHtml(item.spec || '') + ' <span style="color:#94a3b8; font-weight:600;">(' + escapeHtml(item.date || '') + ')</span></div>' +
        fabBox +
        '<div style="display:flex; justify-content:flex-end; gap:8px; margin-top:6px;">' +
        '<button type="button" onclick="toggleWastageItemUsed(\'' + item.id + '\')" style="background:' + (item.used ? '#64748b' : '#f1f5f9') + '; color:' + (item.used ? '#fff' : '#334155') + '; border:1px solid #cbd5e1; padding:5px 10px; border-radius:7px; font-size:0.7rem; font-weight:800; cursor:pointer;">' + (item.used ? '✓ Used' : 'Mark Used') + '</button>' +
        '<button type="button" onclick="deleteWastageItem(\'' + item.id + '\')" style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; padding:5px 10px; border-radius:7px; font-size:0.7rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>' +
        '</div></div>';
    }).join('');
  };

  window.toggleWastageItemUsed = function (itemId) {
    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    stock.forEach(function (x) { if (x.id === itemId) x.used = !x.used; });
    if (typeof saveWastageQrStock === 'function') saveWastageQrStock(stock);
    window.renderWastageQrStockList();
  };

  window.deleteWastageItem = function (itemId) {
    var stock = typeof getWastageQrStock === 'function' ? getWastageQrStock() : [];
    stock = stock.filter(function (x) { return x.id !== itemId; });
    if (typeof saveWastageQrStock === 'function') saveWastageQrStock(stock);
    window.renderWastageQrStockList();
  };

  // Hook into language changes & screen open cleanly via IIFE wrapper
  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
      try { window.applyWastageV137I18n(); } catch (e) {}
      finally { if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false; }
      return res;
    };
  }

  var _origOpenScreen = window.openScreen;
  if (typeof _origOpenScreen === 'function') {
    window.openScreen = function (screenName, title) {
      var res = _origOpenScreen.apply(this, arguments);
      if (screenName === 'wastage_qr') {
        try {
          window.toggleWastageGlassFields();
          window.applyWastageV137I18n();
          window.renderWastageQrStockList();
        } catch (e) {}
      }
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    try {
      window.toggleWastageGlassFields();
      window.applyWastageV137I18n();
    } catch (e) {}
  });
})();




