// =========================================================================
// SMART WORKER PRO v172 - MODULE 2: pdf_calc.js
// All PDF Generator Functions & Android Standard/Scientific/Unit Calculator
// =========================================================================

// 5. DEDICATED SHEET CUTTING DRAWING PDF (Visual Diagrams Only: Sheet #1, Sheet #2...)
function exportSheetLayoutPdf(filename, title, acpList) {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }

  var stockDim = (typeof getSelectedGlassStockSheetDims === 'function' && filename.indexOf('Glass') !== -1)
    ? getSelectedGlassStockSheetDims()
    : { sL: 96.0, sW: 48.0, label: '4\'x8\' (96" x 48")' };

  var sheets = (typeof packGlassPanelsMinWaste === 'function')
    ? packGlassPanelsMinWaste(acpList, stockDim.sL, stockDim.sW)
    : packPanelsOn4x8Sheets(acpList);

  if (sheets.length === 0) {
    alert("No Sheet panels calculated yet! Please calculate Glass or ACP Sheet first.");
    return;
  }

  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) {
    alert("PDF library is loading, please try again in a moment.");
    return;
  }

  // Build QR payload for this Sheet Drawing order
  var sheetDict = {};
  (acpList || []).forEach(function(itm, idx) {
    var cutS = itm.cutStr || (toFractionInch(itm.h_in) + ' x ' + toFractionInch(itm.w_in));
    var rTag = itm.rowTag || ('G' + (idx + 1));
    var sp = itm.spec || '5 mm Clear';
    var k = cutS + ' (' + rTag + ') || ' + sp;
    sheetDict[k] = (sheetDict[k] || 0) + (itm.qty || 1);
  });
  var sheetCodeVal = (Math.round(stockDim.sL) + 'x' + Math.round(stockDim.sW));
  var orderQrPayload = (typeof buildGlassOrderQrPayload === 'function')
    ? buildGlassOrderQrPayload(title, sheetDict, sheetCodeVal)
    : '';
  if (orderQrPayload) window.lastGeneratedGlassOrderCode = orderQrPayload;

  var doc = new jsPDF('l', 'mm', 'a4');
  var today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});

  sheets.forEach(function(sh, idx) {
    if (idx > 0) doc.addPage('a4', 'l');

    drawDocHeaderWithLogo(doc, "4'x8' SHEET CUTTING LABOUR DRAWING - SHEET #" + sh.sheetNo, title, [190, 18, 60]);

    // Info Bar
    doc.setFillColor(255, 241, 242);
    doc.rect(14, 32, 269, 7, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(159, 18, 57);
    var modeTxt = sh.isHalfSheetOnly ? 'HALF SHEET NEEDED (4x4 / 48" x 48")' : 'FULL SHEET (' + Math.round(sh.sheetL) + '" x ' + Math.round(sh.sheetW) + '")';
    doc.text("SHEET #" + sh.sheetNo + " OF " + sheets.length + "   |   BOARD: " + modeTxt + "   |   PIECES ON THIS SHEET: " + sh.placed.length + " PCS   |   DATE: " + today, 18, 36.8);

    var startX = 22.0;
    var startY = 48.0;
    var scaleMm = Math.min(220.0 / sh.sheetL, 114.0 / sh.sheetW);
    var boardW = sh.sheetL * scaleMm;
    var boardH = sh.sheetW * scaleMm;

    // Outer Sheet Rectangle
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.7);
    doc.rect(startX, startY, boardW, boardH, 'FD');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('<---  ' + Math.round(sh.sheetL) + '" (' + (sh.sheetL/12).toFixed(0) + ' FT) FULL SHEET LENGTH  --->', startX + (boardW / 2), startY - 3, { align: "center" });
    doc.text(Math.round(sh.sheetW) + '"', startX - 2.5, startY + (boardH / 2), { align: "right" });

    sh.placed.forEach(function(p) {
      var rx = startX + (p.x * scaleMm);
      var ry = startY + (p.y * scaleMm);
      var rw = p.w * scaleMm;
      var rh = p.h * scaleMm;

      doc.setFillColor(219, 234, 254);
      doc.setDrawColor(29, 78, 216);
      doc.setLineWidth(0.5);
      doc.rect(rx, ry, rw, rh, 'FD');

      var cx = rx + (rw / 2);
      var cy = ry + (rh / 2);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(30, 58, 138);
      doc.text((p.tag || "PANEL") + " #" + p.pieceNum, cx, cy - 2.5, { align: "center" });

      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(p.dimXStr + " x " + p.dimYStr, cx, cy + 3, { align: "center" });
    });

    if (sh.isHalfSheetOnly) {
      var halfX = startX + ((sh.sheetL / 2.0) * scaleMm);
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.6);
      doc.line(halfX, startY, halfX, startY + boardH);
      doc.setFontSize(9);
      doc.setTextColor(220, 38, 38);
      doc.text('HALF SHEET CUT LINE (' + Math.round(sh.sheetL / 2) + '")', halfX + 2.5, startY + 9);
    }

    if (sh.wasteRight >= 0.5) {
      var wx = startX + (sh.maxRightX * scaleMm) + ((sh.wasteRight * scaleMm) / 2);
      var wy = startY + ((sh.maxBotY * scaleMm) / 2);
      doc.setFontSize(9);
      doc.setTextColor(146, 64, 14);
      var rTitle = sh.wasteRight >= 18.0 ? "OFFCUT" : "TRIM";
      doc.text(rTitle, wx, wy - 2, { align: "center" });
      doc.text(toFractionInch(sh.wasteRight) + ' x ' + Math.round(sh.sheetW) + '"', wx, wy + 3, { align: "center" });
    }

    if (sh.wasteBot >= 0.5) {
      var bwx = startX + ((sh.maxRightX * scaleMm) / 2);
      var bwy = startY + (sh.maxBotY * scaleMm) + ((sh.wasteBot * scaleMm) / 2) + 1.5;
      doc.setFontSize(8.5);
      doc.setTextColor(146, 64, 14);
      doc.text("BOTTOM OFFCUT: " + toFractionInch(sh.wasteBot) + " x " + toFractionInch(sh.maxRightX), bwx, bwy, { align: "center" });
    }

    // Right-Side Scannable QR Box on the Sheet Drawing PDF for Glass Fabricator
    if (orderQrPayload) {
      var qrBoxX = startX + boardW + 5;
      var qrBoxY = startY;
      var qrBoxW = 283 - qrBoxX;
      if (qrBoxW >= 34) {
        var shortSheetId = (typeof generateShortGlassOrderId === 'function') ? generateShortGlassOrderId(orderQrPayload) : 'G-101';
        doc.setFillColor(240, 249, 255);
        doc.setDrawColor(2, 132, 199);
        doc.setLineWidth(0.5);
        doc.roundedRect(qrBoxX, qrBoxY, qrBoxW, Math.min(boardH, 42), 2, 2, 'FD');

        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.setTextColor(3, 105, 161);
        doc.text("GLASS ORDER CODE", qrBoxX + (qrBoxW / 2), qrBoxY + 7, { align: "center" });
        doc.setFontSize(6.5);
        doc.setTextColor(15, 118, 110);
        doc.text("(GLASS FABRICATOR)", qrBoxX + (qrBoxW / 2), qrBoxY + 11.5, { align: "center" });

        doc.setFillColor(15, 23, 42);
        doc.roundedRect(qrBoxX + 3, qrBoxY + 14.5, qrBoxW - 6, 10, 1.5, 1.5, 'F');
        doc.setFont("courier", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(251, 191, 36);
        doc.text(String(shortSheetId), qrBoxX + (qrBoxW / 2), qrBoxY + 21, { align: "center" });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(6.3);
        doc.setTextColor(30, 41, 59);
        var tipLines = doc.splitTextToSize("Enter this Code in Smart Worker Pro -> Glass Cutting to auto-load sizes.", qrBoxW - 4);
        doc.text(tipLines, qrBoxX + 2, qrBoxY + 29);
      }
    }

    // Footer instruction box + Order Code
    var footY = startY + boardH + 6;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(startX, footY, 261, 18, 2, 2, 'FD');

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    var firstCut = sh.placed[0] ? sh.placed[0].cutStr : "-";
    doc.text("SHEET #" + sh.sheetNo + " SUMMARY: Cut " + sh.placed.length + " Pcs (e.g. " + firstCut + ")  |  Used: " + sh.usedSqFt.toFixed(1) + " Sq.Ft / " + sh.sheetSqFt.toFixed(1) + " Sq.Ft", startX + 4, footY + 5.5);
    doc.setTextColor(180, 83, 9);
    doc.text("Remaining Right Offcut: " + toFractionInch(sh.wasteRight) + ' x ' + Math.round(sh.sheetW) + '"   |   Remaining Bottom Offcut: ' + toFractionInch(sh.wasteBot) + " x " + toFractionInch(sh.maxRightX), startX + 4, footY + 10.5);
    if (orderQrPayload) {
      doc.setFont("courier", "bold");
      doc.setFontSize(6.8);
      doc.setTextColor(15, 118, 110);
      var sId = generateShortGlassOrderId(orderQrPayload); doc.setFont("helvetica", "bold"); doc.setFontSize(9.5); doc.text("4-DIGIT GLASS ORDER CODE: " + sId + "  (Type in Glass Cutting -> ENTER 4-DIGIT CODE or Scan QR)", startX + 4, footY + 15.5);
    }
  });

  doc.save(filename + ".pdf");
}



// ================================================================
 // 4 DEDICATED WORKSHOP PDF GENERATORS (CUTTING, GLASS, ALU, HARDWARE)
 // ================================================================

 // Helper: Parse hardware items from output text
 function extractHardwareList(text) {
 const hwTotals = {};
 const lines = text.split('\n');
 let inHw = false;
 lines.forEach(l => {
 l = l.trim();
 if (l.includes('HARDWARE')) { inHw = true; return; }
 if (inHw) {
 if (l.startsWith('---') || l.startsWith('[') || l.startsWith('===')) { inHw = false; return; }
 if (l.startsWith('>')) {
 const itemLine = l.replace(/^>\s*/, '');
 if (itemLine.includes(':')) {
 const parts = itemLine.split(':');
 const name = parts[0].trim();
 const valStr = parts.slice(1).join(':').trim();
 const numMatch = valStr.match(/[0-9]+(?:\.[0-9]+)?/);
 const unit = valStr.replace(/[0-9]+(?:\.[0-9]+)?/, '').trim() || 'Pcs';
 if (numMatch) {
 const qty = parseFloat(numMatch[0]);
 if (!hwTotals[name]) hwTotals[name] = { qty: 0, unit: unit };
 hwTotals[name].qty += qty;
 } else {
 if (!hwTotals[name]) hwTotals[name] = { qty: valStr, unit: '' };
 }
 }
 }
 }
 });
 return hwTotals;
 }

 // 1. DEDICATED HORIZONTAL CUTTING SHEET PDF (Landscape, Horizontal Columns, Zero Extra Clutter)
