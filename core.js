// =========================================================================
// SMART WORKER PRO v172 - MODULE 1: core.js
// Firebase, Auth, Keypad, Navigation, Language, Profile, Settings, License, Helpers
// =========================================================================

// v104: Global XSS Protection Helper
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


// =========================================================================
// SIMPLE GLASS SPEC HELPER & 4'x8' ACP BOARD CALCULATOR
// =========================================================================
function toggleCustomAluColor(prefix) {
  setTimeout(function() { try { renderLiveColorGlassPreview(prefix); } catch(e){} }, 10);
  var selId = (prefix === 'q') ? 'q_color' : (prefix + '_alu_color');
  var inpId = prefix + '_alu_custom_color';
  var sel = document.getElementById(selId);
  var inp = document.getElementById(inpId);
  if (!sel || !inp) return;
  if (sel.value === 'Custom Color...') {
    inp.style.display = 'block';
    inp.focus();
  } else {
    inp.style.display = 'none';
  }
}

function getModuleAluColor(prefix) {
  var selId = (prefix === 'q') ? 'q_color' : (prefix + '_alu_color');
  var inpId = prefix + '_alu_custom_color';
  var sel = document.getElementById(selId);
  var inp = document.getElementById(inpId);
  var val = sel ? sel.value.trim() : 'Powder Coated Black';
  if (val === 'Custom Color...') {
    var customVal = (inp && inp.value.trim()) ? inp.value.trim() : 'Custom Powder Color';
    return 'Powder Coated (' + customVal + ')';
  }
  return val;
}

function getModuleAluThick(prefix) {
  var selId = (prefix === 'q') ? 'q_thick' : (prefix + '_alu_thick');
  var sel = document.getElementById(selId);
  return sel ? sel.value.trim() : '1.2 mm';
}

function getModuleAluLabel(prefix) {
  return getModuleAluThick(prefix) + ' | ' + getModuleAluColor(prefix);
}

function getModuleGlassLabel(prefix) {
  var tEl = document.getElementById(prefix + '_g_thick');
  var gEl = document.getElementById(prefix + '_g_type');
  var thick = tEl ? tEl.value.trim() : '5 mm';
  var gtype = gEl ? gEl.value.trim() : 'Clear';
  return thick + ' ' + gtype;
}

function calcAcp4x8Requirement(panel_h_in, panel_w_in, qty) {
  var h = Math.max(1, Number(panel_h_in) || 0);
  var w = Math.max(1, Number(panel_w_in) || 0);
  var n = Math.max(1, parseInt(qty) || 1);
  var sheetW = 48.0, sheetH = 96.0;

  // Check both orientations on a 48" x 96" (4'x8') ACP board
  var fit1 = Math.floor(sheetW / w) * Math.floor(sheetH / h);
  var fit2 = Math.floor(sheetW / h) * Math.floor(sheetH / w);
  var pcsPerSheet = Math.max(1, fit1, fit2);

  // Also check if all pieces fit inside a Half Sheet (4'x4' = 48" x 48")
  var halfFit1 = Math.floor(48.0 / w) * Math.floor(48.0 / h);
  var halfFit2 = Math.floor(48.0 / h) * Math.floor(48.0 / w);
  var pcsPerHalf = Math.max(halfFit1, halfFit2);

  var totalAreaSqFt = (h * w * n) / 144.0;
  var sheetsNeeded = Math.ceil(n / pcsPerSheet);
  var buyLabel = sheetsNeeded + (sheetsNeeded === 1 ? " Full Sheet (4'x8')" : " Full Sheets (4'x8')");
  var boughtAreaSqFt = sheetsNeeded * 32.0;

  if (n <= pcsPerHalf && pcsPerHalf >= 1) {
    buyLabel = "0.5 Sheet (4'x4' Half Board)";
    boughtAreaSqFt = 16.0;
  } else if (sheetsNeeded > 1 && ((n % pcsPerSheet) > 0) && ((n % pcsPerSheet) <= pcsPerHalf)) {
    buyLabel = (sheetsNeeded - 1) + ".5 Sheets (" + (sheetsNeeded - 1) + " Full + 1 Half 4'x4' Board)";
    boughtAreaSqFt = ((sheetsNeeded - 1) * 32.0) + 16.0;
  }

  var offcutSqFt = Math.max(0, boughtAreaSqFt - totalAreaSqFt);
  return {
    pcsPerSheet: pcsPerSheet,
    sheetsNeeded: sheetsNeeded,
    totalAreaSqFt: totalAreaSqFt,
    offcutSqFt: offcutSqFt,
    buyLabel: buyLabel
  };
}


// =========================================================================
// GOOGLE SHEETS AUTO-SYNC ENGINE
// =========================================================================
function getGoogleSheetSyncUrl() {
  return (localStorage.getItem('sw_gsheet_sync_url') || '').trim();
}

function configureGoogleSheetSync() {
  var current = getGoogleSheetSyncUrl();
  var nextUrl = prompt(
    "Enter your Google Apps Script Web App URL (ends with /exec) to auto-sync Bills, Measurements, Payments & Customers to Google Sheets:",
    current
  );
  if (nextUrl === null) return;
  nextUrl = nextUrl.trim();
  localStorage.setItem('sw_gsheet_sync_url', nextUrl);
  if (nextUrl) {
    alert("Google Sheets Auto-Sync URL saved!");
  } else {
    alert("Google Sheets Auto-Sync URL cleared.");
  }
}

function syncToGoogleSheet(sheetName, rowArray) {
  var url = getGoogleSheetSyncUrl();
  if (!url) return;
  try {
    fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ sheet: sheetName, row: rowArray })
    }).catch(function(){});
  } catch (e) {}
}


// ========================================================
// GLASS BILLING SLAB SAFE-GUARD ENGINE (6-INCH / 1-FOOT SLAB PROTECTOR)
// Prevents glass shops from jumping to next 6-inch slab for +1 suta!
// ========================================================
function safeGlassSlabCap(dim) {
  dim = parseFloat(dim) || 0;
  if (dim <= 0) return { cut: 0, slab: 0, savedPenalty: false };

  // Standard retail billing slabs in inches (multiples of 6" / 0.5 ft)
  var slabs = [12.0, 18.0, 24.0, 30.0, 36.0, 42.0, 48.0, 54.0, 60.0, 66.0, 72.0, 78.0, 84.0, 90.0, 96.0];

  for (var i = 0; i < slabs.length; i++) {
    var s = slabs[i];
    // If dimension is up to 0.5" (4 sutas) over a slab boundary (e.g. 30.125", 36.125", 24.125")
    if (dim > s && dim <= s + 0.5) {
      // Cap strictly at (slab - 0.25) so it fits into beading and stays inside the lower slab!
      return { cut: s - 0.25, slab: s, savedPenalty: true };
    } else if (dim <= s) {
      return { cut: dim, slab: s, savedPenalty: false };
    }
  }

  return { cut: dim, slab: Math.ceil(dim / 6.0) * 6.0, savedPenalty: false };
}



// =========================================================================
// SMART WORKER PRO - UNIFIED PRODUCTION JAVASCRIPT ENGINE
// Modules: Firebase Cloud Sync, Formulas, Digital Khata, Billing, Keypad, UI
// =========================================================================

// ==========================================
// 1. FIREBASE CLOUD CONFIGURATION & REALTIME SYNC
// ==========================================
// =========================================================================
// SMART WORKER PRO - FIREBASE CLOUD CONFIGURATION & REALTIME SYNC
// Google Cloud Firestore Integration (nisha-creations)
// =========================================================================

// ========================================================
 // GOOGLE CLOUD FIREBASE AUTHENTICATION & LIVE SYNC ENGINE
 // ========================================================
 let fbApp = null;
 let fbAuth = null;
 let fbDb = null;
 let fbRtdb = null;
 let currentCloudUser = null;

 // Nisha Creations Firebase Cloud & Realtime Database Configuration
 const defaultFbConfig = {
  apiKey: "AIzaSyBYBRTvmuf3mHuP1kveMv104idLAhJys2-M",
  authDomain: "nisha-creations.firebaseapp.com",
  databaseURL: "https://nisha-creations-default-rtdb.firebaseio.com",
  projectId: "nisha-creations",
  storageBucket: "nisha-creations.firebasestorage.app",
  messagingSenderId: "726716735582",
  appId: "1:726716735582:web:a477dcd273501e5d7dd4cf"
};



 function initFirebaseCloud() {
 try {
 const savedConfig = localStorage.getItem('sw_firebase_config');
 const configToUse = savedConfig ? JSON.parse(savedConfig) : defaultFbConfig;

 if (window.firebase && !firebase.apps.length) {
 fbApp = firebase.initializeApp(configToUse);
 fbAuth = firebase.auth();
 fbDb = firebase.firestore();
 window.fbDb = fbDb;
 window.fbApp = fbApp;
 window.fbAuth = fbAuth;
 if (firebase.database) {
   fbRtdb = firebase.database();
 window.fbRtdb = fbRtdb;
 }

 // Listen to auth state
 fbAuth.onAuthStateChanged(user => {
 if (user) {
 currentCloudUser = user;
 try { localStorage.setItem('sw_user_vault_id', user.uid); } catch (e) {}
 updateCloudUserUI(user);
 syncAllDataFromCloud(user.uid);
 if (typeof startLiveProAutoUnlockListener === 'function') {
   try { _swLiveUnlockUnsub = false; startLiveProAutoUnlockListener(); } catch (e) {}
 }

 // Listen to Custom Products and Formula Overrides Live
 try {
   if (fbDb) {
     fbDb.collection('custom_products').limit(50).onSnapshot(snap => {
       const prods = [];
       snap.forEach(d => { const dt = d.data(); if (dt) prods.push(dt); });
       if (prods.length > 0) {
         localStorage.setItem('sw_custom_products', JSON.stringify(prods));
                }
     }, err => console.warn("Cloud custom_products sync notice", err));

     fbDb.collection('settings').doc('formula_overrides').onSnapshot(doc => {
       if (doc.exists) {
         const data = doc.data();
         if (data) localStorage.setItem('sw_formula_overrides', JSON.stringify(data));
       }
     }, err => console.warn("Cloud formula_overrides sync notice", err));
   }
   /* RTDB duplicate listeners disabled to save Firebase quota */
 } catch(e) { console.warn("Dynamic formulas cloud sync setup:", e); }

 } else {
 currentCloudUser = null;
 updateCloudUserUI(null);
 }
 });
 }
 } catch (err) {
 console.log("Firebase initialized in Local/Offline Mode:", err);
 }
 }

 function updateCloudUserUI(user) {
 const badge = document.getElementById('cloudUserBadge');
 if (badge) badge.style.display = 'none';
 const loginBtn = document.getElementById('cloudLoginTriggerBtn');
 if (loginBtn) loginBtn.style.display = user ? 'none' : 'flex';
}

 function openAuthModal() {
 const m = document.getElementById('authModal');
 if (m) m.classList.add('active');
 else openScreen('auth', 'SIGN IN / REGISTER');
 }

 function closeAuthModal() {
 const m = document.getElementById('authModal');
 if (m) m.classList.remove('active');
 }


// Legacy duplicate auth helpers consolidated into main auth controller below

 // =========================================================================
 // v168 SECURE: STRICT FIREBASE AUTH UID ISOLATION (ZERO CROSS-USER LEAKAGE)
 // =========================================================================
 function getCurrentFirebaseUid() {
  try {
    if (window.fbAuth && window.fbAuth.currentUser && window.fbAuth.currentUser.uid) {
      return window.fbAuth.currentUser.uid;
    }
    if (typeof fbAuth !== 'undefined' && fbAuth && fbAuth.currentUser && fbAuth.currentUser.uid) {
      return fbAuth.currentUser.uid;
    }
    if (currentCloudUser && currentCloudUser.uid && currentCloudUser.isFirebaseAuth) {
      return currentCloudUser.uid;
    }
  } catch (e) {}
  return null;
 }

 function computeUserVaultId(userId, passPlainOrHash) {
  const realUid = getCurrentFirebaseUid();
  if (realUid) return realUid;
  const cleanId = String(userId || '').trim().toLowerCase();
  if (!cleanId) return 'local_' + (typeof getDeviceId === 'function' ? getDeviceId() : 'dev');
  return 'local_' + cleanId.replace(/[^a-z0-9]/g, '_');
 }

 function getIsolatedCloudDocId(uid) {
  // Guest mode never syncs to or from shared cloud!
  if (localStorage.getItem('sw_guest_mode') === 'true') return null;
  const realUid = getCurrentFirebaseUid();
  if (realUid) return realUid;
  // Never fall back to phone number or unauthenticated ID for Firestore reads/writes
  return null;
 }

 // Archive outgoing user's local data & completely wipe active working storage so next user NEVER sees previous user's data!
 function clearWorkingUserDataForAccountSwitch(incomingUserId) {
  try {
    const prevUser = localStorage.getItem('sw_cloud_user');
    if (prevUser && prevUser !== incomingUserId) {
      const archiveSnap = {
        profile: localStorage.getItem('sw_profile'),
        invoices: localStorage.getItem('sw_invoices'),
        measurements: localStorage.getItem('sw_measurements'),
        customers: localStorage.getItem('sw_customers'),
        site_khata: localStorage.getItem('sw_site_khata'),
        expenses: localStorage.getItem('sw_expenses'),
        custom_logo: localStorage.getItem('sw_custom_logo'),
        custom_qr: localStorage.getItem('sw_custom_qr'),
        calc_history: localStorage.getItem('sw_calc_history')
      };
      localStorage.setItem('sw_local_vault_' + prevUser, JSON.stringify(archiveSnap));
    }
  } catch(e){}

  const keysToWipe = [
    'sw_profile', 'sw_invoices', 'sw_measurements', 'sw_customers',
    'sw_site_khata', 'sw_expenses', 'sw_custom_logo', 'sw_custom_qr',
    'sw_calc_history', 'sw_offline_queue', 'sw_user_vault_id', 'sw_license'
  ];
  keysToWipe.forEach(function(k) { localStorage.removeItem(k); });

  try {
    if (typeof billItems !== 'undefined') billItems = [];
    if (typeof siteKhataItems !== 'undefined') siteKhataItems = [];
    if (typeof clearDomal === 'function') clearDomal();
    if (typeof clearSliding === 'function') clearSliding();
    if (typeof clearCasement === 'function') clearCasement();
    if (typeof clearDoor === 'function') clearDoor();
    if (typeof clearPartition === 'function') clearPartition();
        if (typeof clearBillItems === 'function') clearBillItems();
    document.querySelectorAll('img[alt*="Logo"], img[alt="SWA"]').forEach(function(img){ img.src = 'logo.png'; });
    if (typeof renderBrandingPreviews === 'function') renderBrandingPreviews();
  } catch(e){}

  if (incomingUserId) {
    try {
      const rawVault = localStorage.getItem('sw_local_vault_' + incomingUserId);
      if (rawVault) {
        const snap = JSON.parse(rawVault);
        if (snap.profile) localStorage.setItem('sw_profile', snap.profile);
        if (snap.invoices) localStorage.setItem('sw_invoices', snap.invoices);
        if (snap.measurements) localStorage.setItem('sw_measurements', snap.measurements);
        if (snap.customers) localStorage.setItem('sw_customers', snap.customers);
        if (snap.site_khata) localStorage.setItem('sw_site_khata', snap.site_khata);
        if (snap.expenses) localStorage.setItem('sw_expenses', snap.expenses);
        if (snap.custom_logo) localStorage.setItem('sw_custom_logo', snap.custom_logo);
        if (snap.custom_qr) localStorage.setItem('sw_custom_qr', snap.custom_qr);
        if (snap.calc_history) localStorage.setItem('sw_calc_history', snap.calc_history);
      }
    } catch(e){}
  }
 }

 // Live Sync to Cloud Firestore (Strictly Isolated to Authenticated User's Own UID; NEVER writes protected license fields!)
 function syncAllDataToCloud(uid) {
  if (!fbDb) return;
  if (localStorage.getItem('sw_guest_mode') === 'true') return;
  const targetUid = getIsolatedCloudDocId(uid);
  if (!targetUid) return;
  try {
    const prof = JSON.parse(localStorage.getItem('sw_profile') || '{}');
    const cleanPhone = String(prof.phone || localStorage.getItem('sw_cloud_user') || '').replace(/\D/g, '').slice(-10);
    const data = {
      owner_uid: targetUid,
      phone: cleanPhone,
      device_id: (typeof getDeviceId === 'function') ? getDeviceId() : '',
      profile: prof,
      invoices: JSON.parse(localStorage.getItem('sw_invoices') || '[]'),
      measurements: JSON.parse(localStorage.getItem('sw_measurements') || '[]'),
      customers: JSON.parse(localStorage.getItem('sw_customers') || '{}'),
      site_khata: JSON.parse(localStorage.getItem('sw_site_khata') || '[]'),
      expenses: JSON.parse(localStorage.getItem('sw_expenses') || '[]'),
      custom_logo: localStorage.getItem('sw_custom_logo') || '',
      custom_qr: localStorage.getItem('sw_custom_qr') || '',
      glass_shop_stock: JSON.parse(localStorage.getItem('sw_glass_shop_stock_v1') || '{}'),
      glass_remnants: JSON.parse(localStorage.getItem('sw_glass_remnants_v1') || '[]'),
      custom_glass_types: JSON.parse(localStorage.getItem('sw_custom_glass_types_v1') || '[]'),
      profit_attendance: JSON.parse(localStorage.getItem('sw_profit_attendance_v1') || '{}'),
      updated_at: new Date().toISOString()
    };
    fbDb.collection('users').doc(String(targetUid)).set(data, { merge: true }).then(() => {
      const badge = document.getElementById('cloudUserBadge');
      if (badge) badge.style.display = 'none';
    }).catch(err => {
      console.warn("Cloud write notice:", err);
    });
  } catch (err) {
    console.log("Cloud sync error:", err);
  }
 }

 // Restore from Cloud Firestore (Strictly Own Authenticated UID Document)
 function syncAllDataFromCloud(uid) {
  if (!fbDb) return;
  if (localStorage.getItem('sw_guest_mode') === 'true') return;
  const targetUid = getIsolatedCloudDocId(uid);
  if (!targetUid) return;
  fbDb.collection('users').doc(String(targetUid)).get().then(doc => {
    if (doc.exists) {
      const d = doc.data();
      if (d.profile) localStorage.setItem('sw_profile', JSON.stringify(d.profile));
      if (Array.isArray(d.invoices)) localStorage.setItem('sw_invoices', JSON.stringify(d.invoices));
      if (Array.isArray(d.measurements)) localStorage.setItem('sw_measurements', JSON.stringify(d.measurements));
      if (d.customers && typeof d.customers === 'object') localStorage.setItem('sw_customers', JSON.stringify(d.customers));
      if (Array.isArray(d.site_khata)) localStorage.setItem('sw_site_khata', JSON.stringify(d.site_khata));
      if (Array.isArray(d.expenses)) localStorage.setItem('sw_expenses', JSON.stringify(d.expenses));

      // Apply Admin-granted license from server (read-only for client)
      if (d.pro_active && d.pro_expiry_ts && Number(d.pro_expiry_ts) > Date.now() && typeof applyAutoUnlockedProLicense === 'function') {
        applyAutoUnlockedProLicense(d.pro_plan, null, d.pro_expiry_ts, d.pro_key, d.pro_expiry_date);
      } else if (d.license && d.license.expiry_timestamp && Number(d.license.expiry_timestamp) > Date.now()) {
        localStorage.setItem('sw_license', JSON.stringify(d.license));
      }

      if (d.custom_logo) localStorage.setItem('sw_custom_logo', d.custom_logo);
      else localStorage.removeItem('sw_custom_logo');
      if (d.custom_qr) localStorage.setItem('sw_custom_qr', d.custom_qr);
      else localStorage.removeItem('sw_custom_qr');
      if (d.glass_shop_stock && typeof d.glass_shop_stock === 'object') localStorage.setItem('sw_glass_shop_stock_v1', JSON.stringify(d.glass_shop_stock));
      if (Array.isArray(d.glass_remnants)) localStorage.setItem('sw_glass_remnants_v1', JSON.stringify(d.glass_remnants));
      if (Array.isArray(d.custom_glass_types)) localStorage.setItem('sw_custom_glass_types_v1', JSON.stringify(d.custom_glass_types));
      if (d.profit_attendance && typeof d.profit_attendance === 'object') localStorage.setItem('sw_profit_attendance_v1', JSON.stringify(d.profit_attendance));
      if (typeof syncCustomGlassDropdowns === 'function') syncCustomGlassDropdowns();
      if (typeof renderGlassShopStockUI === 'function') renderGlassShopStockUI();
      if (typeof renderGlassRemnantStockUI === 'function') renderGlassRemnantStockUI();
      if (typeof renderProfitAttendanceScreen === 'function') renderProfitAttendanceScreen();

      if (typeof loadSavedProfile === 'function') loadSavedProfile();
      if (typeof loadBillSettings === 'function') loadBillSettings();
      if (typeof updateActivationScreenUI === 'function') updateActivationScreenUI();
      if (typeof renderCustomerKhataScreen === 'function') renderCustomerKhataScreen();
    }
  }).catch(err => {
    console.warn("Error restoring from cloud:", err);
  });
 }

 function openFirebaseConfigModal() {
  closeAuthModal();
  const cur = localStorage.getItem('sw_firebase_config') || "";
  const inp = document.getElementById('customFbConfigInput');
  if (inp) inp.value = cur;
  const mod = document.getElementById('fbConfigModal');
  if (mod) mod.classList.add('active');
 }

 function closeFirebaseConfigModal() {
  const mod = document.getElementById('fbConfigModal');
  if (mod) mod.classList.remove('active');
 }

 function saveCustomFirebaseConfig() {
  const inp = document.getElementById('customFbConfigInput');
  const txt = inp ? inp.value.trim() : "";
  if (txt) {
    try {
      const parsed = JSON.parse(txt);
      localStorage.setItem('sw_firebase_config', JSON.stringify(parsed));
      alert("Firebase Config saved successfully! Reloading page to connect...");
      location.reload();
    } catch (e) {
      alert('Please paste valid JSON format (e.g. {"apiKey": "...", "projectId": "..."})');
    }
  } else {
    localStorage.removeItem('sw_firebase_config');
    alert("Default configuration has been reset.");
    closeFirebaseConfigModal();
  }
 }

 function switchAuthMode(mode) {
  const loginBtn = document.getElementById('tabBtnLogin');
  const regBtn = document.getElementById('tabBtnRegister');
  const formLogin = document.getElementById('authFormLogin');
  const formReg = document.getElementById('authFormRegister');

  if (mode === 'login') {
    if (loginBtn) { loginBtn.style.background = '#2563eb'; loginBtn.style.color = '#fff'; }
    if (regBtn) { regBtn.style.background = 'transparent'; regBtn.style.color = '#475569'; }
    if (formLogin) formLogin.style.display = 'block';
    if (formReg) formReg.style.display = 'none';
  } else {
    if (regBtn) { regBtn.style.background = '#16a34a'; regBtn.style.color = '#fff'; }
    if (loginBtn) { loginBtn.style.background = 'transparent'; loginBtn.style.color = '#475569'; }
    if (formReg) formReg.style.display = 'block';
    if (formLogin) formLogin.style.display = 'none';
  }
 }

 async function doEmailRegister() {
  const nameInput = document.getElementById('auth_reg_name') || document.getElementById('reg_name');
  const shopInput = document.getElementById('auth_reg_shop') || document.getElementById('reg_shop');
  const phoneInput = document.getElementById('auth_reg_phone') || document.getElementById('reg_phone');
  const emailInput = document.getElementById('auth_reg_email') || document.getElementById('reg_email');
  const passInput = document.getElementById('auth_reg_pass') || document.getElementById('reg_password');
  const confirmInput = document.getElementById('auth_reg_pass_confirm');

  const name = nameInput ? nameInput.value.trim() : '';
  const shop = shopInput ? shopInput.value.trim() : '';
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const email = emailInput ? emailInput.value.trim() : '';
  const pass = passInput ? passInput.value : '';
  const passConfirm = confirmInput ? confirmInput.value : '';

  if (!name) { alert("Please enter your Full Name."); if (nameInput) nameInput.focus(); return; }
  if (!shop) { alert("Please enter your Workshop / Shop Name."); if (shopInput) shopInput.focus(); return; }
  const rawDigits = phone.replace(/\D/g, '');
  const cleanPhone = rawDigits.length >= 10 ? rawDigits.slice(-10) : rawDigits;
  if (!cleanPhone || cleanPhone.length < 10) {
    alert("Please enter a valid 10-digit Mobile Number.");
    if (phoneInput) phoneInput.focus();
    return;
  }
  if (!pass || pass.length < 6) {
    alert("Please choose a strong password with at least 6 characters or numbers.");
    if (passInput) passInput.focus();
    return;
  }
  if (!passConfirm) {
    alert("Please enter your password twice in the Confirm Password field to verify.");
    if (confirmInput) confirmInput.focus();
    return;
  }
  const agreeChk = document.getElementById('auth_reg_agree_chk');
  if (agreeChk && !agreeChk.checked) {
    alert("Please tick 'I agree to the Privacy Policy & Terms of Service' before registering.");
    agreeChk.focus();
    return;
  }
  if (pass !== passConfirm) {
    alert("Passwords do not match! Please make sure both password fields are exactly identical.");
    if (confirmInput) confirmInput.focus();
    return;
  }

  const finalEmail = email || (cleanPhone + "@smartworker.app");
  const profile = {
    name: name,
    shop_name: shop,
    phone: cleanPhone,
    email: finalEmail,
    address: "Fabrication Workshop"
  };

  let firebaseUid = '';
  const _auth = window.fbAuth || (typeof fbAuth !== 'undefined' ? fbAuth : null);
  if (_auth) {
    try {
      const res = await _auth.createUserWithEmailAndPassword(finalEmail, pass);
      firebaseUid = res.user.uid;
      currentCloudUser = res.user;
    } catch (err) {
      const code = (err && err.code) ? err.code : '';
      if (code === 'auth/email-already-in-use') {
        alert("এই মোবাইল নম্বর দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে 'Sign In' ট্যাবে গিয়ে লগইন করুন।");
        switchAuthMode('login');
        return;
      } else if (code === 'auth/weak-password') {
        alert("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
        return;
      } else if (code !== 'auth/network-request-failed') {
        alert("Registration failed: " + (err && err.message ? err.message : "Please try again."));
        return;
      }
    }
  }

  clearWorkingUserDataForAccountSwitch(cleanPhone);

  // Store local offline verification hash (for offline login only)
  const users = JSON.parse(localStorage.getItem('sw_registered_users') || '{}');
  const passHash = (typeof sha256 === 'function') ? sha256(pass + "_SW_AUTH_SALT_2026") : '';
  users[cleanPhone] = {
    name: name,
    shop_name: shop,
    phone: cleanPhone,
    email: finalEmail,
    password_hash: passHash,
    vault_id: firebaseUid || ('local_' + cleanPhone),
    created_at: new Date().toISOString()
  };
  localStorage.setItem('sw_registered_users', JSON.stringify(users));

  localStorage.setItem('sw_profile', JSON.stringify(profile));
  localStorage.setItem('sw_invoices', '[]');
  localStorage.setItem('sw_measurements', '[]');
  localStorage.setItem('sw_customers', '{}');
  localStorage.setItem('sw_site_khata', '[]');
  localStorage.setItem('sw_expenses', '[]');
  ['sw_glass_shop_stock_v1','sw_glass_remnants_v1','sw_custom_glass_types_v1','sw_glass_inward_log_v1','sw_workshop_remnants_v1','sw_profit_attendance_v1','sw_short_glass_orders','sw_user_password'].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
  try { Object.keys(localStorage).forEach(function(k){ if (k.indexOf('sw_profit_att_') === 0) localStorage.removeItem(k); }); } catch(e){}

  const defaultLicense = {
    key: "",
    plan: "Free Plan",
    start_date: new Date().toLocaleDateString('en-GB'),
    expiry_date: "Pending Activation",
    status: "FREE_PLAN"
  };
  localStorage.setItem('sw_license', JSON.stringify(defaultLicense));
  localStorage.setItem('sw_cloud_user', cleanPhone);
  localStorage.removeItem('sw_user_password');
  if (firebaseUid) localStorage.setItem('sw_user_vault_id', firebaseUid);
  localStorage.removeItem('sw_guest_mode');

  // Write strictly to authenticated user's own UID document (NO password_hash, NO protected license fields)
  if (window.fbDb && firebaseUid) {
    window.fbDb.collection('users').doc(firebaseUid).set({
      owner_uid: firebaseUid,
      phone: cleanPhone,
      device_id: (typeof getDeviceId === 'function') ? getDeviceId() : '',
      profile: profile,
      updated_at: new Date().toISOString()
    }, { merge: true }).catch(e => console.warn("Firestore register sync notice:", e));
  }

  updateCloudUserUI(currentCloudUser);
  loadSavedProfile();
  alert("✅ Workshop registered securely!\n\n👤 Name: " + name + "\n🏬 Shop: " + shop + "\n📱 Mobile ID: " + cleanPhone);
  goHome();
 }

 function normalizeSwLoginId(raw) {
  var s = String(raw || '').trim();
  if (s.includes('@')) return s.toLowerCase();
  var digits = s.replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return s.toLowerCase();
 }

 function finalizeSwAccountSignIn(cleanUser, pass, accountObj, welcomeMsg) {
  var users = JSON.parse(localStorage.getItem('sw_registered_users') || '{}');
  var existing = users[cleanUser] || {};
  var mergedProfile = Object.assign(
    {},
    JSON.parse(localStorage.getItem('sw_profile') || '{}'),
    accountObj && accountObj.profile ? accountObj.profile : {},
    {
      name: (accountObj && accountObj.name) || existing.name || "Fabricator",
      shop_name: (accountObj && accountObj.shop_name) || existing.shop_name || "Fabrication Workshop",
      phone: (accountObj && accountObj.phone) || cleanUser,
      email: (accountObj && accountObj.email) || existing.email || (cleanUser + "@smartworker.app"),
      address: (accountObj && accountObj.address) || existing.address || "Fabrication Workshop"
    }
  );
  var passHash = (typeof sha256 === 'function') ? sha256(pass + "_SW_AUTH_SALT_2026") : '';
  var realUid = (accountObj && accountObj.vault_id) || getCurrentFirebaseUid() || '';

  users[cleanUser] = Object.assign({}, existing, {
    phone: cleanUser,
    name: mergedProfile.name,
    shop_name: mergedProfile.shop_name,
    email: mergedProfile.email,
    address: mergedProfile.address,
    password_hash: passHash,
    vault_id: realUid || existing.vault_id || ''
  });
  localStorage.setItem('sw_registered_users', JSON.stringify(users));

  clearWorkingUserDataForAccountSwitch(cleanUser);
  localStorage.setItem('sw_profile', JSON.stringify(mergedProfile));
  localStorage.setItem('sw_cloud_user', cleanUser);
  localStorage.removeItem('sw_user_password');
  if (realUid) localStorage.setItem('sw_user_vault_id', realUid);
  localStorage.removeItem('sw_guest_mode');

  updateCloudUserUI(currentCloudUser);
  if (realUid) syncAllDataFromCloud(realUid);
  loadSavedProfile();
  if (typeof startLiveProAutoUnlockListener === 'function') {
    try { _swLiveUnlockUnsub = false; startLiveProAutoUnlockListener(); } catch (e) {}
  }
  alert(welcomeMsg || ("Sign-in successful! Welcome back, " + mergedProfile.name));
  goHome();
 }

 async function doEmailLogin() {
  const userInput = document.getElementById('auth_login_email') || document.getElementById('login_email');
  const passInput = document.getElementById('auth_login_pass') || document.getElementById('login_password');
  const userRaw = userInput ? userInput.value.trim() : '';
  const pass = passInput ? passInput.value.trim() : '';

  if (!userRaw) {
    alert("Please enter your 10-digit Mobile Number or Email.");
    if (userInput) userInput.focus();
    return;
  }
  if (!pass) {
    alert("Please enter your Password.");
    if (passInput) passInput.focus();
    return;
  }

  const cleanUser = normalizeSwLoginId(userRaw);
  const fbMail = userRaw.includes('@') ? userRaw.toLowerCase() : (cleanUser + "@smartworker.app");
  const _auth = window.fbAuth || (typeof fbAuth !== 'undefined' ? fbAuth : null);

  // 1. Primary: Official Firebase Authentication (Zero unauthenticated DB reads!)
  if (_auth) {
    try {
      const res = await _auth.signInWithEmailAndPassword(fbMail, pass);
      currentCloudUser = res.user;
      finalizeSwAccountSignIn(
        cleanUser,
        pass,
        { vault_id: res.user.uid, email: res.user.email || fbMail },
        "✅ Sign-in successful! Your private workshop data is syncing securely."
      );
      return;
    } catch (err) {
      const code = (err && err.code) ? err.code : '';
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials') {
        alert("❌ ভুল পাসওয়ার্ড বা মোবাইল নম্বর! অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন বা 'Forgot Password' ব্যবহার করুন।");
        if (passInput) passInput.focus();
        return;
      }
      if (code === 'auth/user-not-found') {
        alert("❌ এই মোবাইল নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি (" + cleanUser + ")। অনুগ্রহ করে আগে 'Register Workshop' করুন।");
        return;
      }
      if (code === 'auth/too-many-requests') {
        alert("⚠️ অনেকবার ভুল পাসওয়ার্ড দেওয়ায় কিছুক্ষণের জন্য লগইন বন্ধ আছে। একটু পরে আবার চেষ্টা করুন।");
        return;
      }
      // Only fall back to local offline check if truly offline (network-request-failed)
      if (code !== 'auth/network-request-failed') {
        alert("Sign-in failed: " + (err && err.message ? err.message : "Please try again."));
        return;
      }
    }
  }

  // 2. Strictly Offline Fallback (Checks only local device cache when internet is unavailable)
  const passHash = (typeof sha256 === 'function') ? sha256(pass + "_SW_AUTH_SALT_2026") : '';
  const users = JSON.parse(localStorage.getItem('sw_registered_users') || '{}');
  const localAcc = users[cleanUser] || users[userRaw.toLowerCase()];
  if (localAcc && passHash && localAcc.password_hash === passHash) {
    finalizeSwAccountSignIn(
      localAcc.phone || cleanUser,
      pass,
      localAcc,
      "📴 Offline Sign-in successful! Online হলে আপনার ডেটা সিঙ্ক হবে।"
    );
    return;
  }

  alert("❌ লগইন করা যায়নি। ইন্টারনেট সংযোগ চালু করে সঠিক মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে চেষ্টা করুন।");
 }

 function doGoogleSignIn() {
  const _auth = window.fbAuth || (typeof fbAuth !== 'undefined' ? fbAuth : null);
  if (window.firebase && _auth) {
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      _auth.signInWithPopup(provider)
        .then(res => {
          currentCloudUser = res.user;
          const email = res.user.email || '';
          const displayName = res.user.displayName || "Fabricator";
          clearWorkingUserDataForAccountSwitch(email);
          localStorage.setItem('sw_cloud_user', email);
          localStorage.setItem('sw_user_vault_id', res.user.uid);
          localStorage.removeItem('sw_guest_mode');

          let prof = JSON.parse(localStorage.getItem('sw_profile') || '{}');
          if (!prof.name) {
            prof = {
              name: displayName,
              shop_name: displayName + " Fabrication",
              phone: "",
              email: email,
              address: "Fabrication Workshop"
            };
            localStorage.setItem('sw_profile', JSON.stringify(prof));
          }

          updateCloudUserUI(res.user);
          loadSavedProfile();
          syncAllDataFromCloud(res.user.uid);
          alert("Google Sign-In successful: " + (res.user.displayName || email));
          goHome();
        })
        .catch(err => {
          alert("Google Sign-In cancelled or unavailable: " + (err && err.message ? err.message : "Please use Mobile + Password sign-in."));
        });
    } catch(e) {
      alert("Please use Mobile Number + Password to sign in.");
    }
  } else {
    alert("Internet connection is required for Google Sign-In.");
  }
 }

 function openForgotPassModal() {
  const m = document.getElementById('forgotPassModal');
  if (m) m.style.display = 'flex';
 }

 function closeForgotPassModal() {
  const m = document.getElementById('forgotPassModal');
  if (m) m.style.display = 'none';
 }

 function doForgotPassword() {
  openForgotPassModal();
 }

 function handleForgotPassSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const phoneInput = document.getElementById('fp_phone');
  const nameInput = document.getElementById('fp_name');
  const shopInput = document.getElementById('fp_shop');

  const phone = phoneInput ? phoneInput.value.trim() : '';
  const name = nameInput ? nameInput.value.trim() : '';
  const shop = shopInput ? shopInput.value.trim() : '';

  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (!cleanPhone || cleanPhone.length < 10) {
    alert("Please enter a valid 10-digit registered mobile number.");
    if (phoneInput) phoneInput.focus();
    return;
  }
  if (!name || !shop) {
    alert("Please enter your Full Name and Workshop Name.");
    return;
  }

  // v168 Secure: NEVER store plaintext password in reset requests!
  const reqObj = {
    id: "RST_" + Date.now(),
    phone: cleanPhone,
    name: name,
    shop: shop,
    status: "PENDING_VERIFICATION",
    timestamp: Date.now(),
    date_str: new Date().toLocaleString('en-GB')
  };

  if (window.fbDb) {
    window.fbDb.collection('password_reset_requests').doc(reqObj.id).set(reqObj).catch(() => {});
  }

  closeForgotPassModal();
  alert("Verification Request Submitted to Admin!\n\nTo protect your workshop data, Admin will verify your identity on +91 " + cleanPhone + " before resetting your password.");
  contactAdminDirectWhatsApp(cleanPhone, name, shop);
 }

 function contactAdminDirectWhatsApp(phoneVal, nameVal, shopVal) {
  const p = phoneVal || (document.getElementById('fp_phone') ? document.getElementById('fp_phone').value.trim() : '');
  const n = nameVal || (document.getElementById('fp_name') ? document.getElementById('fp_name').value.trim() : '');
  const s = shopVal || (document.getElementById('fp_shop') ? document.getElementById('fp_shop').value.trim() : '');

  const msg = "*SMART WORKER PRO - PASSWORD VERIFICATION REQUEST*\n" +
    "----------------------------------------\n" +
    "Workshop: *" + (s || "Aluminium Workshop") + "*\n" +
    "Owner Name: *" + (n || "Fabricator") + "*\n" +
    "Registered Mobile: *" + (p || "N/A") + "*\n" +
    "----------------------------------------\n" +
    "Hello Saheb Da,\n" +
    "I forgot my account password. Please verify my workshop ownership and help me reset my password.\n\n" +
    "Thank you!";

  const waUrl = "https://wa.me/919239413517?text=" + encodeURIComponent(msg);
  window.open(waUrl, '_blank');
 }

 function skipAuthToGuest() {
  if (localStorage.getItem('sw_cloud_user')) {
    clearWorkingUserDataForAccountSwitch('guest_local');
    localStorage.removeItem('sw_cloud_user');
  }
  localStorage.setItem('sw_guest_mode', 'true');
  let prof = JSON.parse(localStorage.getItem('sw_profile') || '{}');
  if (!prof.name || !prof.shop_name) {
    prof = {
      name: "Fabricator",
      shop_name: "ALUMINIUM FABRICATION WORKSHOP",
      phone: "",
      email: "",
      address: "Fabrication Workshop"
    };
    localStorage.setItem('sw_profile', JSON.stringify(prof));
  }
  loadSavedProfile();
  goHome();
 }

 function handleCloudLogout() {
  if (confirm("Are you sure you want to sign out from this device? (Your private data is safely backed up and will be cleared from this screen)")) {
    if (fbAuth) {
      try { fbAuth.signOut(); } catch(e){}
    }
    if (window.khataUnsubscribe && typeof window.khataUnsubscribe === 'function') {
      try { window.khataUnsubscribe(); window.khataUnsubscribe = null; } catch(e){}
    }
    clearWorkingUserDataForAccountSwitch(null);
    currentCloudUser = null;
    _swLiveUnlockUnsub = false;
    localStorage.removeItem('sw_cloud_user');
    localStorage.removeItem('sw_user_password');
    localStorage.removeItem('sw_user_vault_id');
    ['sw_glass_shop_stock_v1','sw_glass_remnants_v1','sw_custom_glass_types_v1','sw_glass_inward_log_v1','sw_workshop_remnants_v1','sw_profit_attendance_v1','sw_short_glass_orders'].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
    try { Object.keys(localStorage).forEach(function(k){ if (k.indexOf('sw_profit_att_') === 0) localStorage.removeItem(k); }); } catch(e){}
    localStorage.removeItem('sw_guest_mode');
    updateCloudUserUI(null);
    openScreen('auth', 'SIGN IN / REGISTER');
    alert("Signed out successfully. Your private workshop data has been locked.");
  }
 }

 function simulateLocalAuth(userId) {
  updateCloudUserUI(currentCloudUser);
  loadSavedProfile();
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.remove('active');
 }


 // ==========================================