function exportPartitionProCutPdf(filename) {
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) { alert("PDF library is loading, please try again in a moment."); return; }
  const doc = new jsPDF('p', 'mm', 'a4');
  const today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});

  pt_pdf_jobs.forEach(function(job, jIdx) {
    if (jIdx > 0) doc.addPage();
    drawDocHeaderWithLogo(doc, "WORKSHOP CUTTING SHEET — PARTITION, DOOR & WINDOW", job.jobTitle, [25, 42, 74]);

    let y = 33;
    // Job Meta Info Banner
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, y, 182, 16, 2, 2, 'FD');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text("JOB: " + job.jobTitle + "    |    DATE: " + today, 17, y + 5.2);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(51, 65, 85);
    doc.text("Tube: " + job.tubeLabel + "   |   Alu: " + job.aluLabel, 17, y + 10.0);
    doc.text("Outer Frame: " + job.outerConfig, 17, y + 14.3);
    y += 20;

    function addSectionTable(heading, headerRgb, headCols, rows) {
      if (!rows || !rows.length) return;
      if (y > 255) { doc.addPage(); y = 16; }
      doc.setFillColor(headerRgb[0], headerRgb[1], headerRgb[2]);
      doc.rect(14, y, 182, 6.5, 'F');
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.3);
      doc.setTextColor(255, 255, 255);
      doc.text(heading, 17, y + 4.5);
      y += 6.5;

      doc.autoTable({
        startY: y,
        head: [headCols],
        body: rows,
        theme: 'grid',
        margin: { left: 14, right: 14 },
        headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', fontSize: 7.5, cellPadding: 2 },
        bodyStyles: { fontSize: 7.8, textColor: [15, 23, 42], cellPadding: 2.2 },
        columnStyles: {
          0: { fontStyle: 'bold', cellWidth: 56 },
          1: { cellWidth: 54 },
          2: { fontStyle: 'bold', textColor: [3, 105, 161], cellWidth: 44 },
          3: { halign: 'center', fontStyle: 'bold', cellWidth: 28 }
        },
        didDrawPage: function(data) { y = data.cursor.y + 4; }
      });
      y = doc.lastAutoTable.finalY + 5;
    }

    // 1. PARTITION FRAME & DIVIDER PIPES
    addSectionTable(
      "1. PARTITION FRAME & DIVIDER PIPES",
      [30, 58, 138],
      ["Partition Pipe / Part", "Section Profile", "Exact Cut Size", "Qty"],
      job.partitionPipes.map(r => [r.part, r.profile, r.size, r.qty])
    );

    // 2. DOOR CUTTING LIST
    if (job.doorRows.length > 0) {
      addSectionTable(
        "2. DOOR CUTTING LIST (SHUTTER, RAILS & DOOR PANELS)",
        [180, 83, 9],
        ["Door Part", "Detail / Material", "Exact Cut Size", "Qty"],
        job.doorRows.map(r => [r.part, r.detail, r.size, r.qty])
      );
    }

    // 3. WINDOW CUTTING LIST
    if (job.windowRows.length > 0) {
      addSectionTable(
        "3. WINDOW CUTTING LIST (OUTER TRACK, SHUTTER & GLASS)",
        [109, 40, 217],
        ["Window Part", "System / Track", "Exact Cut Size", "Qty"],
        job.windowRows.map(r => [r.part, r.detail, r.size, r.qty])
      );
    }

    // 4. FIXED PARTITION PANELS (GLASS / ACP / JALI / WALL MINUS)
    if (job.panelRows.length > 0) {
      addSectionTable(
        "4. PARTITION FIXED GLASS / ACP / JALI & WALL MINUS",
        [15, 118, 110],
        ["Box / Section", "Material", "Exact Cut Size", "Qty / Area"],
        job.panelRows.map(r => [r.part, r.detail, r.size, r.qty])
      );
    }

    // 5. GLAZING CLIP (PARTITION + DOOR SAME!) & MATERIAL SUMMARY BOX
    if (job.clipSummary) {
      const cs = job.clipSummary;
      if (y > 240) { doc.addPage(); y = 16; }
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.5);
      doc.roundedRect(14, y, 182, 31, 2.5, 2.5, 'FD');

      doc.setFillColor(6, 95, 70);
      doc.rect(14, y, 182, 6.5, 'F');
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.3);
      doc.setTextColor(255, 255, 255);
      doc.text("5. GLAZING CLIP PURCHASE (PARTITION + DOOR SAME CLIP) & AREA SUMMARY", 17, y + 4.5);

      doc.setTextColor(6, 78, 59);
      doc.setFontSize(8.2);
      doc.setFont("helvetica", "bold");
      doc.text(
        "GLAZING CLIP TO BUY:  " + cs.clipLengths12 + " LENGTHS (12 Ft Clip)   [Total: " + cs.totalClipFt.toFixed(1) + " R.Ft = Partition " + cs.ptClipFt.toFixed(1) + " Ft + Door " + cs.doorClipFt.toFixed(1) + " Ft]",
        17, y + 12.2
      );
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.8);
      doc.setTextColor(15, 23, 42);
      doc.text("EPDM Rubber Gasket (Both Sides): " + cs.gasketFt.toFixed(1) + " R.Ft    |    Net Work Area: " + cs.netBillableSqFt.toFixed(2) + " Sq.Ft (Gross: " + cs.grossSqFt.toFixed(2) + (cs.minusWallSqFt > 0 ? ", Wall Minus: -" + cs.minusWallSqFt.toFixed(2) : "") + ")", 17, y + 18.5);
      doc.text("Total Glass: " + cs.totGlassPcs + " Pcs (" + cs.totGlassSqFt.toFixed(2) + " Sq.Ft)   |   4'x8' ACP Board: " + cs.acpSheets + " Sheet(s) (" + cs.totAcpPcs + " Pcs)   |   Jali: " + cs.totJaliPcs + " Pcs", 17, y + 24.5);
    }
  });

  doc.save(filename);
}

 function exportCutPdf(filename, title, outId, matId) {
  if (outId === 'pt_out' && Array.isArray(pt_pdf_jobs) && pt_pdf_jobs.length > 0) {
    if (!isAppActivated()) {
      alert("PRO activation is required to generate PDF documents.");
      openScreen('activation', 'PRO UPGRADE & PLANS');
      return;
    }
    exportPartitionProCutPdf(filename);
    return;
  }
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }

  const outEl = document.getElementById(outId);
  const outText = outEl ? outEl.textContent.trim() : "";
  if (!outText || outText.includes("here")) {
    alert("Please calculate at least one cutting size first!");
    return;
  }

  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) {
    alert("PDF library is loading, please try again in a moment.");
    return;
  }

  // Horizontal (Landscape) A4 Document
  const doc = new jsPDF('l', 'mm', 'a4');
  const today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});

  drawDocHeaderWithLogo(doc, "WORKSHOP JOB CARD - CUTTING SHEET (" + title.toUpperCase() + ")", "", [25, 42, 74]);

  doc.setFillColor(241, 245, 249);
  doc.rect(14, 32, 269, 6.5, 'F');
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text("DATE: " + today, 18, 36.5);

  const rawWindows = outText.split(/={10,}/);
  const parsedUnits = [];
  const allProfileHeaders = [];

  rawWindows.forEach(function(rw, winIdx) {
    const trimmed = rw.trim();
    if (!trimmed || trimmed.includes("ACCUMULATED MATERIAL PURCHASE")) return;

    let winTitle = "Unit #" + (winIdx + 1);
    const titleMatch = trimmed.match(/\[(.*?)\]/);
    if (titleMatch) winTitle = titleMatch[1];

    const lines = trimmed.split('\n');
    const unitProfiles = {};
    let section = "profiles";

    lines.forEach(function(l) {
      l = l.trim();
      if (!l || l.startsWith('[') || l.startsWith('===')) return;
      if (l.includes("HARDWARE") || l.includes("GLASS") || l.includes("INSTRUCTIONS") || l.includes("BILLING SLAB") || l.includes("MARKING") || l.includes("OPENINGS") || l.includes("SHEET CUTTING")) {
        section = "other";
        return;
      }
      if (l.includes("MOSQUITO NET") || l.includes("OUTER FRAME") || l.includes("SHUTTER") || l.includes("DOOR SASH") || l.includes("FRAME SECTIONS") || l.includes("TOP ROW DETAILS") || l.includes("BOTTOM ROW DETAILS")) {
        section = "profiles";
        return;
      }
      if (l.startsWith('---') || !l.startsWith('>')) return;
      if (l.startsWith('> Formula') || l.startsWith('> Height Formula') || l.startsWith('> Width Formula') || l.startsWith('> Glass Deduction')) return;

      const clean = l.replace(/^>\s*/, '');
      if (section === "profiles" && clean.indexOf(':') !== -1) {
        const parts = clean.split(':');
        const pName = parts[0].trim();
        const pVal = parts.slice(1).join(':').trim();
        if (/glass|board|beading|alu spec|jindal section|acp/i.test(pName)) return;
        unitProfiles[pName] = pVal;
        if (allProfileHeaders.indexOf(pName) === -1) {
          allProfileHeaders.push(pName);
        }
      }
    });

    if (Object.keys(unitProfiles).length > 0) {
      parsedUnits.push({
        index: parsedUnits.length + 1,
        title: winTitle,
        profiles: unitProfiles
      });
    }
  });

  let currentY = 41;

  if (parsedUnits.length > 0 && allProfileHeaders.length <= 8) {
    // Pure Horizontal Table: Profile names are columns across the top, each Window Unit is a single horizontal row!
    const tableHead = [['#', 'Window / Unit Size'].concat(allProfileHeaders)];
    const tableBody = parsedUnits.map(function(u) {
      const row = [u.index, u.title];
      allProfileHeaders.forEach(function(hName) {
        row.push(u.profiles[hName] || '-');
      });
      return row;
    });

    doc.autoTable({
      startY: currentY,
      head: tableHead,
      body: tableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'center'
      },
      styles: {
        fontSize: 8.5,
        cellPadding: 3,
        lineColor: [203, 213, 225],
        lineWidth: 0.25,
        fontStyle: 'bold',
        textColor: [15, 23, 42],
        halign: 'center'
      },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 52, halign: 'left' }
      }
    });
  } else {
    // Fallback Horizontal Grid for complex multi-section partitions (>8 distinct profile names)
    parsedUnits.forEach(function(u) {
      if (currentY > 175) { doc.addPage(); currentY = 16; }
      const pKeys = Object.keys(u.profiles);
      const pVals = pKeys.map(function(k) { return u.profiles[k]; });
      doc.autoTable({
        startY: currentY,
        head: [['Unit: ' + u.title].concat(pKeys)],
        body: [['Cut Size & Qty'].concat(pVals)],
        theme: 'grid',
        headStyles: {
          fillColor: [30, 58, 138],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 8,
          halign: 'center'
        },
        styles: {
          fontSize: 8.5,
          cellPadding: 2.5,
          fontStyle: 'bold',
          halign: 'center',
          textColor: [15, 23, 42]
        }
      });
      currentY = doc.lastAutoTable.finalY + 6;
    });
  }

  doc.save(filename + ".pdf");
 }

 // 2. DEDICATED GLASS CUTTING PDF (Horizontal, Only Glass Measurements & Qty, Zero Side Clutter)
 function exportGlassPdf(filename, title, glassDict, outId) {
    if (!isAppActivated()) {
        alert("PRO activation is required to generate PDF documents.");
        openScreen('activation', 'PRO UPGRADE & PLANS');
        return;
    }

    const u = document.getElementById(outId)?.getAttribute('data-unit') || 'inch';
    let body = [], sl = 1, totG = 0;
    for (let [k, q] of Object.entries(glassDict || {})) {
        if (k.toUpperCase().includes('ACP BOARD')) continue;
        let sizePart = k;
        let specPart = '5 mm Clear Glass';
        if (k.includes('||')) {
            let parts = k.split('||');
            sizePart = parts[0].trim();
            specPart = parts[1].trim();
        }
        body.push([sl++, sizePart, specPart, `${q} Pcs`, `[   ] Cut   [   ] Edge Polished`]);
        totG += q;
    }

    if (body.length === 0) {
        alert("No Glass panels found! Please calculate first (or if all panels are ACP Board / Jali, check 3. ALU PURCHASE PDF).");
        return;
    }

    var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    if (!jsPDF) {
        alert("PDF library is loading, please try again in a moment.");
        return;
    }

    const doc = new jsPDF('l', 'mm', 'a4');
    drawDocHeaderWithLogo(doc, `${String(title || 'GLASS').toUpperCase()} - GLASS CUTTING JOB CARD`, "", [2, 132, 199]);

    const today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});
    doc.setFillColor(224, 242, 254);
    doc.rect(14, 32, 269, 6.5, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(3, 105, 161);
    doc.text("DATE: " + today + "   |   TOTAL GLASS PANELS: " + totG + " PCS", 18, 36.5);

    const orderQrPayload = buildGlassOrderQrPayload(title, glassDict);
    window.lastGeneratedGlassOrderCode = orderQrPayload;

    doc.autoTable({
        startY: 41,
        head: [['SL', `GLASS CUTTING SIZE (H x W) [${u.toUpperCase()}]`, 'GLASS TYPE & THICKNESS', 'TOTAL QTY', 'GLASS SHOP CHECKLIST']],
        body: body,
        foot: [['', 'TOTAL GLASS PANELS REQUIRED', '', `${totG} Pcs`, '']],
        theme: 'grid',
        headStyles: { fillColor: [2, 132, 199], textColor: 255, fontStyle: 'bold', fontSize: 10.5, halign: 'center' },
        footStyles: { fillColor: [224, 242, 254], textColor: [3, 105, 161], fontStyle: 'bold', fontSize: 11.5, halign: 'center' },
        bodyStyles: { fontStyle: 'bold', fontSize: 11, textColor: [15, 23, 42] },
        columnStyles: { 0: { halign: 'center', cellWidth: 16 }, 1: { halign: 'center', textColor: [3, 105, 161] }, 2: { halign: 'center', textColor: [15, 118, 110] }, 3: { halign: 'center', cellWidth: 32 }, 4: { halign: 'center', cellWidth: 68 } }
    });

    if (orderQrPayload) {
        let boxY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 8 : 130;
        const pageH = doc.internal.pageSize.getHeight();
        const pageW = doc.internal.pageSize.getWidth();
        const boxH = 24;
        if (boxY + boxH > pageH - 12) {
            doc.addPage('a4', 'l');
            boxY = 18;
        }
        const shortId = (typeof generateShortGlassOrderId === 'function') ? generateShortGlassOrderId(orderQrPayload) : 'G-101';

        doc.setDrawColor(2, 132, 199);
        doc.setLineWidth(0.6);
        doc.setFillColor(240, 249, 255);
        doc.roundedRect(14, boxY, pageW - 28, boxH, 2.5, 2.5, 'FD');

        doc.setFillColor(15, 23, 42);
        doc.roundedRect(18, boxY + 4, 58, 16, 2, 2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(148, 163, 184);
        doc.text('GLASS ORDER CODE', 47, boxY + 9.5, { align: 'center' });
        doc.setFont('courier', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(251, 191, 36);
        doc.text(String(shortId), 47, boxY + 16.5, { align: 'center' });

        const textX = 82;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(3, 105, 161);
        doc.text('GLASS FABRICATOR ORDER CODE (OFFLINE AUTO-LOAD)', textX, boxY + 9.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        doc.text(`Open Smart Worker Pro -> Glass Cutting -> Enter Code "${shortId}" to auto-load all glass sizes & cutting chart.`, textX, boxY + 16.5);
    }

    doc.save(`${filename}_${Date.now()}.pdf`);
}

 // 3. DEDICATED ALUMINIUM SECTION PDF (Horizontal, Clean Section Name & Bars Only)
 function exportAluPurchasePdf(filename, title, buckets) {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }

  const keys = Object.keys(buckets || {});
  if (keys.length === 0) {
    alert("No material calculated yet! Please calculate windows first.");
    return;
  }

  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) {
    alert("PDF library is loading, please try again in a moment.");
    return;
  }

  const doc = new jsPDF('l', 'mm', 'a4');
  const today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});

  let modPrefix = 'sl';
  if (/domal|euro series/i.test(title)) modPrefix = 'dm';
  else if (/casement/i.test(title)) modPrefix = 'cc';
  else if (/door/i.test(title) && !/partition/i.test(title)) modPrefix = 'dr';
  else if (/partition/i.test(title)) modPrefix = 'pt';
  const aluSpecStr = getModuleAluLabel(modPrefix);

  drawDocHeaderWithLogo(doc, "ALUMINIUM MATERIAL PURCHASE LIST (" + title.toUpperCase() + ")", "", [15, 118, 110]);

  doc.setFillColor(240, 253, 250);
  doc.rect(14, 32, 269, 6.5, 'F');
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(19, 78, 74);
  doc.text("DATE: " + today + "   |   ALU SPEC: " + aluSpecStr.toUpperCase(), 18, 36.5);

  const profileRows = [];
  let totalSticks = 0;

  keys.forEach(function(pName, idx) {
    const pieces = buckets[pName];
    if (!pieces || pieces.length === 0) return;
    const isDomal = pName.indexOf('Domal') !== -1;
    const plan = isDomal ? optimizeCuttingPlan(pieces, [144]) : optimizeCuttingPlan(pieces);
    const sticksCount = plan.bins ? plan.bins.length : (plan.sticks_needed || 1);
    const ft = plan.len ? Math.floor(plan.len / 12) : (plan.standard_length_ft || 12);
    totalSticks += sticksCount;

    profileRows.push([
      idx + 1,
      pName + " (" + pieces.length + " Cut Pcs)",
      aluSpecStr,
      sticksCount + " Bars (" + ft + " ft)"
    ]);
  });

  profileRows.push([
    { content: "TOTAL ALUMINIUM BARS", colSpan: 3, styles: { halign: 'right', fontStyle: 'bold', fillColor: [240, 253, 250] } },
    { content: totalSticks + " Bars", styles: { fontStyle: 'bold', halign: 'center', fillColor: [204, 251, 241] } }
  ]);

  // Include 4'x8' ACP Board Purchase List if Door or Partition has ACP panels
  let acpArr = [];
  if (modPrefix === 'dr' && typeof dr_acp_list !== 'undefined') acpArr = dr_acp_list;
  else if (modPrefix === 'pt' && typeof pt_acp_list !== 'undefined') acpArr = pt_acp_list;

  if (acpArr && acpArr.length > 0) {
    profileRows.push([
      { content: "4'x8' ACP BOARD PURCHASE LIST (SELF CUT - NOT SENT TO GLASS SHOP)", colSpan: 4, styles: { halign: 'center', fontStyle: 'bold', fillColor: [254, 243, 199], textColor: [146, 64, 14] } }
    ]);
    acpArr.forEach(function(item, aIdx) {
      profileRows.push([
        "ACP-" + (aIdx + 1),
        "ACP Sheet (Cut Size: " + item.cutStr + " | " + item.qty + " Pcs)",
        "4'x8' ACP Board (" + item.areaSqFt.toFixed(1) + " Sq.Ft)",
        item.buyLabel
      ]);
    });
  }

  doc.autoTable({
    startY: 41,
    head: [['#', 'Aluminium Section / Profile Name', 'Alu Thickness & Color', 'Required Quantity']],
    body: profileRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      fontStyle: 'bold',
      textColor: [15, 23, 42]
    },
    columnStyles: {
      0: { cellWidth: 20, halign: 'center' },
      1: { cellWidth: 115 },
      2: { cellWidth: 85, halign: 'center', textColor: [15, 118, 110] },
      3: { cellWidth: 49, halign: 'center', textColor: [15, 118, 110] }
    }
  });

  doc.save(filename + ".pdf");
 }

 // 4. DEDICATED HARDWARE PDF (Horizontal, Only Item Name & Quantity, Zero Side Text)
 function exportHardwarePdf(filename, title, outId) {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }

  const outEl = document.getElementById(outId);
  const outText = outEl ? outEl.textContent.trim() : "";
  if (!outText || outText.includes("here")) {
    alert("Please calculate at least one window first!");
    return;
  }

  const hwMap = extractHardwareList(outText);
  const hwKeys = Object.keys(hwMap);

  if (hwKeys.length === 0) {
    alert("No hardware items found in the current calculation.");
    return;
  }

  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) {
    alert("PDF library is loading, please try again in a moment.");
    return;
  }

  const doc = new jsPDF('l', 'mm', 'a4');
  const today = new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});

  drawDocHeaderWithLogo(doc, "HARDWARE & FITTINGS LIST (" + title.toUpperCase() + ")", "", [180, 83, 9]);

  doc.setFillColor(254, 243, 199);
  doc.rect(14, 32, 269, 6.5, 'F');
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text("DATE: " + today, 18, 36.5);

  const hwRows = hwKeys.map(function(item, idx) {
    const d = hwMap[item];
    return [
      idx + 1,
      item,
      d.qty + " " + (d.unit || "Pcs")
    ];
  });

  doc.autoTable({
    startY: 41,
    head: [['#', 'Hardware / Fitting Item', 'Required Quantity']],
    body: hwRows,
    theme: 'grid',
    headStyles: {
      fillColor: [180, 83, 9],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
      fontStyle: 'bold',
      textColor: [15, 23, 42]
    },
    columnStyles: {
      0: { cellWidth: 25, halign: 'center' },
      1: { cellWidth: 180 },
      2: { cellWidth: 64, halign: 'center', textColor: [180, 83, 9] }
    }
  });

  doc.save(filename + ".pdf");
 }

 // Aliases for Custom Series PDF buttons
 function exportAluPdf(filename, title, buckets) {
  exportAluPurchasePdf(filename, title, buckets);
 }
 function exportHwPdf(filename, title, outId) {
  exportHardwarePdf(filename, title, outId);
 }



// =========================================================================
// GENERAL PURPOSE ANDROID STANDARD, SCIENTIFIC & UNIT CONVERTER CALCULATOR ENGINE (100% ENGLISH)
// =========================================================================

var calcExpr = '';
var calcCurNum = '0';
var calcJustEvaled = false;
var calcSciMode = false;
var calcSciInv = false;
var calcAngleUnit = 'DEG'; // 'DEG' or 'RAD'
var calcMemoryVal = 0;
var calcAccentColors = ['#0284c7', '#2563eb', '#059669', '#7c3aed', '#d97706', '#e11d48'];
var calcAccentIdx = 0;
var trigAngleMode = 'DEG';

function formatCalcNumberWithCommas(valStr) {
  if (valStr === null || valStr === undefined) return '0';
  var s = String(valStr);
  if (s === 'Error' || s === 'Infinity' || s === 'Undefined') return s;
  var parts = s.split('.');
  var intPart = parts[0];
  var decPart = parts.length > 1 ? '.' + parts[1] : '';
  var sign = '';
  if (intPart.startsWith('-')) {
    sign = '-';
    intPart = intPart.substring(1);
  }
  intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return sign + intPart + decPart;
}

function formatExprWithCommas(exprStr) {
  if (!exprStr) return '';
  return String(exprStr).replace(/\d+(?:\.\d+)?/g, function(m) {
    return formatCalcNumberWithCommas(m);
  });
}

function evaluateRawMathExpression(rawExpr) {
  if (!rawExpr) return null;
  var s = String(rawExpr)
    .replace(/,/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, '(' + Math.PI + ')')
    .replace(/\be\b/g, '(' + Math.E + ')')
    .replace(/\^/g, '**');

  // Balance open parentheses automatically for live evaluation
  var openCount = (s.match(/\(/g) || []).length;
  var closeCount = (s.match(/\)/g) || []).length;
  while (openCount > closeCount) {
    s += ')';
    closeCount++;
  }

  // Strip trailing operator for live preview
  s = s.replace(/[+\-*/.]+$/, '');
  if (!s) return null;

  // v104: Strict whitelist validation before expression evaluation
  var _safeExprCheck = s.replace(/\b(sin|cos|tan|asin|acos|atan|sqrt|cbrt|abs|log|ln|exp|pow|pi|PI|E|Math|floor|ceil|round)\b/g, '');
  if (/[^0-9+\-*/().,%\s^eE]/.test(_safeExprCheck)) return null;

  try {
    var fn = new Function('DEG_MODE', '"use strict"; ' +
      'var _toRad = function(x){ return DEG_MODE ? (x * Math.PI / 180) : x; }; ' +
      'var _toDeg = function(x){ return DEG_MODE ? (x * 180 / Math.PI) : x; }; ' +
      'var sin = function(x){ var r = Math.sin(_toRad(x)); return Math.abs(r) < 1e-12 ? 0 : r; }; ' +
      'var cos = function(x){ var r = Math.cos(_toRad(x)); return Math.abs(r) < 1e-12 ? 0 : r; }; ' +
      'var tan = function(x){ if(DEG_MODE && Math.abs((((x % 180) + 180) % 180) - 90) < 1e-9) return NaN; var r = Math.tan(_toRad(x)); return Math.abs(r) < 1e-12 ? 0 : r; }; ' +
      'var asin = function(x){ return _toDeg(Math.asin(x)); }; ' +
      'var acos = function(x){ return _toDeg(Math.acos(x)); }; ' +
      'var atan = function(x){ return _toDeg(Math.atan(x)); }; ' +
      'var sqrt = function(x){ return Math.sqrt(x); }; ' +
      'var ln = function(x){ return Math.log(x); }; ' +
      'var log = function(x){ return Math.log10 ? Math.log10(x) : (Math.log(x)/Math.LN10); }; ' +
      'var abs = function(x){ return Math.abs(x); }; ' +
      'return (' + s + ');');
    var res = fn(calcAngleUnit === 'DEG');
    if (res === undefined || res === null || isNaN(res)) return NaN;
    if (!isFinite(res)) return Infinity;
    return Math.round(res * 100000000) / 100000000;
  } catch (err) {
    return null;
  }
}

function updateCalcDisplay() {
  var exprEl = document.getElementById('calcExpressionLine');
  var mainEl = document.getElementById('calcMainResult');
  var prevEl = document.getElementById('calcLivePreview');

  if (exprEl) {
    exprEl.textContent = formatExprWithCommas(calcExpr);
  }
  if (mainEl) {
    mainEl.textContent = formatCalcNumberWithCommas(calcCurNum);
    if (String(calcCurNum).length > 12) {
      mainEl.style.fontSize = '1.9rem';
    } else {
      mainEl.style.fontSize = '2.65rem';
    }
  }
  if (prevEl) {
    if (calcExpr && !calcJustEvaled) {
      var candidate = calcExpr + (calcCurNum !== '0' ? calcCurNum : '');
      var liveVal = evaluateRawMathExpression(candidate);
      if (liveVal !== null && !isNaN(liveVal) && isFinite(liveVal)) {
        prevEl.textContent = '= ' + formatCalcNumberWithCommas(String(liveVal));
      } else {
        prevEl.textContent = '';
      }
    } else {
      prevEl.textContent = '';
    }
  }
}

function calcInputNum(digit) {
  if (calcJustEvaled) {
    calcExpr = '';
    calcCurNum = '0';
    calcJustEvaled = false;
  }
  if (calcCurNum === '0' || calcCurNum === '-0' || calcCurNum === 'Error') {
    calcCurNum = (calcCurNum === '-0' ? '-' : '') + String(digit);
  } else {
    if (calcCurNum.replace(/[^0-9]/g, '').length < 15) {
      calcCurNum += String(digit);
    }
  }
  updateCalcDisplay();
}

function calcInputMultiZero() {
  var tripleChk = document.getElementById('chkCalcTripleZero');
  var zeros = (tripleChk && tripleChk.checked) ? '000' : '00';
  if (calcJustEvaled) {
    calcExpr = '';
    calcCurNum = '0';
    calcJustEvaled = false;
  }
  if (calcCurNum === '0' || calcCurNum === 'Error') {
    calcCurNum = '0';
  } else if (calcCurNum.replace(/[^0-9]/g, '').length <= 13) {
    calcCurNum += zeros;
  }
  updateCalcDisplay();
}

function calcInputDot() {
  if (calcJustEvaled) {
    calcExpr = '';
    calcCurNum = '0';
    calcJustEvaled = false;
  }
  if (calcCurNum.indexOf('.') === -1) {
    calcCurNum += '.';
  }
  updateCalcDisplay();
}

function calcInputParen() {
  if (calcJustEvaled) {
    calcExpr = '';
    calcJustEvaled = false;
  }
  var full = calcExpr;
  var openCount = (full.match(/\(/g) || []).length;
  var closeCount = (full.match(/\)/g) || []).length;
  if (openCount > closeCount && (calcCurNum !== '0' || full.slice(-1) === ')')) {
    if (calcCurNum !== '0') {
      calcExpr += calcCurNum + ')';
      calcCurNum = '0';
    } else {
      calcExpr += ')';
    }
  } else {
    if (calcCurNum !== '0') {
      calcExpr += calcCurNum + '×(';
      calcCurNum = '0';
    } else {
      calcExpr += '(';
    }
  }
  updateCalcDisplay();
}

function calcToggleSign() {
  if (calcCurNum === '0' || calcCurNum === 'Error') return;
  if (calcCurNum.startsWith('-')) {
    calcCurNum = calcCurNum.substring(1);
  } else {
    calcCurNum = '-' + calcCurNum;
  }
  updateCalcDisplay();
}

function calcBackspace() {
  if (calcJustEvaled) {
    calcAllClear();
    return;
  }
  if (calcCurNum.length > 1) {
    calcCurNum = calcCurNum.slice(0, -1);
    if (calcCurNum === '-' || calcCurNum === '') calcCurNum = '0';
  } else if (calcCurNum !== '0') {
    calcCurNum = '0';
  } else if (calcExpr.length > 0) {
    calcExpr = calcExpr.slice(0, -1);
  }
  updateCalcDisplay();
}

function calcClearEntry() {
  calcCurNum = '0';
  updateCalcDisplay();
}

function calcAllClear() {
  calcCurNum = '0';
  calcExpr = '';
  calcJustEvaled = false;
  updateCalcDisplay();
}