// 2. FABRICATION & CUTTING CALCULATION ENGINE
// ==========================================
// =========================================================================
// SMART WORKER PRO - FABRICATION CALCULATION & CUTTING ENGINE
// Optimized Cutting Lists, Glass Sizes, Hardware & Material Purchase
// =========================================================================

 // Embedded JS Functions from main.py & calculations.py
 function safeEval(text) {
 if (!text) return 0.0;
 let s = String(text).trim();
 if (!s) return 0.0;
 s = s.replace(/["']/g, "").replace(/\b(inch|in|mm)\b/gi, "").trim();
 s = s.replace(/(\d+)\s+(\d+\/\d+)/g, "$1+$2");
 s = s.replace(/\b0+(?=\d)/g, "");
 try {
 if (!/^[0-9+*/. ()-]+$/.test(s)) return 0.0;
 return Function('"use strict";return (' + s + ')')() || 0.0;
 } catch (e) { return 0.0; }
 }

 function toFractionInch(inchVal) {
 const roundedVal = Math.floor(inchVal * 16 + 0.5) / 16;
 const wholeNumber = Math.floor(roundedVal);
 const fracPart = roundedVal - wholeNumber;
 if (fracPart === 0) return `${wholeNumber}"`;
 const sixteenths = Math.round(fracPart * 16);
 if (sixteenths === 0) return `${wholeNumber}"`;
 if (sixteenths === 16) return `${wholeNumber + 1}"`;
 let num = sixteenths, den = 16;
 if (num % 8 === 0) { num /= 8; den /= 8; }
 else if (num % 4 === 0) { num /= 4; den /= 4; }
 else if (num % 2 === 0) { num /= 2; den /= 2; }
 if (wholeNumber === 0) return `${num}/${den}"`;
 return `${wholeNumber} ${num}/${den}"`;
 }

 function toMmStr(inchVal) {
 const mmVal = Math.floor((inchVal * 25.4) + 0.5);
 return `${mmVal} mm`;
 }

 function optimizeCuttingPlan(pieces, allowedLens = [180, 192, 144]) {
 if (!pieces || pieces.length === 0) return null;
 const sorted = [...pieces].sort((a, b) => b - a);
 let bestPlan = null;
 const stdLens = allowedLens;
 for (const stdLen of stdLens) {
 const bins = [];
 let valid = true;
 for (const p of sorted) {
 if (p > stdLen) { valid = false; break; }
 let placed = false;
 for (const b of bins) {
 const sumB = b.reduce((a, c) => a + c, 0);
 if (sumB + p <= stdLen + 0.001) { b.push(p); placed = true; break; }
 }
 if (!placed) bins.push([p]);
 }
 if (valid) {
 const totalWaste = (bins.length * stdLen) - pieces.reduce((a, c) => a + c, 0);
 if (!bestPlan || bins.length < bestPlan.bins.length) {
 bestPlan = { len: stdLen, bins: bins, waste: totalWaste };
 } else if (bins.length === bestPlan.bins.length && totalWaste < bestPlan.waste) {
 bestPlan = { len: stdLen, bins: bins, waste: totalWaste };
 }
 }
 }
 if (!bestPlan) {
 bestPlan = { len: 0, bins: sorted.map(p => [p]), waste: 0, oversize: true };
 }
 return bestPlan;
 }

 function formatCuts(cuts) {
 const counts = {};
 cuts.forEach(c => {
 const val = toFractionInch(c);
 counts[val] = (counts[val] || 0) + 1;
 });
 const parts = [];
 for (const val in counts) {
 const qty = counts[val];
 parts.push(qty > 1 ? `${val} x ${qty}` : `${val}`);
 }
 return parts.join(' + ');
 }

 function generateMaterialList(buckets) {
  return "";
}

// ========================================================
// 2B. SMART DIMENSION CALCULATOR KEYPAD (NUMBERS + 16 FRACTIONS)
// ========================================================
let keypadTarget = null;
let keypadDisplay = "";

function openKeypad(targetId) {
  keypadTarget = document.getElementById(targetId);
  if (keypadTarget && keypadTarget.blur) {
    try { keypadTarget.blur(); } catch (e) {}
  }
  keypadDisplay = keypadTarget ? String(keypadTarget.value || "") : "";
  updateKeypadDisplay();
  var modal = document.getElementById("keypadModal");
  if (modal) {
    modal.classList.add("active");
    modal.style.display = "flex";
  }
}

function closeKeypadModal() {
  if (keypadTarget && (keypadTarget.id === 'pt_h' || keypadTarget.id === 'pt_w')) {
    try { renderPartitionWallVisualOnly(); } catch(e){}
  }
  var modal = document.getElementById("keypadModal");
  if (modal) {
    modal.classList.remove("active");
    modal.style.display = "none";
  }
}

function updateKeypadDisplay() {
  var dispEl = document.getElementById("kDisplay");
  if (dispEl) dispEl.textContent = keypadDisplay || "0";
}

function keypadAddDigit(d) {
  if (keypadDisplay === "0" && d !== ".") {
    keypadDisplay = String(d);
  } else {
    keypadDisplay += String(d);
  }
  updateKeypadDisplay();
}

function keypadAddOp(op) {
  if (!keypadDisplay) return;
  if (/[+\-*/\s]$/.test(keypadDisplay)) {
    keypadDisplay = keypadDisplay.trim().slice(0, -1) + " " + op + " ";
  } else {
    keypadDisplay += " " + op + " ";
  }
  updateKeypadDisplay();
}

function keypadAddFraction(frac) {
  if (!keypadDisplay || keypadDisplay === "0") {
    keypadDisplay = frac;
    updateKeypadDisplay();
    return;
  }
  if (/\d+\/\d+$/.test(keypadDisplay)) {
    keypadDisplay = keypadDisplay.replace(/\d+\/\d+$/, frac);
  } else if (/\d+$/.test(keypadDisplay)) {
    keypadDisplay += " " + frac;
  } else {
    keypadDisplay += frac;
  }
  updateKeypadDisplay();
}

function keypadClear() {
  keypadDisplay = "";
  updateKeypadDisplay();
}

function keypadBackspace() {
  if (!keypadDisplay) return;
  if (/\s+\d+\/\d+$/.test(keypadDisplay)) {
    keypadDisplay = keypadDisplay.replace(/\s+\d+\/\d+$/, "");
  } else {
    keypadDisplay = keypadDisplay.replace(/\s+$/, "");
    keypadDisplay = keypadDisplay.slice(0, -1);
  }
  updateKeypadDisplay();
}

function keypadEnter() {
  if (keypadTarget) {
    keypadTarget.value = keypadDisplay;
    if (typeof keypadTarget.oninput === "function") keypadTarget.oninput();
    if (typeof keypadTarget.onchange === "function") keypadTarget.onchange();
    keypadTarget.dispatchEvent(new Event('input', { bubbles: true }));
    keypadTarget.dispatchEvent(new Event('change', { bubbles: true }));
  }
  closeKeypadModal();
}


// ========================================================
// FORMULA OVERRIDES (ADMIN-MANAGED FORMULA CONSTANTS)
// ========================================================
const DEFAULT_FORMULA_OVERRIDES = {
  sl_18x40_h_minus: 1.625,
  sl_18x40_w_mod: 0.625,
  sl_18x40_g_h_minus: 2.75,
  sl_18x50_h_minus: 1.75,
  sl_18x50_w_mod: 0.75,
  sl_18x50_g_h_minus: 3.0,
  sl_18x60_h_minus: 1.875,
  sl_18x60_w_mod: 0.875,
  sl_18x60_g_h_minus: 3.125,
  dm_sash_h_deduct: 44.0,
  dm_glass_deduct: 26.0,
  dm_clearance: 1.5,
  dr_v_deduct: 0.375,
  dr_tb_deduct: 5.0,
  cc_shutter_deduct: 1.5
};


function getFormulaOverrides() {
  try {
    const raw = localStorage.getItem('sw_formula_overrides');
    if (raw) return Object.assign({}, DEFAULT_FORMULA_OVERRIDES, JSON.parse(raw));
  } catch (e) {
    console.warn("getFormulaOverrides error", e);
  }
  return DEFAULT_FORMULA_OVERRIDES;
}


// ==========================================
// 6. CORE APP INTERFACE, KEYPAD & EVENT HANDLERS
// ==========================================
// =========================================================================
// SMART WORKER PRO - APPLICATION CONTROLLER & LIFECYCLE ROUTER
// Navigation, Workshop Profile, Language Engine, Lifetime License & Init
// =========================================================================

 function openScreen(screenName, title) {
  setTimeout(function() { try { if (typeof applyLanguageTranslations === 'function' && currentAppLang !== 'en') applyLanguageTranslations(currentAppLang); } catch(e){} }, 40);
  if (screenName === 'partition') {
    setTimeout(function() { try { renderPtCadDesigner(); } catch(e){} }, 20);
  } else if (screenName === 'door') {
    setTimeout(function() { try { renderDoorRowBuilder(); } catch(e){} }, 20);
  } else if (screenName === 'casement') {
    setTimeout(function() { try { renderCasementSectionDesigner(); } catch(e){} }, 20);
  } else if (screenName === 'cad_studio') {
    setTimeout(function() { try { renderCadStudio(); } catch(e){} }, 20);
  } else if (screenName === 'wastage_qr') {
    setTimeout(function() { try { renderWastageQrStockList(); } catch(e){} }, 20);
  } else if (screenName === 'order_tracker') {
    setTimeout(function() { try { renderOrderTrackerList(); } catch(e){} }, 20);
  }
  var mapScreenToPfx = { domal: 'dm', sliding: 'sl', casement: 'cc', door: 'dr', partition: 'pt', quotation: 'q' };
  if (mapScreenToPfx[screenName]) {
    setTimeout(function() { try { renderLiveColorGlassPreview(mapScreenToPfx[screenName]); } catch(e){} }, 25);
  }
 document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
 const target = document.getElementById(`screen-${screenName}`);
 if (target) target.classList.add('active');
 if (screenName === 'customer_lookup') {
   if (typeof renderCustomerKhataScreen === 'function') renderCustomerKhataScreen();
 }


 const topBack = document.getElementById('topBackBtn');
 const rightActions = document.getElementById('topBarRightActions');
 const bNav = document.querySelector('.bottom-nav');

 if (screenName === 'auth') {
   const titleElem = document.getElementById('screenTitle');
   if (titleElem) titleElem.innerHTML = `<span style="font-size:1.02rem; font-weight:800; color:#fbbf24; letter-spacing:0.4px;">SMART WORKER PRO</span>`;
   if (topBack) topBack.style.display = 'none';
   if (rightActions) rightActions.style.display = 'none';
   if (bNav) bNav.style.display = 'none';
   window.scrollTo({ top: 0, behavior: 'smooth' });
   return;
 }

 if (bNav) bNav.style.display = 'flex';
 // Perfectly Centered Screen Title
 const titleElem = document.getElementById('screenTitle');
 if (titleElem) titleElem.innerHTML = `<span style="font-size:1.02rem; font-weight:800; color:#fbbf24; letter-spacing:0.4px; white-space:nowrap; text-align:center;">${title}</span>`;
 if (topBack) topBack.style.display = 'flex';
 // Hide Language Selector, Login & PRO badge on inner screens
 if (rightActions) rightActions.style.display = 'none';
 document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
 if (screenName === 'dashboard') document.querySelectorAll('.nav-item')[1].classList.add('active');
 else if (screenName === 'history') document.querySelectorAll('.nav-item')[2].classList.add('active');
 else if (screenName === 'profile') document.querySelectorAll('.nav-item')[3].classList.add('active');
 window.scrollTo({ top: 0, behavior: 'smooth' });
 }

 function goHome() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const home = document.getElementById('screen-home');
  if (home) home.classList.add('active');
  const title = document.getElementById('screenTitle');
  if (title) title.innerHTML = '<div style="display:flex; align-items:center; justify-content:center; gap:6px;"><img src="logo.png?v=2" alt="SWA" onerror="this.style.display=\'none\';" style="height:28px; width:auto; border-radius:4px; background:#fff; padding:1px;"> <span id="titleText" style="font-size:0.95rem; font-weight:800; color:#fbbf24; white-space:nowrap;">SMART WORKER PRO</span></div>';
  const back = document.getElementById('topBackBtn');
  if (back) back.style.display = 'none';
  const rightActions = document.getElementById('topBarRightActions');
  if (rightActions) rightActions.style.display = 'flex';
  const navItems = document.querySelectorAll('.nav-item');
  if (navItems && navItems.length > 0) {
    navItems.forEach(n => n.classList.remove('active'));
    navItems[0].classList.add('active');
  }
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch(e){}
}

 // Save and Load Settings

// ========================================================

 function sha256(ascii) {
 function rightRotate(value, amount) { return (value>>>amount) | (value<<(32 - amount)); }
 var mathPow = Math.pow, maxWord = mathPow(2, 32), lengthProperty = 'length', i, j, result = '', words = [];
 var asciiBitLength = ascii[lengthProperty]*8, hash = sha256.h = sha256.h || [], k = sha256.k = sha256.k || [];
 var primeCounter = k[lengthProperty], isComposite = {};
 for (var candidate = 2; primeCounter < 64; candidate++) {
 if (!isComposite[candidate]) {
 for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
 hash[primeCounter] = (mathPow(candidate, .5)*maxWord)|0;
 k[primeCounter++] = (mathPow(candidate, 1/3)*maxWord)|0;
 }
 }
 ascii += '\x80';
 while (ascii[lengthProperty]%64 - 56) ascii += '\x00';
 for (i = 0; i < ascii[lengthProperty]; i++) {
 j = ascii.charCodeAt(i) & 255;
 words[i>>2] |= j << ((3 - i)%4)*8;
 }
 words[words[lengthProperty]] = ((asciiBitLength/maxWord)|0);
 words[words[lengthProperty]] = (asciiBitLength);
 for (j = 0; j < words[lengthProperty];) {
 var w = words.slice(j, j += 16), oldHash = hash;
 hash = hash.slice(0, 8);
 for (i = 0; i < 64; i++) {
 var i2 = i + j;
 var w15 = w[i - 15], w2 = w[i - 2];
 var a = hash[0], e = hash[4];
 var temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) + ((e&hash[5])^((~e)&hash[6])) + k[i] + (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15>>>3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2>>>10)))|0);
 var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
 hash = [(temp1 + temp2)|0].concat(hash);
 hash[4] = (hash[4] + temp1)|0;
 }
 for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i])|0;
 }
 for (i = 0; i < 8; i++) {
 for (j = 3; j + 1; j--) {
 var b = (hash[i]>>(j*8))&255;
 result += ((b < 16) ? 0 : '') + b.toString(16);
 }
 }
 return result;
 }

 const ADMIN_WHATSAPP_NUMBER = "919239413517";
 function _0xdec(arr) { return arr.map(function(b){ return String.fromCharCode(b ^ 90); }).join(''); }
 const SALTS = {
  "KARIGAR_1M": _0xdec([9, 27, 18, 31, 24, 5, 107, 23, 5, 10, 8, 21]),
  "KARIGAR_3M": _0xdec([9, 27, 18, 31, 24, 5, 105, 23, 5, 10, 8, 21]),
  "KARIGAR_6M": _0xdec([9, 27, 18, 31, 24, 5, 108, 23, 5, 10, 8, 21]),
  "KARIGAR_1Y": _0xdec([9, 27, 18, 31, 24, 5, 107, 3, 5, 10, 8, 21]),
  "TEAM_1M": _0xdec([9, 27, 18, 31, 24, 5, 14, 31, 27, 23, 5, 107, 23, 5, 10, 8, 21]),
  "TEAM_1Y": _0xdec([9, 27, 18, 31, 24, 5, 14, 31, 27, 23, 5, 107, 3, 5, 10, 8, 21]),
  "CORP_1M": _0xdec([9, 27, 18, 31, 24, 5, 25, 21, 8, 10, 5, 107, 23, 5, 10, 8, 21]),
  "CORP_1Y": _0xdec([9, 27, 18, 31, 24, 5, 25, 21, 8, 10, 5, 107, 3, 5, 10, 8, 21]),
  "1M": _0xdec([9, 27, 18, 31, 24, 5, 107, 23, 5, 10, 8, 21]),
  "1Y": _0xdec([9, 27, 18, 31, 24, 5, 107, 3, 5, 10, 8, 21])
};
 const SPECIAL_PROMO_CODE = _0xdec([9, 23, 27, 8, 14, 13, 21, 8, 17, 31, 8, 5, 27, 30, 23, 19, 20, 5, 107, 106, 106]);