function calcInputOp(op) {
  if (calcCurNum === 'Error') calcCurNum = '0';
  if (calcJustEvaled) {
    calcExpr = calcCurNum + op;
    calcCurNum = '0';
    calcJustEvaled = false;
    updateCalcDisplay();
    return;
  }

  if (op === '%') {
    var curVal = parseFloat(calcCurNum) || 0;
    // If there is a preceding addition/subtraction like "1000−", compute percentage of base
    var baseMatch = calcExpr.match(/^(\d+(?:\.\d+)?)([+−])$/);
    if (baseMatch) {
      var baseVal = parseFloat(baseMatch[1]) || 0;
      calcCurNum = String(Math.round((baseVal * (curVal / 100)) * 10000) / 10000);
    } else {
      calcCurNum = String(Math.round((curVal / 100) * 1000000) / 1000000);
    }
    updateCalcDisplay();
    return;
  }

  if (calcCurNum === '0' && /[+−×÷^]$/.test(calcExpr)) {
    calcExpr = calcExpr.slice(0, -1) + op;
  } else {
    calcExpr += calcCurNum + op;
    calcCurNum = '0';
  }
  updateCalcDisplay();
}

function calcEvaluateEqual() {
  var fullExpr = calcExpr + (calcCurNum !== '0' || !calcExpr ? calcCurNum : '');
  if (!fullExpr) return;
  var res = evaluateRawMathExpression(fullExpr);
  if (res === null || isNaN(res)) {
    calcCurNum = 'Error';
  } else if (!isFinite(res)) {
    calcCurNum = 'Infinity';
  } else {
    var cleanResult = Math.round(res * 1000000) / 1000000;
    calcCurNum = String(cleanResult);
    addCalcHistory(fullExpr, String(cleanResult));
  }
  calcExpr = fullExpr;
  calcJustEvaled = true;
  updateCalcDisplay();
}

// SCIENTIFIC FUNCTIONS (Screenshot 2)
function toggleCalcScientificMode() {
  calcSciMode = !calcSciMode;
  var stdGrid = document.getElementById('calcGridStandard');
  var sciGrid = document.getElementById('calcGridScientific');
  var btnSci = document.getElementById('btnToolScientific');
  var iconTxt = document.getElementById('sciToggleIconText');
  var ucPanel = document.getElementById('calcUnitConverterPanel');
  var keypadArea = document.getElementById('calcKeypadArea');

  if (ucPanel && ucPanel.style.display !== 'none') {
    ucPanel.style.setProperty('display', 'none', 'important');
    if (keypadArea) keypadArea.style.setProperty('display', 'block', 'important');
  }

  if (stdGrid) {
    stdGrid.style.setProperty('display', calcSciMode ? 'none' : 'grid', 'important');
  }
  if (sciGrid) {
    sciGrid.style.setProperty('display', calcSciMode ? 'grid' : 'none', 'important');
  }
  if (btnSci) btnSci.classList.toggle('active', calcSciMode);
  if (iconTxt) iconTxt.innerHTML = calcSciMode ? '+−<br>×÷' : '√π<br>e=';
}

function toggleSciInverse() {
  calcSciInv = !calcSciInv;
  var bSin = document.getElementById('btnSciSin');
  var bCos = document.getElementById('btnSciCos');
  var bTan = document.getElementById('btnSciTan');
  if (bSin) bSin.innerHTML = calcSciInv ? 'sin<sup>-1</sup>' : 'sin';
  if (bCos) bCos.innerHTML = calcSciInv ? 'cos<sup>-1</sup>' : 'cos';
  if (bTan) bTan.innerHTML = calcSciInv ? 'tan<sup>-1</sup>' : 'tan';
}

function toggleSciRadDeg() {
  calcAngleUnit = (calcAngleUnit === 'DEG') ? 'RAD' : 'DEG';
  trigAngleMode = calcAngleUnit;
  var btn = document.getElementById('btnSciRadDeg');
  if (btn) btn.textContent = (calcAngleUnit === 'DEG') ? 'Rad' : 'Deg';
  updateCalcDisplay();
}

function calcSciFunc(fn) {
  var val = parseFloat(calcCurNum) || 0;
  var isDeg = (calcAngleUnit === 'DEG');
  var res = 0;
  var label = '';

  if (fn === 'pi') {
    calcCurNum = String(Math.round(Math.PI * 1000000) / 1000000);
    calcJustEvaled = false;
    updateCalcDisplay();
    return;
  }
  if (fn === 'e') {
    calcCurNum = String(Math.round(Math.E * 1000000) / 1000000);
    calcJustEvaled = false;
    updateCalcDisplay();
    return;
  }
  if (fn === 'pow') {
    calcInputOp('^');
    return;
  }

  if (fn === 'sin') {
    if (calcSciInv) {
      if (val < -1 || val > 1) { calcCurNum = 'Error'; updateCalcDisplay(); return; }
      res = Math.asin(val);
      if (isDeg) res = res * 180 / Math.PI;
      label = 'asin(' + val + ')';
    } else {
      var r = isDeg ? (val * Math.PI / 180) : val;
      res = Math.abs(Math.sin(r)) < 1e-12 ? 0 : Math.sin(r);
      label = 'sin(' + val + ')';
    }
  } else if (fn === 'cos') {
    if (calcSciInv) {
      if (val < -1 || val > 1) { calcCurNum = 'Error'; updateCalcDisplay(); return; }
      res = Math.acos(val);
      if (isDeg) res = res * 180 / Math.PI;
      label = 'acos(' + val + ')';
    } else {
      var r2 = isDeg ? (val * Math.PI / 180) : val;
      res = Math.abs(Math.cos(r2)) < 1e-12 ? 0 : Math.cos(r2);
      label = 'cos(' + val + ')';
    }
  } else if (fn === 'tan') {
    if (calcSciInv) {
      res = Math.atan(val);
      if (isDeg) res = res * 180 / Math.PI;
      label = 'atan(' + val + ')';
    } else {
      var norm = isDeg ? (((val % 180) + 180) % 180) : val;
      if (isDeg && Math.abs(norm - 90) < 1e-6) {
        calcCurNum = 'Undefined';
        calcExpr = 'tan(' + val + ')';
        calcJustEvaled = true;
        updateCalcDisplay();
        return;
      }
      var r3 = isDeg ? (val * Math.PI / 180) : val;
      res = Math.abs(Math.tan(r3)) < 1e-12 ? 0 : Math.tan(r3);
      label = 'tan(' + val + ')';
    }
  } else if (fn === 'sqrt') {
    if (val < 0) { calcCurNum = 'Error'; updateCalcDisplay(); return; }
    res = Math.sqrt(val);
    label = '√(' + val + ')';
  } else if (fn === 'sq') {
    res = val * val;
    label = '(' + val + ')²';
  } else if (fn === 'inv') {
    if (val === 0) { calcCurNum = 'Infinity'; updateCalcDisplay(); return; }
    res = 1 / val;
    label = '1/(' + val + ')';
  } else if (fn === 'ln') {
    if (val <= 0) { calcCurNum = 'Error'; updateCalcDisplay(); return; }
    res = Math.log(val);
    label = 'ln(' + val + ')';
  } else if (fn === 'log') {
    if (val <= 0) { calcCurNum = 'Error'; updateCalcDisplay(); return; }
    res = Math.log10 ? Math.log10(val) : (Math.log(val) / Math.LN10);
    label = 'log(' + val + ')';
  } else if (fn === 'exp') {
    res = Math.exp(val);
    label = 'e^(' + val + ')';
  } else if (fn === 'abs') {
    res = Math.abs(val);
    label = '|' + val + '|';
  }

  var clean = Math.round(res * 1000000) / 1000000;
  calcExpr = label;
  calcCurNum = String(clean);
  calcJustEvaled = true;
  addCalcHistory(label, String(clean));
  updateCalcDisplay();
}

function calcMemoryOp(op) {
  var cur = parseFloat(calcCurNum) || 0;
  var badge = document.getElementById('calcMemIndicator');
  if (op === 'MC') calcMemoryVal = 0;
  else if (op === 'MR') { calcCurNum = String(calcMemoryVal); calcJustEvaled = false; }
  else if (op === 'M+') calcMemoryVal += cur;
  else if (op === 'M-') calcMemoryVal -= cur;
  if (badge) badge.style.display = calcMemoryVal !== 0 ? 'inline-block' : 'none';
  updateCalcDisplay();
}

function calcQuickGst(pct) {
  var curVal = parseFloat(calcCurNum) || 0;
  if (curVal === 0) return;
  var factor = 1 + (pct / 100);
  var result = Math.round(curVal * factor * 100) / 100;
  var exprLabel = curVal + (pct >= 0 ? '+' + pct + '%' : pct + '%');
  calcExpr = exprLabel;
  calcCurNum = String(result);
  calcJustEvaled = true;
  addCalcHistory(exprLabel, String(result));
  updateCalcDisplay();
}

// =========================================================================
// HISTORY SCREEN (Screenshot 5)
// =========================================================================
function formatHistoryTimestamp() {
  var d = new Date();
  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var mon = months[d.getMonth()];
  var day = d.getDate();
  var yr = d.getFullYear();
  var hr = d.getHours();
  var min = String(d.getMinutes()).padStart(2, '0');
  var ampm = hr >= 12 ? 'PM' : 'AM';
  hr = hr % 12;
  if (hr === 0) hr = 12;
  return mon + ' ' + day + ', ' + yr + ' ' + hr + ':' + min + ' ' + ampm;
}

function addCalcHistory(exprStr, ansStr) {
  try {
    var hist = JSON.parse(localStorage.getItem('sw_calc_history') || '[]');
    if (ansStr === undefined && String(exprStr).indexOf('=') !== -1) {
      var sp = String(exprStr).split('=');
      exprStr = sp[0].trim();
      ansStr = sp[1].trim();
    }
    hist.unshift({
      expr: exprStr,
      ans: ansStr,
      text: exprStr + ' = ' + ansStr,
      time: formatHistoryTimestamp()
    });
    if (hist.length > 40) hist = hist.slice(0, 40);
    localStorage.setItem('sw_calc_history', JSON.stringify(hist));
    renderCalcHistory();
  } catch(e) {}
}

function renderCalcHistory() {
  var tape = document.getElementById('calcHistoryTape');
  if (!tape) return;
  try {
    var hist = JSON.parse(localStorage.getItem('sw_calc_history') || '[]');
    if (hist.length === 0) {
      tape.innerHTML = '<div style="text-align:center; padding:40px 16px; color:#64748b; font-size:0.95rem;">No calculation history yet</div>';
      return;
    }
    var html = '';
    hist.forEach(function(h) {
      var exprPart = h.expr || (h.text ? h.text.split('=')[0].trim() : '0');
      var ansPart = h.ans || (h.text && h.text.split('=')[1] ? h.text.split('=')[1].trim() : '0');
      var dateStr = h.time || formatHistoryTimestamp();
      if (dateStr.length <= 10 && dateStr.indexOf(',') === -1) {
        var nowD = new Date();
        var mNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        dateStr = mNames[nowD.getMonth()] + ' ' + nowD.getDate() + ', ' + nowD.getFullYear() + ' ' + dateStr;
      }
      html += '<div class="android-history-item" style="padding:14px 18px; border-bottom:1px solid #e2e8f0; display:flex; flex-direction:column; position:relative; cursor:pointer;" onclick="calcUseHistoryVal(\'' + String(ansPart).replace(/[^0-9.-]/g, '') + '\')">' +
        '<span class="android-history-dots" style="position:absolute; left:16px; top:18px; color:#64748b; font-size:1.05rem;"><i class="fa-solid fa-ellipsis-vertical"></i></span>' +
        '<div class="android-history-expr" style="text-align:right; font-size:1.35rem; color:#334155; font-weight:400; width:100%;">' + formatExprWithCommas(exprPart) + '</div>' +
        '<div class="android-history-ans" style="text-align:right; font-size:1.5rem; color:#0284c7; font-weight:400; margin-top:2px; width:100%;">= ' + formatCalcNumberWithCommas(ansPart) + '</div>' +
        '<div class="android-history-date" style="text-align:left; font-size:0.78rem; color:#334155; margin-top:6px; width:100%;">' + dateStr + '</div>' +
      '</div>';
    });
    tape.innerHTML = html;
  } catch(e) {}
}

function calcUseHistoryVal(val) {
  calcCurNum = String(val).replace(/[^\d.-]/g, '') || '0';
  calcExpr = '';
  calcJustEvaled = false;
  openCalcSubScreen('main');
  updateCalcDisplay();
}

function calcClearHistory() {
  localStorage.removeItem('sw_calc_history');
  renderCalcHistory();
}

// =========================================================================
// SUB-SCREEN NAVIGATION & SETTINGS (Screenshot 4)
// =========================================================================
function openCalcSubScreen(screenName) {
  var mainV = document.getElementById('calcMainView');
  var histV = document.getElementById('calcHistoryView');
  var setV = document.getElementById('calcSettingsView');

  if (mainV) mainV.style.setProperty('display', (screenName === 'main') ? 'flex' : 'none', 'important');
  if (histV) histV.style.setProperty('display', (screenName === 'history') ? 'block' : 'none', 'important');
  if (setV) setV.style.setProperty('display', (screenName === 'settings') ? 'block' : 'none', 'important');

  if (screenName === 'history') renderCalcHistory();
}

function toggleAndroidCalcTheme() {
  var shell = document.getElementById('androidCalcShell');
  var chk = document.getElementById('chkCalcNightMode');
  if (!shell) return;
  var isDark = shell.classList.toggle('dark-theme');
  if (chk) chk.checked = isDark;
}

function cycleCalcAccentColor() {
  calcAccentIdx = (calcAccentIdx + 1) % calcAccentColors.length;
  var color = calcAccentColors[calcAccentIdx];
  var shell = document.getElementById('androidCalcShell');
  var swatch = document.getElementById('calcColorSwatch');
  if (shell) shell.style.setProperty('--calc-accent', color);
  if (swatch) swatch.style.background = color;
}