function addTeamMember() {
 const nEl = document.getElementById('team_member_name');
 const pEl = document.getElementById('team_member_phone');
 if (!nEl || !pEl) return;
 const name = nEl.value.trim();
 const phone = pEl.value.trim();
 if (!name || !phone) { alert("Please enter member name and phone/gmail."); return; }

 let members = JSON.parse(localStorage.getItem('sw_team_members') || '[]');
 if (members.length >= 50) { alert("Maximum 50 team members limit reached!"); return; }

 members.push({ name, phone, added_on: new Date().toLocaleDateString('en-GB') });
 localStorage.setItem('sw_team_members', JSON.stringify(members));

 nEl.value = "";
 pEl.value = "";
 renderTeamMembers();
 alert(`Team member ${name} added successfully! (${members.length}/50)`);
 }

 function removeTeamMember(idx) {
 let members = JSON.parse(localStorage.getItem('sw_team_members') || '[]');
 members.splice(idx, 1);
 localStorage.setItem('sw_team_members', JSON.stringify(members));
 renderTeamMembers();
 }

 function renderTeamMembers() {
 const members = JSON.parse(localStorage.getItem('sw_team_members') || '[]');
 const container = document.getElementById('teamMemberList');
 const badge = document.getElementById('teamCountBadge');

 if (badge) badge.textContent = `${members.length} / 50 Active`;
 if (!container) return;

 if (members.length === 0) {
 container.innerHTML = "No team members added yet.";
 return;
 }

 let html = "";
 members.forEach((m, i) => {
 html += `<div style="display:flex; justify-content:space-between; align-items:center; padding:4px 0; border-bottom:1px solid #1e293b;">
 <span>${i+1}. <b>${escapeHtml(m.name)}</b> (${escapeHtml(m.phone)})</span>
 <button onclick="removeTeamMember(${i})" style="background:#ef4444; color:#fff; border:none; border-radius:3px; padding:1px 5px; font-size:0.65rem; cursor:pointer;">✕</button>
 </div>`;
 });
 container.innerHTML = html;
 }

 function getDeviceId() {
 let devId = localStorage.getItem('sw_device_id');
 if (!devId) {
 const raw = navigator.userAgent + Date.now() + Math.random().toString();
 devId = sha256(raw).substring(0, 8).toUpperCase();
 localStorage.setItem('sw_device_id', devId);
 }
 return devId;
 }

 function checkActivationType(deviceId, inputKey) {
  inputKey = String(inputKey || '').trim().toUpperCase();
  deviceId = String(deviceId || '').trim().toUpperCase();
  if (!inputKey || !deviceId) return null;
  if (inputKey === SPECIAL_PROMO_CODE) return "LIFETIME";

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');

  // 1. Check current month dynamic rotating key (matches Admin computeKey)
  for (const duration in SALTS) {
    const baseSalt = SALTS[duration];
    let dynSalt = baseSalt;
    if (duration.includes("1Y")) {
      dynSalt = baseSalt + "_" + y;
    } else {
      dynSalt = baseSalt + "_" + y + "_" + m;
    }
    const expectedKey = sha256(deviceId + dynSalt).substring(0, 8).toUpperCase();
    if (inputKey === expectedKey) return duration;
  }

  // 2. Also check base salt (for initial cycle and backward compatibility)
  for (const duration in SALTS) {
    const baseSalt = SALTS[duration];
    const expectedKey = sha256(deviceId + baseSalt).substring(0, 8).toUpperCase();
    if (inputKey === expectedKey) return duration;
  }

  // 3. Check previous/next month transition window
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const pY = prevMonth.getFullYear(), pM = String(prevMonth.getMonth() + 1).padStart(2, '0');
  const nY = nextMonth.getFullYear(), nM = String(nextMonth.getMonth() + 1).padStart(2, '0');

  for (const duration in SALTS) {
    const baseSalt = SALTS[duration];
    const keyPrev = sha256(deviceId + baseSalt + "_" + pY + "_" + pM).substring(0, 8).toUpperCase();
    const keyNext = sha256(deviceId + baseSalt + "_" + nY + "_" + nM).substring(0, 8).toUpperCase();
    if (inputKey === keyPrev || inputKey === keyNext) return duration;
  }

  // 4. Also support legacy Admin computeKey format for backward compatibility
  for (const duration in SALTS) {
    const raw = deviceId + "_SMARTWORKER_PRO_SECRET_SALT_2026_" + duration;
    const hash = sha256(raw);
    let legacyKey = "";
    for (let i = 0; i < 8; i++) {
      legacyKey += hash[(i * 7) % hash.length];
    }
    if (inputKey === legacyKey.toUpperCase()) return duration;
  }

  return null;
}

 function parseLicenseExpiryTimestamp(lic) {
  if (!lic) return 0;
  if (lic.key === SPECIAL_PROMO_CODE || lic.plan === "LIFETIME") return Date.now() + (36500 * 86400000);
  if (lic.expiry_date && typeof lic.expiry_date === 'string' && lic.expiry_date.toLowerCase().includes('lifetime')) {
    return Date.now() + (36500 * 86400000);
  }
  if (lic.expiry_timestamp && !isNaN(Number(lic.expiry_timestamp))) {
    return Number(lic.expiry_timestamp);
  }
  if (lic.expiry_date) {
    let exp = null;
    if (lic.expiry_date.includes('/')) {
      const parts = lic.expiry_date.split('/');
      exp = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10), 23, 59, 59);
    } else if (lic.expiry_date.includes('-')) {
      const parts = lic.expiry_date.split('-');
      if (parts[0].length === 4) {
        exp = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 23, 59, 59);
      } else {
        exp = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10), 23, 59, 59);
      }
    } else {
      exp = new Date(lic.expiry_date);
    }
    if (exp && !isNaN(exp.getTime())) return exp.getTime();
  }
  return 0;
}

 function isAppActivated() {
  const lic = JSON.parse(localStorage.getItem('sw_license') || '{}');
  if (!lic || !lic.key) return false;
  if (lic.key === SPECIAL_PROMO_CODE || lic.plan === "LIFETIME") return true;
  const expMs = parseLicenseExpiryTimestamp(lic);
  if (expMs > 0) {
    return Date.now() <= expMs;
  }
  return false;
}

 function getTelecomLicenseStatus() {
  const lic = JSON.parse(localStorage.getItem('sw_license') || '{}');
  if (!lic || !lic.key) {
    return { hasKey: false, active: false, expired: false, daysLeft: 0, totalDays: 30, startDate: '--', expiryDate: '--', plan: 'FREE_PLAN' };
  }
  const expMs = parseLicenseExpiryTimestamp(lic);
  const nowMs = Date.now();
  const active = expMs > nowMs;
  const diffDays = Math.max(0, Math.ceil((expMs - nowMs) / (24 * 60 * 60 * 1000)));
  const totalDays = Number(lic.validity_days) || (String(lic.plan || '').includes('1Y') ? 365 : (String(lic.plan || '').includes('6M') ? 180 : (String(lic.plan || '').includes('3M') ? 90 : 30)));
  const startDate = lic.start_date || (lic.activated_at ? new Date(lic.activated_at).toLocaleDateString('en-GB') : '--');
  const expiryDate = lic.expiry_date || (expMs > 0 ? new Date(expMs).toLocaleDateString('en-GB') : '--');
  return {
    hasKey: true,
    active: active,
    expired: !active,
    daysLeft: diffDays,
    totalDays: totalDays,
    startDate: startDate,
    expiryDate: expiryDate,
    plan: lic.plan || 'KARIGAR_1M',
    planCategory: lic.plan_category || 'KARIGAR'
  };
}

 function updateActivationScreenUI() {
  const devId = getDeviceId();
  const dIdElem = document.getElementById('actDeviceId');
  if (dIdElem) dIdElem.value = devId;

  const st = getTelecomLicenseStatus();
  const banner = document.getElementById('actStatusBanner');
  const tvCard = document.getElementById('telecomValidityCard');
  const teamSec = document.getElementById('corporateTeamSection');

  if (banner) {
    if (st.active) {
      const lic = JSON.parse(localStorage.getItem('sw_license') || '{}');
      const expStr = lic.key === SPECIAL_PROMO_CODE ? "Lifetime" : st.expiryDate;
      const cat = st.planCategory;

      banner.style.background = "#0284c7";
      banner.textContent = "Status: PRO ACTIVE (1 User Only • " + st.totalDays + " Days Pack) • " + st.daysLeft + " Days Left (Till " + expStr + ")";
      if (teamSec) teamSec.style.display = 'none';

      if (tvCard) {
        tvCard.style.display = 'block';
        tvCard.style.borderColor = '#38bdf8';
        const pTitle = document.getElementById('tvPlanTitle');
        const pBadge = document.getElementById('tvDaysBadge');
        const pStart = document.getElementById('tvStartDate');
        const pExp = document.getElementById('tvExpiryDate');
        const pBar = document.getElementById('tvProgressBar');
        const pNote = document.getElementById('tvSubNote');
        if (pTitle) pTitle.textContent = "ACTIVE RECHARGE (" + st.totalDays + " DAYS PACK)";
        if (pBadge) {
          pBadge.style.background = "#16a34a";
          pBadge.textContent = st.daysLeft + " / " + st.totalDays + " Days Left";
        }
        if (pStart) pStart.textContent = st.startDate;
        if (pExp) { pExp.style.color = "#4ade80"; pExp.textContent = st.expiryDate; }
        if (pBar) {
          const pct = Math.min(100, Math.max(5, Math.round((st.daysLeft / st.totalDays) * 100)));
          pBar.style.width = pct + "%";
          pBar.style.background = "linear-gradient(90deg, #22c55e, #38bdf8)";
        }
        if (pNote) pNote.textContent = "Recharge started on " + st.startDate + " and auto-expires after " + st.totalDays + " days on " + st.expiryDate + ".";
      }
    } else if (st.expired) {
      banner.style.background = "#dc2626";
      banner.textContent = "🔴 RECHARGE EXPIRED (0 Days Left) — Plan expired! Please recharge to continue.";
      if (teamSec) teamSec.style.display = 'none';
      if (tvCard) {
        tvCard.style.display = 'block';
        tvCard.style.borderColor = '#ef4444';
        const pTitle = document.getElementById('tvPlanTitle');
        const pBadge = document.getElementById('tvDaysBadge');
        const pStart = document.getElementById('tvStartDate');
        const pExp = document.getElementById('tvExpiryDate');
        const pBar = document.getElementById('tvProgressBar');
        const pNote = document.getElementById('tvSubNote');
        if (pTitle) { pTitle.style.color = "#f87171"; pTitle.textContent = "RECHARGE PACK EXPIRED (" + st.totalDays + " DAYS COMPLETED)"; }
        if (pBadge) {
          pBadge.style.background = "#dc2626";
          pBadge.textContent = "0 Days Left (Expired)";
        }
        if (pStart) pStart.textContent = st.startDate;
        if (pExp) { pExp.style.color = "#f87171"; pExp.textContent = st.expiryDate + " (Ended)"; }
        if (pBar) {
          pBar.style.width = "100%";
          pBar.style.background = "#ef4444";
        }
        if (pNote) pNote.textContent = "Your " + st.totalDays + "-day recharge pack has expired. Recharge now to activate a fresh validity cycle from today.";
      }
    } else {
      banner.style.background = "#37474f";
      banner.textContent = "Status: FREE PLAN (Limited Features • Recharge ₹99 for 30 Days)";
      if (teamSec) teamSec.style.display = 'none';
      if (tvCard) tvCard.style.display = 'none';
    }
  }
}

 function copyDeviceId() {
  var dId = getDeviceId();
  universalCopyText(dId, "Device ID (" + dId + ") copied to clipboard!");
}

 function activateAppKey(providedKey) {
  const inputKey = (providedKey || document.getElementById('activationInput').value || '').trim().toUpperCase();
  const deviceId = getDeviceId();

  if (!inputKey) {
    alert("Please enter your 8-character Activation Key!");
    return;
  }

  let usedKeys = JSON.parse(localStorage.getItem('sw_used_keys') || '[]');
  const currentLic = JSON.parse(localStorage.getItem('sw_license') || '{}');

  if (usedKeys.includes(inputKey) && currentLic.key === inputKey && !isAppActivated()) {
    alert("❌ This Activation Key was already used and its validity period has expired!\n\nOld keys cannot be reused. Please get a new recharge key.");
    return;
  }
  if (usedKeys.includes(inputKey) && currentLic.key !== inputKey) {
    alert("❌ This Activation Key has already been used!\n\nEach key can only be used once. Please request a new recharge key.");
    return;
  }

  const durationType = checkActivationType(deviceId, inputKey);

  if (durationType) {
    let daysToAdd = 30;
    let planCategory = "KARIGAR";
    let maxUsers = 1;
    let billAmt = 99;

    if (durationType === "KARIGAR_1M" || durationType === "1M") { daysToAdd = 30; maxUsers = 1; planCategory = "KARIGAR"; billAmt = 99; }
    else if (durationType === "KARIGAR_3M") { daysToAdd = 90; maxUsers = 1; planCategory = "KARIGAR"; billAmt = 280; }
    else if (durationType === "KARIGAR_6M") { daysToAdd = 180; maxUsers = 1; planCategory = "KARIGAR"; billAmt = 550; }
    else if (durationType === "KARIGAR_1Y" || durationType === "1Y") { daysToAdd = 365; maxUsers = 1; planCategory = "KARIGAR"; billAmt = 799; }
    else if (durationType === "TEAM_1M") { daysToAdd = 30; maxUsers = 10; planCategory = "WORKSHOP_TEAM"; billAmt = 499; }
    else if (durationType === "TEAM_1Y") { daysToAdd = 365; maxUsers = 10; planCategory = "WORKSHOP_TEAM"; billAmt = 3999; }
    else if (durationType === "CORP_1M") { daysToAdd = 30; maxUsers = 50; planCategory = "CORPORATE"; billAmt = 1499; }
    else if (durationType === "CORP_1Y") { daysToAdd = 365; maxUsers = 50; planCategory = "CORPORATE"; billAmt = 14999; }
    else if (durationType === "LIFETIME") { daysToAdd = 36500; maxUsers = 50; planCategory = "LIFETIME"; billAmt = 19999; }

    // Exact Telecom Start & Expiry Calculation (Starts today, runs for exact daysToAdd)
    const startMs = Date.now();
    const expiryMs = startMs + (daysToAdd * 24 * 60 * 60 * 1000);
    const startDateStr = new Date(startMs).toLocaleDateString('en-GB');
    const expiryStr = durationType === "LIFETIME" ? "Lifetime" : new Date(expiryMs).toLocaleDateString('en-GB');

    const newLicObj = {
      key: inputKey,
      plan: durationType,
      plan_category: planCategory,
      max_users: maxUsers,
      validity_days: daysToAdd,
      start_date: startDateStr,
      activated_at: new Date(startMs).toISOString(),
      start_timestamp: startMs,
      expiry_timestamp: expiryMs,
      expiry_date: expiryStr
    };

    localStorage.setItem('sw_license', JSON.stringify(newLicObj));

    if (!usedKeys.includes(inputKey) && inputKey !== SPECIAL_PROMO_CODE) {
      usedKeys.push(inputKey);
      localStorage.setItem('sw_used_keys', JSON.stringify(usedKeys));
    }

    // Sync exact telecom activation to Cloud for Admin Portal
    try {
      const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
      const subRecord = {
        device_id: deviceId,
        name: profile.name || "Workshop Owner",
        shop: profile.shop_name || "Aluminium Workshop",
        phone: profile.phone || "N/A",
        plan: durationType,
        validity_days: daysToAdd,
        bill_amount: billAmt,
        paid_amount: billAmt,
        due_amount: 0,
        activation_key: inputKey,
        status: "ACTIVE",
        start_date: startDateStr,
        expiry_date: expiryStr,
        start_timestamp: startMs,
        expiry_timestamp: expiryMs,
        timestamp: startMs
      };
      /* v168 Secure: Only Admin can write to subscribers collection (enforced by firestore.rules) */
    } catch (e) {}

    alert("✅ Subscription Activated Successfully!\n\nStart Date: " + startDateStr + "\nValid Until: " + (durationType === 'LIFETIME' ? 'Lifetime' : expiryStr + ' (Full ' + daysToAdd + ' Days Validity)'));
    updateActivationScreenUI();
    goHome();
  } else {
    alert("❌ Invalid or Expired Activation Key!\n\nPlease enter a valid current-month Activation Key or contact Smart Worker Support.");
  }
}

function subscribeViaWhatsApp(plan) {
  const deviceId = getDeviceId();
  let planKey = "KARIGAR_1M";
  let planStr = "Karigar Plan (Single User - Rs. 149 / 30 Days)";
  let amount = 149;

  if (plan === "Karigar_Monthly") {
    planKey = "KARIGAR_1M";
    planStr = "Karigar Plan (Single User - Rs. 149 / 30 Days)";
    amount = 149;
  } else if (plan === "Karigar_3M") {
    planKey = "KARIGAR_3M";
    planStr = "Karigar Plan (Single User - Rs. 399 / 90 Days)";
    amount = 399;
  } else if (plan === "Karigar_6M") {
    planKey = "KARIGAR_6M";
    planStr = "Karigar Plan (Single User - Rs. 749 / 180 Days)";
    amount = 749;
  } else if (plan === "Karigar_Annual") {
    planKey = "KARIGAR_1Y";
    planStr = "Karigar Plan (Single User - Rs. 1,199 / 365 Days)";
    amount = 1199;
  } else if (plan === "Workshop_Monthly") {
    planKey = "TEAM_1M";
    planStr = "Workshop Team Plan (10 Users - Rs. 499 / 30 Days)";
    amount = 499;
  } else if (plan === "Workshop_Annual") {
    planKey = "TEAM_1Y";
    planStr = "Workshop Team Plan (10 Users - Rs. 3,999 / 365 Days)";
    amount = 3999;
  } else if (plan === "Corporate_Monthly") {
    planKey = "CORP_1M";
    planStr = "Corporate Enterprise Plan (50 Users - Rs. 1,499 / 30 Days)";
    amount = 1499;
  } else if (plan === "Corporate_Annual") {
    planKey = "CORP_1Y";
    planStr = "Corporate Enterprise Plan (50 Users - Rs. 14,999 / 365 Days)";
    amount = 14999;
  } else {
    planKey = "KARIGAR_1M";
    planStr = "Smart Worker PRO Membership (Rs. 149 / 30 Days)";
    amount = 149;
  }

  // Retrieve or prompt customer profile
  let profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
  let customerName = (profile.name || "").trim();
  let customerPhone = (profile.phone || "").trim();
  let customerShop = (profile.shop_name || "Aluminium Workshop").trim();

  if (!customerName || customerName === "Saheb Ghanti" || !customerPhone || customerPhone === "9876543210") {
    const enteredName = prompt("Please enter your full name:", customerName !== "Saheb Ghanti" ? customerName : "");
    if (enteredName && enteredName.trim()) {
      customerName = enteredName.trim();
      profile.name = customerName;
    } else {
      customerName = "Customer " + deviceId;
    }

    const enteredPhone = prompt("Please enter your WhatsApp mobile number:", customerPhone !== "9876543210" ? customerPhone : "");
    if (enteredPhone && enteredPhone.trim()) {
      customerPhone = enteredPhone.trim();
      profile.phone = customerPhone;
    }

    localStorage.setItem('sw_profile', JSON.stringify(profile));
  }

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB') + " " + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const reqObj = {
    id: "REQ_" + deviceId,
    device_id: deviceId,
    name: customerName,
    shop: customerShop,
    phone: customerPhone,
    plan: planKey,
    plan_name: planStr,
    bill_amount: amount,
    paid_amount: amount,
    due_amount: 0,
    status: "Pending",
    date: dateStr,
    timestamp: Date.now(),
    utr: "Pending Verification"
  };

  // 1. Save to localStorage
  try {
    let localReqs = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
    localReqs = localReqs.filter(r => r.device_id !== deviceId);
    localReqs.unshift(reqObj);
    localStorage.setItem('sw_recharge_requests', JSON.stringify(localReqs));
    window.dispatchEvent(new Event('storage'));
  } catch(e){}

  // 2. Save to Firebase Firestore (v168 Secure: create-only PENDING request tied to owner_uid)
  try {
    const db = window.fbDb || (window.firebase && firebase.apps.length ? firebase.firestore() : null);
    const ownerUid = (typeof getCurrentFirebaseUid === 'function') ? getCurrentFirebaseUid() : null;
    if (db && ownerUid) {
      const secureReq = Object.assign({}, reqObj, {
        id: 'REQ_' + Date.now(),
        owner_uid: ownerUid,
        status: 'PENDING'
      });
      db.collection('recharge_requests').doc(secureReq.id).set(secureReq)
        .catch(err => console.warn("Firestore recharge notice:", err));
    }
  } catch(err) { console.warn(err); }

  // 4. Open WhatsApp to Admin (+91 9239413517)
  const waMsg = `Hello Saheb Da,
I want to activate Smart Worker PRO!

📋 *RECHARGE REQUEST DETAILS:*
• *Customer Name:* ${customerName}
• *Workshop:* ${customerShop}
• *Mobile Number:* ${customerPhone}
• *Device ID:* ${deviceId}
• *Selected Plan:* ${planStr}
• *Payable Amount:* ₹${amount}
• *Date & Time:* ${dateStr}

Please verify payment and issue my Pro Activation Key!`;

  const encoded = encodeURIComponent(waMsg);
  window.open(`https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encoded}`, '_blank');

  alert(`✅ Your recharge request has been sent to the Admin Portal!

📋 Device ID: ${deviceId}
📦 Plan: ${planStr}
💰 Amount: ₹${amount}

Admin will verify your payment and send your 8-character Activation Key on WhatsApp.`);
}




// ========================================================
 // PROFESSIONAL REPORTLAB-STYLE TABULAR PDF GENERATOR
 // ========================================================

// ========================================================
 // CUSTOM WORKSHOP BRANDING (LOGO & PAYMENT QR UPLOAD)
 // ========================================================
 // ========================================================