function applyCalcSettingsUI(zeroMode) {
  var shell = document.getElementById('androidCalcShell');
  var chkRound = document.getElementById('chkCalcRounded');
  var chkMem = document.getElementById('chkCalcMemory');
  var chkDbl = document.getElementById('chkCalcDoubleZero');
  var chkTrp = document.getElementById('chkCalcTripleZero');
  var memBar = document.getElementById('calcMemoryBar');
  var btnZStd = document.getElementById('btnMultiZeroStd');
  var btnZSci = document.getElementById('btnMultiZeroSci');

  if (zeroMode === 'triple' && chkTrp && chkTrp.checked && chkDbl) {
    chkDbl.checked = false;
  } else if (zeroMode === 'double' && chkDbl && chkDbl.checked && chkTrp) {
    chkTrp.checked = false;
  }

  if (shell && chkRound) {
    shell.classList.toggle('rounded-keys', chkRound.checked);
  }
  if (memBar && chkMem) {
    memBar.style.display = chkMem.checked ? 'grid' : 'none';
  }
  var zLabel = (chkTrp && chkTrp.checked) ? '000' : ((chkDbl && !chkDbl.checked) ? '0' : '00');
  if (btnZStd) btnZStd.textContent = zLabel;
  if (btnZSci) btnZSci.textContent = zLabel;
}

// =========================================================================
// UNIT CONVERTER SHEET & INTERACTIVE ENGLISH TOOLS (Screenshot 3)
// =========================================================================
function toggleUnitConverterPanel() {
  var ucPanel = document.getElementById('calcUnitConverterPanel');
  var keypadArea = document.getElementById('calcKeypadArea');
  var btnConv = document.getElementById('btnToolConverter');
  if (!ucPanel) return;

  var isOpen = ucPanel.style.display !== 'none';
  if (isOpen) {
    ucPanel.style.setProperty('display', 'none', 'important');
    if (keypadArea) keypadArea.style.setProperty('display', 'block', 'important');
    if (btnConv) btnConv.classList.remove('active');
  } else {
    ucPanel.style.setProperty('display', 'block', 'important');
    if (keypadArea) keypadArea.style.setProperty('display', 'none', 'important');
    if (btnConv) btnConv.classList.add('active');
    closeActiveUnitConverterTool();
  }
}

function closeActiveUnitConverterTool() {
  var box = document.getElementById('ucActiveToolBox');
  var grid = document.querySelector('#calcUnitConverterPanel .uc-icon-grid');
  if (box) {
    box.style.display = 'none';
    box.innerHTML = '';
  }
  if (grid) grid.style.display = 'grid';
}

function openUnitConverterTool(toolKey) {
  var ucPanel = document.getElementById('calcUnitConverterPanel');
  var keypadArea = document.getElementById('calcKeypadArea');
  var box = document.getElementById('ucActiveToolBox');
  var grid = document.querySelector('#calcUnitConverterPanel .uc-icon-grid');
  if (ucPanel && ucPanel.style.display === 'none') {
    ucPanel.style.display = 'block';
    if (keypadArea) keypadArea.style.display = 'none';
  }
  if (!box) return;
  box.style.display = 'block';
  if (grid) grid.style.display = 'none';
  var backBtnHtml = '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; padding-bottom:6px; border-bottom:1px solid #e2e8f0;">' +
    '<button type="button" onclick="closeActiveUnitConverterTool()" style="background:transparent; border:none; color:#0284c7; font-weight:700; font-size:0.82rem; cursor:pointer; padding:2px 0;">← All Unit Converters</button>' +
    '<span style="font-size:0.72rem; color:#64748b;">Tap to switch tool</span>' +
  '</div>';

  if (toolKey === 'discount') {
    box.innerHTML = backBtnHtml +
      '<div style="font-weight:700; font-size:0.88rem; color:#0284c7; margin-bottom:8px;">🏷️ DISCOUNT CALCULATOR</div>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">' +
        '<div><label style="font-size:0.72rem; color:#64748b;">Original Price (₹)</label>' +
        '<input type="number" id="disc_orig_price" placeholder="e.g. 5000" oninput="calcDiscountLive()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;"></div>' +
        '<div><label style="font-size:0.72rem; color:#64748b;">Discount (%)</label>' +
        '<input type="number" id="disc_pct" placeholder="e.g. 10" oninput="calcDiscountLive()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;"></div>' +
      '</div>' +
      '<div style="margin-bottom:8px;"><label style="font-size:0.72rem; color:#64748b;">Or Direct Flat Discount (₹)</label>' +
        '<input type="number" id="disc_flat" placeholder="e.g. 500" oninput="calcDiscountFromFlatLive()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px;">' +
      '</div>' +
      '<div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">' +
        '<button type="button" class="calc-preset-chip" style="padding:4px 10px;" onclick="setDiscountPreset(5)">5%</button>' +
        '<button type="button" class="calc-preset-chip" style="padding:4px 10px;" onclick="setDiscountPreset(10)">10%</button>' +
        '<button type="button" class="calc-preset-chip" style="padding:4px 10px;" onclick="setDiscountPreset(15)">15%</button>' +
        '<button type="button" class="calc-preset-chip" style="padding:4px 10px;" onclick="setDiscountPreset(20)">20%</button>' +
        '<button type="button" class="calc-preset-chip" style="padding:4px 10px;" onclick="setDiscountPreset(25)">25%</button>' +
      '</div>' +
      '<div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:10px; display:grid; grid-template-columns:1fr 1fr; gap:8px; text-align:center;">' +
        '<div><div style="font-size:0.7rem; color:#64748b;">Amount Saved</div><div id="disc_val_saved" style="font-size:1.05rem; font-weight:800; color:#16a34a;">₹ 0.00</div></div>' +
        '<div><div style="font-size:0.7rem; color:#64748b;">Final Payable Price</div><div id="disc_val_final" style="font-size:1.05rem; font-weight:800; color:#0284c7;">₹ 0.00</div></div>' +
      '</div>' +
      '<div id="disc_val_breakdown" style="font-size:0.75rem; color:#64748b; margin-top:6px; text-align:center;">Enter price and discount % to view breakdown</div>';
    return;
  }

  if (toolKey === 'gst') {
    box.innerHTML = backBtnHtml +
      '<div style="font-weight:700; font-size:0.88rem; color:#0284c7; margin-bottom:8px;">🧾 GST TAX CALCULATOR</div>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">' +
        '<div><label style="font-size:0.72rem; color:#64748b;">Base Amount (₹)</label>' +
        '<input type="number" id="uc_gst_amt" value="1000" oninput="runUcGstCalc()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;"></div>' +
        '<div><label style="font-size:0.72rem; color:#64748b;">GST Rate (%)</label>' +
        '<select id="uc_gst_rate" onchange="runUcGstCalc()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;">' +
          '<option value="18" selected>18% GST</option><option value="12">12% GST</option><option value="5">5% GST</option><option value="28">28% GST</option>' +
        '</select></div>' +
      '</div>' +
      '<div id="uc_gst_res" style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:10px; font-size:0.82rem;"></div>';
    runUcGstCalc();
    return;
  }

  if (toolKey === 'angle') {
    box.innerHTML = backBtnHtml +
      '<div style="font-weight:700; font-size:0.88rem; color:#0284c7; margin-bottom:8px;">📐 ANGLE, TRIGONOMETRY & MITRE CUT</div>' +
      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">' +
        '<div><label style="font-size:0.72rem; color:#64748b;">Width / Base (Inch)</label>' +
        '<input type="number" id="mitre_base" placeholder="e.g. 36" oninput="calcMitreLive()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px;"></div>' +
        '<div><label style="font-size:0.72rem; color:#64748b;">Height / Rise (Inch)</label>' +
        '<input type="number" id="mitre_height" placeholder="e.g. 36" oninput="calcMitreLive()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px;"></div>' +
      '</div>' +
      '<div id="mitre_results_box" style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:10px; font-size:0.78rem; color:#334155;">Enter Width and Height to calculate Diagonal Length and Mitre Cut Angles.</div>';
    return;
  }

  // Generic Unit Converter for Length, Area, Currency, Temperature, Mass, Volume, Split Bill, Loan, etc.
  var configs = {
    length: { title: '📏 LENGTH CONVERTER', u1: 'Feet (ft)', u2: 'Inches (in)', u3: 'Millimeters (mm)', f12: 12, f13: 304.8 },
    area: { title: '⬛ AREA CONVERTER', u1: 'Sq. Feet (sq.ft)', u2: 'Sq. Meters (sq.m)', u3: 'Sq. Inches (sq.in)', f12: 0.092903, f13: 144 },
    currency: { title: '💱 CURRENCY CONVERTER', u1: 'Indian Rupee (INR ₹)', u2: 'US Dollar (USD $)', u3: 'Euro (EUR €)', f12: 0.0119, f13: 0.011 },
    temperature: { title: '🌡️ TEMPERATURE CONVERTER', u1: 'Celsius (°C)', u2: 'Fahrenheit (°F)', u3: 'Kelvin (K)', temp: true },
    volume: { title: '🧊 VOLUME CONVERTER', u1: 'Liters (L)', u2: 'Milliliters (mL)', u3: 'Cubic Feet (cu.ft)', f12: 1000, f13: 0.035315 },
    mass: { title: '⚖️ MASS / WEIGHT CONVERTER', u1: 'Kilograms (kg)', u2: 'Grams (g)', u3: 'Pounds (lb)', f12: 1000, f13: 2.20462 },
    data: { title: '💾 DATA STORAGE CONVERTER', u1: 'Gigabytes (GB)', u2: 'Megabytes (MB)', u3: 'Terabytes (TB)', f12: 1024, f13: 0.00097656 },
    speed: { title: '🚀 SPEED CONVERTER', u1: 'km/h', u2: 'm/s', u3: 'mph', f12: 0.277778, f13: 0.621371 },
    time: { title: '⏱️ TIME CONVERTER', u1: 'Hours', u2: 'Minutes', u3: 'Seconds', f12: 60, f13: 3600 },
    pressure: { title: '🧭 PRESSURE CONVERTER', u1: 'Bar', u2: 'PSI', u3: 'Pascal (Pa)', f12: 14.5038, f13: 100000 },
    force: { title: '🛠️ FORCE CONVERTER', u1: 'Newton (N)', u2: 'Kilogram-force (kgf)', u3: 'Pound-force (lbf)', f12: 0.10197, f13: 0.22481 },
    power: { title: '⚡ POWER CONVERTER', u1: 'Kilowatt (kW)', u2: 'Watts (W)', u3: 'Horsepower (HP)', f12: 1000, f13: 1.34102 },
    energy: { title: '🔥 ENERGY CONVERTER', u1: 'Kilowatt-hour (kWh)', u2: 'Joules (J)', u3: 'Calories (cal)', f12: 3600000, f13: 860421 },
    frequency: { title: '〰️ FREQUENCY CONVERTER', u1: 'Hertz (Hz)', u2: 'Kilohertz (kHz)', u3: 'RPM', f12: 0.001, f13: 60 },
    fuel: { title: '⛽ FUEL CONVERTER', u1: 'km / Liter', u2: 'Liters / 100 km', u3: 'Miles / Gallon (MPG)', f12: 100, f13: 2.35215 },
    split_bill: { title: '🧾 SPLIT BILL CALCULATOR', u1: 'Total Bill Amount (₹)', u2: 'Per Person (2 People)', u3: 'Per Person (4 People)', f12: 0.5, f13: 0.25 },
    loan: { title: '🏦 LOAN ESTIMATE (1 Yr @ 10%)', u1: 'Loan Principal (₹)', u2: 'Monthly EMI (₹)', u3: 'Total Payable (₹)', f12: 0.087916, f13: 1.055 },
    savings: { title: '🐷 SAVINGS GROWTH (1 Yr @ 7%)', u1: 'Deposit Amount (₹)', u2: 'Interest Earned (₹)', u3: 'Maturity Value (₹)', f12: 0.07, f13: 1.07 }
  };

  var cfg = configs[toolKey] || { title: '🔄 ' + String(toolKey).toUpperCase() + ' CALCULATOR', u1: 'Input Value', u2: 'Converted (x12)', u3: 'Converted (x100)', f12: 12, f13: 100 };
  window._activeUcCfg = cfg;

  box.innerHTML = backBtnHtml +
    '<div style="font-weight:700; font-size:0.88rem; color:#0284c7; margin-bottom:8px;">' + cfg.title + '</div>' +
    '<div style="margin-bottom:8px;">' +
      '<label style="font-size:0.72rem; color:#64748b;">' + cfg.u1 + '</label>' +
      '<input type="number" id="uc_gen_input" value="1" oninput="runGenericUcConvert()" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-weight:700;">' +
    '</div>' +
    '<div id="uc_gen_output" style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:10px; font-size:0.82rem;"></div>';
  runGenericUcConvert();
}

function runUcGstCalc() {
  var amtEl = document.getElementById('uc_gst_amt');
  var rateEl = document.getElementById('uc_gst_rate');
  var resEl = document.getElementById('uc_gst_res');
  if (!amtEl || !rateEl || !resEl) return;
  var amt = parseFloat(amtEl.value) || 0;
  var rate = parseFloat(rateEl.value) || 18;
  var gstAmt = Math.round(amt * (rate / 100) * 100) / 100;
  var total = Math.round((amt + gstAmt) * 100) / 100;
  resEl.innerHTML = '<div>CGST (' + (rate/2) + '%): <b>₹' + (gstAmt/2).toFixed(2) + '</b> | SGST (' + (rate/2) + '%): <b>₹' + (gstAmt/2).toFixed(2) + '</b></div>' +
    '<div style="margin-top:4px; color:#0284c7; font-size:0.95rem;">Total GST: <b>₹' + gstAmt.toFixed(2) + '</b> | Total with GST: <b>₹' + total.toFixed(2) + '</b></div>';
}

function runGenericUcConvert() {
  var inp = document.getElementById('uc_gen_input');
  var out = document.getElementById('uc_gen_output');
  var cfg = window._activeUcCfg;
  if (!inp || !out || !cfg) return;
  var v = parseFloat(inp.value) || 0;
  var r1 = 0, r2 = 0;
  if (cfg.temp) {
    r1 = (v * 9 / 5) + 32;
    r2 = v + 273.15;
  } else {
    r1 = v * cfg.f12;
    r2 = v * cfg.f13;
  }
  out.innerHTML = '<div>• ' + cfg.u2 + ': <b style="color:#0284c7;">' + (Math.round(r1 * 10000) / 10000) + '</b></div>' +
    '<div style="margin-top:4px;">• ' + cfg.u3 + ': <b style="color:#16a34a;">' + (Math.round(r2 * 10000) / 10000) + '</b></div>';
}

// -------------------------------------------------------------------------
// DISCOUNT, TRIGONOMETRY & MITRE HELPERS (100% ENGLISH)
// -------------------------------------------------------------------------
function setCalcTabMode(mode) {
  if (mode === 'discount') {
    openCalcSubScreen('main');
    var ucPanel = document.getElementById('calcUnitConverterPanel');
    if (ucPanel && ucPanel.style.display === 'none') toggleUnitConverterPanel();
    openUnitConverterTool('discount');
  } else if (mode === 'trig') {
    openCalcSubScreen('main');
    if (!calcSciMode) toggleCalcScientificMode();
  } else {
    openCalcSubScreen('main');
    updateCalcDisplay();
  }
}

function switchCalcSubTab(mode) {
  setCalcTabMode(mode);
}

function setDiscountPreset(pct) {
  var pInput = document.getElementById('disc_pct');
  if (pInput) pInput.value = pct;
  var fInput = document.getElementById('disc_flat');
  if (fInput) fInput.value = '';
  calcDiscountLive();
}

function calcDiscountLive() {
  var origEl = document.getElementById('disc_orig_price');
  var pctEl = document.getElementById('disc_pct');
  var flatEl = document.getElementById('disc_flat');
  var savedEl = document.getElementById('disc_val_saved');
  var finalEl = document.getElementById('disc_val_final');
  var bdEl = document.getElementById('disc_val_breakdown');
  var gstEl = document.getElementById('disc_val_with_gst');

  if (!origEl || !savedEl || !finalEl) return;
  var orig = parseFloat(origEl.value) || 0;
  var pct = parseFloat(pctEl ? pctEl.value : 0) || 0;

  if (orig <= 0) {
    savedEl.textContent = '₹ 0.00';
    finalEl.textContent = '₹ 0.00';
    if (bdEl) bdEl.textContent = 'Enter original price and discount % to view breakdown';
    if (gstEl) gstEl.textContent = '₹ 0.00';
    return;
  }

  var savedAmt = Math.round((orig * (pct / 100)) * 100) / 100;
  var finalPrice = Math.max(0, Math.round((orig - savedAmt) * 100) / 100);
  var withGst = Math.round((finalPrice * 1.18) * 100) / 100;

  if (flatEl && document.activeElement === pctEl) {
    flatEl.value = savedAmt > 0 ? savedAmt : '';
  }

  savedEl.textContent = '₹ ' + savedAmt.toLocaleString('en-IN', {minimumFractionDigits: 2});
  finalEl.textContent = '₹ ' + finalPrice.toLocaleString('en-IN', {minimumFractionDigits: 2});
  if (bdEl) bdEl.innerHTML = 'Original Price: <b>₹' + orig.toLocaleString('en-IN') + '</b> − Discount (' + pct + '%): <b style="color:#16a34a;">₹' + savedAmt.toLocaleString('en-IN') + '</b> = <b style="color:#0284c7;">₹' + finalPrice.toLocaleString('en-IN') + '</b>';
  if (gstEl) gstEl.textContent = '₹ ' + withGst.toLocaleString('en-IN', {minimumFractionDigits: 2});
}

function calcDiscountFromFlatLive() {
  var origEl = document.getElementById('disc_orig_price');
  var flatEl = document.getElementById('disc_flat');
  var pctEl = document.getElementById('disc_pct');
  if (!origEl || !flatEl) return;
  var orig = parseFloat(origEl.value) || 0;
  var flat = parseFloat(flatEl.value) || 0;
  if (orig > 0 && flat >= 0) {
    var calcPct = Math.round((flat / orig) * 10000) / 100;
    if (pctEl) pctEl.value = calcPct;
  }
  calcDiscountLive();
}

function setTrigAngleMode(mode) {
  trigAngleMode = mode;
  calcAngleUnit = mode;
  evalTrigInstant();
}

function evalTrigInstant() {
  var inp = document.getElementById('trig_input_val');
  var pill = document.getElementById('trig_result_pill');
  if (!inp || !pill) return;
  var val = parseFloat(inp.value) || 0;
  var isDeg = trigAngleMode === 'DEG';
  var rad = isDeg ? (val * Math.PI / 180) : val;
  var unitStr = isDeg ? '°' : ' rad';
  var s = Math.abs(Math.sin(rad)) < 1e-12 ? 0 : Math.round(Math.sin(rad) * 10000) / 10000;
  var c = Math.abs(Math.cos(rad)) < 1e-12 ? 0 : Math.round(Math.cos(rad) * 10000) / 10000;
  pill.innerHTML = 'sin(' + val + unitStr + ') = <b>' + s + '</b> | cos(' + val + unitStr + ') = <b>' + c + '</b>';
}

function applyTrig(fn) {
  calcSciFunc(fn);
}

function applySci(op) {
  calcSciFunc(op);
}

function calcMitreLive() {
  var bEl = document.getElementById('mitre_base');
  var hEl = document.getElementById('mitre_height');
  var box = document.getElementById('mitre_results_box');
  if (!bEl || !hEl || !box) return;
  var b = parseFloat(bEl.value) || 0;
  var h = parseFloat(hEl.value) || 0;

  if (b <= 0 || h <= 0) {
    box.innerHTML = 'Enter Width and Height to calculate <b>Diagonal Cutting Size</b> and <b>Mitre Cut Angles</b> automatically.';
    return;
  }

  var hyp = Math.round(Math.sqrt(b * b + h * h) * 100) / 100;
  var angRad = Math.atan2(h, b);
  var angDeg = Math.round(angRad * (180 / Math.PI) * 100) / 100;
  var compDeg = Math.round((90 - angDeg) * 100) / 100;

  box.innerHTML = '<div style="color:#0284c7; font-weight:800; font-size:0.82rem; margin-bottom:4px;">✔ Workshop Angle & Diagonal Cut Result:</div>' +
    '<div>• Diagonal Pipe Cutting Length: <b style="color:#d97706; font-size:0.95rem;">' + hyp + '"</b></div>' +
    '<div>• Base Mitre Cut Angle: <b style="color:#16a34a;">' + angDeg + '°</b></div>' +
    '<div>• Top Plumb Cut Angle: <b style="color:#7c3aed;">' + compDeg + '°</b></div>' +
    '<div style="margin-top:4px; font-size:0.72rem; color:#64748b;">💡 Cutting Tip: Set your mitre saw to <b>' + angDeg + '°</b> for an exact corner joint.</div>';
}

if (typeof renderCalcHistory === 'function') {
  setTimeout(renderCalcHistory, 300);
}



// ==================== VECTOR CAD SCHEMATIC RENDERER FOR QUOTATION PDF (v127) ====================
function drawPdfWindowSchematic(doc, itm, x, y, w, h) {
  try {
    const t = String(itm.type || '').toLowerCase();
    // Draw outer frame
    doc.setDrawColor(30, 41, 59);
    doc.setFillColor(241, 245, 249);
    doc.setLineWidth(0.5);
    doc.rect(x, y, w, h, 'FD');

    const pad = 1.4;
    const ix = x + pad, iy = y + pad, iw = w - pad * 2, ih = h - pad * 2;
    doc.setFillColor(224, 242, 254);
    doc.setDrawColor(51, 65, 85);
    doc.setLineWidth(0.3);

    const isSliding = t.includes('sliding') || t.includes('domal') || t.includes('track');
    const isDoor = t.includes('door') && !t.includes('sliding');
    const isCasement = t.includes('casement') || t.includes('french') || t.includes('euro');
    const isFixed = t.includes('fixed') || t.includes('ventilator') || t.includes('partition') || t.includes('ceiling');

    if (isSliding) {
      let cols = 2;
      let hasJali = t.includes('jali') || t.includes('mesh') || t.includes('2.5-track');
      if (t.includes('4 glass') || t.includes('4-track')) cols = 4;
      else if (t.includes('3 glass') || (t.includes('3-track') && !t.includes('2 glass'))) cols = 3;
      const pw = iw / cols;
      for (let c = 0; c < cols; c++) {
        const px = ix + c * pw;
        doc.setFillColor(224, 242, 254);
        doc.rect(px + 0.4, iy + 0.4, pw - 0.8, ih - 0.8, 'FD');
        // Sliding direction arrow
        const cy = iy + ih / 2;
        doc.setDrawColor(2, 132, 199);
        doc.line(px + pw * 0.25, cy, px + pw * 0.75, cy);
        doc.setDrawColor(51, 65, 85);
      }
      if (hasJali) {
        // Subtle Jali/Mesh crosshatch indicator on right half
        doc.setDrawColor(100, 116, 139);
        doc.setLineWidth(0.15);
        const mx = ix + iw * 0.52, mw = iw * 0.44;
        for (let d = 1.5; d < mw; d += 2.2) doc.line(mx + d, iy + 1, mx + d, iy + ih - 1);
      }
    } else if (isDoor) {
      const cols = t.includes('double') || t.includes('french') ? 2 : 1;
      const pw = iw / cols;
      for (let c = 0; c < cols; c++) {
        const px = ix + c * pw;
        doc.rect(px + 0.4, iy + 0.4, pw - 0.8, ih - 0.8, 'FD');
        // Door opening swing triangle
        doc.setDrawColor(225, 29, 72);
        doc.setLineWidth(0.2);
        const hingeX = (c === 0) ? (px + 0.6) : (px + pw - 0.6);
        const lockX = (c === 0) ? (px + pw - 0.6) : (px + 0.6);
        doc.line(hingeX, iy + 0.6, lockX, iy + ih / 2);
        doc.line(hingeX, iy + ih - 0.6, lockX, iy + ih / 2);
        // Handle bar
        doc.setLineWidth(0.5);
        doc.line(lockX + (c === 0 ? -1.2 : 1.2), iy + ih * 0.42, lockX + (c === 0 ? -1.2 : 1.2), iy + ih * 0.58);
        doc.setDrawColor(51, 65, 85);
        doc.setLineWidth(0.3);
      }
    } else if (isCasement) {
      const cols = (t.includes('french') || t.includes('double')) ? 2 : 2;
      const pw = iw / cols;
      for (let c = 0; c < cols; c++) {
        const px = ix + c * pw;
        doc.rect(px + 0.4, iy + 0.4, pw - 0.8, ih - 0.8, 'FD');
        doc.setDrawColor(15, 118, 110);
        doc.setLineWidth(0.2);
        const hingeX = (c === 0) ? (px + 0.6) : (px + pw - 0.6);
        const lockX = (c === 0) ? (px + pw - 0.6) : (px + 0.6);
        doc.line(hingeX, iy + 0.6, lockX, iy + ih / 2);
        doc.line(hingeX, iy + ih - 0.6, lockX, iy + ih / 2);
        doc.setDrawColor(51, 65, 85);
        doc.setLineWidth(0.3);
      }
    } else {
      // Fixed / Partition / Ceiling
      doc.rect(ix + 0.4, iy + 0.4, iw - 0.8, ih - 0.8, 'FD');
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.2);
      doc.line(ix + 2, iy + ih - 2, ix + iw - 2, iy + 2);
      doc.setFontSize(5.5);
      doc.setTextColor(71, 85, 105);
      doc.text("FIX", ix + iw / 2 - 2.5, iy + ih / 2 + 1);
    }

    // Small dimension tag at bottom of schematic
    doc.setFontSize(5);
    doc.setTextColor(30, 41, 59);
    doc.text(`${itm.w}x${itm.h}`, x + 1, y + h - 0.3);
  } catch (e) {}
}