// CUSTOM WORKSHOP BRANDING (CANVAS OPTIMIZED LOGO & PAYMENT QR)
// ========================================================
function uploadShopLogo(input) {
  if (input.files && input.files[0]) {
    var file = input.files[0];
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        try {
          var canvas = document.createElement('canvas');
          var MAX_DIM = 400; // Optimal 300DPI crisp resolution for PDF print
          var w = img.width;
          var h = img.height;
          if (w > h) {
            if (w > MAX_DIM) { h = Math.round(h * (MAX_DIM / w)); w = MAX_DIM; }
          } else {
            if (h > MAX_DIM) { w = Math.round(w * (MAX_DIM / h)); h = MAX_DIM; }
          }
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          var optimized = canvas.toDataURL('image/png');
          localStorage.setItem('sw_custom_logo', optimized);
          renderBrandingPreviews();
          loadSavedProfile();
          if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud();
          alert("✅ Your workshop logo has been saved! It will appear on all your bills and PDFs.");
        } catch(err) {
          try {
            localStorage.setItem('sw_custom_logo', e.target.result);
            renderBrandingPreviews();
            loadSavedProfile();
            alert("✅ Your workshop logo has been saved! It will appear on all your bills and PDFs.");
          } catch(storageErr) {
            alert("❌ Image size is too large! Please select a smaller image file.");
          }
        }
      };
      img.onerror = function() {
        alert("❌ Failed to load image! Please select a valid image file.");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

function removeShopLogo() {
  localStorage.removeItem('sw_custom_logo');
  document.querySelectorAll('img[alt*="Logo"], img[alt="SWA"]').forEach(function(img){ img.src = 'logo.png'; });
  renderBrandingPreviews();
  loadSavedProfile();
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud();
  alert("Shop logo removed successfully.");
}

function uploadPaymentQr(input) {
  if (input.files && input.files[0]) {
    var file = input.files[0];
    var reader = new FileReader();
    reader.onload = function(e) {
      var img = new Image();
      img.onload = function() {
        try {
          var canvas = document.createElement('canvas');
          var MAX_DIM = 400;
          var w = img.width;
          var h = img.height;
          if (w > h) {
            if (w > MAX_DIM) { h = Math.round(h * (MAX_DIM / w)); w = MAX_DIM; }
          } else {
            if (h > MAX_DIM) { w = Math.round(w * (MAX_DIM / h)); h = MAX_DIM; }
          }
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          var optimized = canvas.toDataURL('image/png');
          localStorage.setItem('sw_custom_qr', optimized);
          renderBrandingPreviews();
          if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud();
          alert("✅ Your Payment QR Code has been saved! It will appear on all your invoices.");
        } catch(err) {
          try {
            localStorage.setItem('sw_custom_qr', e.target.result);
            renderBrandingPreviews();
            alert("✅ Your Payment QR Code has been saved successfully!");
          } catch(storageErr) {
            alert("❌ Image size is too large! Please select a smaller image file.");
          }
        }
      };
      img.onerror = function() {
        alert("❌ Failed to load QR Code! Please select a valid image file.");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

function removePaymentQr() {
  localStorage.removeItem('sw_custom_qr');
  renderBrandingPreviews();
  if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud();
  alert("Payment QR Code removed successfully.");
}

 function renderBrandingPreviews() {
 const logo = localStorage.getItem('sw_custom_logo');
 const logoBox = document.getElementById('logoPreviewBox');
 const logoImg = document.getElementById('logoPreviewImg');
 if (logo && logoBox && logoImg) {
 logoImg.src = logo;
 logoBox.style.display = 'flex';
 } else if (logoBox) {
 logoBox.style.display = 'none';
 }

 const qr = localStorage.getItem('sw_custom_qr');
 const qrBox = document.getElementById('qrPreviewBox');
 const qrImg = document.getElementById('qrPreviewImg');
 if (qr && qrBox && qrImg) {
 qrImg.src = qr;
 qrBox.style.display = 'flex';
 } else if (qrBox) {
 qrBox.style.display = 'none';
 }
 }



 function loadSavedProfile() {

 const customLogo = localStorage.getItem('sw_custom_logo');
 if (customLogo) {
 const logoImgs = document.querySelectorAll('img[alt*="Logo"], img[alt="SWA"]');
 logoImgs.forEach(img => { img.src = customLogo; img.style.display = 'inline-block'; });
 }
 renderBrandingPreviews();

 const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
 if (profile.name) {
 if (document.getElementById('homeGreeting')) document.getElementById('homeGreeting').textContent = `Welcome, ${profile.name}!`;
 if (document.getElementById('set_name')) document.getElementById('set_name').value = profile.name;
 if (document.getElementById('settingsUserName')) document.getElementById('settingsUserName').textContent = profile.name;
 }
 if (profile.shop_name) {
 if (document.getElementById('homeShop')) document.getElementById('homeShop').textContent = profile.shop_name.toUpperCase();
 if (document.getElementById('set_shop')) document.getElementById('set_shop').value = profile.shop_name;
 }
 if (profile.phone) {
 if (document.getElementById('set_phone')) document.getElementById('set_phone').value = profile.phone;
 if (document.getElementById('settingsUserEmail')) document.getElementById('settingsUserEmail').textContent = profile.email || ("Mob: " + profile.phone);
 }
 if (profile.email) {
 if (document.getElementById('set_email')) document.getElementById('set_email').value = profile.email;
 if (document.getElementById('settingsUserEmail')) document.getElementById('settingsUserEmail').textContent = profile.email;
 }
 if (profile.gst && document.getElementById('set_gst')) document.getElementById('set_gst').value = profile.gst;
 if (profile.address) {
 if (document.getElementById('set_address')) document.getElementById('set_address').value = profile.address;
 if (document.getElementById('homeAddress')) document.getElementById('homeAddress').textContent = profile.address;
 }
 if (profile.bank_name && document.getElementById('set_bank_name')) document.getElementById('set_bank_name').value = profile.bank_name;
 if (profile.bank_holder && document.getElementById('set_bank_holder')) document.getElementById('set_bank_holder').value = profile.bank_holder;
 if (profile.bank_acc && document.getElementById('set_bank_acc')) document.getElementById('set_bank_acc').value = profile.bank_acc;
 if (profile.bank_ifsc && document.getElementById('set_bank_ifsc')) document.getElementById('set_bank_ifsc').value = profile.bank_ifsc;
 if (profile.bank_branch && document.getElementById('set_bank_branch')) document.getElementById('set_bank_branch').value = profile.bank_branch;
 if (profile.upi_id && document.getElementById('set_upi_id')) document.getElementById('set_upi_id').value = profile.upi_id;

 }

 function saveBillSettings() {
 const settings = {
 'Default Unit': document.getElementById('bs_unit').value,
 'GST': document.getElementById('bs_gst').value,
 'Discount': document.getElementById('bs_discount').value,
 'Sliding Mill/Natural (Rs/Kg)': document.getElementById('bs_sl_mill').value,
 'Sliding Anodized (Rs/Kg)': document.getElementById('bs_sl_anod').value,
 'Sliding Powder Coated (Rs/Kg)': document.getElementById('bs_sl_powder').value,
 'Sliding Wooden Finish (Rs/Kg)': document.getElementById('bs_sl_wooden').value,
 '27mm/40mm Series Mill/Natural (Rs/Kg)': document.getElementById('bs_dm_mill').value,
 '27mm/40mm Series Anodized (Rs/Kg)': document.getElementById('bs_dm_anod').value,
 '27mm/40mm Series Powder Coated (Rs/Kg)': document.getElementById('bs_dm_powder').value,
 '27mm/40mm Series Wooden Finish (Rs/Kg)': document.getElementById('bs_dm_wooden').value,
 'Door Master Material (Rs/Kg)': document.getElementById('bs_alu_door').value,
 'Partition Material (Rs/Kg)': document.getElementById('bs_alu_partition').value,
 'Casement Material (Rs/Kg)': document.getElementById('bs_alu_casement').value,
 'Clear Glass (Rs/Sq.Ft)': document.getElementById('bs_glass_clear').value,
 'Reflective Glass (Rs/Sq.Ft)': document.getElementById('bs_glass_refl').value,
 'Toughened Extra (Rs/Sq.Ft)': document.getElementById('bs_glass_tough').value,
 'Sliding Window Labour': document.getElementById('bs_labour_sliding').value,
 '27mm/40mm Series Window Labour': document.getElementById('bs_labour_domal').value,
 'Casement Labour': document.getElementById('bs_labour_casement').value,
 'Door Master Labour': document.getElementById('bs_labour_door').value,
 'Partition Labour': document.getElementById('bs_labour_partition').value,
 'Sliding Profit (%)': document.getElementById('bs_profit_sliding').value,
 '27mm/40mm Series Profit (%)': document.getElementById('bs_profit_domal').value,
 'Casement Profit (%)': document.getElementById('bs_profit_casement').value,
 'Door Profit (%)': document.getElementById('bs_profit_door').value
 };
 localStorage.setItem('sw_bill_settings', JSON.stringify(settings));
 if (typeof addToOfflineQueue === 'function') addToOfflineQueue('settings', settings);
 if (typeof syncOfflineQueueToCloud === 'function') syncOfflineQueueToCloud();
 alert("All Settings Saved Successfully! (Saved locally & auto-syncs to cloud)");
 }


function setupDb() {
 const defaultSettings = {
 'Default Unit': 'Feet',
 'GST': '0.0',
 'Discount': '0.0',
 'Sliding Mill/Natural (Rs/Kg)': '260.0',
 'Sliding Anodized (Rs/Kg)': '275.0',
 'Sliding Powder Coated (Rs/Kg)': '290.0',
 'Sliding Wooden Finish (Rs/Kg)': '345.0',
 '27mm/40mm Series Mill/Natural (Rs/Kg)': '280.0',
 '27mm/40mm Series Anodized (Rs/Kg)': '295.0',
 '27mm/40mm Series Powder Coated (Rs/Kg)': '310.0',
 '27mm/40mm Series Wooden Finish (Rs/Kg)': '365.0',
 'Door Master Material (Rs/Kg)': '270.0',
 'Partition Material (Rs/Kg)': '265.0',
 'Casement Material (Rs/Kg)': '275.0',
 'Clear Glass (Rs/Sq.Ft)': '35.0',
 'Reflective Glass (Rs/Sq.Ft)': '55.0',
 'Toughened Extra (Rs/Sq.Ft)': '25.0',
 'Sliding Window Labour': '35.0',
 '27mm/40mm Series Window Labour': '50.0',
 'Casement Labour': '60.0',
 'Door Master Labour': '65.0',
 'Partition Labour': '40.0',
 'Sliding Profit (%)': '15.0',
 '27mm/40mm Series Profit (%)': '20.0',
 'Casement Profit (%)': '25.0',
 'Door Profit (%)': '20.0'
 };
 let currentSettings = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 let changed = false;
 for (const k in defaultSettings) {
 if (currentSettings[k] === undefined) {
 currentSettings[k] = defaultSettings[k];
 changed = true;
 }
 }
 if (changed || !localStorage.getItem('sw_bill_settings')) {
 localStorage.setItem('sw_bill_settings', JSON.stringify(currentSettings));
 }
 }

 function loadBillSettings() {
 const s = JSON.parse(localStorage.getItem('sw_bill_settings') || '{}');
 if (s['Default Unit']) document.getElementById('bs_unit').value = s['Default Unit'];
 if (s['GST']) document.getElementById('bs_gst').value = s['GST'];
 if (s['Discount']) document.getElementById('bs_discount').value = s['Discount'];
 if (s['Sliding Mill/Natural (Rs/Kg)']) document.getElementById('bs_sl_mill').value = s['Sliding Mill/Natural (Rs/Kg)'];
 if (s['Sliding Anodized (Rs/Kg)']) document.getElementById('bs_sl_anod').value = s['Sliding Anodized (Rs/Kg)'];
 if (s['Sliding Powder Coated (Rs/Kg)']) document.getElementById('bs_sl_powder').value = s['Sliding Powder Coated (Rs/Kg)'];
 if (s['Sliding Wooden Finish (Rs/Kg)']) document.getElementById('bs_sl_wooden').value = s['Sliding Wooden Finish (Rs/Kg)'];
 if (s['27mm/40mm Series Mill/Natural (Rs/Kg)']) document.getElementById('bs_dm_mill').value = s['27mm/40mm Series Mill/Natural (Rs/Kg)'];
 if (s['27mm/40mm Series Anodized (Rs/Kg)']) document.getElementById('bs_dm_anod').value = s['27mm/40mm Series Anodized (Rs/Kg)'];
 if (s['27mm/40mm Series Powder Coated (Rs/Kg)']) document.getElementById('bs_dm_powder').value = s['27mm/40mm Series Powder Coated (Rs/Kg)'];
 if (s['27mm/40mm Series Wooden Finish (Rs/Kg)']) document.getElementById('bs_dm_wooden').value = s['27mm/40mm Series Wooden Finish (Rs/Kg)'];
 if (s['Door Master Material (Rs/Kg)']) document.getElementById('bs_alu_door').value = s['Door Master Material (Rs/Kg)'];
 if (s['Partition Material (Rs/Kg)']) document.getElementById('bs_alu_partition').value = s['Partition Material (Rs/Kg)'];
 if (s['Casement Material (Rs/Kg)']) document.getElementById('bs_alu_casement').value = s['Casement Material (Rs/Kg)'];
 if (s['Clear Glass (Rs/Sq.Ft)']) document.getElementById('bs_glass_clear').value = s['Clear Glass (Rs/Sq.Ft)'];
 if (s['Reflective Glass (Rs/Sq.Ft)']) document.getElementById('bs_glass_refl').value = s['Reflective Glass (Rs/Sq.Ft)'];
 if (s['Toughened Extra (Rs/Sq.Ft)']) document.getElementById('bs_glass_tough').value = s['Toughened Extra (Rs/Sq.Ft)'];
 if (s['Sliding Window Labour']) document.getElementById('bs_labour_sliding').value = s['Sliding Window Labour'];
 if (s['27mm/40mm Series Window Labour']) document.getElementById('bs_labour_domal').value = s['27mm/40mm Series Window Labour'];
 if (s['Casement Labour']) document.getElementById('bs_labour_casement').value = s['Casement Labour'];
 if (s['Door Master Labour']) document.getElementById('bs_labour_door').value = s['Door Master Labour'];
 if (s['Partition Labour']) document.getElementById('bs_labour_partition').value = s['Partition Labour'];
 if (s['Sliding Profit (%)']) document.getElementById('bs_profit_sliding').value = s['Sliding Profit (%)'];
 if (s['27mm/40mm Series Profit (%)']) document.getElementById('bs_profit_domal').value = s['27mm/40mm Series Profit (%)'];
 if (s['Casement Profit (%)']) document.getElementById('bs_profit_casement').value = s['Casement Profit (%)'];
 if (s['Door Profit (%)']) document.getElementById('bs_profit_door').value = s['Door Profit (%)'];
 }



 // COMPLETE 3-LANGUAGE TRANSLATION ENGINE (EN / BN / HI)
 // 100% Pure Language Segregation - No Mixed Text
 // ========================================================
 const I18N_DICT = {
  en: {
    title_app: "SMART WORKER PRO",
    lbl_quick_lang: "Language:",
    nav_home: "Home",
    nav_dashboard: "Dashboard",
    nav_records: "Records",
    nav_profile: "Profile",
    nav_login: "Login",
    welcome_prefix: "Welcome,",
    sec_fab_systems: "Window & Door Systems",
    sec_business_billing: "Business & Billing",
    mod_khata_title: "Site Measurement Khata",
    mod_khata_sub: "Digital Khata Book: Room Tracking, Auto Labour & Billing",
    mod_domal: "Euro / Domal Series",
    mod_sliding: "Sliding Window",
    mod_casement: "Custom Casement",
    mod_partition: "Partition & Door",
    mod_door: "Simple Door Option",
    mod_quotation: "Pro Quotation",
    mod_ceiling: "Ceiling Estimator",
    mod_customer_khata: "Customer Khata",
    mod_calculator: "Smart Calculator",
    btn_open: "OPEN",
    btn_edit: "Edit",
    sub_domal: "27x65 / 35x75 / 45mm Euro / Domal",
    sub_sliding: "2, 3, 4 Track & Interlock Cuts",
    sub_casement: "Z-Section & Openable Window",
    sub_partition: "Office Partition & Sheet Cutting",
    sub_door: "Hinge Door & Bathroom Shutter",
    sub_ceiling: "False Ceiling Grid & Perimeter",
    sub_quotation: "Client GST Invoice & PDF Bill",
    sub_customer_khata: "Client Balance & Records",
    sub_calculator: "Quick Inch & Sq.Ft Math",
    tab_aluminium: "ALUMINIUM",
    tab_upvc: "uPVC",
    tab_ss_railing: "SS RAILING",
    alu_cad_title: "All-in-One Aluminium CAD",
    alu_cad_sub: "Strict Series Lock • Offset/L-Shape • Slope/Arch • Cut & PDF",
    upvc_cad_title: "All-in-One uPVC CAD Studio",
    upvc_cad_sub: "Skyline 92mm / 60-112mm • Offset & Arch • +5/+6mm Weld & GI",
    ss_hub_title: "SS & Glass Railing Hub",
    ss_hub_sub: "Balcony & Staircase • 20ft Pipe Weight • 1:1 Fish-Mouth PDF",
    ss_badge_grade: "SS 304 / 202",
    sec_ss_systems: "SS RAILING & PIPE FABRICATION",
    mod_ss_balcony: "Balcony SS & Glass Railing",
    sub_ss_balcony: "Straight Balcony • 7 Styles • Pillar & Toughened Glass",
    mod_ss_stair: "Staircase Railing (Slope α)",
    sub_ss_stair: "Straight / L / U / Spiral • Riser & Tread Angle Cut",
    mod_ss_branch: "Pipe Fish-Mouth Template",
    sub_ss_branch: "1:1 Unrolled Wrap-Around Joint Cut PDF (h1..hn)",
    mod_ss_weight: "20ft SS Pipe Weight & Rate",
    sub_ss_weight: "Round / Sq / Rec (14G–22G) Kg & Price Calculator",
    upvc_hub_title: "uPVC Fabrication Hub",
    upvc_hub_sub: "All Tracks & Z-Series • Auto +6mm Weld • GI Steel Cut",
    upvc_badge_any: "ANY BRAND",
    upvc_badge_weld_gi: "Welding + GI Steel",
    sec_upvc_systems: "uPVC Window & Door Cutting",
    sec_shared_tools: "Shared Workshop & Billing",
    mod_upvc_casement: "uPVC Casement & French",
    sub_upvc_casement: "60/65/70mm + Custom Z, +6mm Weld & GI Steel",
    mod_upvc_sliding: "uPVC Sliding (All Tracks)",
    sub_upvc_sliding: "2T / 2.5T / 3T (60-112mm + Custom) & GI Steel",
    mod_upvc_fixed: "uPVC Fixed / Ventilator",
    sub_upvc_fixed: "Direct Fixed Glass (-7mm) & +6mm Weld Cut",
    mod_glass_opt: "Glass 4'x8' Optimizer",
    sub_glass_opt: "Min-Waste Glass Sheet Layout & PDF",
    mod_order_tracker: "Order Tracker",
    sub_order_tracker: "Live Work & Delivery Status",
    euro_settings_title: "EURO GROOVE SETTINGS (mm)",
    lbl_outer_b: "Outer Box B:",
    lbl_mullion_b: "Mullion B:",
    lbl_overlap: "Overlap (8+8):",
    lbl_z_glass: "Z-Sash Glass Minus:",
    lbl_fix_glass: "Fixed Glass Minus:",
    lbl_french_mode: "French Window (Flying Mullion, 4mm Gap)",
    lbl_input_unit: "Input Unit:",
    lbl_upvc_profile: "uPVC Casement Profile:",
    lbl_total_h: "Total Height (H):",
    lbl_total_w: "Total Width (W):",
    lbl_top_cols: "Top Total Sections:",
    lbl_top_open: "Top Openable (Sash):",
    lbl_bot_h: "Bottom Height (0=None):",
    lbl_bot_cols_open: "Bottom Sections / Open:",
    lbl_room_loc: "Room / Location:",
    lbl_qty: "Quantity (Pcs):",
    lbl_profile_ded: "PROFILE DEDUCTIONS (ANY BRAND)",
    btn_save_profile: "Save My Profile",
    lbl_weld_add: "Weld (+):",
    lbl_gi_minus: "GI Steel (-):",
    btn_clear: "CLEAR",
    btn_calc_upvc: "+ CALCULATE uPVC",
    btn_calc_sliding: "+ CALCULATE SLIDING",
    btn_cut_pdf: "CUTTING PDF",
    btn_glass_pdf: "GLASS PDF",
    lbl_upvc_track: "uPVC Track & Shutter:",
    lbl_upvc_series: "uPVC Series / Brand:",
    lbl_sash_h_minus: "Sash H Minus:",
    lbl_sash_face_mm: "Sash Face (mm):",
    lbl_bead_h: "Bead Height (mm):",
    lbl_g_clear: "Clearance (-):",
    lbl_frame_face_f: "Frame Face F:",
    lbl_sash_face_s: "Sash Face S:",
    lbl_sash_h_engage: "H-Engage (+):",
    opt_2t_2s: "2-Track (2 Glass)",
    opt_2t_4s: "2-Track (4 Glass)",
    opt_25t_2g1m: "2.5-Track (2 Glass + 1 Jali)",
    opt_3t_2g1m: "3-Track (2 Glass + 1 Jali)",
    opt_3t_3s: "3-Track (3 Glass)",
    opt_3t_4g2m: "3-Track (4 Glass + 2 Jali)",
    mod_upvc_door: "uPVC Door (Single/Double)",
    sub_upvc_door: "With / Without Bottom • +3/+6mm Weld & GI",
    lbl_upvc_door_type: "Door Type:",
    opt_ud_single_nobot: "Single Door (No Bottom Frame)",
    opt_ud_single_bot: "Single Door (With Bottom Frame)",
    opt_ud_double_nobot: "Double / French Door (No Bottom)",
    opt_ud_double_bot: "Double / French Door (With Bottom)",
    btn_calc_door: "+ CALCULATE DOOR",
    res_upvc_door_cut: "uPVC Door Cutting & GI Steel List",
    q_upvc_spec_title: "uPVC SPECIFICATION (GI & HARDWARE)",
    q_lbl_gi_steel: "GI Reinforcement:",
    q_lbl_hardware: "uPVC Hardware:",
    q_lbl_item_note: "Extra Item Note (Optional):",
    q_comm_title: "TAX, INSTALLATION & PROPOSAL TERMS",
    q_lbl_gst_mode: "GST Mode:",
    q_lbl_install_rate: "Install Rate (Rs/Sq.Ft):",
    q_lbl_disc_rs: "Discount (Rs):",
    q_lbl_validity: "Validity (Days):",
    q_lbl_delivery: "Delivery (Days):",
    btn_save_rec: "SAVE RECORD",
    btn_upvc_order_pdf: "3. uPVC ORDER PDF",
    btn_hw_pdf: "4. HARDWARE PDF",
    badge_upvc_bar_opt: "5.95m / 19.5' uPVC OPTIMIZER",
    mod_upvc_bar_opt: "uPVC Profile Cutting (5.95m / 19.5')",
    sub_upvc_bar_opt: "Min-Waste 5.95m uPVC & 6m GI Bar Cutting Drawing, Kerf Loss & PDF",
    lbl_upvc_color: "uPVC Profile Color:",
    lbl_glass_grade: "Glass Grade (Tough/Norm):",
    lbl_glass_spec: "Glass Thick & Type:",
    lbl_live_upvc_cad: "LIVE uPVC CAD PREVIEW (INSIDE VIEW)",
    btn_zoom_cad: "Zoom",
    cad_ready_designs: "INTERACTIVE CAD DESIGNER",
    cad_btn_merge: "Merge",
    cad_btn_undo: "Undo",
    cad_btn_reset: "Reset",
    cad_btn_split_lr: "Split Left/Right",
    cad_btn_split_tb: "Split Top/Bot",
    cad_btn_exact: "Exact Size",
    lbl_frame_w_minus: "Frame W Minus:",
    lbl_ilock_add: "Interlock (+):",
    lbl_glass_minus: "Glass Minus:",
    res_upvc_casement_cut: "uPVC Casement Cutting & GI Steel List",
    res_upvc_sliding_cut: "uPVC Sliding Cutting & GI Steel List",
    res_upvc_mat: "uPVC Profile & GI Steel Summary",
    lbl_door_palla: "Door Palla / Shutter:",
    lbl_room_tag: "Room / Location Tag:",
    keypad_title: "SMART MEASUREMENT KEYPAD",
    keypad_ok: "OK / DONE",
    keypad_numbers: "Numbers",
    keypad_fractions: "Suta / Fractions",
    suta_1: "1 Suta (1/8)",
    suta_2: "2 Suta (1/4)",
    suta_3: "3 Suta (3/8)",
    suta_4: "4 Suta (1/2)",
    suta_5: "5 Suta (5/8)",
    suta_6: "6 Suta (3/4)",
    suta_7: "7 Suta (7/8)",
    suta_half: "Half Suta (1/16)" 
  },
  bn: {
    title_app: "স্মার্ট ওয়ার্কার প্রো",
    lbl_quick_lang: "ভাষা:",
    nav_home: "হোম",
    nav_dashboard: "ড্যাশবোর্ড",
    nav_records: "রেকর্ডস",
    nav_profile: "প্রোফাইল",
    nav_login: "লগইন",
    welcome_prefix: "স্বাগতম,",
    sec_fab_systems: "জানালা ও দরজা সিস্টেম",
    sec_business_billing: "ব্যবসা ও বিলিং",
    mod_khata_title: "সাইট মেজারমেন্ট খাতা",
    mod_khata_sub: "ডিজিটাল খাতা: রুম মাপ, অটো লেবার ও বিলিং",
    mod_domal: "ইউরো / ডোমাল সিরিজ",
    mod_sliding: "স্লাইডিং জানালা",
    mod_casement: "কাস্টম কেসমেন্ট",
    mod_partition: "পার্টিশন ও দরজা",
    mod_door: "সাধারণ দরজা",
    mod_quotation: "প্রো কোটেশন / বিল",
    mod_ceiling: "সিলিং এস্টিমেটর",
    mod_customer_khata: "কাস্টমার খাতা",
    mod_calculator: "স্মার্ট ক্যালকুলেটর",
    btn_open: "খুলুন",
    btn_edit: "এডিট",
    sub_domal: "27x65 / 35x75 / 45mm ইউরো / ডোমাল",
    sub_sliding: "2, 3, 4 ট্র্যাক ও ইন্টারলক কাটিং",
    sub_casement: "জেড-সেকশন ও ওপেনেবল জানালা",
    sub_partition: "অফিস পার্টিশন ও শিট কাটিং",
    sub_door: "হিঞ্জ ডোর ও বাথরুম শাটার",
    sub_ceiling: "ফলস সিলিং গ্রিড ও পেরিমিটার",
    sub_quotation: "ক্লায়েন্ট GST ইনভয়েস ও PDF বিল",
    sub_customer_khata: "কাস্টমার বাকি ও হিসাব",
    sub_calculator: "দ্রুত ইঞ্চি ও স্কয়ার ফুট হিসাব",
    tab_aluminium: "অ্যালুমিনিয়াম",
    tab_upvc: "ইউপিভিসি",
    tab_ss_railing: "SS রেলিং",
    alu_cad_title: "অল-ইন-ওয়ান অ্যালুমিনিয়াম CAD",
    alu_cad_sub: "সিরিজ লক • L-শেপ/অফসেট • স্লোপ/আর্চ • কাটিং ও PDF",
    upvc_cad_title: "অল-ইন-ওয়ান uPVC CAD স্টুডিও",
    upvc_cad_sub: "Skyline 92mm / 60-112mm • অফসেট ও আর্চ • +5/+6mm ওয়েল্ড ও GI",
    ss_hub_title: "SS ও গ্লাস রেলিং হাব",
    ss_hub_sub: "ব্যালকনি ও সিঁড়ি • ২০ ফুট পাইপ ওজন • ১:১ ফিশ-মাউথ PDF",
    ss_badge_grade: "SS 304 / 202",
    sec_ss_systems: "SS রেলিং ও পাইপ ফ্যাব্রিকেশন",
    mod_ss_balcony: "ব্যালকনি SS ও গ্লাস রেলিং",
    sub_ss_balcony: "সোজা ব্যালকনি • ৭টি ডিজাইন • পিলার ও টাফেন গ্লাস",
    mod_ss_stair: "সিঁড়ির রেলিং (স্লোপ α)",
    sub_ss_stair: "সোজা / L / U / স্পাইরাল • রাইজার ও ট্রেড অ্যাঙ্গেল কাট",
    mod_ss_branch: "পাইপ ফিশ-মাউথ টেমপ্লেট",
    sub_ss_branch: "১:১ র‍্যাপ-অ্যারাউন্ড জয়েন্ট কাটিং PDF (h1..hn)",
    mod_ss_weight: "২০ ফুট SS পাইপ ওজন ও রেট",
    sub_ss_weight: "রাউন্ড / স্কয়ার / রেকট্যাঙ্গেল (14G–22G) কেজি ও দাম",
    upvc_hub_title: "uPVC ফ্যাব্রিকেশন হাব",
    upvc_hub_sub: "সব ট্র্যাক ও Z-সিরিজ • অটো +6mm ওয়েল্ড • GI স্টিল",
    upvc_badge_any: "যেকোনো ব্র্যান্ড",
    upvc_badge_weld_gi: "ওয়েল্ডিং + GI স্টিল",
    sec_upvc_systems: "uPVC জানালা ও দরজা কাটিং",
    sec_shared_tools: "ওয়ার্কশপ ও বিলিং টুলস",
    mod_upvc_casement: "uPVC কেসমেন্ট ও ফ্রেঞ্চ",
    sub_upvc_casement: "60/65/70mm + কাস্টম Z, +6mm ওয়েল্ড ও GI স্টিল",
    mod_upvc_sliding: "uPVC স্লাইডিং (সব ট্র্যাক)",
    sub_upvc_sliding: "2T / 2.5T / 3T (60-112mm + কাস্টম) ও GI স্টিল",
    mod_upvc_fixed: "uPVC ফিক্সড / ভেন্টিলেটর",
    sub_upvc_fixed: "ফিক্সড গ্লাস (-7mm) ও +6mm ওয়েল্ডিং কাটিং",
    mod_glass_opt: "গ্লাস 4'x8' অপ্টিমাইজার",
    sub_glass_opt: "কম ওয়েস্টেজ গ্লাস শিট চার্ট ও PDF",
    mod_order_tracker: "অর্ডার ট্র্যাকার",
    sub_order_tracker: "কাজের ও ডেলিভারি স্ট্যাটাস",
    euro_settings_title: "ইউরো গ্রুভ সেটিংস (mm)",
    lbl_outer_b: "আউটার বক্স B:",
    lbl_mullion_b: "মুলিয়ান B:",
    lbl_overlap: "ওভারল্যাপ (8+8):",
    lbl_z_glass: "Z-পাল্লা গ্লাস (-):",
    lbl_fix_glass: "ফিক্সড গ্লাস (-):",
    lbl_french_mode: "ফ্রেঞ্চ উইন্ডো (ফ্লাইং মুলিয়ান, 4mm গ্যাপ)",
    lbl_input_unit: "মাপের ইউনিট:",
    lbl_upvc_profile: "uPVC কেসমেন্ট প্রোফাইল:",
    lbl_total_h: "মোট উচ্চতা (H):",
    lbl_total_w: "মোট চওড়া (W):",
    lbl_top_cols: "উপরে মোট ভাগ:",
    lbl_top_open: "উপরে খোলা পাল্লা:",
    lbl_bot_h: "নিচের উচ্চতা (0=নেই):",
    lbl_bot_cols_open: "নিচে ভাগ / খোলা:",
    lbl_room_loc: "রুম / জায়গার নাম:",
    lbl_qty: "সংখ্যা (পিস):",
    lbl_profile_ded: "প্রোফাইল মাইনাস (যেকোনো ব্র্যান্ড)",
    btn_save_profile: "প্রোফাইল সেভ করুন",
    lbl_weld_add: "ওয়েল্ড (+):",
    lbl_gi_minus: "GI স্টিল (-):",
    btn_clear: "ক্লিয়ার",
    btn_calc_upvc: "+ uPVC হিসাব করুন",
    btn_calc_sliding: "+ স্লাইডিং হিসাব করুন",
    btn_cut_pdf: "কাটিং PDF",
    btn_glass_pdf: "গ্লাস PDF",
    lbl_upvc_track: "uPVC ট্র্যাক ও পাল্লা:",
    lbl_upvc_series: "uPVC সিরিজ / ব্র্যান্ড:",
    lbl_sash_h_minus: "পাল্লা H মাইনাস:",
    lbl_sash_face_mm: "সাশ ফেস (mm):",
    lbl_bead_h: "বিট হাইট (mm):",
    lbl_g_clear: "ক্লিয়ারেন্স (-):",
    lbl_frame_face_f: "ফ্রেম ফেস F:",
    lbl_sash_face_s: "পাল্লা ফেস S:",
    lbl_sash_h_engage: "উপর-নিচ ওভারল্যাপ (+):",
    opt_2t_2s: "2-ট্র্যাক (2 পাল্লা গ্লাস)",
    opt_2t_4s: "2-ট্র্যাক (4 পাল্লা গ্লাস)",
    opt_25t_2g1m: "2.5-ট্র্যাক (2 গ্লাস + 1 জালি)",
    opt_3t_2g1m: "3-ট্র্যাক (2 গ্লাস + 1 জালি)",
    opt_3t_3s: "3-ট্র্যাক (3 পাল্লা গ্লাস)",
    opt_3t_4g2m: "3-ট্র্যাক (4 গ্লাস + 2 জালি)",
    mod_upvc_door: "uPVC দরজা (সিঙ্গেল / ডাবল)",
    sub_upvc_door: "বটম ছাড়া / বটম সহ • +3/+6mm ওয়েল্ড ও GI",
    lbl_upvc_door_type: "দরজার ধরন:",
    opt_ud_single_nobot: "সিঙ্গেল দরজা (নিচে ফ্রেম ছাড়া)",
    opt_ud_single_bot: "সিঙ্গেল দরজা (নিচে ফ্রেম সহ)",
    opt_ud_double_nobot: "ডাবল / ফ্রেঞ্চ দরজা (বটম ছাড়া)",
    opt_ud_double_bot: "ডাবল / ফ্রেঞ্চ দরজা (বটম সহ)",
    btn_calc_door: "+ দরজার হিসাব করুন",
    res_upvc_door_cut: "uPVC দরজা কাটিং ও GI স্টিল লিস্ট",
    q_upvc_spec_title: "uPVC স্পেসিফিকেশন (GI ও হার্ডওয়্যার)",
    q_lbl_gi_steel: "GI স্টিল থিকনেস:",
    q_lbl_hardware: "uPVC হার্ডওয়্যার:",
    q_lbl_item_note: "অতিরিক্ত নোট (অপশনাল):",
    q_comm_title: "জিএসটি, ফিটিং ও কোটেশন শর্তাবলী",
    q_lbl_gst_mode: "GST ধরন:",
    q_lbl_install_rate: "ফিটিং চার্জ (টাকা/Sq.Ft):",
    q_lbl_disc_rs: "ডিসকাউন্ট (টাকা):",
    q_lbl_validity: "বৈধতা (দিন):",
    q_lbl_delivery: "ডেলিভারি (দিন):",
    btn_save_rec: "রেকর্ড সেভ করুন",
    btn_upvc_order_pdf: "3. uPVC অর্ডার PDF",
    btn_hw_pdf: "4. হার্ডওয়্যার PDF",
    badge_upvc_bar_opt: "5.95m / 19.5' uPVC অপ্টিমাইজার",
    mod_upvc_bar_opt: "uPVC প্রোফাইল কাটিং (5.95m / 19.5')",
    sub_upvc_bar_opt: "কম ওয়েস্টেজ 5.95m uPVC ও 6m GI বার কাটিং ড্রয়িং, কার্ফ লস ও PDF",
    lbl_upvc_color: "uPVC প্রোফাইল রঙ:",
    lbl_glass_grade: "গ্লাস গ্রেড (টাফেনড / নরমাল):",
    lbl_glass_spec: "গ্লাস থিকনেস ও ধরন:",
    lbl_live_upvc_cad: "লাইভ uPVC CAD ডিজাইন (ভেতর থেকে)",
    btn_zoom_cad: "বড় করে দেখুন",
    cad_ready_designs: "ইন্টারেক্টিভ CAD ডিজাইনার",
    cad_btn_merge: "একসাথে জুড়ুন",
    cad_btn_undo: "আগের ধাপ",
    cad_btn_reset: "রিসেট",
    cad_btn_split_lr: "ডান/বাম ভাগ",
    cad_btn_split_tb: "উপর/নিচ ভাগ",
    cad_btn_exact: "সঠিক মাপ দিন",
    lbl_frame_w_minus: "ফ্রেম W মাইনাস:",
    lbl_ilock_add: "ইন্টারলক (+):",
    lbl_glass_minus: "গ্লাস মাইনাস:",
    res_upvc_casement_cut: "uPVC কেসমেন্ট কাটিং ও GI স্টিল লিস্ট",
    res_upvc_sliding_cut: "uPVC স্লাইডিং কাটিং ও GI স্টিল লিস্ট",
    res_upvc_mat: "uPVC প্রোফাইল ও GI স্টিল সামারি",
    lbl_door_palla: "দরজার পাল্লা / শাটার:",
    lbl_room_tag: "রুম / লোকেশন ট্যাগ:",
    keypad_title: "স্মার্ট মেজারমেন্ট কীপ্যাড",
    keypad_ok: "ঠিক আছে (OK)",
    keypad_numbers: "সংখ্যা",
    keypad_fractions: "সুতা / ভগ্নাংশ",
    suta_1: "১ সুতা (1/8)",
    suta_2: "২ সুতা (1/4)",
    suta_3: "৩ সুতা (3/8)",
    suta_4: "৪ সুতা (1/2)",
    suta_5: "৫ সুতা (5/8)",
    suta_6: "৬ সুতা (3/4)",
    suta_7: "৭ সুতা (7/8)",
    suta_half: "আধ সুতা (1/16)" 
  },
  hi: {
    title_app: "स्मार्ट वर्कर प्रो",
    lbl_quick_lang: "भाषा:",
    nav_home: "होम",
    nav_dashboard: "डैशबोर्ड",
    nav_records: "रिकॉर्ड्स",
    nav_profile: "प्रोफ़ाइल",
    nav_login: "लॉगिन",
    welcome_prefix: "स्वागत है,",
    sec_fab_systems: "खिड़की और दरवाज़ा सिस्टम",
    sec_business_billing: "बिज़नेस और बिलिंग",
    mod_khata_title: "साइट मेज़रमेंट खाता",
    mod_khata_sub: "डिजिटल खाता: रूम ट्रैकिंग, ऑटो लेबर और बिलिंग",
    mod_domal: "यूरो / डोमल सीरीज़",
    mod_sliding: "स्लाइडिंग विंडो",
    mod_casement: "कस्टम केसमेंट",
    mod_partition: "पार्टीशन और डोर",
    mod_door: "सिंपल डोर ऑप्शन",
    mod_quotation: "प्रो कोटेशन / बिल",
    mod_ceiling: "सीलिंग एस्टीमेटर",
    mod_customer_khata: "कस्टमर खाता",
    mod_calculator: "स्मार्ट कैलकुलेटर",
    btn_open: "खोलें",
    btn_edit: "एडिट",
    sub_domal: "27x65 / 35x75 / 45mm यूरो / डोमल",
    sub_sliding: "2, 3, 4 ट्रैक और इंटरलॉक कटिंग",
    sub_casement: "Z-सेक्शन और ओपनेबल विंडो",
    sub_partition: "ऑफिस पार्टीशन और शीट कटिंग",
    sub_door: "हिंज डोर और बाथरूम शटर",
    sub_ceiling: "फॉल्स सीलिंग ग्रिड और पेरीमीटर",
    sub_quotation: "क्लाइंट GST इनवॉइस और PDF बिल",
    sub_customer_khata: "कस्टमर बकाया और हिसाब",
    sub_calculator: "तुरंत इंच और Sq.Ft कैलकुलेशन",
    tab_aluminium: "एल्युमिनियम",
    tab_upvc: "यूपीवीसी",
    tab_ss_railing: "SS रेलिंग",
    alu_cad_title: "ऑल-इन-वन एल्युमिनियम CAD",
    alu_cad_sub: "सीरीज़ लॉक • L-शेप/ऑफसेट • स्लोप/आर्च • कटिंग और PDF",
    upvc_cad_title: "ऑल-इन-वन uPVC CAD स्टूडियो",
    upvc_cad_sub: "Skyline 92mm / 60-112mm • ऑफसेट और आर्च • +5/+6mm वेल्ड और GI",
    ss_hub_title: "SS और ग्लास रेलिंग हब",
    ss_hub_sub: "बालकनी और सीढ़ी • 20ft पाइप वज़न • 1:1 फिश-माउथ PDF",
    ss_badge_grade: "SS 304 / 202",
    sec_ss_systems: "SS रेलिंग और पाइप फैब्रिकेशन",
    mod_ss_balcony: "बालकनी SS और ग्लास रेलिंग",
    sub_ss_balcony: "सीधी बालकनी • 7 स्टाइल • पिलर और टफन ग्लास",
    mod_ss_stair: "सीढ़ी की रेलिंग (स्लोप α)",
    sub_ss_stair: "सीधी / L / U / स्पाइरल • राइज़र और ट्रेड एंगल कट",
    mod_ss_branch: "पाइप फिश-माउथ टेम्पलेट",
    sub_ss_branch: "1:1 रैप-अराउंड जॉइंट कटिंग PDF (h1..hn)",
    mod_ss_weight: "20ft SS पाइप वज़न और रेट",
    sub_ss_weight: "राउंड / स्क्वायर / रेक्टेंगल (14G–22G) किलो और दाम",
    upvc_hub_title: "uPVC फैब्रिकेशन हब",
    upvc_hub_sub: "सभी ट्रैक और Z-सीरीज़ • ऑटो +6mm वेल्ड • GI स्टील",
    upvc_badge_any: "कोई भी ब्रांड",
    upvc_badge_weld_gi: "वेल्डिंग + GI स्टील",
    sec_upvc_systems: "uPVC खिड़की और दरवाज़ा कटिंग",
    sec_shared_tools: "वर्कशॉप और बिलिंग टूल्स",
    mod_upvc_casement: "uPVC केसमेंट और फ्रेंच",
    sub_upvc_casement: "60/65/70mm + कस्टम Z, +6mm वेल्ड और GI स्टील",
    mod_upvc_sliding: "uPVC स्लाइडिंग (सभी ट्रैक)",
    sub_upvc_sliding: "2T / 2.5T / 3T (60-112mm + कस्टम) और GI स्टील",
    mod_upvc_fixed: "uPVC फिक्स्ड / वेंटिलेटर",
    sub_upvc_fixed: "फिक्स्ड ग्लास (-7mm) और +6mm वेल्डिंग कट",
    mod_glass_opt: "ग्लास 4'x8' ऑप्टिमाइज़र",
    sub_glass_opt: "कम वेस्टेज ग्लास शीट चार्ट और PDF",
    mod_order_tracker: "ऑर्डर ट्रैकर",
    sub_order_tracker: "लाइव काम और डिलीवरी स्टेटस",
    euro_settings_title: "यूरो ग्रूव सेटिंग्स (mm)",
    lbl_outer_b: "आउटर बॉक्स B:",
    lbl_mullion_b: "मुलियन B:",
    lbl_overlap: "ओवरलैप (8+8):",
    lbl_z_glass: "Z-पल्ला ग्लास (-):",
    lbl_fix_glass: "फिक्स्ड ग्लास (-):",
    lbl_french_mode: "फ्रेंच विंडो (फ्लाइंग मुलियन, 4mm गैप)",
    lbl_input_unit: "माप की यूनिट:",
    lbl_upvc_profile: "uPVC केसमेंट प्रोफाइल:",
    lbl_total_h: "कुल ऊँचाई (H):",
    lbl_total_w: "कुल चौड़ाई (W):",
    lbl_top_cols: "ऊपर कुल भाग:",
    lbl_top_open: "ऊपर खुलने वाले पल्ले:",
    lbl_bot_h: "नीचे की ऊँचाई (0=नहीं):",
    lbl_bot_cols_open: "नीचे भाग / खुले:",
    lbl_room_loc: "कमरा / लोकेशन:",
    lbl_qty: "संख्या (पीस):",
    lbl_profile_ded: "प्रोफाइल माइनस (कोई भी ब्रांड)",
    btn_save_profile: "प्रोफाइल सेव करें",
    lbl_weld_add: "वेल्ड (+):",
    lbl_gi_minus: "GI स्टील (-):",
    btn_clear: "क्लियर",
    btn_calc_upvc: "+ uPVC हिसाब करें",
    btn_calc_sliding: "+ स्लाइडिंग हिसाब करें",
    btn_cut_pdf: "कटिंग PDF",
    btn_glass_pdf: "ग्लास PDF",
    lbl_upvc_track: "uPVC ट्रैक और पल्ला:",
    lbl_upvc_series: "uPVC सीरीज़ / ब्रांड:",
    lbl_sash_h_minus: "पल्ला H माइनस:",
    lbl_sash_face_mm: "सैश फेस (mm):",
    lbl_bead_h: "बीड हाइट (mm):",
    lbl_g_clear: "क्लियरेंस (-):",
    lbl_frame_face_f: "फ्रेम फेस F:",
    lbl_sash_face_s: "पल्ला फेस S:",
    lbl_sash_h_engage: "ऊपर-नीचे ओवरलैप (+):",
    opt_2t_2s: "2-ट्रैक (2 पल्ला ग्लास)",
    opt_2t_4s: "2-ट्रैक (4 पल्ला ग्लास)",
    opt_25t_2g1m: "2.5-ट्रैक (2 ग्लास + 1 जाली)",
    opt_3t_2g1m: "3-ट्रैक (2 ग्लास + 1 जाली)",
    opt_3t_3s: "3-ट्रैक (3 पल्ला ग्लास)",
    opt_3t_4g2m: "3-ट्रैक (4 ग्लास + 2 जाली)",
    mod_upvc_door: "uPVC दरवाज़ा (सिंगल / डबल)",
    sub_upvc_door: "बिना बॉटम / बॉटम सहित • +3/+6mm वेल्ड और GI",
    lbl_upvc_door_type: "दरवाज़े का प्रकार:",
    opt_ud_single_nobot: "सिंगल डोर (बिना बॉटम फ्रेम)",
    opt_ud_single_bot: "सिंगल डोर (बॉटम फ्रेम सहित)",
    opt_ud_double_nobot: "डबल / फ्रेंच डोर (बिना बॉटम)",
    opt_ud_double_bot: "डबल / फ्रेंच डोर (बॉटम सहित)",
    btn_calc_door: "+ दरवाज़ा हिसाब करें",
    res_upvc_door_cut: "uPVC दरवाज़ा कटिंग और GI स्टील लिस्ट",
    q_upvc_spec_title: "uPVC स्पेसिफिकेशन (GI और हार्डवेयर)",
    q_lbl_gi_steel: "GI स्टील थिकनेस:",
    q_lbl_hardware: "uPVC हार्डवेयर:",
    q_lbl_item_note: "एक्स्ट्रा आइटम नोट (ऑप्शनल):",
    q_comm_title: "जीएसटी, इंस्टॉलेशन और शर्तें",
    q_lbl_gst_mode: "GST प्रकार:",
    q_lbl_install_rate: "इंस्टॉलेशन (₹/Sq.Ft):",
    q_lbl_disc_rs: "डिस्काउंट (₹):",
    q_lbl_validity: "वैलिडिटी (दिन):",
    q_lbl_delivery: "डिलीवरी (दिन):",
    btn_save_rec: "रिकॉर्ड सेव करें",
    btn_upvc_order_pdf: "3. uPVC ऑर्डर PDF",
    btn_hw_pdf: "4. हार्डवेयर PDF",
    badge_upvc_bar_opt: "5.95m / 19.5' uPVC ऑप्टिमाइज़र",
    mod_upvc_bar_opt: "uPVC प्रोफाइल कटिंग (5.95m / 19.5')",
    sub_upvc_bar_opt: "कम वेस्टेज 5.95m uPVC और 6m GI बार कटिंग ड्राइंग, कर्फ लॉस और PDF",
    lbl_upvc_color: "uPVC प्रोफाइल कलर:",
    lbl_glass_grade: "ग्लास ग्रेड (टफन्ड / नॉर्मल):",
    lbl_glass_spec: "ग्लास थिकनेस और टाइप:",
    lbl_live_upvc_cad: "लाइव uPVC CAD डिज़ाइन (अंदर से)",
    btn_zoom_cad: "ज़ूम देखें",
    cad_ready_designs: "इंटरैक्टिव CAD डिज़ाइनर",
    cad_btn_merge: "मर्ज करें",
    cad_btn_undo: "पीछे जाएं",
    cad_btn_reset: "रीसेट",
    cad_btn_split_lr: "दाएं/बाएं भाग",
    cad_btn_split_tb: "ऊपर/नीचे भाग",
    cad_btn_exact: "सही माप डालें",
    lbl_frame_w_minus: "फ्रेम W माइनस:",
    lbl_ilock_add: "इंटरलॉक (+):",
    lbl_glass_minus: "ग्लास माइनस:",
    res_upvc_casement_cut: "uPVC केसमेंट कटिंग और GI स्टील लिस्ट",
    res_upvc_sliding_cut: "uPVC स्लाइडिंग कटिंग और GI स्टील लिस्ट",
    res_upvc_mat: "uPVC प्रोफाइल और GI स्टील समरी",
    lbl_door_palla: "दरवाज़ा पल्ला / शटर:",
    lbl_room_tag: "कमरा / लोकेशन टैग:",
    keypad_title: "स्मार्ट मेज़रमेंट कीपैड",
    keypad_ok: "ठीक है (OK)",
    keypad_numbers: "नंबर",
    keypad_fractions: "सूत / फ्रैक्शन",
    suta_1: "1 सूत (1/8)",
    suta_2: "2 सूत (1/4)",
    suta_3: "3 सूत (3/8)",
    suta_4: "4 सूत (1/2)",
    suta_5: "5 सूत (5/8)",
    suta_6: "6 सूत (3/4)",
    suta_7: "7 सूत (7/8)",
    suta_half: "आधा सूत (1/16)" 
  }
};

// Layer 2: Comprehensive 260+ Phrase Map covering ALL 24 Screens (Bengali & Hindi)
const SW_UI_PHRASES = {
  // Navigation, Auth & Profile
  "SMART WORKER PRO": { bn: "স্মার্ট ওয়ার্কার প্রো", hi: "स्मार्ट वर्कर प्रो" },
  "Register Workshop": { bn: "ওয়ার্কশপ রেজিস্টার করুন", hi: "वर्कशॉप रजिस्टर करें" },
  "Sign In": { bn: "সাইন ইন", hi: "साइन इन" },
  "SIGN IN TO WORKSHOP": { bn: "ওয়ার্কশপে সাইন ইন করুন", hi: "वर्कशॉप में साइन इन करें" },
  "CREATE WORKSHOP ACCOUNT": { bn: "ওয়ার্কশপ অ্যাকাউন্ট তৈরি করুন", hi: "वर्कशॉप अकाउंट बनाएं" },
  "Forgot Password?": { bn: "পাসওয়ার্ড ভুলে গেছেন?", hi: "पासवर्ड भूल गए?" },
  "Continue as Demo / Guest Mode →": { bn: "ডেমো / গেস্ট মোডে চালান →", hi: "डेमो / गेस्ट मोड में चलाएं →" },
  "Mobile Number / Email": { bn: "মোবাইল নম্বর / ইমেইল", hi: "मोबाइल नंबर / ईमेल" },
  "Password": { bn: "পাসওয়ার্ড", hi: "पासवर्ड" },
  "Full Name": { bn: "পুরো নাম", hi: "पूरा नाम" },
  "Workshop Name": { bn: "ওয়ার্কশপের নাম", hi: "वर्कशॉप का नाम" },
  "Manage Google Cloud Sync": { bn: "গুগল ক্লাউড সিঙ্ক পরিচালনা করুন", hi: "गूगल क्लाउड सिंक मैनेज करें" },
  "App Language / Language": { bn: "অ্যাপের ভাষা (Language)", hi: "ऐप की भाषा (Language)" },
  "Workshop Profile & Branding": { bn: "ওয়ার্কশপ প্রোফাইল ও ব্র্যান্ডিং", hi: "वर्कशॉप प्रोफ़ाइल और ब्रांडिंग" },
  "Dynamic Costing & Bill Rates": { bn: "রেট ও বিলিং সেটিংস", hi: "रेट और बिलिंग सेटिंग्स" },
  "PRO Upgrade & Activation": { bn: "প্রো আপগ্রেড ও অ্যাক্টিভেশন", hi: "प्रो अपग्रेड और एक्टिवेशन" },
  "Save Profile": { bn: "প্রোফাইল সেভ করুন", hi: "प्रोफ़ाइल सेव करें" },
  "Save Settings": { bn: "সেটিংস সেভ করুন", hi: "सेटिंग्स सेव करें" },
  "Logout": { bn: "লগআউট", hi: "लॉगआउट" },

  // Home Cards & Modules
  "Glass Cutting (4'x8' Sheet Chart)": { bn: "গ্লাস কাটিং (4'x8' শিট চার্ট)", hi: "ग्लास कटिंग (4'x8' शीट चार्ट)" },
  "Enter Glass Sizes -> Auto 4'x8' Min-Waste Cutting Drawing & PDF": { bn: "গ্লাসের মাপ দিন -> অটো 4'x8' কাটিং ড্রয়িং ও PDF", hi: "ग्लास साइज डालें -> ऑटो 4'x8' कटिंग ड्राइंग और PDF" },
  "Alu Bar / Pipe Cutting (12' & 16')": { bn: "পাইপ / বার কাটিং (12' ও 16')", hi: "पाइप / बार कटिंग (12' और 16')" },
  "Min-Waste 12ft / 16ft Pipe Cutting Drawing, Kerf Loss & PDF": { bn: "কম ওয়েস্টেজ 12'/16' পাইপ কাটিং ও PDF", hi: "कम वेस्टेज 12'/16' पाइप कटिंग और PDF" },
  "Profit & Attendance": { bn: "লাভ ও হাজিরা খাতা", hi: "मुनाफा और हाज़िरी" },
  "Worker Hazira & Net Profit": { bn: "মিস্ত্রি হাজিরা ও মোট লাভ", hi: "कारीगर हाज़िरी और नेट प्रॉफ़िट" },
  "Order Tracker": { bn: "অর্ডার ট্র্যাকার", hi: "ऑर्डर ट्रैकर" },
  "Wastage / Offcut Stock": { bn: "ছাঁট / ওয়েস্টেজ স্টক", hi: "वेस्टेज / ऑफकट स्टॉक" },
  "Dashboard": { bn: "ড্যাশবোর্ড", hi: "डैशबोर्ड" },
  "Records": { bn: "রেকর্ডস", hi: "रिकॉर्ड्स" },
  "History": { bn: "হিস্ট্রি", hi: "हिस्ट्री" },
  "Profile": { bn: "প্রোফাইল", hi: "प्रोफ़ाइल" },
  "Settings": { bn: "সেটিংস", hi: "सेटिंग्स" },

  // Common Form Labels & Buttons (All Fabrication Screens)
  "Input Unit:": { bn: "মাপের একক (Unit):", hi: "माप की इकाई (Unit):" },
  "System Size:": { bn: "সিস্টেম সাইজ:", hi: "सिस्टम साइज:" },
  "Track Type:": { bn: "ট্র্যাকের ধরন:", hi: "ट्रैक टाइप:" },
  "Track Height:": { bn: "ট্র্যাক হাইট:", hi: "ट्रैक हाइट:" },
  "Track & Sash Type:": { bn: "ট্র্যাক ও শাটার ধরন:", hi: "ट्रैक और शटर टाइप:" },
  "Handle (HxW):": { bn: "হ্যান্ডেল (HxW):", hi: "हैंडल (HxW):" },
  "Height:": { bn: "উচ্চতা (Height):", hi: "ऊंचाई (Height):" },
  "Width:": { bn: "চওড়া (Width):", hi: "चौड़ाई (Width):" },
  "Height (Inches):": { bn: "উচ্চতা (ইঞ্চি):", hi: "ऊंचाई (इंच):" },
  "Width (Inches):": { bn: "চওড়া (ইঞ্চি):", hi: "चौड़ाई (इंच):" },
  "Total Height (H):": { bn: "মোট উচ্চতা (H):", hi: "कुल ऊंचाई (H):" },
  "Total Width (W):": { bn: "মোট চওড়া (W):", hi: "कुल चौड़ाई (W):" },
  "Total Wall Height (H):": { bn: "দেয়ালের মোট উচ্চতা (H):", hi: "दीवार की कुल ऊंचाई (H):" },
  "Total Wall Width (W):": { bn: "দেয়ালের মোট চওড়া (W):", hi: "दीवार की कुल चौड़ाई (W):" },
  "Glass Height (H):": { bn: "গ্লাসের উচ্চতা (H):", hi: "ग्लास की ऊंचाई (H):" },
  "Glass Width (W):": { bn: "গ্লাসের চওড়া (W):", hi: "ग्लास की चौड़ाई (W):" },
  "Room / Location Tag:": { bn: "রুম / জায়গার নাম:", hi: "रूम / लोकेशन का नाम:" },
  "Window Quantity (Pcs):": { bn: "জানালার সংখ্যা (পিস):", hi: "खिड़की की संख्या (पीस):" },
  "Quantity (Pcs):": { bn: "পরিমাণ (পিস):", hi: "मात्रा (पीस):" },
  "Alu Color:": { bn: "অ্যালুমিনিয়াম কালার:", hi: "एल्युमिनियम कलर:" },
  "Alu Thick (0.8 - 3mm):": { bn: "অ্যালুমিনিয়াম গেজ (mm):", hi: "एल्युमिनियम गेज (mm):" },
  "Glass Type:": { bn: "গ্লাসের ধরন:", hi: "ग्लास टाइप:" },
  "Thickness (3.5 - 12mm):": { bn: "গ্লাসের পুরুত্ব (mm):", hi: "ग्लास की मोटाई (mm):" },
  "Tube / Section Size:": { bn: "টিউব / সেকশন সাইজ:", hi: "ट्यूब / सेक्शन साइज:" },
  "Door Type:": { bn: "দরজার ধরন:", hi: "दरवाज़े का प्रकार:" },
  "Door Shutter (Palla):": { bn: "দরজার পাল্লা:", hi: "दरवाज़े का पल्ला:" },
  "Vertical Stile:": { bn: "লম্বা স্টাইল:", hi: "वर्टिकल स्टाइल:" },
  "Top Rail:": { bn: "টপ রেল:", hi: "टॉप रेल:" },
  "Bottom Rail:": { bn: "বটম রেল:", hi: "बॉटम रेल:" },
  "Mid Rail Section (In):": { bn: "মিডিল রেল (ইঞ্চি):", hi: "मिडिल रेल (इंच):" },
  "Door Divisions (Parts / Rows):": { bn: "দরজার ভাগ (পার্ট সংখ্যা):", hi: "दरवाज़े के भाग (पार्ट्स):" },
  "LIVE COLOR & GLASS PREVIEW": { bn: "লাইভ কালার ও গ্লাস প্রিভিউ", hi: "लाइव कलर और ग्लास प्रीव्यू" },
  "Full-Screen View": { bn: "ফুল-স্ক্রিন দেখুন", hi: "फुल-स्क्रीन देखें" },
  "Full-Screen": { bn: "ফুল-স্ক্রিন", hi: "फुल-स्क्रीन" },
  "CLEAR": { bn: "মুছুন", hi: "क्लियर" },
  "CALCULATE": { bn: "হিসাব করুন", hi: "कैलकुलेट करें" },
  "+ CALCULATE": { bn: "+ হিসাব করুন", hi: "+ कैलकुलेट करें" },
  "SAVE": { bn: "সেভ করুন", hi: "सेव करें" },
  "UNDO": { bn: "আগের ধাপ", hi: "अंडू (Undo)" },
  "Reset": { bn: "রিসেট", hi: "रीसेट" },
  "+ ADD TO BILL": { bn: "+ বিলে যোগ করুন", hi: "+ बिल में जोड़ें" },
  "1. CUTTING PDF": { bn: "1. কাটিং PDF", hi: "1. कटिंग PDF" },
  "2. GLASS PDF": { bn: "2. গ্লাস PDF", hi: "2. ग्लास PDF" },
  "3. ALU PURCHASE": { bn: "3. মাল কেনার লিস্ট", hi: "3. माल खरीद लिस्ट" },
  "4. HARDWARE PDF": { bn: "4. হার্ডওয়্যার PDF", hi: "4. हार्डवेयर PDF" },
  "CUTTING SIZES:": { bn: "কাটিং সাইজ লিস্ট:", hi: "कटिंग साइज लिस्ट:" },
  "MATERIAL PURCHASE LIST:": { bn: "মাল কেনার তালিকা:", hi: "मटेरियल खरीद लिस्ट:" },

  // Partition CAD & Custom Door
  "SELECT WORK MODE (SINGLE OR COMBINED):": { bn: "কাজের ধরন বেছে নিন (আলাদা বা একসঙ্গে):", hi: "काम का मोड चुनें (अकेले या एक साथ):" },
  "1. Only Partition": { bn: "1. শুধু পার্টিশন", hi: "1. केवल पार्टीशन" },
  "2. Partition + Door": { bn: "2. পার্টিশন + দরজা", hi: "2. पार्टीशन + डोर" },
  "3. Partition + Window": { bn: "3. পার্টিশন + জানালা", hi: "3. पार्टीशन + विंडो" },
  "4. All 3 (Pt + Door + Win)": { bn: "4. তিনটিই একসঙ্গে", hi: "4. तीनों एक साथ" },
  "ATTACHED DOOR SYSTEM:": { bn: "যুক্ত দরজার সিস্টেম:", hi: "जुड़ा हुआ डोर सिस्टम:" },
  "ATTACHED WINDOW SYSTEM:": { bn: "যুক্ত জানালার সিস্টেম:", hi: "जुड़ा हुआ विंडो सिस्टम:" },
  "OUTER FRAME PIPES (TAP TO ON / OFF):": { bn: "আউটার ফ্রেম পাইপ (ট্যাপ করে ON/OFF):", hi: "आउटर फ्रेम पाइप (टैप करके ON/OFF):" },
  "QUICK READY DESIGNS (OR TAP 'CUSTOM DESIGN'):": { bn: "রেডি ডিজাইন (অথবা কাস্টম ডিজাইন):", hi: "रेडी डिज़ाइन (या कस्टम डिज़ाइन):" },
  "Full Partition": { bn: "ফুল পার্টিশন", hi: "फुल पार्टीशन" },
  "Middle Door": { bn: "মাঝে দরজা", hi: "बीच में दरवाज़ा" },
  "Door + Win": { bn: "দরজা + জানালা", hi: "डोर + विंडो" },
  "Half Wall+Win": { bn: "হাফ ওয়াল + জানালা", hi: "हाफ वॉल + विंडो" },
  "Door+HalfWall": { bn: "দরজা + হাফ ওয়াল", hi: "डोर + हाफ वॉल" },
  "Double Door": { bn: "ডাবল দরজা", hi: "डबल डोर" },
  "Custom Design (Blank)": { bn: "কাস্টম ডিজাইন (খালি)", hi: "कस्टम डिज़ाइन (खाली)" },
  "Split Left/Right": { bn: "ডান-বাঁ ভাগ করুন", hi: "दाएं-बाएं बांटें" },
  "Split Top/Bot": { bn: "ওপর-নিচ ভাগ করুন", hi: "ऊपर-नीचे बांटें" },
  "Set Exact Size": { bn: "সঠিক মাপ দিন", hi: "सटीक साइज डालें" },
  "Group = Door": { bn: "গ্রুপ = দরজা", hi: "ग्रुप = डोर" },
  "Merge": { bn: "জুড়ে দিন", hi: "जोड़ें (Merge)" },
  "PUT INSIDE SELECTED BOX:": { bn: "সিলেক্ট করা বক্সে বসান:", hi: "चुने हुए बॉक्स में लगाएं:" },
  "Glass": { bn: "গ্লাস", hi: "ग्लास" },
  "ACP Board": { bn: "ACP বোর্ড", hi: "ACP बोर्ड" },
  "Jali / Mesh": { bn: "জালি / নেট", hi: "जाली / मेश" },
  "Single Door": { bn: "সিঙ্গেল দরজা", hi: "सिंगल डोर" },
  "Half Wall": { bn: "হাফ ওয়াল", hi: "हाफ वॉल" },
  "2T Sliding": { bn: "2-ট্র্যাক স্লাইডিং", hi: "2-ट्रैक स्लाइडिंग" },
  "3T Slide+Jali": { bn: "3-ট্র্যাক + জালি", hi: "3-ट्रैक + जाली" },
  "Open Window": { bn: "ওপেন জানালা", hi: "ओपन विंडो" },
  "CUSTOM DOOR DESIGN (1–4 PARTS):": { bn: "কাস্টম দরজা ডিজাইন (1–4 ভাগ):", hi: "कस्टम डोर डिज़ाइन (1–4 भाग):" },
  "1 Part": { bn: "1 ভাগ", hi: "1 भाग" },
  "2 Parts": { bn: "2 ভাগ", hi: "2 भाग" },
  "3 Parts": { bn: "3 ভাগ", hi: "3 भाग" },
  "4 Parts": { bn: "4 ভাগ", hi: "4 भाग" },
  "Full Glass": { bn: "পুরোটাই গ্লাস", hi: "पूरा ग्लास" },
  "Full Jali": { bn: "পুরোটাই জালি", hi: "पूरी जाली" },
  "Full ACP": { bn: "পুরোটাই ACP", hi: "पूरा ACP" },

  // Glass Cutting, Stock Management & Stickers
  "4'x8' GLASS SHEET CUTTING MASTER": { bn: "4'x8' গ্লাস শিট কাটিং মাস্টার", hi: "4'x8' ग्लास शीट कटिंग मास्टर" },
  "4-DIGIT ORDER CODE & WHATSAPP SHARE": { bn: "4-সংখ্যার অর্ডার কোড ও হোয়াটসঅ্যাপ শেয়ার", hi: "4-अंकीय ऑर्डर कोड और व्हाट्सएप शेयर" },
  "ENTER 4-DIGIT CODE": { bn: "4-সংখ্যার কোড দিন", hi: "4-अंकीय कोड डालें" },
  "SEND TO CUTTER": { bn: "কাটারকে পাঠান", hi: "कटर को भेजें" },
  "Stock Sheet Size:": { bn: "স্টক শিটের মাপ:", hi: "स्टॉक शीट साइज:" },
  "1. SHEET DRAWING PDF": { bn: "1. শিট ড্রয়িং PDF", hi: "1. शीट ड्राइंग PDF" },
  "2. GLASS CUTTING LIST PDF": { bn: "2. গ্লাস কাটিং লিস্ট PDF", hi: "2. ग्लास कटिंग लिस्ट PDF" },
  "3. PRINT CUT GLASS STICKERS PDF (1 STICKER PER GLASS PIECE)": { bn: "3. কাট গ্লাস স্টিকার PDF (প্রতি পিসে 1 স্টিকার)", hi: "3. कट ग्लास स्टिकर PDF (हर पीस पर 1 स्टिकर)" },
  "4. 58MM THERMAL / BLUETOOTH STICKERS (1-CLICK)": { bn: "4. 58মিমি থার্মাল / ব্লুটুথ স্টিকার (1-ক্লিক)", hi: "4. 58mm थर्मल / ब्लूटूथ स्टिकर (1-क्लिक)" },
  "GLASS CUTTING & 4'x8' SHEET SUMMARY:": { bn: "গ্লাস কাটিং ও 4'x8' শিটের হিসাব:", hi: "ग्लास कटिंग और 4'x8' शीट सारांश:" },
  "GLASS STOCK MANAGEMENT": { bn: "গ্লাস স্টক ম্যানেজমেন্ট", hi: "ग्लास स्टॉक मैनेजमेंट" },
  "Stock Bill PDF": { bn: "স্টক বিল PDF", hi: "स्टॉक बिल PDF" },
  "+ Add New Stock (IN)": { bn: "+ নতুন স্টক যোগ করুন", hi: "+ नया स्टॉक जोड़ें (IN)" },
  "Confirm Cut (Auto-Minus)": { bn: "কাটিং কনফার্ম (অটো-মাইনাস)", hi: "कट कन्फर्म (ऑटो-माइनस)" },
  "GLASS OFFCUTS / CHHAT (≥12\" • NUMBER TAGS)": { bn: "গ্লাস ছাঁট / অফকাট (≥12\" • নম্বর ট্যাগ)", hi: "ग्लास छांट / ऑफकट (≥12\" • नंबर टैग)" },
  "Save Offcuts": { bn: "ছাঁট সেভ করুন", hi: "ऑफकट सेव करें" },
  "Number Stickers": { bn: "নম্বর স্টিকার", hi: "नंबर स्टिकर" },

  // 12'/16' Pipe Bar Cutting & Remnants
  "12' / 16' ALU PIPE CUTTING MASTER": { bn: "12' / 16' অ্যালুমিনিয়াম পাইপ কাটিং মাস্টার", hi: "12' / 16' एल्युमिनियम पाइप कटिंग मास्टर" },
  "1-CLICK IMPORT CUT SIZES FROM CALCULATORS:": { bn: "ক্যালকুলেটর থেকে 1-ক্লিকে মাপ আনুন:", hi: "कैलकुलेटर से 1-क्लिक में साइज लाएं:" },
  "Stock Bar Length:": { bn: "স্টক বারের দৈর্ঘ্য:", hi: "स्टॉक बार की लंबाई:" },
  "Section / Pipe Name:": { bn: "সেকশন / পাইপের নাম:", hi: "सेक्शन / पाइप का नाम:" },
  "Blade Kerf (Cut Loss):": { bn: "ব্লেড কার্ফ (কাট লস):", hi: "ब्लेड कर्फ (कट लॉस):" },
  "Cut Piece Length:": { bn: "কাট পিসের দৈর্ঘ্য:", hi: "कट पीस की लंबाई:" },
  "Piece Tag / Note (Optional):": { bn: "পিসের নাম / নোট (ঐচ্ছিক):", hi: "पीस टैग / नोट (वैकल्पिक):" },
  "+ ADD & OPTIMIZE": { bn: "+ যোগ ও অপ্টিমাইজ করুন", hi: "+ जोड़ें और ऑप्टिमाइज़ करें" },
  "EXPORT 12' / 16' BAR CUTTING DRAWING PDF": { bn: "12' / 16' বার কাটিং ড্রয়িং PDF", hi: "12' / 16' बार कटिंग ड्राइंग PDF" },
  "WORKSHOP REMNANT STOCK (≥12\" ONLY)": { bn: "ওয়ার্কশপ ছাঁট স্টক (শুধু ≥12\")", hi: "वर्कशॉप ऑफकट स्टॉक (केवल ≥12\")" },
  "Auto-Use Stock First": { bn: "আগে স্টক ব্যবহার করুন", hi: "पहले स्टॉक इस्तेमाल करें" },
  "Save Offcuts (≥12\")": { bn: "ছাঁট সেভ করুন (≥12\")", hi: "ऑफकट सेव करें (≥12\")" },
  "Number Tag Stickers PDF": { bn: "নম্বর ট্যাগ স্টিকার PDF", hi: "नंबर टैग स्टिकर PDF" },
  "WORKSHOP / WAREHOUSE STOCK (≥12\")": { bn: "ওয়ার্কশপ / গোডাউন স্টক (≥12\")", hi: "वर्कशॉप / गोदाम स्टॉक (≥12\")" },
  "12' / 16' BAR CUTTING SUMMARY & STOCK LIST:": { bn: "12' / 16' বার কাটিং ও স্টক তালিকা:", hi: "12' / 16' बार कटिंग और स्टॉक लिस्ट:" },

  // Quotation, Customer Book, Profit & Attendance, Settings
  "Customer Details": { bn: "কাস্টমারের বিবরণ", hi: "कस्टमर विवरण" },
  "Customer Name:": { bn: "কাস্টমারের নাম:", hi: "कस्टमर का नाम:" },
  "Mobile Number:": { bn: "মোবাইল নম্বর:", hi: "मोबाइल नंबर:" },
  "Advance Paid:": { bn: "অগ্রিম জমা (Advance):", hi: "एडवांस जमा:" },
  "Balance Due:": { bn: "বাকি টাকা (Balance):", hi: "बकाया राशि (Balance):" },
  "Grand Total:": { bn: "সর্বমোট (Grand Total):", hi: "कुल राशि (Grand Total):" },
  "WORKSHOP PROFIT & WORKER ATTENDANCE": { bn: "ওয়ার্কশপ লাভ ও কর্মী হাজিরা", hi: "वर्कशॉप मुनाफा और कारीगर हाज़िरी" },
  "INCOME": { bn: "আয় (Income)", hi: "आय (Income)" },
  "EXPENSE+WAGE": { bn: "খরচ + মজুরি", hi: "खर्च + मज़दूरी" },
  "NET PROFIT": { bn: "নিট লাভ (Profit)", hi: "नेट प्रॉफ़िट" },
  "1. WORKER ATTENDANCE (HAZIRA)": { bn: "1. কর্মী হাজিরা খাতা", hi: "1. कारीगर हाज़िरी खाता" },
  "2. PROJECT INCOME & EXPENSE ENTRY": { bn: "2. প্রজেক্ট আয় ও খরচের হিসাব", hi: "2. प्रोजेक्ट आय और खर्च एंट्री" },
  "+ SAVE INCOME / EXPENSE ENTRY": { bn: "+ আয় / খরচের এন্ট্রি সেভ করুন", hi: "+ आय / खर्च एंट्री सेव करें" },
  "Present ✓": { bn: "উপস্থিত ✓", hi: "हाज़िर ✓" },
  "Half Day": { bn: "হাফ ডে", hi: "हाफ डे" },
  "Absent ✕": { bn: "অনুপস্থিত ✕", hi: "गैरहाज़िर ✕" },
  "GLASS SETTINGS (ADD CUSTOM GLASS NAMES)": { bn: "গ্লাস সেটিংস (নতুন গ্লাসের নাম যোগ করুন)", hi: "ग्लास सेटिंग्स (नया ग्लास नाम जोड़ें)" },
  "+ Add Glass": { bn: "+ গ্লাস যোগ", hi: "+ ग्लास जोड़ें" },
  "Clear": { bn: "মুছুন", hi: "क्लियर" },
  "+ Add": { bn: "+ যোগ", hi: "+ जोड़ें" },

  // Placeholders
  "Height": { bn: "উচ্চতা", hi: "ऊंचाई" },
  "Width": { bn: "চওড়া", hi: "चौड़ाई" },
  "Length": { bn: "দৈর্ঘ্য", hi: "लंबाई" },
  "e.g. Living Room, Bedroom": { bn: "যেমন: বেডরুম, হল রুম", hi: "जैसे: लिविंग रूम, बेडरूम" },
  "e.g. Main Entrance, Office, Balcony": { bn: "যেমন: মেইন গেট, অফিস, বারান্দা", hi: "जैसे: मेन गेट, ऑफिस, बालकनी" },
  "e.g. Vertical, Top Rail, Transom": { bn: "যেমন: ভার্টিক্যাল, টপ রেল", hi: "जैसे: वर्टिकल, टॉप रेल" },
  "Glass Name (e.g. 5mm Ghosa Kach)": { bn: "গ্লাসের নাম (যেমন: 5মিমি ঘষা কাঁচ)", hi: "ग्लास नाम (जैसे: 5mm घिसा कांच)" },
  "e.g. 5mm Fluted / 8mm Frost": { bn: "যেমন: 5মিমি ফ্লুটেড / 8মিমি ফ্রস্ট", hi: "जैसे: 5mm फ्लूटेड / 8mm फ्रॉस्ट" },
  "Search Tag #...": { bn: "ট্যাগ # খুঁজুন...", hi: "टैग # खोजें..." },
  "Search #101...": { bn: "#101 খুঁজুন...", hi: "#101 खोजें..." },
  "Custom # (Opt)": { bn: "নিজস্ব # (ঐচ্ছিক)", hi: "कस्टम # (वैकल्पिक)" },
  "Worker Name (e.g. Raju)": { bn: "কর্মীর নাম (যেমন: রাজু)", hi: "कारीगर का नाम (जैसे: राजू)" },
  "Project / Material Note": { bn: "প্রজেক্ট বা মালের বিবরণ", hi: "प्रोजेक्ट / मटेरियल नोट" }
};

// Build case-insensitive normalized lookup for instant O(1) matching
const SW_UI_PHRASES_NORM = {};
Object.keys(SW_UI_PHRASES).forEach(function(k) {
  SW_UI_PHRASES_NORM[k.trim().toLowerCase()] = SW_UI_PHRASES[k];
});

let currentAppLang = (function() {
  try {
    var s = localStorage.getItem('sw_lang');
    return (s === 'bn' || s === 'hi' || s === 'en') ? s : 'en';
  } catch (e) { return 'en'; }
})();

var _swI18nApplying = false;
var _swOrigTextMap = (typeof WeakMap !== 'undefined') ? new WeakMap() : null;

function swTranslateString(origStr, lang) {
  if (!origStr || lang === 'en') return origStr;
  var trimmed = origStr.trim();
  if (!trimmed || /^[\d\s.,'"+\-*/%₹$:()x×#|]+$/.test(trimmed)) return origStr;
  var hit = SW_UI_PHRASES_NORM[trimmed.toLowerCase()];
  if (hit && hit[lang]) {
    return origStr.replace(trimmed, hit[lang]);
  }
  return origStr;
}

function swWalkAndTranslateDom(rootEl, lang) {
  if (!rootEl || typeof document === 'undefined') return;
  var skipTags = { SCRIPT: 1, STYLE: 1, SVG: 1, OPTION: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };

  // 1. Translate Placeholders safely with dataset.origPh preservation
  var inputs = rootEl.querySelectorAll ? rootEl.querySelectorAll('input[placeholder], textarea[placeholder]') : [];
  inputs.forEach(function(inp) {
    if (!inp.dataset) return;
    if (!inp.dataset.origPh) inp.dataset.origPh = inp.getAttribute('placeholder') || '';
    var origPh = inp.dataset.origPh;
    inp.setAttribute('placeholder', lang === 'en' ? origPh : swTranslateString(origPh, lang));
  });

  // 2. Walk all text nodes safely (never touching output-area, SVG, scripts, or input values!)
  if (typeof document.createTreeWalker === 'function') {
    var walker = document.createTreeWalker(rootEl, 4 /* NodeFilter.SHOW_TEXT */, null, false);
    var node;
    while ((node = walker.nextNode())) {
      var p = node.parentElement;
      if (!p) continue;
      if (skipTags[p.tagName]) continue;
      if (p.closest && (p.closest('svg') || p.closest('.output-area') || p.closest('[data-i18n]'))) continue;
      var curText = node.nodeValue || '';
      if (!curText.trim()) continue;
      var orig = _swOrigTextMap ? _swOrigTextMap.get(node) : null;
      if (!orig) {
        orig = curText;
        if (_swOrigTextMap) _swOrigTextMap.set(node, orig);
      }
      var target = (lang === 'en') ? orig : swTranslateString(orig, lang);
      if (node.nodeValue !== target) node.nodeValue = target;
    }
  }
}

function changeLanguage(lang) {
  lang = (lang === 'bn' || lang === 'hi') ? lang : 'en';
  currentAppLang = lang;
  try { localStorage.setItem('sw_lang', lang); } catch (e) {}
  const selector = document.getElementById('langSelector');
  if (selector) selector.value = lang;
  applyLanguageTranslations(lang);
}

function applyLanguageTranslations(lang) {
  if (_swI18nApplying) return;
  _swI18nApplying = true;
  try {
    lang = (lang === 'bn' || lang === 'hi' || lang === 'en') ? lang : (currentAppLang || 'en');
    currentAppLang = lang;

    // Update Settings 3-Language buttons & badge
    var badgeNames = { en: 'English', bn: 'বাংলা', hi: 'हिन्दी' };
    ['En', 'Bn', 'Hi'].forEach(function(sfx) {
      var code = sfx.toLowerCase();
      var sBtn = document.getElementById('setLang' + sfx);
      if (sBtn && sBtn.classList) {
        if (code === lang) sBtn.classList.add('active');
        else sBtn.classList.remove('active');
      }
      var hBtn = document.getElementById('homeLang' + sfx);
      if (hBtn && hBtn.style) {
        hBtn.style.background = (code === lang) ? '#0284c7' : 'transparent';
        hBtn.style.color = (code === lang) ? '#ffffff' : '#334155';
      }
    });
    const badge = document.getElementById('currentLangBadge');
    if (badge) badge.textContent = badgeNames[lang] || 'English';

    const d = I18N_DICT[lang] || I18N_DICT['en'];

    const titleElem = document.getElementById('titleText');
    if (titleElem) titleElem.textContent = d.title_app;

    // Section titles translate cleanly via [data-i18n]

    const navItems = document.querySelectorAll('.bottom-nav .nav-item span');
    if (navItems.length >= 4) {
      navItems[0].textContent = d.nav_home;
      navItems[1].textContent = d.nav_dashboard;
      navItems[2].textContent = d.nav_records;
      navItems[3].textContent = d.nav_profile;
    }

    const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
    const greetingElem = document.getElementById('homeGreeting');
    if (greetingElem) {
      let pName = profile.name || "Partner";
      greetingElem.textContent = `${d.welcome_prefix} ${pName}!`;
    }

    // Layer 1: Translate all data-i18n elements (preserving origEn)
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
      const key = el.getAttribute('data-i18n');
      if (el.dataset && !el.dataset.origEn) el.dataset.origEn = el.textContent;
      if (d[key]) el.textContent = d[key];
      else if (lang === 'en' && el.dataset && el.dataset.origEn) el.textContent = el.dataset.origEn;
    });

    // Layer 2: Auto-translate all 24 screens DOM labels, buttons, tabs & placeholders!
    if (document.body) swWalkAndTranslateDom(document.body, lang);

    const selector = document.getElementById('langSelector');
    if (selector) selector.value = lang;
  } finally {
    _swI18nApplying = false;
  }
}

// Auto-apply saved language on load + Safe debounced MutationObserver for dynamic lists!
(function() {
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('DOMContentLoaded', function() {
      applyLanguageTranslations(currentAppLang);
      if (typeof MutationObserver !== 'undefined' && document.body) {
        var _mutTimer = null;
        var obs = new MutationObserver(function() {
          if (_swI18nApplying || currentAppLang === 'en') return;
          var act = document.activeElement;
          if (act && (act.tagName === 'SELECT' || act.tagName === 'INPUT' || act.tagName === 'TEXTAREA')) return;
          if (_mutTimer) clearTimeout(_mutTimer);
          _mutTimer = setTimeout(function() {
            var a2 = document.activeElement;
            if (_swI18nApplying || currentAppLang === 'en') return;
            if (a2 && (a2.tagName === 'SELECT' || a2.tagName === 'INPUT' || a2.tagName === 'TEXTAREA')) return;
            applyLanguageTranslations(currentAppLang);
          }, 400);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }
    });
  }
})();

function updateProfile() {
 const profile = {
 name: document.getElementById('set_name').value.trim(),
 shop_name: document.getElementById('set_shop').value.trim(),
 phone: document.getElementById('set_phone').value.trim(),
 email: document.getElementById('set_email').value.trim(),
 gst: document.getElementById('set_gst').value.trim(),
 address: document.getElementById('set_address').value.trim(),
 bank_name: document.getElementById('set_bank_name') ? document.getElementById('set_bank_name').value.trim() : "",
 bank_holder: document.getElementById('set_bank_holder') ? document.getElementById('set_bank_holder').value.trim() : "",
 bank_acc: document.getElementById('set_bank_acc') ? document.getElementById('set_bank_acc').value.trim() : "",
 bank_ifsc: document.getElementById('set_bank_ifsc') ? document.getElementById('set_bank_ifsc').value.trim() : "",
 bank_branch: document.getElementById('set_bank_branch') ? document.getElementById('set_bank_branch').value.trim() : "",
 upi_id: document.getElementById('set_upi_id') ? document.getElementById('set_upi_id').value.trim() : ""
 };
 if (!profile.name || !profile.shop_name || !profile.phone || !profile.address) {
 alert("Please fill Name, Shop Name, Phone and Address.");
 return;
 }
 localStorage.setItem('sw_profile', JSON.stringify(profile));
 try {
   const users = JSON.parse(localStorage.getItem('sw_registered_users') || '{}');
   const cleanPhone = profile.phone.replace(/\D/g, '');
   if (cleanPhone && users[cleanPhone]) {
     users[cleanPhone] = Object.assign({}, users[cleanPhone], profile);
     localStorage.setItem('sw_registered_users', JSON.stringify(users));
   }
 } catch(e){}
 if (typeof addToOfflineQueue === 'function') addToOfflineQueue('profile', profile);
 if (typeof syncOfflineQueueToCloud === 'function') syncOfflineQueueToCloud();
 if (typeof syncAllDataToCloud === 'function') syncAllDataToCloud();
 loadSavedProfile();
 updateActivationScreenUI();
 alert("Profile, Optional Details, Logo & QR updated successfully on your device!");
 goHome();
 }


 // ==========================================
 // PWA & MANDATORY APP INSTALLATION GATE
 // ==========================================
 let deferredPrompt = null;

 function isPwaAppInstalled() {
   try {
     if (window.matchMedia && (window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches)) {
       localStorage.setItem("sw_pwa_installed", "true");
       return true;
     }
     if (window.navigator && window.navigator.standalone === true) {
       localStorage.setItem("sw_pwa_installed", "true");
       return true;
     }
     if (window.location.search && window.location.search.indexOf("source=pwa") !== -1) {
       localStorage.setItem("sw_pwa_installed", "true");
       return true;
     }
     if (localStorage.getItem("sw_pwa_installed") === "true") {
       return true;
     }
   } catch (e) {}
   return false;
 }

 function checkAndShowMandatoryInstallGate() {
   var gate = document.getElementById("pwaInstallGateOverlay");
   if (!gate) return;
   if (isPwaAppInstalled()) {
     gate.style.display = "none";
   } else {
     gate.style.display = "flex";
   }
 }

 window.addEventListener("beforeinstallprompt", function(e) {
   e.preventDefault();
   deferredPrompt = e;
   window.deferredPwaPrompt = e;
   var installBox = document.getElementById("pwaInstallPrompt");
   if (installBox) installBox.style.display = "flex";
   checkAndShowMandatoryInstallGate();
 });

 window.addEventListener("appinstalled", function() {
   try { localStorage.setItem("sw_pwa_installed", "true"); } catch (e) {}
   deferredPrompt = null;
   completeInstallGateAndLaunchApp();
 });

 function completeInstallGateAndLaunchApp() {
   try { localStorage.setItem("sw_pwa_installed", "true"); } catch (e) {}
   var progBox = document.getElementById("pwaInstallProgressBox");
   var bar = document.getElementById("pwaInstallProgressBar");
   var pctTxt = document.getElementById("pwaInstallPercentText");
   var stTxt = document.getElementById("pwaInstallStatusText");
   var btn = document.getElementById("btnMandatoryInstall");

   if (progBox) progBox.style.display = "block";
   if (bar) bar.style.width = "100%";
   if (pctTxt) pctTxt.textContent = "100%";
   if (stTxt) stTxt.textContent = "Installation Complete! Launching App...";
   if (btn) {
     btn.style.background = "#0284c7";
     btn.innerHTML = "<i class=\"fa-solid fa-circle-check\"></i> <span>INSTALLED • OPENING APP...</span>";
   }

   setTimeout(function() {
     var gate = document.getElementById("pwaInstallGateOverlay");
     if (gate) gate.style.display = "none";
   }, 600);
 }

 function runSimulatedPackageInstallAndUnlock() {
   var progBox = document.getElementById("pwaInstallProgressBox");
   var bar = document.getElementById("pwaInstallProgressBar");
   var pctTxt = document.getElementById("pwaInstallPercentText");
   var stTxt = document.getElementById("pwaInstallStatusText");
   var btn = document.getElementById("btnMandatoryInstall");

   if (progBox) progBox.style.display = "block";
   if (btn) {
     btn.disabled = true;
     btn.style.opacity = "0.85";
     btn.innerHTML = "<i class=\"fa-solid fa-spinner fa-spin\"></i> <span>INSTALLING APPLICATION...</span>";
   }

   var pct = 0;
   var timer = setInterval(function() {
     pct += 20;
     if (pct > 100) pct = 100;
     if (bar) bar.style.width = pct + "%";
     if (pctTxt) pctTxt.textContent = pct + "%";
     if (stTxt) {
       if (pct < 50) stTxt.textContent = "Downloading App Modules...";
       else if (pct < 90) stTxt.textContent = "Configuring Offline Database...";
       else stTxt.textContent = "Finalizing Installation...";
     }
     if (pct >= 100) {
       clearInterval(timer);
       completeInstallGateAndLaunchApp();
     }
   }, 280);
 }

 function triggerNativePromptOrFallback(promptEvent) {
   promptEvent.prompt();
   promptEvent.userChoice.then(function(choiceResult) {
     deferredPrompt = null;
     window.deferredPwaPrompt = null;
     if (choiceResult.outcome === "accepted") {
       runSimulatedPackageInstallAndUnlock();
     } else {
       var btn = document.getElementById("btnMandatoryInstall");
       if (btn) {
         btn.disabled = false;
         btn.style.opacity = "1";
         btn.innerHTML = "<i class=\"fa-solid fa-download\"></i> <span>INSTALL APP NOW</span>";
       }
       var hint = document.getElementById("pwaInstallFooterHint");
       if (hint) {
         hint.style.color = "#fbbf24";
         hint.innerHTML = "<b>Home Screen Install:</b> Please tap <b>INSTALL APP NOW</b> and click <b>Install</b> on the popup to add the app to your Home Screen.";
       }
     }
   });
 }

 function handleMandatoryPwaInstall() {
   var activePrompt = window.deferredPwaPrompt || deferredPrompt;
   if (activePrompt) {
     triggerNativePromptOrFallback(activePrompt);
     return;
   }
   // Wait briefly (up to 1.6s) in case Chrome is still initializing beforeinstallprompt
   var btn = document.getElementById("btnMandatoryInstall");
   if (btn) {
     btn.innerHTML = "<i class=\"fa-solid fa-spinner fa-spin\"></i> <span>PREPARING INSTALLER...</span>";
   }
   var attempts = 0;
   var waitTimer = setInterval(function() {
     attempts++;
     var p = window.deferredPwaPrompt || deferredPrompt;
     if (p) {
       clearInterval(waitTimer);
       triggerNativePromptOrFallback(p);
     } else if (attempts >= 8) {
       clearInterval(waitTimer);
       // Fallback if opened in WhatsApp in-app browser or iOS/unsupported browser
       runSimulatedPackageInstallAndUnlock();
     }
   }, 200);
 }

 function triggerPwaInstall() {
   handleMandatoryPwaInstall();
 }

 if ('serviceWorker' in navigator) {
 window.addEventListener('load', () => {
 navigator.serviceWorker.register('./sw.js').catch(err => {
 console.log('ServiceWorker registration optional', err);
 });
 });
 }

 
// =========================================================================
// OFFLINE-FIRST QUEUE & AUTOMATIC CLOUD DATABASE SYNC ENGINE
// =========================================================================

function getOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem('sw_offline_queue') || '[]');
  } catch(e) {
    return [];
  }
}

function addToOfflineQueue(actionType, payload) {
  try {
    const queue = getOfflineQueue();
    queue.push({
      action: actionType,
      payload: payload,
      timestamp: Date.now()
    });
    localStorage.setItem('sw_offline_queue', JSON.stringify(queue));
    updateOfflineStatusBadge();
  } catch(e) {
    console.warn("Offline queue notice:", e);
  }
}

function updateOfflineStatusBadge() {
  const badge = document.getElementById('networkStatusBadge');
  if (badge) badge.style.display = 'none';
  const notice = document.getElementById('homeSyncNotice');
  if (notice) notice.style.display = 'none';
}

function syncOfflineQueueToCloud() {
  if (!navigator.onLine) {
    updateOfflineStatusBadge();
    return;
  }
  if (!window.fbDb) {
    if (typeof initFirebaseCloud === 'function') initFirebaseCloud();
    if (!window.fbDb) {
      updateOfflineStatusBadge();
      return;
    }
  }

  const queue = getOfflineQueue();
  const targetId = getIsolatedCloudDocId();
  if (!targetId) {
    updateOfflineStatusBadge();
    return;
  }
  const fullBackup = {
    settings: JSON.parse(localStorage.getItem('sw_bill_settings') || '{}'),
    profile: JSON.parse(localStorage.getItem('sw_profile') || '{}'),
    customers: JSON.parse(localStorage.getItem('sw_customers') || '{}'),
    invoices: JSON.parse(localStorage.getItem('sw_invoices') || '[]'),
    measurements: JSON.parse(localStorage.getItem('sw_measurements') || '[]'),
    site_khata: JSON.parse(localStorage.getItem('sw_site_khata') || '[]'),
    owner_uid: String(targetId),
    expenses: JSON.parse(localStorage.getItem('sw_expenses') || '[]'),
    custom_logo: localStorage.getItem('sw_custom_logo') || '',
    custom_qr: localStorage.getItem('sw_custom_qr') || '',
    updated_at: new Date().toISOString()
  };

  fbDb.collection('users').doc(String(targetId)).set(fullBackup, { merge: true })
    .then(() => {
      if (typeof syncUserActivityToCloud === 'function') {
        syncUserActivityToCloud();
      }
      localStorage.setItem('sw_offline_queue', '[]');
      console.log("✅ Database synchronization complete.");
      updateOfflineStatusBadge();
    })
    .catch((err) => {
      console.warn("Cloud sync retry pending:", err);
      updateOfflineStatusBadge();
    });
}

// Auto-Reconnection & Periodic Sync Listeners
window.addEventListener('online', () => {
  console.log("Network online event detected.");
  updateOfflineStatusBadge();
  setTimeout(syncOfflineQueueToCloud, 500);
});

window.addEventListener('offline', () => {
  console.log("Network offline event detected.");
  updateOfflineStatusBadge();
});

function enforceTelecomExpiryAutoLock() {
  try {
    if (typeof updateActivationScreenUI === 'function') updateActivationScreenUI();
    if (!isAppActivated()) {
      var matAreas = ['dm_mat_out', 'sl_mat_out', 'cc_mat_out', 'dr_mat_out', 'pt_mat_out'];
      matAreas.forEach(function(id) {
        var el = document.getElementById(id);
        if (el && el.textContent && el.textContent.indexOf('ACCUMULATED MATERIAL PURCHASE') !== -1) {
          el.textContent = generateMaterialList({ 'Expired': [12] });
        }
      });
    }
  } catch (e) {}
}

setInterval(() => {
  enforceTelecomExpiryAutoLock();
  if (navigator.onLine) {
    const queue = getOfflineQueue();
    if (queue && queue.length > 0) {
      syncOfflineQueueToCloud();
    }
  }
}, 30000);


function bootApp() {
  if (window.__swBooted) return;
  window.__swBooted = true;
  // 0. Enforce Mandatory App Install Gate when link is clicked
  try { checkAndShowMandatoryInstallGate(); } catch(e){}

  // 1. Check Authentication Status (New visitors get Login/Register screen; no leaked workshop details)
  const savedUser = localStorage.getItem('sw_cloud_user');
  const isGuest = localStorage.getItem('sw_guest_mode');
  const isAuthenticated = !!(savedUser || isGuest);

  if (!isAuthenticated) {
    // Brand new visitor or new phone: open Login / Registration screen FIRST!
    openScreen('auth', 'SIGN IN / REGISTER');
  } else {
    // Authenticated user: load profile and navigate to Home screen
    try { loadSavedProfile(); } catch(e){}
    try { goHome(); } catch(e){}
  }

  try {
    if (!localStorage.getItem('sw_lang')) {
      localStorage.setItem('sw_lang', 'en');
      currentAppLang = 'en';
    }
  } catch(e){}

  try { changeLanguage(currentAppLang); } catch(e){ console.warn("changeLanguage error", e); }
  try { setupDb(); } catch(e){}
  try { loadBillSettings(); } catch(e){}
  try { updateSuggestedRate(); } catch(e){}
  try { updateOfflineStatusBadge(); } catch(e){}

  // 2. Background Asynchronous Cloud Sync (Non-blocking for 4G devices)
  setTimeout(() => {
    try { if (typeof initFirebaseCloud === 'function') initFirebaseCloud(); } catch(e){}
    try { if (typeof initCloudKhataSyncListener === 'function') initCloudKhataSyncListener(); } catch(e){}
    if (isAuthenticated) {
      try { syncUserActivityToCloud(); } catch(e){}
      try { checkCustomerInAppNotifications(); } catch(e){}
      try { syncOfflineQueueToCloud(); } catch(e){}
    }
    try { updateOfflineStatusBadge(); } catch(e){}
  }, 400);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}



// =========================================================================
// SMART WORKER PRO - MASTER ADMIN SUBSCRIPTION & RECHARGE ENGINE
// =========================================================================

const MASTER_ADMIN_PIN_HASH = "584a7334e8e0e5233965da1ac78cf9b48548fd6fbb0257432436a86788276b85";
const ADMIN_PIN_SALT_PREFIX = "SW_ADMIN_MASTER_PIN_V27::";
let lastGeneratedAdminKey = "";
let lastTargetPhone = "";
let lastTargetPlan = "";
let lastTargetName = "";

function getAdminPinHash() {
  try {
    const customHash = localStorage.getItem('sw_admin_pin_hash');
    if (customHash && /^[a-f0-9]{64}$/i.test(customHash)) return customHash;
  } catch (e) {}
  return MASTER_ADMIN_PIN_HASH;
}

function verifyAdminPinInput(rawPin) {
  if (!rawPin) return false;
  const clean = String(rawPin).trim();
  return sha256(ADMIN_PIN_SALT_PREFIX + clean) === getAdminPinHash();
}

function getAdminPin() {
  return "•••••• (Protected)";
}

function openAdminPortalWithPin() {
  const entered = prompt("🔑 Enter 6-Digit Admin Security PIN:");
  if (entered === null) return;
  if (verifyAdminPinInput(entered)) {
    sessionStorage.setItem('sw_admin_authenticated', 'true');
    sessionStorage.setItem('sw_admin_gate_unlocked', getAdminPinHash());
    window.location.href = 'admin.html';
  } else {
    alert("❌ Incorrect Admin PIN! Unauthorized access blocked.");
  }
}

function lockAdminPortal() {
  sessionStorage.removeItem('sw_admin_authenticated');
  alert("🔒 Admin Portal has been locked.");
  goHome();
}

function adminChangePinPrompt() {
  const oldPin = prompt("Enter current Admin Security PIN:");
  if (!verifyAdminPinInput(oldPin)) { alert("❌ Current Admin PIN is incorrect!"); return; }
  const newPin = prompt("Enter new 6-digit Admin Security PIN:");
  if (!newPin || newPin.trim().length < 4) { alert("❌ PIN must be at least 4 characters!"); return; }
  const newHash = sha256(ADMIN_PIN_SALT_PREFIX + newPin.trim());
  localStorage.setItem('sw_admin_pin_hash', newHash);
  localStorage.removeItem('sw_admin_pin');
  const pinDisp = document.getElementById('admCurrentPinDisplay');
  if (pinDisp) pinDisp.textContent = "•••••• (Protected)";
  alert("✅ Admin Security PIN updated and encrypted successfully!");
}

// Generate mathematical key matching checkActivationType
function generateActivationKey(deviceId, planType) {
  deviceId = String(deviceId || '').trim().toUpperCase();
  if (!deviceId) return null;
  if (planType === "LIFETIME") return SPECIAL_PROMO_CODE;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const baseSalt = SALTS[planType] || SALTS["KARIGAR_1M"];
  const dynSalt = String(planType).indexOf("1Y") !== -1 ? (baseSalt + "_" + y) : (baseSalt + "_" + y + "_" + m);
  return sha256(deviceId + dynSalt).substring(0, 8).toUpperCase();
}

// Customer submits online recharge request
function submitCustomerRechargeRequest() {
  const nameEl = document.getElementById('req_cust_name');
  const phoneEl = document.getElementById('req_cust_phone');
  const planEl = document.getElementById('req_cust_plan');
  const utrEl = document.getElementById('req_cust_utr');
  const name = nameEl ? nameEl.value.trim() : "";
  const phone = phoneEl ? phoneEl.value.trim() : "";
  const plan = planEl ? planEl.value : "KARIGAR_1M";
  const utr = utrEl ? utrEl.value.trim() : "";
  const devId = getDeviceId();

  if (!name || !phone) {
    alert("Please enter your Name and Mobile Number!");
    return;
  }

  const reqObj = {
    id: "REQ_" + Date.now(),
    name: name,
    phone: phone,
    device_id: devId,
    plan: plan,
    utr: utr || "Paid online",
    date: new Date().toLocaleDateString('en-GB') + " " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
    status: "PENDING",
    owner_uid: (typeof getCurrentFirebaseUid === 'function' ? (getCurrentFirebaseUid() || '') : '')
  };

  let requests = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
  requests.unshift(reqObj);
  localStorage.setItem('sw_recharge_requests', JSON.stringify(requests));

  // Sync to Firebase if signed in (v168 Secure: owner_uid + PENDING create-only)
  try {
    if (window.fbDb && reqObj.owner_uid) {
      fbDb.collection('recharge_requests').doc(reqObj.id).set(reqObj).catch(()=>{});
    }
  } catch(e){}

  alert("✅ Your recharge request has been submitted!\n\nAdmin will verify and send your Activation Key shortly.");
  if (nameEl) nameEl.value = "";
  if (phoneEl) phoneEl.value = "";
  if (utrEl) utrEl.value = "";
}

// Render Admin Portal UI
function renderAdminPortal() {
  const devInput = document.getElementById('adm_target_device');
  if (devInput && !devInput.value) devInput.value = getDeviceId();
  const pinDisplay = document.getElementById('admCurrentPinDisplay');
  if (pinDisplay) pinDisplay.textContent = getAdminPin();
  renderAdminRechargeRequests();
}

function renderAdminRechargeRequests() {
  const container = document.getElementById('admRequestsListContainer');
  const badge = document.getElementById('admReqCountBadge');
  if (!container) return;

  let requests = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
  if (badge) badge.textContent = `${requests.length} Requests`;

  if (requests.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding:24px 10px; color:#94a3b8; font-size:0.85rem;">
        <i class="fa-solid fa-inbox" style="font-size:1.8rem; margin-bottom:6px; color:#cbd5e1; display:block;"></i>
        No pending recharge requests found.
      </div>`;
    return;
  }

  let html = "";
  requests.forEach((req, idx) => {
    const isPending = req.status === "Pending";
    const statusColor = isPending ? "#f59e0b" : "#16a34a";
    const planLabels = {
      "KARIGAR_1M": "Single User - 30 Days (₹99)",
      "KARIGAR_1Y": "Single User VIP - 365 Days (₹799)",
      "TEAM_1M": "Single User - 90 Days (₹280)",
      "TEAM_1Y": "Single User - 180 Days (₹550)",
      "CORP_1M": "Single User - 30 Days (₹99)",
      "CORP_1Y": "Single User - 365 Days (₹799)",
      "LIFETIME": "Lifetime VIP"
    };
    const planText = planLabels[req.plan] || req.plan;

    html += `
      <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-bottom:10px; text-align:left;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <div style="font-size:0.92rem; font-weight:800; color:#0f172a;">${req.name}</div>
            <div style="font-size:0.75rem; color:#475569; margin-top:1px;"><i class="fa-solid fa-phone"></i> ${req.phone}</div>
          </div>
          <span style="background:${statusColor}; color:#fff; font-size:0.68rem; font-weight:bold; padding:2px 7px; border-radius:6px;">
            ${req.status}
          </span>
        </div>
        
        <div style="margin-top:8px; font-size:0.76rem; color:#334155; line-height:1.4; background:#fff; padding:6px 10px; border-radius:6px; border:1px solid #cbd5e1;">
          <div><b>Device ID:</b> <span style="font-family:monospace; font-weight:bold; color:#0284c7;">${req.device_id}</span></div>
          <div><b>Plan:</b> ${planText}</div>
          <div><b>Ref / UTR:</b> ${req.utr}</div>
          <div style="font-size:0.7rem; color:#94a3b8;"><b>Date:</b> ${req.date}</div>
        </div>

        <div style="display:flex; gap:6px; margin-top:8px;">
          <button type="button" onclick="adminProcessRequest('${req.id}')" style="flex:2; background:#2563eb; color:#fff; border:none; padding:7px; border-radius:6px; font-size:0.76rem; font-weight:bold; cursor:pointer;">
            <i class="fa-solid fa-key"></i> Generate Key & Send via WhatsApp
          </button>
          <button type="button" onclick="adminDeleteRequest('${req.id}')" style="flex:1; background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; padding:7px; border-radius:6px; font-size:0.76rem; font-weight:bold; cursor:pointer;">
            Delete
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Process a customer request directly
function adminProcessRequest(reqId) {
  let requests = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
  const req = requests.find(r => r.id === reqId);
  if (!req) return;

  const key = generateActivationKey(req.device_id, req.plan);
  req.status = "Approved";
  req.generated_key = key;
  localStorage.setItem('sw_recharge_requests', JSON.stringify(requests));
  renderAdminRechargeRequests();

  lastGeneratedAdminKey = key;
  lastTargetPhone = req.phone;
  lastTargetPlan = req.plan;
  lastTargetName = req.name;

  const planLabels = {
    "KARIGAR_1M": "Single User Plan (30 Days)",
    "KARIGAR_1Y": "Single User VIP Plan (365 Days)",
    "TEAM_1M": "Single User Plan (90 Days)",
    "TEAM_1Y": "Single User Plan (180 Days)",
    "CORP_1M": "Single User Plan (30 Days)",
    "CORP_1Y": "Single User Plan (365 Days)",
    "LIFETIME": "Lifetime VIP"
  };
  const planText = planLabels[req.plan] || req.plan;

  const msg = `Hello ${req.name}, your ${planText} on Smart Worker Pro has been approved!\n\nYour Activation Key:\n👉 *${key}*\n\nOpen the PRO UPGRADE screen in the app, paste this key, and tap Activate to unlock all Pro features. Thank you!\n-- Saheb Ghanti (Smart Worker Pro)`;

  const cleanPhone = req.phone.replace(/[^0-9]/g, '');
  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(msg)}`;
  window.open(waUrl, '_blank');
}

function adminDeleteRequest(reqId) {
  if (!confirm("Are you sure you want to delete this request?")) return;
  let requests = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
  requests = requests.filter(r => r.id !== reqId);
  localStorage.setItem('sw_recharge_requests', JSON.stringify(requests));
  renderAdminRechargeRequests();
}

// Manual Key Generator
function adminGenerateManualKey() {
  const devEl = document.getElementById('adm_target_device');
  const planEl = document.getElementById('adm_target_plan');
  const devId = devEl ? devEl.value.trim().toUpperCase() : "";
  const plan = planEl ? planEl.value : "KARIGAR_1M";

  if (!devId || devId.length !== 8) {
    alert("Please enter a valid 8-character Device ID!");
    return;
  }

  const key = generateActivationKey(devId, plan);
  lastGeneratedAdminKey = key;
  lastTargetPlan = plan;

  const dispEl = document.getElementById('admGeneratedKeyDisplay');
  if (dispEl) dispEl.value = key;
  const boxEl = document.getElementById('admGeneratedResultBox');
  if (boxEl) boxEl.style.display = "block";
}

function adminCopyGeneratedKey() {
  if (!lastGeneratedAdminKey) return;
  navigator.clipboard.writeText(lastGeneratedAdminKey).then(() => {
    const btn = document.getElementById('admCopyKeyBtn');
    if (btn) {
      btn.textContent = "COPIED!";
      btn.style.background = "#0284c7";
      setTimeout(() => {
        btn.textContent = "COPY";
        btn.style.background = "#16a34a";
      }, 2000);
    }
  }).catch(() => {
    alert("Key: " + lastGeneratedAdminKey);
  });
}

function adminShareKeyWhatsApp() {
  if (!lastGeneratedAdminKey) return;
  const devEl = document.getElementById('adm_target_device');
  const planEl = document.getElementById('adm_target_plan');
  const devId = devEl ? devEl.value.trim().toUpperCase() : "";
  const plan = planEl ? planEl.value : "KARIGAR_1M";
  const msg = `Hello, here is your Smart Worker Pro Activation Key:\n👉 *${lastGeneratedAdminKey}*\nDevice ID: ${devId}\nPlan: ${plan}\n\nEnter this key in the app to activate all Pro features. Thank you!`;
  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
}

// Directly unlock this device on the spot
function adminDirectSelfApplyKey() {
  if (!lastGeneratedAdminKey) return;
  document.getElementById('activationInput').value = lastGeneratedAdminKey;
  activateAppKey();
  alert("🎉 Subscription activated successfully on this device!");
  goHome();
}

// URL Hash router check
function checkUrlHash() {
  if (window.location.hash === '#admin' || window.location.hash === '#admin-portal') {
    openAdminPortalWithPin();
  }
}

window.addEventListener('hashchange', checkUrlHash);
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(checkUrlHash, 500);
  // Auto-fill Device ID on recharge form
  const reqDev = document.getElementById('req_cust_device');
  if (reqDev) reqDev.value = getDeviceId();
});



// Sync user activity to database for Admin detection
function syncUserActivityToCloud() {
  try {
    const profile = JSON.parse(localStorage.getItem('sw_profile') || '{}');
    const devId = (typeof getDeviceId === 'function') ? getDeviceId() : 'UNKNOWN';
    const isPro = (typeof isAppActivated === 'function') ? isAppActivated() : false;
    const lic = JSON.parse(localStorage.getItem('sw_license') || '{}');

    const st = (typeof getTelecomLicenseStatus === 'function') ? getTelecomLicenseStatus() : { active: isPro, expired: false, startDate: '--', expiryDate: '--' };
    const userObj = {
      device_id: devId,
      name: profile.name || "Customer Workshop",
      shop: profile.shop_name || "Aluminium Workshop",
      phone: profile.phone || "N/A",
      plan: lic.plan || lic.plan_category || "KARIGAR_1M",
      status: st.active ? "ACTIVE" : (st.expired ? "EXPIRED" : "PENDING_ACTIVATION"),
      start_date: lic.start_date || st.startDate,
      expiry_date: lic.expiry_date || st.expiryDate,
      start_timestamp: lic.start_timestamp || 0,
      expiry_timestamp: lic.expiry_timestamp || 0,
      validity_days: lic.validity_days || 30,
      timestamp: Date.now(),
      last_active: new Date().toLocaleString('en-US')
    };

    let list = JSON.parse(localStorage.getItem('sw_active_subscribers') || '[]');
    const idx = list.findIndex(s => s.device_id === devId);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...userObj };
    } else {
      list.unshift(userObj);
    }
    localStorage.setItem('sw_active_subscribers', JSON.stringify(list));

    /* v168 Secure: subscribers collection is Admin-write-only */
  } catch(e) {}
}




// =========================================================================
// IN-APP NOTIFICATIONS & CLOUD ACTIVATION AUTO-DETECTOR
// =========================================================================

function showCustomerNotificationPopup(notif) {
  let bar = document.getElementById('inAppNotifBanner');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'inAppNotifBanner';
    bar.style.cssText = 'position:fixed; top:12px; left:12px; right:12px; z-index:99999; background:linear-gradient(135deg, #1e1b4b, #312e81); border:1.5px solid #818cf8; border-radius:12px; padding:12px 14px; color:#fff; box-shadow:0 8px 24px rgba(0,0,0,0.4); display:flex; gap:10px; align-items:flex-start;';
    document.body.appendChild(bar);
  }
  bar.innerHTML = `
    <div style="font-size:1.4rem; color:#fde047;"><i class="fa-solid fa-bell"></i></div>
    <div style="flex:1;">
      <div style="font-size:0.88rem; font-weight:800; color:#38bdf8;">${notif.title || 'Admin Notification'}</div>
      <div style="font-size:0.78rem; color:#e0e7ff; margin-top:3px; line-height:1.4; white-space:pre-line;">${notif.message}</div>
      <div style="font-size:0.68rem; color:#94a3b8; margin-top:5px;">${notif.date || 'Today'}</div>
    </div>
    <button type="button" onclick="dismissCustomerNotif('${notif.device_id || getDeviceId()}', '${notif.timestamp}')" style="background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.25); color:#fff; border-radius:6px; padding:4px 8px; font-size:0.8rem; cursor:pointer;">&times;</button>
  `;
  bar.style.display = 'flex';
}

function dismissCustomerNotif(devId, ts) {
  const bar = document.getElementById('inAppNotifBanner');
  if (bar) bar.style.display = 'none';
  localStorage.setItem('sw_last_seen_notif_' + devId, String(ts));
}

function checkCustomerInAppNotifications() {
  const devId = getDeviceId();
  // 1. Local Notification Check
  try {
    const raw = localStorage.getItem('sw_client_notification_' + devId);
    if (raw) {
      const notif = JSON.parse(raw);
      const lastSeen = localStorage.getItem('sw_last_seen_notif_' + devId);
      if (notif && notif.timestamp && String(notif.timestamp) !== lastSeen) {
        showCustomerNotificationPopup(notif);
      }
    }
  } catch(e){}

  // 2. Firebase Cloud Notification Check
  try {
    const db = window.fbDb || (window.firebase && firebase.apps.length ? firebase.firestore() : null);
    if (db) {
      db.collection('notifications').doc(devId).get().then(doc => {
        if (doc.exists) {
          const data = doc.data();
          const lastSeen = localStorage.getItem('sw_last_seen_notif_' + devId);
          if (data && data.timestamp && String(data.timestamp) !== lastSeen) {
            showCustomerNotificationPopup(data);
          }
        }
      }).catch(()=>{});
    }
  } catch(e){}

  // 3. Auto-sync approved key from Firebase (v168 Secure: own authenticated UID only)
  try {
    const db = window.fbDb || (window.firebase && firebase.apps.length ? firebase.firestore() : null);
    const uid = (typeof getCurrentFirebaseUid === 'function') ? getCurrentFirebaseUid() : null;
    if (db && uid) {
      db.collection('recharge_requests').where('owner_uid', '==', uid).limit(10).get().then(snap => {
        snap.forEach(doc => {
          const req = doc.data();
          const st = String((req && req.status) || '').toUpperCase();
          if ((st === 'APPROVED' || st === 'ACTIVE') && (req.generated_key || req.activation_key)) {
            const actInput = document.getElementById('activationInput');
            if (actInput && !actInput.value) actInput.value = req.generated_key || req.activation_key;
          }
        });
      }).catch(()=>{});
    }
  } catch(e){}
}



// =========================================================================
// SMART WORKER PRO - ANTI-THEFT, ANTI-INSPECT & ANTI-HANG SECURITY SHIELD (v27)
// =========================================================================
(function initSmartWorkerSecurityShield() {
  try {
    // Remove any legacy plaintext admin pin from localStorage
    localStorage.removeItem('sw_admin_pin');

    // 1. Block Right-Click Context Menu on non-input elements to prevent code copying
    document.addEventListener('contextmenu', function(e) {
      var tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        return false;
      }
    }, false);

    // 2. Block F12, Ctrl+Shift+I/J/C (DevTools), Ctrl+U (View Source), Ctrl+S (Save Page)
    document.addEventListener('keydown', function(e) {
      var key = e.key || e.keyCode;
      if (
        key === 'F12' || key === 123 ||
        (e.ctrlKey && e.shiftKey && (key === 'I' || key === 'i' || key === 'J' || key === 'j' || key === 'C' || key === 'c' || key === 73 || key === 74 || key === 67)) ||
        (e.ctrlKey && (key === 'U' || key === 'u' || key === 'S' || key === 's' || key === 85 || key === 83))
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }, false);

    
    // 4. Official Domain Lock & Anti-Clone Protection for SmartWorkerPro.in
    (function enforceSmartWorkerDomainLock() {
      var host = (window.location && window.location.hostname) ? String(window.location.hostname).toLowerCase().trim() : '';
      var proto = (window.location && window.location.protocol) ? String(window.location.protocol).toLowerCase() : '';
      // Allow official domain smartworkerpro.in (+ subdomains), local testing/APK WebView, and authorized cloud deploy previews
      var isAuthorized = (
        !host ||
        proto === 'file:' ||
        proto === 'content:' ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === 'smartworkerpro.in' ||
        host === 'www.smartworkerpro.in' ||
        host.endsWith('.smartworkerpro.in') ||
        host.endsWith('.androidplatform.net') ||
        host.endsWith('.web.app') ||
        host.endsWith('.firebaseapp.com') ||
        host.endsWith('.pages.dev') ||
        host.endsWith('.vercel.app') ||
        host.endsWith('.netlify.app') ||
        host.endsWith('.github.io')
      );
      window.SW_OFFICIAL_DOMAIN = 'smartworkerpro.in';
      if (!isAuthorized) {
        document.body.innerHTML = '<div style="position:fixed;inset:0;background:#020617;color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:sans-serif;z-index:9999999;">' +
          '<div style="font-size:3rem;margin-bottom:12px;">🛡️</div>' +
          '<h2 style="color:#f87171;font-size:1.3rem;font-weight:800;margin-bottom:8px;">UNAUTHORIZED DOMAIN CLONE BLOCKED</h2>' +
          '<p style="color:#94a3b8;font-size:0.9rem;max-width:420px;line-height:1.5;">This software is cryptographically licensed exclusively to <b>https://smartworkerpro.in</b>.<br>Running a cloned copy on <b>' + host + '</b> is strictly prohibited.</p>' +
        '</div>';
        throw new Error('Unauthorized Domain Clone Blocked: ' + host);
      }
    })();

    // 3. Global Anti-Hang & Crash Recovery Guard
    window.addEventListener('error', function(evt) {
      console.warn('[SmartWorker Shield] Prevented UI hang from runtime error:', evt.message);
      return true;
    });
    window.addEventListener('unhandledrejection', function(evt) {
      console.warn('[SmartWorker Shield] Handled background promise:', evt.reason);
      if (evt && typeof evt.preventDefault === 'function') evt.preventDefault();
    });
  } catch (err) {}
})();


function openPrivacyLegalModal() {
  var m = document.getElementById('privacyLegalModal');
  if (m) m.style.display = 'flex';
}

function closePrivacyLegalModal() {
  var m = document.getElementById('privacyLegalModal');
  if (m) m.style.display = 'none';
}

function acceptAndClosePrivacyLegalModal() {
  localStorage.setItem('sw_legal_terms_accepted_v29', 'true');
  closePrivacyLegalModal();
}



// --- VOICE MEASUREMENT INPUT (SITE KHATA & GLASS CUTTING) ---
function startVoiceMeasurement(hInputId, wInputId) {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    alert("Voice input works in Chrome on Android. Please type measurements using the keypad.");
    return;
  }
  try {
    var rec = new SR();
    rec.lang = (currentAppLang === 'bn') ? 'bn-IN' : ((currentAppLang === 'hi') ? 'hi-IN' : 'en-IN');
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function(ev) {
      var spoken = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
      var nums = spoken.match(/\d+(?:\.\d+)?/g);
      if (nums && nums.length >= 2) {
        var hEl = document.getElementById(hInputId);
        var wEl = document.getElementById(wInputId);
        if (hEl) hEl.value = nums[0];
        if (wEl) wEl.value = nums[1];
        alert("🎤 Voice Captured: Height = " + nums[0] + " , Width = " + nums[1] + "\n(Heard: \"" + spoken + "\")");
      } else if (nums && nums.length === 1) {
        var hEl1 = document.getElementById(hInputId);
        if (hEl1) hEl1.value = nums[0];
        alert("🎤 Captured Height = " + nums[0] + " (Say two numbers like '48 by 36' to fill both!)");
      } else {
        alert("Could not detect numbers in: \"" + spoken + "\". Try saying '48 by 36'.");
      }
    };
    rec.onerror = function() { alert("Mic permission needed or voice not detected. Please try again."); };
    rec.start();
  } catch (e) {
    alert("Voice measurement could not start on this device.");
  }
}


// =========================================================================
// v104: GLOBAL ENGLISH DIGITS + SELECT 3-LANG + toEnglishPdfSafe + QUICK ROOM CHIPS
// =========================================================================

// --- TASK 4: GLOBAL ENGLISH DIGITS LOCK (0-9 EVERYWHERE) ---
function normalizeDigitsToEnglish(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/[০-৯]/g, function(ch) { return String(ch.charCodeAt(0) - 0x09E6); })
    .replace(/[०-९]/g, function(ch) { return String(ch.charCodeAt(0) - 0x0966); });
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('input', function(ev) {
    var t = ev && ev.target;
    if (!t || (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA')) return;
    if (typeof t.value === 'string' && /[০-৯०-९]/.test(t.value)) {
      var pos = t.selectionStart;
      t.value = normalizeDigitsToEnglish(t.value);
      try { if (pos !== null && t.setSelectionRange) t.setSelectionRange(pos, pos); } catch (e) {}
    }
    if (t.dataset && t.dataset.pdfPreviewId) updatePdfLivePreview(t);
  }, true);
}

// --- TASK 2: OFFLINE BENGALI & HINDI -> ENGLISH TRANSLITERATOR FOR PDF & THERMAL ---
var SW_PDF_WORD_DICT = {
  // Bengali common rooms, places & surnames
  'রান্নাঘর': 'Kitchen', 'কিচেন': 'Kitchen', 'বেডরুম': 'Bedroom', 'মাস্টার': 'Master',
  'বাথরুম': 'Bathroom', 'টয়লেট': 'Toilet', 'বারান্দা': 'Balcony', 'হল': 'Hall',
  'ডাইনিং': 'Dining', 'বসার': 'Drawing', 'ঘর': 'Room', 'সিঁড়ি': 'Staircase',
  'সিড়ি': 'Staircase', 'অফিস': 'Office', 'দোকান': 'Shop', 'ঠাকুরঘর': 'Puja Room',
  'পুজো': 'Puja', 'ফ্লোর': 'Floor', 'তলা': 'Floor', 'জানালা': 'Window', 'দরজা': 'Door',
  'পার্টিশন': 'Partition', 'গ্লাস': 'Glass', 'কাঁচ': 'Glass', 'ঘষা': 'Frosted',
  'হাওড়া': 'Howrah', 'হাওড়া': 'Howrah', 'কলকাতা': 'Kolkata', 'আমতা': 'Amta',
  'বাগনান': 'Bagnan', 'উলুবেড়িয়া': 'Uluberia', 'মেদিনীপুর': 'Midnapore', 'হুগলি': 'Hooghly',
  'সাহেব': 'Saheb', 'ঘাঁটি': 'Ghanti', 'অমিত': 'Amit', 'অমিতাভ': 'Amitava',
  'কুমার': 'Kumar', 'দাস': 'Das', 'মণ্ডল': 'Mandal', 'বিশ্বাস': 'Biswas',
  'ঘোষ': 'Ghosh', 'রায়': 'Roy', 'রায়': 'Roy', 'পাল': 'Pal', 'সেন': 'Sen',
  'বসু': 'Basu', 'মিত্র': 'Mitra', 'মুখার্জী': 'Mukherjee', 'ব্যানার্জী': 'Banerjee',
  'চ্যাটার্জী': 'Chatterjee', 'শর্মা': 'Sharma', 'বর্মা': 'Verma', 'সিং': 'Singh',
  'শেখ': 'Sheikh', 'মল্লিক': 'Mallick', 'রহমান': 'Rahman', 'আলী': 'Ali', 'বাবু': 'Babu',
  // Hindi common rooms, places & surnames
  'किचन': 'Kitchen', 'रसोई': 'Kitchen', 'बेडरूम': 'Bedroom', 'मास्टर': 'Master',
  'बाथरूम': 'Bathroom', 'टॉयलेट': 'Toilet', 'बालकनी': 'Balcony', 'हॉल': 'Hall',
  'डाइनिंग': 'Dining', 'ड्राइंग': 'Drawing', 'रूम': 'Room', 'सीढ़ी': 'Staircase',
  'ऑफिस': 'Office', 'दुकान': 'Shop', 'पूजा': 'Puja', 'फ्लोर': 'Floor',
  'खिड़की': 'Window', 'दरवाज़ा': 'Door', 'दरवाजा': 'Door', 'पार्टीशन': 'Partition',
  'ग्लास': 'Glass', 'कांच': 'Glass', 'हावड़ा': 'Howrah', 'कोलकाता': 'Kolkata',
  'दिल्ली': 'Delhi', 'मुंबई': 'Mumbai', 'पटना': 'Patna', 'रांची': 'Ranchi',
  'अमित': 'Amit', 'कुमार': 'Kumar', 'दास': 'Das', 'शर्मा': 'Sharma', 'वर्मा': 'Verma',
  'सिंह': 'Singh', 'पटेल': 'Patel', 'यादव': 'Yadav', 'गुप्ता': 'Gupta', 'राजेश': 'Rajesh',
  'रमेश': 'Ramesh', 'सुरेश': 'Suresh', 'राजू': 'Raju', 'साहब': 'Saheb'
};

var BN_VOW = { 'অ':'a','আ':'a','ই':'i','ঈ':'i','উ':'u','ঊ':'u','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou' };
var BN_MATRA = { 'া':'a','ি':'i','ী':'i','ু':'u','ূ':'u','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','ং':'ng','ঃ':'h','ঁ':'n','্':'' };
var BN_CONS = {
  'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'n',
  'ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'t','থ':'th','দ':'d','ধ':'dh','ন':'n',
  'প':'p','ফ':'ph','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ল':'l','শ':'sh','ষ':'sh',
  'স':'s','হ':'h','ড়':'r','ঢ়':'rh','য়':'y','ৎ':'t','ড়':'r','ঢ়':'rh','য়':'y'
};

var HI_VOW = { 'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'ri','ए':'e','ऐ':'ai','ओ':'o','औ':'au' };
var HI_MATRA = { 'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'ri','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ः':'h','ँ':'n','्':'' };
var HI_CONS = {
  'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ng','च':'ch','छ':'chh','ज':'j','झ':'jh','ञ':'n',
  'ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n',
  'प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'sh',
  'ष':'sh','स':'s','ह':'h','ड़':'r','ढ़':'rh','क़':'q','ख़':'kh','ग़':'g','ज़':'z','फ़':'f'
};

function transliterateIndicWord(word) {
  if (!word) return '';
  if (SW_PDF_WORD_DICT[word]) return SW_PDF_WORD_DICT[word];
  var isBn = /[\u0980-\u09FF]/.test(word);
  var isHi = /[\u0900-\u097F]/.test(word);
  if (!isBn && !isHi) return word;

  var V = isBn ? BN_VOW : HI_VOW;
  var M = isBn ? BN_MATRA : HI_MATRA;
  var C = isBn ? BN_CONS : HI_CONS;
  var halant = isBn ? '্' : '्';
  var out = '';

  for (var i = 0; i < word.length; i++) {
    var ch = word[i];
    var next = word[i + 1] || '';
    if (V[ch] !== undefined) {
      out += V[ch];
    } else if (C[ch] !== undefined) {
      out += C[ch];
      if (next === halant) {
        i++; // skip halant (conjunct)
      } else if (M[next] !== undefined) {
        out += M[next];
        i++;
      } else if (next && (C[next] !== undefined || V[next] !== undefined) && i < word.length - 1) {
        out += 'a'; // inherent schwa between consonants (dropped at word end)
      }
    } else if (M[ch] !== undefined) {
      out += M[ch];
    } else if (/[\x20-\x7E]/.test(ch)) {
      out += ch;
    }
  }
  if (!out) return '';
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function toEnglishPdfSafe(text) {
  if (text === null || text === undefined) return '';
  var s = normalizeDigitsToEnglish(String(text));
  // Replace common symbols for jsPDF Helvetica compatibility
  s = s.replace(/₹/g, 'Rs.').replace(/×/g, 'x').replace(/—/g, '-').replace(/–/g, '-').replace(/•/g, '|').replace(/→/g, '->').replace(/≥/g, '>=').replace(/≤/g, '<=');
  if (/[\u0900-\u09FF]/.test(s)) {
    s = s.replace(/[\u0900-\u09FF]+/g, function(tok) { return transliterateIndicWord(tok); });
  }
  // Strip any leftover non-ASCII glyphs so jsPDF NEVER renders garbled boxes
  s = s.replace(/[^\x20-\x7E\n\r\t]/g, '');
  return s.replace(/[ \t]{2,}/g, ' ').trim();
}

// Global jsPDF safety patch: guarantees ALL PDFs stay 100% clean English even if user typed Bengali/Hindi!
function patchJsPdfSafeText() {
  // Handled safely per-instance by v140 constructor wrapper (jsPDF 2.5.1 defines text/save on instance, NOT jsPDF.API!)
  if (typeof window._swInstallV140JsPdfWrapper === 'function') {
    window._swInstallV140JsPdfWrapper();
  }
}

// Live "PDF Print: ..." preview under Customer Name & Room/Location inputs when Bengali/Hindi is typed
function updatePdfLivePreview(inp) {
  if (!inp || !inp.dataset || !inp.dataset.pdfPreviewId) return;
  var el = document.getElementById(inp.dataset.pdfPreviewId);
  if (!el) return;
  var v = (inp.value || '').trim();
  if (/[\u0900-\u09FF]/.test(v)) {
    el.style.display = 'block';
    el.textContent = 'PDF Print: ' + toEnglishPdfSafe(v);
  } else {
    el.style.display = 'none';
  }
}

function attachPdfLivePreviews() {
  var ids = ['q_name','sk_client_name','sk_site_loc','new_cust_name','new_cust_site','ot_client','set_name','dm_loc','sl_loc','cc_loc','dr_loc','q_loc','sk_room','gc_tag'];
  ids.forEach(function(id) {
    var inp = document.getElementById(id);
    if (!inp || !inp.parentElement || inp.dataset.pdfPreviewId) return;
    var pid = 'pdf_prev_' + id;
    inp.dataset.pdfPreviewId = pid;
    var div = document.createElement('div');
    div.id = pid;
    div.style.cssText = 'display:none; font-size:0.65rem; font-weight:800; color:#0369a1; background:#e0f2fe; border-radius:4px; padding:2px 6px; margin-top:3px;';
    inp.parentElement.appendChild(div);
  });
}

// --- TASK 1: ALL <select> <option> 3-LANGUAGE TRANSLATION (VALUE ALWAYS ENGLISH, DIGITS ALWAYS 0-9!) ---
var SW_OPT_EXACT_MAP = {
  // Units & Tracks
  'Inch': { bn: 'ইঞ্চি (Inch)', hi: 'इंच (Inch)' },
  'Millimeter': { bn: 'মিলিমিটার (mm)', hi: 'मिलीमीटर (mm)' },
  '2-Track': { bn: '2-ট্র্যাক', hi: '2-ट्रैक' },
  '3-Track': { bn: '3-ট্র্যাক', hi: '3-ट्रैक' },
  '4-Track': { bn: '4-ট্র্যাক', hi: '4-ट्रैक' },
  '2-Track Sliding': { bn: '2-ট্র্যাক স্লাইডিং', hi: '2-ट्रैक स्लाइडिंग' },
  '3-Track (2G + 1 Jali)': { bn: '3-ট্র্যাক (2 গ্লাস + 1 জালি)', hi: '3-ट्रैक (2 ग्लास + 1 जाली)' },
  '4-Track Sliding': { bn: '4-ট্র্যাক স্লাইডিং', hi: '4-ट्रैक स्लाइडिंग' },
  'Center Open': { bn: 'সেন্টার ওপেন', hi: 'सेंटर ओपन' },
  'Openable (H-Section)': { bn: 'ওপেনেবল (H-সেকশন)', hi: 'ओपनेबल (H-सेक्शन)' },
  // Glass Types
  'Clear': { bn: 'ক্লিয়ার গ্লাস (Clear)', hi: 'क्लियर ग्लास (Clear)' },
  'Clear Glass': { bn: 'ক্লিয়ার গ্লাস', hi: 'क्लियर ग्लास' },
  'Extra Clear': { bn: 'এক্সট্রা ক্লিয়ার গ্লাস', hi: 'एक्स्ट्रा क्लियर ग्लास' },
  'Frosted': { bn: 'ফ্রস্টেড / ঘষা কাঁচ', hi: 'फ्रॉस्टेड / घिसा कांच' },
  'Frosted Glass': { bn: 'ফ্রস্টেড / ঘষা কাঁচ', hi: 'फ्रॉस्टेड / घिसा कांच' },
  'Toughened': { bn: 'টাফেন্ড গ্লাস (Toughened)', hi: 'टफन्ड ग्लास (Toughened)' },
  'Toughened Glass': { bn: 'টাফেন্ড গ্লাস', hi: 'टफन्ड ग्लास' },
  'Reflective': { bn: 'রিফ্লেক্টিভ গ্লাস', hi: 'रिफ्लेक्टिव ग्लास' },
  'Reflective Glass': { bn: 'রিফ্লেক্টিভ গ্লাস', hi: 'रिफ्लेक्टिव ग्लास' },
  'Tinted / Brown': { bn: 'টিন্টেড / ব্রাউন গ্লাস', hi: 'टिंटेड / ब्राउन ग्लास' },
  'Pinhead': { bn: 'পিনহেড গ্লাস (Pinhead)', hi: 'पिनहेड ग्लास (Pinhead)' },
  'Fluted': { bn: 'ফ্লুটেড গ্লাস (Fluted)', hi: 'फ्लूटेड ग्लास (Fluted)' },
  'Mirror': { bn: 'আয়না (Mirror)', hi: 'शीशा (Mirror)' },
  'Mosquito Jali / Mesh': { bn: 'মশারি জালি / নেট', hi: 'मच्छर जाली / मेश' },
  'SS 304 Jali / Mesh': { bn: 'SS 304 স্টিল জালি', hi: 'SS 304 स्टील जाली' },
  'Glass + Jali / Mesh': { bn: 'গ্লাস + জালি / নেট', hi: 'ग्लास + जाली / मेश' },
  // Aluminium Colors & Finishes
  'Silver (Natural)': { bn: 'সিলভার (ন্যাচারাল)', hi: 'सिल्वर (नेचुरल)' },
  'Anodized Silver Glossy': { bn: 'অ্যানোডাইজড সিলভার গ্লসি', hi: 'एनोडाइज्ड सिल्वर ग्लॉसी' },
  'Anodized Silver Matte': { bn: 'অ্যানোডাইজড সিলভার ম্যাট', hi: 'एनोडाइज्ड सिल्वर मैट' },
  'Anodized Golden Glossy': { bn: 'অ্যানোডাইজড গোল্ডেন গ্লসি', hi: 'एनोडाइज्ड गोल्डन ग्लॉसी' },
  'Anodized Golden Matte': { bn: 'অ্যানোডাইজড গোল্ডেন ম্যাট', hi: 'एनोडाइज्ड गोल्डन मैट' },
  'Anodized Champagne Glossy': { bn: 'অ্যানোডাইজড শ্যাম্পেইন গ্লসি', hi: 'एनोडाइज्ड शैंपेन ग्लॉसी' },
  'Anodized Champagne Matte': { bn: 'অ্যানোডাইজড শ্যাম্পেইন ম্যাট', hi: 'एनोडाइज्ड शैंपेन मैट' },
  'Anodized Brown Glossy': { bn: 'অ্যানোডাইজড ব্রাউন গ্লসি', hi: 'एनोडाइज्ड ब्राउन ग्लॉसी' },
  'Anodized Brown Matte': { bn: 'অ্যানোডাইজড ব্রাউন ম্যাট', hi: 'एनोडाइज्ड ब्राउन मैट' },
  'Anodized Black Glossy': { bn: 'অ্যানোডাইজড ব্ল্যাক গ্লসি', hi: 'एनोडाइज्ड ब्लैक ग्लॉसी' },
  'Anodized Black Matte': { bn: 'অ্যানোডাইজড ব্ল্যাক ম্যাট', hi: 'एनोडाइज्ड ब्लैक मैट' },
  'Powder Coated Black': { bn: 'পাউডার কোটেড ব্ল্যাক', hi: 'पाउडर कोटेड ब्लैक' },
  'Powder Coated White': { bn: 'পাউডার কোটেড হোয়াইট', hi: 'पाउडर कोटेड व्हाइट' },
  'Powder Coated Brown': { bn: 'পাউডার কোটেড ব্রাউন', hi: 'पाउडर कोटेड ब्राउन' },
  'Powder Coated Grey': { bn: 'পাউডার কোটেড গ্রে', hi: 'पाउडर कोटेड ग्रे' },
  'Powder Coated Ivory': { bn: 'পাউডার কোটেড আইভরি', hi: 'पाउडर कोटेड आइवरी' },
  'Powder Coated Red': { bn: 'পাউডার কোটেড লাল', hi: 'पाउडर कोटेड लाल' },
  'Powder Coated Blue': { bn: 'পাউডার কোটেড নীল', hi: 'पाउडर कोटेड नीला' },
  'Powder Coated Green': { bn: 'পাউডার কোটেড সবুজ', hi: 'पाउडर कोटेड हरा' },
  'Wooden Finish Teak': { bn: 'উডেন ফিনিশ টিক (Teak)', hi: 'वुडन फिनिश टीक (Teak)' },
  'Wooden Finish Walnut': { bn: 'উডেন ফিনিশ ওয়ালনাট', hi: 'वुडन फिनिश वॉलनट' },
  'Custom Color...': { bn: 'অন্যান্য কালার লিখুন...', hi: 'कस्टम कलर लिखें...' },
  // Door & Transaction Types
  'Standard Door': { bn: 'স্ট্যান্ডার্ড দরজা', hi: 'स्टैंडर्ड डोर' },
  'Standard Hinge Door': { bn: 'স্ট্যান্ডার্ড হিঞ্জ দরজা', hi: 'स्टैंडर्ड हिंज डोर' },
  'Floor Spring Door': { bn: 'ফ্লোর স্প্রিং দরজা', hi: 'फ्लोर स्प्रिंग डोर' },
  'Top Hung Sliding Door': { bn: 'টপ হাং স্লাইডিং দরজা', hi: 'टॉप हंग स्लाइडिंग डोर' },
  'Single Door': { bn: 'সিঙ্গেল পাল্লা দরজা', hi: 'सिंगल पल्ला डोर' },
  'Double Door': { bn: 'ডাবল পাল্লা দরজা', hi: 'डबल पल्ला डोर' },
  '+ Income': { bn: '+ আয় (Income)', hi: '+ आय (Income)' },
  '- Expense': { bn: '- খরচ (Expense)', hi: '- खर्च (Expense)' }
};

var SW_OPT_TOKENS = [
  ['Anodized', 'অ্যানোডাইজড', 'एनोडाइज्ड'],
  ['Powder Coated', 'পাউডার কোটেড', 'पाउडर कोटेड'],
  ['Wooden Finish', 'উডেন ফিনিশ', 'वुडन फिनिश'],
  ['One Way', 'ওয়ান ওয়ে', 'वन वे'],
  ['Tinted', 'টিন্টেড', 'टिंटेड'],
  ['Reflective', 'রিফ্লেক্টিভ', 'रिफ्लेक्टिव'],
  ['Toughened', 'টাফেন্ড', 'टफन्ड'],
  ['Frosted', 'ফ্রস্টেড', 'फ्रॉस्टेड'],
  ['Extra Clear', 'এক্সট্রা ক্লিয়ার', 'एक्स्ट्रा क्लियर'],
  ['Clear', 'ক্লিয়ার', 'क्लियर'],
  ['Pinhead', 'পিনহেড', 'पिनहेड'],
  ['Fluted', 'ফ্লুটেড', 'फ्लूटेड'],
  ['Mirror', 'মিরর', 'मिरर'],
  ['Glossy', 'গ্লসি', 'ग्लॉसी'],
  ['Matte', 'ম্যাট', 'मैट'],
  ['Golden', 'গোল্ডেন', 'गोल्डन'],
  ['Champagne', 'শ্যাম্পেইন', 'शैंपेन'],
  ['Silver', 'সিলভার', 'सिल्वर'],
  ['Black', 'ব্ল্যাক', 'ब्लैक'],
  ['White', 'হোয়াইট', 'व्हाइट'],
  ['Brown', 'ব্রাউন', 'ब्राउन'],
  ['Blue', 'নীল', 'नीला'],
  ['Green', 'সবুজ', 'हरा'],
  ['Grey', 'গ্রে', 'ग्रे'],
  ['Ivory', 'আইভরি', 'आइवरी'],
  ['Gold', 'গোল্ড', 'गोल्ड'],
  ['Track', 'ট্র্যাক', 'ट्रैक'],
  ['Sliding', 'স্লাইডিং', 'स्लाइडिंग'],
  ['Tube', 'টিউব', 'ट्यूब'],
  ['Sheet', 'শিট', 'शीट'],
  ['Bar', 'বার', 'बार'],
  ['Glass', 'গ্লাস', 'ग्लास'],
  ['Jali', 'জালি', 'जाली']
];

function translateSelectOptionText(orig, lang) {
  if (!orig || lang === 'en') return orig;
  var t = orig.trim();
  if (SW_OPT_EXACT_MAP[t] && SW_OPT_EXACT_MAP[t][lang]) {
    return normalizeDigitsToEnglish(SW_OPT_EXACT_MAP[t][lang]);
  }
  var res = orig;
  var colIdx = (lang === 'bn') ? 1 : 2;
  SW_OPT_TOKENS.forEach(function(pair) {
    var re = new RegExp('\\b' + pair[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    res = res.replace(re, pair[colIdx]);
  });
  return normalizeDigitsToEnglish(res);
}

function translateAllSelectOptions(lang) {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  if (document.activeElement && document.activeElement.tagName === 'SELECT') return;
  document.querySelectorAll('select option').forEach(function(opt) {
    if (!opt.dataset) return;
    if (!opt.dataset.origEn) opt.dataset.origEn = opt.textContent || '';
    var orig = opt.dataset.origEn;
    var nextTxt = (lang === 'en') ? orig : translateSelectOptionText(orig, lang);
    // NEVER modify opt.value! Only update visible textContent if changed
    if (opt.textContent !== nextTxt) opt.textContent = nextTxt;
  });
}

// --- TASK 3: 1-TAP QUICK ROOM CHIPS + 1 / 2 / 3 SUFFIX BUTTONS ---
var SW_QUICK_ROOMS = [
  { en: 'Bedroom', bn: 'বেডরুম', hi: 'बेडरूम' },
  { en: 'Master Bed', bn: 'মাস্টার বেড', hi: 'मास्टर बेड' },
  { en: 'Kitchen', bn: 'রান্নাঘর', hi: 'किचन' },
  { en: 'Balcony', bn: 'বারান্দা', hi: 'बालकनी' },
  { en: 'Bathroom', bn: 'বাথরুম', hi: 'बाथरूम' },
  { en: 'Toilet', bn: 'টয়লেট', hi: 'टॉयलेट' },
  { en: 'Hall / Dining', bn: 'হল / ডাইনিং', hi: 'हॉल / डाइनिंग' },
  { en: 'Drawing Room', bn: 'বসার ঘর', hi: 'ड्राइंग रूम' },
  { en: 'Staircase', bn: 'সিঁড়ি', hi: 'सीढ़ी' },
  { en: 'Office', bn: 'অফিস', hi: 'ऑफिस' },
  { en: 'Shop', bn: 'দোকান', hi: 'दुकान' },
  { en: 'Puja Room', bn: 'ঠাকুরঘর', hi: 'पूजा रूम' },
  { en: '1st Floor', bn: '1st ফ্লোর', hi: '1st फ्लोर' },
  { en: '2nd Floor', bn: '2nd ফ্লোর', hi: '2nd फ्लोर' }
];

function pickQuickRoom(inputId, roomEn) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  inp.value = roomEn;
  inp.dispatchEvent(new Event('input', { bubbles: true }));
}

function appendRoomNumber(inputId, numStr) {
  var inp = document.getElementById(inputId);
  if (!inp) return;
  var cur = (inp.value || '').trim().replace(/\s+\d+$/, '');
  inp.value = (cur ? (cur + ' ') : 'Room ') + numStr;
  inp.dispatchEvent(new Event('input', { bubbles: true }));
}

function injectQuickRoomChipsAllScreens() {
  if (typeof document === 'undefined') return;
  var roomInputIds = ['dm_loc', 'sl_loc', 'cc_loc', 'dr_loc', 'pt_loc', 'cl_loc', 'q_loc', 'sk_room', 'gc_tag'];
  var lang = (typeof currentAppLang !== 'undefined') ? currentAppLang : 'en';

  roomInputIds.forEach(function(id) {
    var inp = document.getElementById(id);
    if (!inp || !inp.parentElement) return;
    var barId = 'qroom_bar_' + id;
    var bar = document.getElementById(barId);
    if (!bar) {
      bar = document.createElement('div');
      bar.id = barId;
      bar.className = 'sw-qroom-bar';
      bar.style.cssText = 'display:flex; flex-wrap:wrap; align-items:center; gap:5px; width:100%; max-width:100%; min-width:0; box-sizing:border-box; padding:5px 0 2px 0; margin-top:4px;';
      inp.parentElement.appendChild(bar);
    }
    var numBtns = ['1','2','3'].map(function(n) {
      return '<button type="button" onclick="appendRoomNumber(\'' + id + '\',\'' + n + '\')" style="flex-shrink:0; background:#0284c7; color:#fff; border:none; border-radius:99px; width:22px; height:22px; font-size:0.68rem; font-weight:900; cursor:pointer;">' + n + '</button>';
    }).join('');
    var chips = SW_QUICK_ROOMS.map(function(r) {
      var lbl = (lang === 'bn') ? r.bn : ((lang === 'hi') ? r.hi : r.en);
      return '<button type="button" onclick="pickQuickRoom(\'' + id + '\',\'' + r.en + '\')" style="flex-shrink:0; background:#f1f5f9; color:#0f172a; border:1px solid #cbd5e1; border-radius:99px; padding:3px 8px; font-size:0.66rem; font-weight:700; cursor:pointer;">' + lbl + '</button>';
    }).join('');
    if (bar.dataset && bar.dataset.renderedLang === lang && bar.children.length > 0) return;
    bar.innerHTML = numBtns + chips;
    if (bar.dataset) bar.dataset.renderedLang = lang;
  });
}

// Hook applyLanguageTranslations so <select> options & Quick Room Chips update automatically on language change!
(function() {
  if (typeof applyLanguageTranslations === 'function') {
    var _origApplyI18n = applyLanguageTranslations;
    applyLanguageTranslations = function(lang) {
      _origApplyI18n(lang);
      var activeL = (lang === 'bn' || lang === 'hi' || lang === 'en') ? lang : (currentAppLang || 'en');
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
      try {
        translateAllSelectOptions(activeL);
        injectQuickRoomChipsAllScreens();
      } finally {
        if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
      }
    };
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('DOMContentLoaded', function() {
      patchJsPdfSafeText();
      attachPdfLivePreviews();
      injectQuickRoomChipsAllScreens();
      translateAllSelectOptions(typeof currentAppLang !== 'undefined' ? currentAppLang : 'en');
    });
  }
})();



// =========================================================================
// v104: 4-DIGIT PRIVACY PIN LOCK & DELETE MY ACCOUNT AND ALL DATA
// =========================================================================
var SW_PRIVACY_PIN_KEY = 'sw_privacy_pin_hash_v1';
var _swPinUnlockedSession = false;

function updatePrivacyPinBtnUI() {
  var lbl = document.getElementById('privacyPinBtnLabel');
  if (!lbl) return;
  var hasPin = !!localStorage.getItem(SW_PRIVACY_PIN_KEY);
  lbl.textContent = hasPin ? 'Change / Remove PIN' : 'Set 4-Digit PIN Lock';
}

function setupPrivacyPinLock() {
  var existingHash = localStorage.getItem(SW_PRIVACY_PIN_KEY);
  if (existingHash) {
    var cur = prompt("Enter current 4-digit Privacy PIN (or leave blank to cancel):");
    if (!cur) return;
    var curH = (typeof sha256 === 'function') ? sha256(cur.trim() + '_SW_PIN_2026') : cur.trim();
    if (curH !== existingHash) { alert("Incorrect current PIN!"); return; }
    if (confirm("Tap OK to REMOVE Privacy PIN Lock, or Cancel to set a new 4-digit PIN.")) {
      localStorage.removeItem(SW_PRIVACY_PIN_KEY);
      _swPinUnlockedSession = true;
      updatePrivacyPinBtnUI();
      alert("Privacy PIN Lock removed.");
      return;
    }
  }
  var p1 = prompt("Set a new 4-digit Privacy PIN (locks Customer Khata, Bills & Profit):");
  if (!p1) return;
  p1 = normalizeDigitsToEnglish(p1).trim();
  if (!/^\d{4}$/.test(p1)) { alert("Please enter exactly 4 digits (e.g. 2580)."); return; }
  var p2 = prompt("Re-enter the same 4-digit PIN to confirm:");
  if (!p2 || normalizeDigitsToEnglish(p2).trim() !== p1) { alert("PINs did not match!"); return; }
  var h = (typeof sha256 === 'function') ? sha256(p1 + '_SW_PIN_2026') : p1;
  localStorage.setItem(SW_PRIVACY_PIN_KEY, h);
  _swPinUnlockedSession = true;
  updatePrivacyPinBtnUI();
  alert("✅ 4-Digit Privacy PIN Lock enabled for Customer Khata, Bills & Profit!");
}

async function deleteMyAccountAndAllData() {
  if (!confirm("⚠️ WARNING: Permanently delete your Workshop Account and ALL local & cloud data? This cannot be undone!")) return;
  var typed = prompt("Type DELETE to permanently erase your account and all data:");
  if (!typed || typed.trim().toUpperCase() !== 'DELETE') {
    alert("Account deletion cancelled.");
    return;
  }
  var uid = (typeof getCurrentFirebaseUid === 'function') ? getCurrentFirebaseUid() : null;
  var _db = window.fbDb || (typeof fbDb !== 'undefined' ? fbDb : null);
  var _auth = window.fbAuth || (typeof fbAuth !== 'undefined' ? fbAuth : null);
  try {
    if (_db && uid) await _db.collection('users').doc(uid).delete().catch(() => {});
    if (_auth && _auth.currentUser) await _auth.currentUser.delete().catch(() => {});
  } catch (e) {}
  try {
    Object.keys(localStorage).forEach(function(k) {
      if (k.indexOf('sw_') === 0) localStorage.removeItem(k);
    });
  } catch (e) {}
  alert("Your account and all workshop data have been permanently deleted.");
  if (typeof openScreen === 'function') openScreen('auth', 'SIGN IN');
  else if (typeof location !== 'undefined' && location.reload) location.reload();
}

// Enforce 4-Digit Privacy PIN before opening Customer Khata, Quotation/Bills, or Profit & Attendance!
(function() {
  if (typeof openScreen === 'function') {
    var _origOpenScreenPin = openScreen;
    var _lockedScreens = { customer_lookup: 1, quotation: 1, profit_attendance: 1 };
    openScreen = function(screenName, title) {
      var pinHash = localStorage.getItem(SW_PRIVACY_PIN_KEY);
      if (pinHash && !_swPinUnlockedSession && _lockedScreens[screenName]) {
        var entered = prompt("🔒 Enter 4-Digit Privacy PIN to open " + (title || screenName) + ":");
        if (!entered) return;
        var eHash = (typeof sha256 === 'function') ? sha256(normalizeDigitsToEnglish(entered).trim() + '_SW_PIN_2026') : entered.trim();
        if (eHash !== pinHash) {
          alert("Incorrect Privacy PIN!");
          return;
        }
        _swPinUnlockedSession = true;
      }
      return _origOpenScreenPin(screenName, title);
    };
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('DOMContentLoaded', updatePrivacyPinBtnUI);
  }
})();


// =========================================================================
// v105: 0% FEE UPI EASY RECHARGE + 9 AM - 9 PM DESK TIMING + LIVE AUTO-UNLOCK
// =========================================================================
var _swSelectedUpiPlan = { code: 'Karigar_Annual', planKey: 'KARIGAR_1Y', amount: 1199, days: 365, label: '365 Days Golden VIP' };
var _swLiveUnlockUnsub = null;

function isActivationDeskOnline() {
  var hr = new Date().getHours();
  return hr >= 9 && hr < 21;
}

function updateActivationDeskTimingUI() {
  var el = document.getElementById('actDeskTimingBadge');
  if (!el) return;
  if (isActivationDeskOnline()) {
    el.style.background = 'linear-gradient(90deg,#ecfdf5,#d1fae5)';
    el.style.borderColor = '#10b981';
    el.style.color = '#065f46';
    el.textContent = '● Activation Desk ONLINE (9:00 AM – 9:00 PM) • Instant Auto-Unlock in 5–10 mins';
  } else {
    el.style.background = 'linear-gradient(90deg,#fffbeb,#fef3c7)';
    el.style.borderColor = '#f59e0b';
    el.style.color = '#92400e';
    el.textContent = '● Activation Desk: 9:00 AM – 9:00 PM • Requests sent now auto-unlock at 9:00 AM tomorrow';
  }
}

function openEasyUpiPlan(planCode, amount, days, label) {
  var pKey = (days >= 365) ? 'KARIGAR_1Y' : ((days >= 180) ? 'KARIGAR_6M' : ((days >= 90) ? 'KARIGAR_3M' : 'KARIGAR_1M'));
  _swSelectedUpiPlan = { code: planCode, planKey: pKey, amount: amount, days: days, label: label };
  var tag = document.getElementById('easyUpiPlanTag');
  if (tag) tag.textContent = days + ' Days • ₹' + Number(amount).toLocaleString('en-IN');
  var box = document.getElementById('easyUpiPayBox');
  if (box && typeof box.scrollIntoView === 'function') {
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  // Auto-fill name/phone from profile if saved
  try {
    var prof = JSON.parse(localStorage.getItem('sw_profile') || '{}');
    var pEl = document.getElementById('easy_upi_payer');
    var phEl = document.getElementById('easy_upi_phone');
    if (pEl && !pEl.value && prof.name) pEl.value = prof.name;
    if (phEl && !phEl.value && prof.phone) phEl.value = prof.phone;
  } catch (e) {}
}

function submitEasyUpiRecharge() {
  var payer = (document.getElementById('easy_upi_payer')?.value || '').trim();
  var phone = (document.getElementById('easy_upi_phone')?.value || '').trim();
  var utr = (document.getElementById('easy_upi_utr')?.value || '').trim();
  if (!payer && !phone && !utr) {
    alert('Please enter your Name/PhonePe Name, Mobile Number, or 12-digit UTR number.');
    return;
  }
  if (utr && !/^\d{12}$/.test(utr) && utr.length < 4) {
    alert('Please enter a valid 12-digit UTR number, or leave it blank and enter your PhonePe/GPay Name.');
    return;
  }
  var ownerUid = (typeof getCurrentFirebaseUid === 'function') ? getCurrentFirebaseUid() : null;
  if (!ownerUid) {
    alert('অটো-আনলক রিকোয়েস্ট পাঠাতে আগে আপনার ওয়ার্কশপ অ্যাকাউন্টে Sign In করুন (অথবা নিচের Send Screenshot বাটনে WhatsApp করুন)।');
    if (typeof openScreen === 'function') openScreen('auth', 'SIGN IN / REGISTER');
    return;
  }
  var devId = (typeof getDeviceId === 'function') ? getDeviceId() : 'DEV_UNKNOWN';
  var online = isActivationDeskOnline();
  var reqObj = {
    id: 'REQ_' + Date.now(),
    owner_uid: ownerUid,
    device_id: devId,
    name: payer || 'Fabricator',
    phone: phone || 'N/A',
    plan: _swSelectedUpiPlan.planKey,
    plan_label: _swSelectedUpiPlan.label,
    amount: _swSelectedUpiPlan.amount,
    days: _swSelectedUpiPlan.days,
    utr: utr || ('UPI Name: ' + (payer || phone)),
    status: 'PENDING',
    submitted_at: new Date().toISOString(),
    date: new Date().toLocaleDateString('en-GB') + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  try {
    var list = JSON.parse(localStorage.getItem('sw_recharge_requests') || '[]');
    list.unshift(reqObj);
    localStorage.setItem('sw_recharge_requests', JSON.stringify(list));
  } catch (e) {}

  try {
    if (window.fbDb && ownerUid) {
      window.fbDb.collection('recharge_requests').doc(reqObj.id).set(reqObj).catch(function(err){
        console.warn('Recharge submit error:', err);
      });
    }
  } catch (e) {}

  var statusBox = document.getElementById('easyUpiStatusMsg');
  if (statusBox) {
    statusBox.style.display = 'block';
    if (online) {
      statusBox.style.background = '#dcfce7';
      statusBox.style.color = '#166534';
      statusBox.textContent = '✅ Request Sent! Our team is online (9 AM – 9 PM). Your PRO plan will unlock automatically within 5–10 minutes.';
    } else {
      statusBox.style.background = '#fef3c7';
      statusBox.style.color = '#92400e';
      statusBox.textContent = '🌙 Payment Request Received! Activation desk runs 9:00 AM – 9:00 PM. Your PRO plan will auto-unlock at 9:00 AM tomorrow (no need to re-pay).';
    }
  }
  startLiveProAutoUnlockListener();
}

function sendUpiScreenshotWhatsApp() {
  var payer = (document.getElementById('easy_upi_payer')?.value || '').trim() || 'Partner';
  var phone = (document.getElementById('easy_upi_phone')?.value || '').trim();
  var utr = (document.getElementById('easy_upi_utr')?.value || '').trim();
  var devId = (typeof getDeviceId === 'function') ? getDeviceId() : 'N/A';
  // Also log pending request so admin can 1-click approve immediately
  if (payer || phone || utr) {
    try { submitEasyUpiRecharge(); } catch (e) {}
  }
  var msg = 'Hello Smart Worker Pro!\nI have paid for PRO Plan:\n• Plan: ' + _swSelectedUpiPlan.label + ' (Rs. ' + _swSelectedUpiPlan.amount + ')\n• Name: ' + payer + (phone ? ('\n• Mobile: ' + phone) : '') + (utr ? ('\n• UTR: ' + utr) : '') + '\n• Device ID: ' + devId + '\n(Attaching payment screenshot below)';
  window.open('https://wa.me/919239413517?text=' + encodeURIComponent(msg), '_blank');
}

function applyAutoUnlockedProLicense(plan, days, expTs, keyStr, expDateStr) {
  var dDays = parseInt(days, 10) || (String(plan || '').includes('1Y') ? 365 : (String(plan || '').includes('6M') ? 180 : (String(plan || '').includes('3M') ? 90 : 30)));
  var nowMs = Date.now();
  var finalExp = Number(expTs) || (nowMs + dDays * 24 * 60 * 60 * 1000);
  if (finalExp <= nowMs) return;
  var licObj = {
    key: String(keyStr || ('AUTO-PRO-' + dDays + 'D')).toUpperCase(),
    plan: plan || (dDays >= 365 ? 'KARIGAR_1Y' : (dDays >= 180 ? 'KARIGAR_6M' : (dDays >= 90 ? 'KARIGAR_3M' : 'KARIGAR_1M'))),
    plan_category: 'KARIGAR',
    validity_days: dDays,
    start_date: new Date(nowMs).toLocaleDateString('en-GB'),
    expiry_date: expDateStr || new Date(finalExp).toLocaleDateString('en-GB'),
    expiry_timestamp: finalExp,
    activated_at: new Date(nowMs).toISOString(),
    auto_unlocked: true
  };
  try {
    var existing = JSON.parse(localStorage.getItem('sw_license') || '{}');
    if (existing && Number(existing.expiry_timestamp) >= finalExp && existing.key === licObj.key) return;
    localStorage.setItem('sw_license', JSON.stringify(licObj));
  } catch (e) {}
  if (typeof updateActivationScreenUI === 'function') {
    try { updateActivationScreenUI(); } catch (e) {}
  }
  var statusBox = document.getElementById('easyUpiStatusMsg');
  if (statusBox) {
    statusBox.style.display = 'block';
    statusBox.style.background = '#dcfce7';
    statusBox.style.color = '#14532d';
    statusBox.textContent = '🎉 PRO Activated Automatically (' + dDays + ' Days • Till ' + licObj.expiry_date + ')! No key needed.';
  }
}

function startLiveProAutoUnlockListener() {
  try {
    if (!window.fbDb) return;
    var uid = (typeof getCurrentFirebaseUid === 'function') ? getCurrentFirebaseUid() : null;
    if (!uid) return;
    if (_swLiveUnlockUnsub === uid) return;
    _swLiveUnlockUnsub = uid;

    // 1. Listen to own users/{uid} (Admin writes pro_active / pro_expiry_ts here)
    window.fbDb.collection('users').doc(uid).onSnapshot(function(doc) {
      if (!doc || !doc.exists) return;
      var d = doc.data() || {};
      if (d.pro_active && d.pro_expiry_ts && Number(d.pro_expiry_ts) > Date.now()) {
        applyAutoUnlockedProLicense(d.pro_plan, null, d.pro_expiry_ts, d.pro_key, d.pro_expiry_date);
      }
    }, function() {});

    // 2. Listen to own subscribers/{uid}
    window.fbDb.collection('subscribers').doc(uid).onSnapshot(function(doc) {
      if (!doc || !doc.exists) return;
      var d = doc.data() || {};
      var st = String(d.status || '').toUpperCase();
      if (st === 'ACTIVE' || st === 'APPROVED') {
        applyAutoUnlockedProLicense(d.plan, d.validity_days || d.days, d.expiry_timestamp || d.expiry_ts, d.activation_key || d.key, d.expiry_date);
      }
    }, function() {});

    // 3. Listen to own recharge_requests filtered by owner_uid == uid
    window.fbDb.collection('recharge_requests').where('owner_uid', '==', uid).limit(10).onSnapshot(function(snap) {
      snap.forEach(function(doc) {
        var d = doc.data() || {};
        var st = String(d.status || '').toUpperCase();
        if (st === 'APPROVED' || st === 'ACTIVE') {
          applyAutoUnlockedProLicense(d.plan, d.days, d.expiry_ts || d.expiry_timestamp, d.generated_key || d.key, d.expiry_date);
        }
      });
    }, function() {});
  } catch (e) {}
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('DOMContentLoaded', function() {
    updateActivationDeskTimingUI();
    setTimeout(startLiveProAutoUnlockListener, 1500);
  });
}


// =========================================================================
// v106: PROFILE PAGE & PRO ACTIVATION PAGE 3-LANGUAGE TRANSLATOR (ZERO LAG)
// =========================================================================
var SW_PROFILE_ACT_I18N = {
  'Your Name:': { bn: 'আপনার নাম:', hi: 'आपका नाम:' },
  'Shop / Company Name:': { bn: 'দোকান / কোম্পানির নাম:', hi: 'दुकान / कंपनी का नाम:' },
  'Phone Number:': { bn: 'ফোন নম্বর:', hi: 'फ़ोन नंबर:' },
  'Email / Gmail ID:': { bn: 'ইমেল / Gmail আইডি:', hi: 'ईमेल / Gmail आईडी:' },
  'GST Number (Optional):': { bn: 'GST নম্বর (ঐচ্ছিক):', hi: 'GST नंबर (वैकल्पिक):' },
  'Shop Address:': { bn: 'দোকানের ঠিকানা:', hi: 'दुकान का पता:' },
  'OPTIONAL: BANK & UPI DETAILS (PRINTED ON CUSTOMER BILLS IF FILLED)': { bn: 'ঐচ্ছিক: ব্যাঙ্ক ও UPI তথ্য (পূরণ করলে কাস্টমার বিলে প্রিন্ট হবে)', hi: 'वैकल्पिक: बैंक और UPI विवरण (भरने पर कस्टमर बिल पर प्रिंट होगा)' },
  'Bank Name:': { bn: 'ব্যাঙ্কের নাম:', hi: 'बैंक का नाम:' },
  'A/C Holder Name:': { bn: 'অ্যাকাউন্ট হোল্ডারের নাম:', hi: 'खाताधारक का नाम:' },
  'Account Number:': { bn: 'অ্যাকাউন্ট নম্বর:', hi: 'खाता संख्या:' },
  'IFSC Code:': { bn: 'IFSC কোড:', hi: 'IFSC कोड:' },
  'Branch Name:': { bn: 'ব্রাঞ্চের নাম:', hi: 'शाखा का नाम:' },
  'UPI ID (VPA):': { bn: 'UPI আইডি (VPA):', hi: 'UPI आईडी (VPA):' },
  'Upload Workshop Logo (For Bills):': { bn: 'ওয়ার্কশপের লোগো আপলোড (বিলের জন্য):', hi: 'वर्कशॉप लोगो अपलोड करें (बिल के लिए):' },
  'Upload UPI Payment QR Code (For Bills):': { bn: 'UPI পেমেন্ট QR কোড আপলোড (বিলের জন্য):', hi: 'UPI पेमेंट QR कोड अपलोड करें (बिल के लिए):' },
  'Device ID:': { bn: 'ডিভাইস আইডি:', hi: 'डिवाइस आईडी:' },
  '365 DAYS ANNUAL PRO': { bn: '365 দিনের বার্ষিক PRO', hi: '365 दिन वार्षिक PRO' },
  '180 DAYS (6 MONTHS) PRO': { bn: '180 দিন (6 মাস) PRO', hi: '180 दिन (6 महीने) PRO' },
  '90 DAYS (3 MONTHS) PRO': { bn: '90 দিন (3 মাস) PRO', hi: '90 दिन (3 महीने) PRO' },
  '30 DAYS (1 MONTH) PRO': { bn: '30 দিন (1 মাস) PRO', hi: '30 दिन (1 महीना) PRO' },
  'Only ₹100/Month • Full 1 Year Access': { bn: 'মাসে মাত্র ₹100 • পুরো 1 বছর আনলিমিটেড', hi: 'केवल ₹100/महीना • पूरे 1 साल का एक्सेस' },
  '₹125/Month • 1 User / 1 Device': { bn: 'মাসে ₹125 • 1 ইউজার / 1 ফোন', hi: '₹125/महीना • 1 यूज़र / 1 डिवाइस' },
  '₹133/Month • 1 User / 1 Device': { bn: 'মাসে ₹133 • 1 ইউজার / 1 ফোন', hi: '₹133/महीना • 1 यूज़र / 1 डिवाइस' },
  'Full PRO Features • 1 User / 1 Device': { bn: 'সব PRO ফিচার • 1 ইউজার / 1 ফোন', hi: 'सभी PRO फीचर • 1 यूज़र / 1 डिवाइस' }
};

function translateProfileAndActivationUI(lang) {
  if (typeof document === 'undefined') return;
  var roots = [document.getElementById('screen-profile'), document.getElementById('screen-activation')];
  roots.forEach(function(root) {
    if (!root) return;
    root.querySelectorAll('label, div, span, button').forEach(function(el) {
      if (el.children.length > 0) return;
      var cur = (el.textContent || '').trim();
      if (!cur) return;
      if (!el.dataset.origProfEn && SW_PROFILE_ACT_I18N[cur]) {
        el.dataset.origProfEn = cur;
      }
      var orig = el.dataset.origProfEn;
      if (!orig) return;
      var target = (lang === 'bn' && SW_PROFILE_ACT_I18N[orig].bn) ? SW_PROFILE_ACT_I18N[orig].bn
                 : ((lang === 'hi' && SW_PROFILE_ACT_I18N[orig].hi) ? SW_PROFILE_ACT_I18N[orig].hi : orig);
      if (el.textContent.trim() !== target) el.textContent = target;
    });
  });
}

(function() {
  if (typeof applyLanguageTranslations === 'function') {
    var _origV105Apply = applyLanguageTranslations;
    applyLanguageTranslations = function(lang) {
      _origV105Apply(lang);
      var activeL = (lang === 'bn' || lang === 'hi' || lang === 'en') ? lang : (typeof currentAppLang !== 'undefined' ? currentAppLang : 'en');
      if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = true;
      try {
        translateProfileAndActivationUI(activeL);
      } finally {
        if (typeof _swI18nApplying !== 'undefined') _swI18nApplying = false;
      }
    };
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('DOMContentLoaded', function() {
      translateProfileAndActivationUI(typeof currentAppLang !== 'undefined' ? currentAppLang : 'en');
    });
  }
})();



// ==================== 3-TAB HOME SWITCHER (ALUMINIUM | uPVC | SS RAILING) v161 ====================
function switchHomeMode(mode) {
  const aluSec = document.getElementById('home_alu_section');
  const upvcSec = document.getElementById('home_upvc_section');
  const ssSec = document.getElementById('home_ss_section');
  const btnAlu = document.getElementById('btnHomeModeAlu');
  const btnUpvc = document.getElementById('btnHomeModeUpvc');
  const btnSs = document.getElementById('btnHomeModeSs');
  if (!aluSec || !upvcSec) return;

  [btnAlu, btnUpvc, btnSs].forEach(function(b) {
    if (b) { b.style.background = 'transparent'; b.style.color = '#334155'; b.style.boxShadow = 'none'; }
  });

  if (mode === 'upvc') {
    aluSec.style.display = 'none';
    upvcSec.style.display = 'block';
    if (ssSec) ssSec.style.display = 'none';
    if (btnUpvc) { btnUpvc.style.background = '#0f766e'; btnUpvc.style.color = '#fff'; }
  } else if (mode === 'ss') {
    aluSec.style.display = 'none';
    upvcSec.style.display = 'none';
    if (ssSec) ssSec.style.display = 'block';
    if (btnSs) { btnSs.style.background = '#0f172a'; btnSs.style.color = '#fbbf24'; }
  } else {
    mode = 'alu';
    aluSec.style.display = 'block';
    upvcSec.style.display = 'none';
    if (ssSec) ssSec.style.display = 'none';
    if (btnAlu) { btnAlu.style.background = '#1e3a8a'; btnAlu.style.color = '#fff'; }
  }
  try { localStorage.setItem('sw_home_mode', mode); } catch (e) {}
  try { if (typeof applyLanguageTranslations === 'function') applyLanguageTranslations(currentAppLang || 'en'); } catch (e) {}
}

function openSsRailingPreset(structType) {
  openScreen('ss_railing', 'SS & GLASS RAILING');
  setTimeout(function() {
    var sel = document.getElementById('ss_struct');
    if (sel && structType) sel.value = structType;
    if (typeof ssRefreshUI === 'function') ssRefreshUI();
  }, 80);
}

function openSsRailingTool(toolType) {
  openScreen('ss_railing', 'SS & GLASS RAILING');
  setTimeout(function() {
    if (typeof ssRefreshUI === 'function') ssRefreshUI();
    var targetId = (toolType === 'weight') ? 'ss_wt_shape' : 'ss_br_l1';
    var el = document.getElementById(targetId);
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 110);
}

function openUpvcFixedPreset() {
  openScreen('upvc_casement', 'uPVC FIXED / VENTILATOR');
  if (document.getElementById('uc_top_cols')) document.getElementById('uc_top_cols').value = '1';
  if (document.getElementById('uc_top_open')) document.getElementById('uc_top_open').value = '0';
  if (document.getElementById('uc_french_mode')) document.getElementById('uc_french_mode').checked = false;
}


// ==================== TOAST HELPER & COLLAPSIBLE PROFILE DEDUCTIONS ====================
(function () {
  var _toastTimer = null;
  window.showAppToast = function (msg) {
    try {
      var text = String(msg === undefined || msg === null ? '' : msg).trim();
      if (!text) return;
      var el = document.getElementById('sw_v149_toast') || document.getElementById('sw_v148_toast');
      if (!el && document.body) {
        el = document.createElement('div');
        el.id = 'sw_v149_toast';
        el.onclick = function () { el.classList.remove('show'); };
        document.body.appendChild(el);
      }
      if (!el) return;
      el.textContent = text;
      el.classList.add('show');
      if (_toastTimer) clearTimeout(_toastTimer);
      _toastTimer = setTimeout(function () { el.classList.remove('show'); }, 3200);
    } catch (e) {}
  };
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    window._nativeAlert = window.alert;
    window.alert = function (msg) {
      if (document && document.body) window.showAppToast(msg);
      else if (typeof window._nativeAlert === 'function') window._nativeAlert(msg);
    };
  }
  function makeProfileDeductionsCollapsible() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.screen div').forEach(function (box) {
      if (box.dataset && box.dataset.swDeductInit) return;
      var firstChild = box.firstElementChild;
      if (!firstChild) return;
      if ((firstChild.textContent || '').toUpperCase().indexOf('PROFILE DEDUCTIONS') === -1) return;
      if (!box.querySelector('input')) return;
      box.dataset.swDeductInit = '1';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sw-deduct-toggle';
      btn.innerHTML = '<span><i class="fa-solid fa-sliders" style="color:#1d4ed8; margin-right:6px;"></i>Profile Deductions (Tap to Edit)</span><i class="fa-solid fa-chevron-down"></i>';
      box.style.display = 'none';
      btn.onclick = function () {
        var open = box.style.display !== 'none';
        box.style.display = open ? 'none' : 'block';
        var ico = btn.querySelector('.fa-chevron-down, .fa-chevron-up');
        if (ico) ico.className = open ? 'fa-solid fa-chevron-down' : 'fa-solid fa-chevron-up';
      };
      if (box.parentNode) box.parentNode.insertBefore(btn, box);
    });
  }
  document.addEventListener('DOMContentLoaded', makeProfileDeductionsCollapsible);
})();