// ==================== uPVC PROFILE & GI STEEL PURCHASE ORDER PDF (5.95m / 6.0m BARS) ====================
function exportUpvcPurchasePdf(filename, title, buckets) {
  if (!isAppActivated()) {
    alert("PRO activation is required to generate PDF documents.");
    openScreen('activation', 'PRO UPGRADE & PLANS');
    return;
  }
  const keys = Object.keys(buckets || {}).filter(k => buckets[k] && buckets[k].length > 0);
  if (keys.length === 0) {
    alert("No uPVC material calculated yet! Please calculate first.");
    return;
  }
  var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
  if (!jsPDF) { alert("PDF library is loading, please try again."); return; }

  const doc = new jsPDF('l', 'mm', 'a4');
  const today = new Date().toLocaleDateString('en-GB');
  drawDocHeaderWithLogo(doc, "uPVC PROFILE & GI STEEL PURCHASE ORDER", `${title} | Standard Bar: 5.95m (19.5ft) uPVC & 6.0m GI Steel | Date: ${today}`, [6, 95, 70]);

  const rows = [];
  let totalUpvcBars = 0, totalGiBars = 0;
  keys.forEach((name, idx) => {
    const pcsIn = buckets[name];
    const totalIn = pcsIn.reduce((a, b) => a + b, 0);
    const totalM = (totalIn * 25.4) / 1000;
    const totalFt = totalIn / 12;
    const isGI = name.includes("GI Steel");
    const barLenM = isGI ? 6.0 : 5.95;
    const barsNeeded = Math.ceil((totalM * 1.05) / barLenM);
    if (isGI) totalGiBars += barsNeeded;
    else totalUpvcBars += barsNeeded;
    rows.push([
      idx + 1,
      name,
      `${pcsIn.length} pcs`,
      `${totalM.toFixed(2)} m`,
      `${totalFt.toFixed(1)} ft`,
      `${barLenM} m (${isGI ? '20 ft' : '19.5 ft'})`,
      `${barsNeeded} Bars`
    ]);
  });

  doc.autoTable({
    startY: 36,
    head: [['SN', 'uPVC Profile / GI Steel Section', 'Cut Pcs', 'Total Meters', 'Total Feet', 'Standard Bar Length', 'Order Qty (incl. 5% Margin)']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [6, 95, 70], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 9, valign: 'middle' },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      6: { halign: 'center', fontStyle: 'bold', textColor: [6, 95, 70] }
    }
  });

  const fy = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(13, 148, 136);
  doc.roundedRect(14, fy, 269, 14, 2, 2, 'FD');
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text(`TOTAL ORDER SUMMARY:   uPVC Profiles = ${totalUpvcBars} Bars (5.95m each)   |   GI Steel Reinforcement = ${totalGiBars} Bars (6.0m each)`, 20, fy + 9);

  doc.save(`${filename}_${today.replace(/\//g, '-')}.pdf`);
}



// ==================== v140: INSTANCE-SAFE jsPDF 2.5.1 WRAPPER + ANDROID PWA PDF SHEET ====================
(function () {
  var _lastPdfBlob = null;
  var _lastPdfUrl = '';
  var _lastPdfName = 'SmartWorker.pdf';

  function loadScriptFallback(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () { if (cb) cb(true); };
    s.onerror = function () { if (cb) cb(false); };
    document.head.appendChild(s);
  }

  function triggerDirectBlobDownload(blobUrl, safeName) {
    try {
      var a = document.createElement('a');
      a.href = blobUrl;
      a.download = safeName;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (e) {}
      }, 600);
    } catch (e) {}
  }

  window._swPdfActionDownload = function () {
    if (_lastPdfUrl) triggerDirectBlobDownload(_lastPdfUrl, _lastPdfName);
  };

  window._swPdfActionShare = function () {
    if (!_lastPdfBlob) return;
    try {
      var pdfFile = new File([_lastPdfBlob], _lastPdfName, { type: 'application/pdf' });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [pdfFile] }))) {
        navigator.share({
          title: _lastPdfName,
          text: 'Smart Worker Pro PDF',
          files: [pdfFile]
        }).catch(function () {});
        return;
      }
    } catch (e) {}
    window._swPdfActionOpen();
  };

  window._swPdfActionOpen = function () {
    if (!_lastPdfUrl) return;
    var w = window.open(_lastPdfUrl, '_blank');
    if (!w) window.location.href = _lastPdfUrl;
  };

  function showPdfReadySheet(safeName) {
    var sheet = document.getElementById('sw_pdf_ready_sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'sw_pdf_ready_sheet';
      sheet.style.cssText = 'position:fixed; left:10px; right:10px; bottom:74px; z-index:999999; background:#0f172a; color:#fff; border-radius:14px; padding:12px; box-shadow:0 10px 30px rgba(0,0,0,0.45); border:1.5px solid #38bdf8; max-width:480px; margin:0 auto;';
      document.body.appendChild(sheet);
    }
    var canNativeShare = !!(navigator.share);
    sheet.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">' +
        '<div style="font-size:0.8rem; font-weight:800; color:#38bdf8; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
          '<i class="fa-solid fa-file-pdf" style="color:#f87171;"></i> PDF Ready: ' + safeName +
        '</div>' +
        '<button type="button" onclick="document.getElementById(\'sw_pdf_ready_sheet\').style.display=\'none\'" style="background:#334155; color:#fff; border:none; border-radius:7px; padding:3px 9px; font-weight:800; cursor:pointer;">✕</button>' +
      '</div>' +
      '<div style="display:grid; grid-template-columns:' + (canNativeShare ? '1fr 1fr 1fr' : '1fr 1fr') + '; gap:6px;">' +
        '<button type="button" onclick="_swPdfActionDownload()" style="background:#16a34a; color:#fff; border:none; border-radius:9px; padding:9px 6px; font-size:0.74rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-download"></i> Download</button>' +
        (canNativeShare ? '<button type="button" onclick="_swPdfActionShare()" style="background:#0284c7; color:#fff; border:none; border-radius:9px; padding:9px 6px; font-size:0.74rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-share-nodes"></i> Share / Save</button>' : '') +
        '<button type="button" onclick="_swPdfActionOpen()" style="background:#f59e0b; color:#0f172a; border:none; border-radius:9px; padding:9px 6px; font-size:0.74rem; font-weight:800; cursor:pointer;"><i class="fa-solid fa-eye"></i> Open PDF</button>' +
      '</div>';
    sheet.style.display = 'block';
  }

  function enhanceDocInstance(doc) {
    if (!doc || doc._swEnhancedV140) return doc;
    doc._swEnhancedV140 = true;

    // 1. Safe English transliteration on doc.text (ONLY when doc.text is a real function!)
    if (typeof doc.text === 'function') {
      var origText = doc.text.bind(doc);
      doc.text = function (txt, x, y, opts, transform) {
        if (typeof toEnglishPdfSafe === 'function') {
          if (typeof txt === 'string') txt = toEnglishPdfSafe(txt);
          else if (Array.isArray(txt)) txt = txt.map(function (line) { return typeof line === 'string' ? toEnglishPdfSafe(line) : line; });
        }
        return origText(txt, x, y, opts, transform);
      };
    }

    // 2. Safe English transliteration on doc.autoTable (ONLY when doc.autoTable is a real function!)
    if (typeof doc.autoTable === 'function') {
      var origAT = doc.autoTable.bind(doc);
      doc.autoTable = function (opts) {
        if (opts && typeof toEnglishPdfSafe === 'function') {
          if (Array.isArray(opts.head)) {
            opts.head = opts.head.map(function (row) { return Array.isArray(row) ? row.map(function (c) { return typeof c === 'string' ? toEnglishPdfSafe(c) : c; }) : row; });
          }
          if (Array.isArray(opts.body)) {
            opts.body = opts.body.map(function (row) { return Array.isArray(row) ? row.map(function (c) { return typeof c === 'string' ? toEnglishPdfSafe(c) : c; }) : row; });
          }
        }
        return origAT(opts);
      };
    }

    // 3. Reliable Android Chrome + PWA doc.save()
    var origSave = (typeof doc.save === 'function') ? doc.save.bind(doc) : null;
    doc.save = function (filename, options) {
      var safeName = String(filename || ('SmartWorker_' + Date.now() + '.pdf')).replace(/[\\/:*?"<>|]/g, '_');
      if (!/\.pdf$/i.test(safeName)) safeName += '.pdf';
      try {
        if (typeof doc.output === 'function') {
          var blob = doc.output('blob');
          if (blob && typeof URL !== 'undefined' && URL.createObjectURL) {
            if (_lastPdfUrl) {
              var oldUrl = _lastPdfUrl;
              setTimeout(function () { try { URL.revokeObjectURL(oldUrl); } catch (e) {} }, 5000);
            }
            _lastPdfBlob = blob;
            _lastPdfName = safeName;
            _lastPdfUrl = URL.createObjectURL(blob);
            triggerDirectBlobDownload(_lastPdfUrl, safeName);
            showPdfReadySheet(safeName);
            return doc;
          }
        }
      } catch (err) {
        console.warn('Blob PDF save fallback:', err);
      }
      if (origSave) return origSave(safeName, options);
      return doc;
    };

    return doc;
  }

  window._swInstallV140JsPdfWrapper = function () {
    var rawCtor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    if (!rawCtor || rawCtor._swWrappedCtorV140) return;

    var WrappedJsPDF = function () {
      var args = Array.prototype.slice.call(arguments);
      var inst = new (Function.prototype.bind.apply(rawCtor, [null].concat(args)))();
      return enhanceDocInstance(inst);
    };
    WrappedJsPDF.prototype = rawCtor.prototype;
    WrappedJsPDF.API = rawCtor.API;
    WrappedJsPDF._swWrappedCtorV140 = true;

    if (window.jspdf && window.jspdf.jsPDF) window.jspdf.jsPDF = WrappedJsPDF;
    if (window.jsPDF) window.jsPDF = WrappedJsPDF;
  };

  function ensureJsPdfLoaded(cb) {
    var rawCtor = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    var hasPdf = !!rawCtor;
    var hasAT = !!(rawCtor && rawCtor.API && typeof rawCtor.API.autoTable === 'function');
    if (hasPdf && hasAT) {
      window._swInstallV140JsPdfWrapper();
      if (cb) cb(true);
      return;
    }
    if (!hasPdf) {
      loadScriptFallback('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', function (ok1) {
        if (!ok1) { if (cb) cb(false); return; }
        loadScriptFallback('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.5.28/dist/jspdf.plugin.autotable.min.js', function () {
          window._swInstallV140JsPdfWrapper();
          if (cb) cb(true);
        });
      });
    } else if (!hasAT) {
      loadScriptFallback('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.5.28/dist/jspdf.plugin.autotable.min.js', function () {
        window._swInstallV140JsPdfWrapper();
        if (cb) cb(true);
      });
    }
  }

  function wrapPdfExporters() {
    var fnNames = [
      'exportCutPdf', 'exportGlassPdf', 'exportAluPurchasePdf', 'exportHardwarePdf',
      'exportAluPdf', 'exportHwPdf', 'exportPartitionProCutPdf', 'exportUpvcPurchasePdf',
      'exportSiteKhataMasterPdf', 'exportKhataMaterialOrderPdf', 'exportBillPdf',
      'downloadLedgerPdf', 'exportBcPhasePdf', 'exportBarCuttingPdf',
      'exportGlassStockBillPdf', 'exportGlassSheetDrawingPdf', 'downloadGlassFabricatorPdf'
    ];
    fnNames.forEach(function (name) {
      var orig = window[name];
      if (typeof orig !== 'function' || orig._swWrappedV140) return;
      var wrapped = function () {
        var self = this;
        var args = arguments;
        var hasPdf = !!(window.jspdf && window.jspdf.jsPDF) || !!window.jsPDF;
        if (!hasPdf) {
          ensureJsPdfLoaded(function (ok) {
            if (!ok) {
              alert('PDF library could not load. Please check internet once and refresh the app.');
              return;
            }
            try { orig.apply(self, args); } catch (err) { alert('PDF Error: ' + (err && err.message ? err.message : err)); }
          });
          return;
        }
        window._swInstallV140JsPdfWrapper();
        try {
          return orig.apply(self, args);
        } catch (err) {
          alert('PDF Error: ' + (err && err.message ? err.message : err));
        }
      };
      wrapped._swWrappedV140 = true;
      window[name] = wrapped;
    });
  }

  window._swInstallV140JsPdfWrapper();
  window.addEventListener('DOMContentLoaded', function () {
    ensureJsPdfLoaded();
    wrapPdfExporters();
  });
  window.addEventListener('load', function () {
    ensureJsPdfLoaded();
    wrapPdfExporters();
  });
})();




// ==================== v146: ZERO-OVERLAP 4-LINE PDF HEADER + 1-CLICK ALL-IN-ONE MASTER PDF ====================
(function () {
  var MP_I18N = {
    en: { btn_all_pdf: 'ALL-IN-ONE MASTER PDF (Cut + Glass + Purchase + Hardware)' },
    bn: { btn_all_pdf: 'অল-ইন-ওয়ান মাস্টার PDF (কাটিং + গ্লাস + মাল + হার্ডওয়্যার)' },
    hi: { btn_all_pdf: 'ऑल-इन-वन मास्टर PDF (कटिंग + ग्लास + माल + हार्डवेयर)' }
  };

  function getLang() {
    try {
      var l = localStorage.getItem('sw_lang');
      return (l === 'bn' || l === 'hi' || l === 'en') ? l : 'en';
    } catch (e) { return 'en'; }
  }

  function safeStr(s) {
    if (typeof toEnglishPdfSafe === 'function') return toEnglishPdfSafe(String(s || ''));
    return String(s || '').replace(/[^\x20-\x7E]/g, '').trim();
  }

  window.applyMasterPdfV146I18n = function () {
    if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
    try {
      var l = getLang();
      var txt = (MP_I18N[l] && MP_I18N[l].btn_all_pdf) || MP_I18N.en.btn_all_pdf;
      document.querySelectorAll('[data-mp-i18n="btn_all_pdf"]').forEach(function (el) {
        if (el.textContent !== txt) el.textContent = txt;
      });
    } finally {
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
    }
  };

  // Definitive Clean 4-Line Zero-Overlap Header (replaces old overlapping v141/v145 wrappers!)
  // Line 1 (y=9):    Workshop Name
  // Line 2 (y=14.5): Workshop Contact / Address / Email
  // Line 3 (y=20.5): Document Title (Bold White)
  // Line 4 (y=26.5): Party: <Name> | Site: <Site> | <Meta> (Own dedicated line — ZERO overlap, ZERO duplicate, ZERO customer phone!)
  window.drawDocHeaderWithLogo = function (doc, title, subtitle, themeColor) {
    themeColor = themeColor || [15, 23, 42];
    var pageW = (doc.internal && doc.internal.pageSize && doc.internal.pageSize.getWidth) ? doc.internal.pageSize.getWidth() : 297;
    var profile = {};
    try { profile = JSON.parse(localStorage.getItem('sw_profile') || '{}'); } catch (e) {}

    var shopName = safeStr(profile.shop_name || profile.companyName || 'ALUMINIUM & uPVC FABRICATION WORKSHOP').toUpperCase();
    var ownerName = (profile.name && profile.name !== 'Fabricator') ? safeStr(profile.name) : '';
    var contact = safeStr(profile.phone || '');
    var email = (profile.email && profile.email.indexOf('@smartworker.app') === -1) ? safeStr(profile.email) : '';
    var gst = safeStr(profile.gst || '');
    var addr = (profile.address && profile.address !== 'Fabrication Workshop') ? safeStr(profile.address) : '';
    var customLogo = null;
    try { customLogo = localStorage.getItem('sw_custom_logo'); } catch (e) {}

    // 31mm Banner + 1mm Steel Accent Strip
    doc.setFillColor(themeColor[0], themeColor[1], themeColor[2]);
    doc.rect(0, 0, pageW, 31, 'F');
    doc.setFillColor(2, 132, 199);
    doc.rect(0, 31, pageW, 1, 'F');

    var textStartX = 14;
    if (customLogo) {
      try {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(12, 4, 23, 23, 2.5, 2.5, 'F');
        var fmt = customLogo.indexOf('image/png') !== -1 ? 'PNG' : 'JPEG';
        doc.addImage(customLogo, fmt, 13, 5, 21, 21);
        textStartX = 40;
      } catch (e) {
        textStartX = 14;
      }
    }

    var maxW = Math.max(80, pageW - textStartX - 14);

    // Line 1 (y = 9): Workshop Name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(251, 191, 36);
    var shopLine = doc.splitTextToSize(shopName, maxW)[0] || shopName;
    doc.text(shopLine, textStartX, 9);

    // Line 2 (y = 14.5): Workshop Details
    var detailParts = [];
    if (ownerName) detailParts.push('Prop: ' + ownerName);
    if (addr) detailParts.push(addr);
    if (contact) detailParts.push('Mob: ' + contact);
    if (email) detailParts.push('Email: ' + email);
    if (gst) detailParts.push('GSTIN: ' + gst);
    var infoLine = detailParts.length ? detailParts.join(' | ') : 'Professional Aluminium, uPVC & Glass Fabrication';
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(226, 232, 240);
    doc.text(doc.splitTextToSize(infoLine, maxW)[0] || infoLine, textStartX, 14.5);

    // Line 3 (y = 20.5): Document Title (Own dedicated line!)
    var cleanTitle = safeStr(title || 'WORKSHOP JOB SHEET').toUpperCase();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(doc.splitTextToSize(cleanTitle, maxW)[0] || cleanTitle, textStartX, 20.5);

    // Line 4 (y = 26.5): Party-Safe Subtitle (Single Party: Name | Site: Address — NEVER duplicates, NEVER leaks customer phone!)
    var rawSub = safeStr(subtitle || '');
    // Strip any accidental old Project: or Party: prefix before building one single clean prefix
    rawSub = rawSub.replace(/Project:\s*[^|]+\|?\s*/gi, '').replace(/Party:\s*[^|]+\|?\s*/gi, '').replace(/Site:\s*[^|]+\|?\s*/gi, '').trim();
    rawSub = rawSub.replace(/^\|\s*|\s*\|$/g, '').trim();

    var act = (typeof window.getActiveProjectRecord === 'function') ? window.getActiveProjectRecord() : null;
    var subParts = [];
    if (act && act.name) {
      var pName = safeStr(act.name);
      var pSite = act.site ? safeStr(act.site) : '';
      var custPhoneDigits = String(act.phone || '').replace(/\D/g, '');
      if (custPhoneDigits.length >= 8) {
        rawSub = rawSub.replace(new RegExp(custPhoneDigits, 'g'), '').trim();
      }
      subParts.push('Party: ' + pName);
      if (pSite) subParts.push('Site: ' + pSite);
    }
    if (rawSub) subParts.push(rawSub);

    var finalSub = subParts.join('  |  ');
    if (finalSub) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(253, 224, 71);
      doc.text(doc.splitTextToSize(finalSub, maxW)[0] || finalSub, textStartX, 26.5);
    }
  };

  // ==================== 1-CLICK ALL-IN-ONE MASTER PDF (Cut + Glass + Purchase + Hardware) ====================
  window.exportAllInOneMasterPdf = function (filePrefix, title, outId, matId, glassDict, buckets, isUpvc) {
    if (typeof isAppActivated === 'function' && !isAppActivated()) {
      alert('PRO activation is required to generate PDF documents.');
      if (typeof openScreen === 'function') openScreen('activation', 'PRO UPGRADE & PLANS');
      return;
    }

    var outEl = document.getElementById(outId);
    var outText = outEl ? outEl.textContent.trim() : '';
    if (!outText || outText.includes('here') || outText.indexOf('Cleared.') === 0) {
      alert('Please calculate at least one window / door first!');
      return;
    }

    var jsPDF = (window.jspdf && window.jspdf.jsPDF) ? window.jspdf.jsPDF : (window.jsPDF || null);
    if (!jsPDF) {
      alert('PDF library is loading, please try again in a moment.');
      return;
    }

    var doc = new jsPDF('l', 'mm', 'a4');
    var today = new Date().toLocaleDateString('en-GB');
    var margin = 14;

    // ---------- PAGE 1: CUTTING SIZE LIST ----------
    window.drawDocHeaderWithLogo(doc, title + ' — MASTER JOB PACK (1/4: CUTTING LIST)', 'Date: ' + today, [15, 23, 42]);

    var cutLines = outText.split('\n').map(function (l) { return safeStr(l); }).filter(Boolean);
    var cutRows = [];
    var curBlock = title;
    cutLines.forEach(function (line) {
      if (line.startsWith('====')) return;
      if (line.startsWith('[') && line.indexOf(']') !== -1) {
        curBlock = line.replace(/^\[|\]$/g, '');
        cutRows.push([{ content: curBlock, colSpan: 2, styles: { fillColor: [224, 242, 254], textColor: [3, 105, 161], fontStyle: 'bold' } }]);
      } else if (line.startsWith('---')) {
        cutRows.push([{ content: line.replace(/-/g, '').trim(), colSpan: 2, styles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' } }]);
      } else if (line.indexOf(':') !== -1) {
        var cleanL = line.replace(/^[>•-]\s*/, '');
        var idx = cleanL.indexOf(':');
        cutRows.push([cleanL.slice(0, idx).trim(), cleanL.slice(idx + 1).trim()]);
      } else {
        cutRows.push(['Note', line.replace(/^[>•-]\s*/, '')]);
      }
    });

    doc.autoTable({
      startY: 36,
      head: [['Section / Component', 'Cutting Dimensions & Details']],
      body: cutRows.length ? cutRows : [['Cutting List', outText.slice(0, 400)]],
      theme: 'grid',
      margin: { left: margin, right: margin },
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
      styles: { fontSize: 8.2, cellPadding: 2.4 },
      columnStyles: { 0: { cellWidth: 85, fontStyle: 'bold' }, 1: { cellWidth: 184 } }
    });

    // ---------- PAGE 2: GLASS CUTTING LIST + ORDER CODE (IF GLASS EXISTS) ----------
    var glassRows = [];
    var sl = 1, totG = 0;
    Object.keys(glassDict || {}).forEach(function (k) {
      if (k.toUpperCase().indexOf('ACP BOARD') !== -1) return;
      var q = glassDict[k] || 1;
      var sizePart = k, specPart = '5 mm Clear Glass';
      if (k.indexOf('||') !== -1) {
        var pts = k.split('||');
        sizePart = pts[0].trim();
        specPart = pts[1].trim();
      }
      glassRows.push([String(sl++), safeStr(sizePart), safeStr(specPart), q + ' Pcs', '[  ] Cut   [  ] Checked']);
      totG += q;
    });

    if (glassRows.length > 0) {
      doc.addPage('a4', 'l');
      window.drawDocHeaderWithLogo(doc, title + ' — MASTER JOB PACK (2/4: GLASS CUTTING)', 'Total Glass: ' + totG + ' Pcs | Date: ' + today, [2, 132, 199]);

      doc.autoTable({
        startY: 36,
        head: [['SN', 'Glass Cut Size (H x W)', 'Glass Specification', 'Qty', 'Workshop Check']],
        body: glassRows,
        theme: 'grid',
        margin: { left: margin, right: margin },
        headStyles: { fillColor: [2, 132, 199], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 2.8 },
        columnStyles: { 0: { cellWidth: 14, halign: 'center' }, 3: { cellWidth: 24, halign: 'center', fontStyle: 'bold' }, 4: { cellWidth: 46, halign: 'center' } }
      });

      // Compact Code-Number-Only box (NO QR!)
      try {
        if (typeof buildGlassOrderQrPayload === 'function' && typeof generateShortGlassOrderId === 'function') {
          var gPayload = buildGlassOrderQrPayload(glassDict, title);
          if (gPayload) {
            var gShort = generateShortGlassOrderId(gPayload);
            var gy = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? (doc.lastAutoTable.finalY + 7) : 130;
            if (gy + 18 < 200) {
              doc.setFillColor(240, 249, 255);
              doc.setDrawColor(2, 132, 199);
              doc.roundedRect(margin, gy, 269, 16, 2, 2, 'FD');
              doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(3, 105, 161);
              doc.text('GLASS ORDER CODE: ' + gShort + '   —   Enter this code in Smart Worker Pro -> Glass Cutting', margin + 6, gy + 10);
            }
          }
        }
      } catch (e) {}
    }

    // ---------- PAGE 3: MATERIAL / BAR PURCHASE SUMMARY (IF BUCKETS EXIST) ----------
    var bKeys = Object.keys(buckets || {}).filter(function (k) { return Array.isArray(buckets[k]) && buckets[k].length > 0; });
    if (bKeys.length > 0) {
      doc.addPage('a4', 'l');
      window.drawDocHeaderWithLogo(doc, title + ' — MASTER JOB PACK (3/4: MATERIAL PURCHASE)', (isUpvc ? '5.95m uPVC / 6.0m GI Bars' : '12 Ft / 16 Ft Alu Bars') + ' | Date: ' + today, [15, 118, 110]);

      var matRows = [];
      bKeys.forEach(function (name, idx) {
        var pcsIn = buckets[name];
        var totalIn = pcsIn.reduce(function (a, b) { return a + (parseFloat(b) || 0); }, 0);
        if (isUpvc) {
          var totalM = (totalIn * 25.4) / 1000;
          var isGI = name.indexOf('GI Steel') !== -1;
          var barM = isGI ? 6.0 : 5.95;
          var bars = Math.ceil((totalM * 1.05) / barM);
          matRows.push([String(idx + 1), safeStr(name), pcsIn.length + ' Pcs', totalM.toFixed(2) + ' m (' + (totalIn / 12).toFixed(1) + ' ft)', bars + ' Bars (' + barM + 'm)']);
        } else {
          var totalFt = totalIn / 12;
          var bars12 = Math.ceil((totalFt * 1.05) / 12);
          var bars16 = Math.ceil((totalFt * 1.05) / 16);
          matRows.push([String(idx + 1), safeStr(name), pcsIn.length + ' Pcs', totalFt.toFixed(1) + ' ft', bars12 + ' Bars (12\')  /  ' + bars16 + ' Bars (16\')']);
        }
      });

      doc.autoTable({
        startY: 36,
        head: [['SN', 'Profile / Section Name', 'Cut Pcs', 'Total Length', 'Estimated Bars to Buy (incl. 5%)']],
        body: matRows,
        theme: 'grid',
        margin: { left: margin, right: margin },
        headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 2.8 },
        columnStyles: { 0: { cellWidth: 14, halign: 'center' }, 2: { cellWidth: 26, halign: 'center' }, 4: { fontStyle: 'bold', textColor: [15, 118, 110] } }
      });
    }

    // ---------- PAGE 4: HARDWARE & CONSUMABLES LIST (IF PRESENT) ----------
    var hwMap = (typeof extractHardwareList === 'function') ? extractHardwareList(outText) : {};
    var hwKeys = Object.keys(hwMap || {});
    if (hwKeys.length > 0) {
      doc.addPage('a4', 'l');
      window.drawDocHeaderWithLogo(doc, title + ' — MASTER JOB PACK (4/4: HARDWARE LIST)', 'Date: ' + today, [180, 83, 9]);

      var hwRows = hwKeys.map(function (k, idx) {
        return [String(idx + 1), safeStr(k), hwMap[k].qty + ' ' + safeStr(hwMap[k].unit || 'Pcs'), '[  ] Issued'];
      });

      doc.autoTable({
        startY: 36,
        head: [['SN', 'Hardware / Consumable Item', 'Required Qty', 'Status']],
        body: hwRows,
        theme: 'grid',
        margin: { left: margin, right: margin },
        headStyles: { fillColor: [180, 83, 9], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
        styles: { fontSize: 8.5, cellPadding: 2.8 },
        columnStyles: { 0: { cellWidth: 14, halign: 'center' }, 2: { cellWidth: 38, halign: 'center', fontStyle: 'bold' }, 3: { cellWidth: 34, halign: 'center' } }
      });
    }

    var actP = (typeof window.getActiveProjectRecord === 'function') ? window.getActiveProjectRecord() : null;
    var pSlug = (actP && actP.name) ? ('_' + safeStr(actP.name).replace(/[^a-zA-Z0-9]+/g, '_')) : '';
    doc.save('Master_Job_Pack_' + filePrefix + pSlug + '_' + today.replace(/\//g, '-') + '.pdf');
  };

  // Hook language switching cleanly
  var _origApplyLang = window.applyLanguageTranslations;
  if (typeof _origApplyLang === 'function') {
    window.applyLanguageTranslations = function (lang) {
      var res = _origApplyLang.apply(this, arguments);
      window.applyMasterPdfV146I18n();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.applyMasterPdfV146I18n();
  });
})();





