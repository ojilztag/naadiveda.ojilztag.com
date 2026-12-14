/**
 * NAADIVEDA Booking + Consent PDF service
 * Deploy as a Google Apps Script Web App:
 * Execute as: Me
 * Who has access: Anyone (the endpoint accepts only signed requests)
 *
 * Set Script Properties:
 *   API_SECRET = a long random secret shared only with booking.html
 *   DRIVE_FOLDER_ID = optional; omit to create/use a private folder automatically
 *
 * POST JSON: {secret, booking, consent}
 * Returns: {ok, reference, downloadUrl}
 *
 * Client downloads are served through a high-entropy, expiring token.
 * The Drive PDF itself is never made public.
 */

const NDV = {
  FOLDER_NAME: "NAADIVEDA — PRIVATE BOOKING & CONSENT RECORDS",
  PREFIX: "NDV",
  TOKEN_TTL_DAYS: 30,
  MAX_BODY_CHARS: 45000,
  PROP_SEQ: "NDV_BOOKING_SEQUENCE",
  PROP_FOLDER: "DRIVE_FOLDER_ID"
};

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!raw || raw.length > NDV.MAX_BODY_CHARS) return json_({ok:false,error:"Invalid request size."});
    const payload = JSON.parse(raw);
    const secret = PropertiesService.getScriptProperties().getProperty("API_SECRET");
    if (!secret || !constantTimeEqual_(String(payload.secret || ""), secret)) {
      return json_({ok:false,error:"Unauthorized request."});
    }
    const booking = payload.booking || {};
    const consent = payload.consent || {};
    validateRecord_(booking, consent);

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    let reference;
    try {
      const props = PropertiesService.getScriptProperties();
      const seq = Number(props.getProperty(NDV.PROP_SEQ) || "0") + 1;
      props.setProperty(NDV.PROP_SEQ, String(seq));
      reference = NDV.PREFIX + "-" + new Date().getFullYear() + "-" + String(seq).padStart(6, "0");
    } finally {
      lock.releaseLock();
    }

    const createdAt = new Date();
    const token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
    const folder = getPrivateFolder_();
    const html = buildPdfHtml_(reference, booking, consent, createdAt);
    const pdf = HtmlService.createHtmlOutput(html).getBlob().getAs(MimeType.PDF)
      .setName(reference + "-NAADIVEDA-Booking-Consent.pdf");
    const file = folder.createFile(pdf);
    file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);

    const expiry = Date.now() + NDV.TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;
    PropertiesService.getScriptProperties().setProperty("DL_" + token, JSON.stringify({
      fileId: file.getId(), expiry: expiry, reference: reference
    }));
    const base = ScriptApp.getService().getUrl();
    return json_({ok:true, reference:reference, downloadUrl:base + "?download=" + token,
      expiresAt:new Date(expiry).toISOString()});
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ok:false,error:"Could not create the booking record. Please contact NAADIVEDA."});
  }
}

function doGet(e) {
  const token = e && e.parameter && e.parameter.download ? String(e.parameter.download) : "";
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
    return HtmlService.createHtmlOutput("<h2>NAADIVEDA</h2><p>Invalid or missing download link.</p>");
  }
  const key = "DL_" + token;
  const props = PropertiesService.getScriptProperties();
  const record = JSON.parse(props.getProperty(key) || "null");
  if (!record || Date.now() > Number(record.expiry)) {
    if (record) props.deleteProperty(key);
    return HtmlService.createHtmlOutput("<h2>NAADIVEDA</h2><p>This download link has expired. Please contact NAADIVEDA.</p>");
  }
  try {
    const file = DriveApp.getFileById(record.fileId);
    const b64 = Utilities.base64Encode(file.getBlob().getBytes());
    const filename = record.reference + "-NAADIVEDA-Booking-Consent.pdf";
    const page = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>NAADIVEDA PDF Download</title></head>' +
      '<body style="font:16px system-ui;text-align:center;padding:32px;color:#173d2b">' +
      '<h2>NAADIVEDA</h2><p>Your booking and consent record is ready.</p>' +
      '<p id="status">Preparing secure PDF download…</p>' +
      '<a id="download" style="display:inline-block;padding:13px 20px;background:#174b30;color:white;border-radius:10px;text-decoration:none" download="' + escapeHtml_(filename) + '">Download PDF</a>' +
      '<script>(function(){try{var raw=atob("' + b64 + '"),a=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);var u=URL.createObjectURL(new Blob([a],{type:"application/pdf"}));var l=document.getElementById("download");l.href=u;document.getElementById("status").textContent="Booking Reference: ' + escapeJs_(record.reference) + '";l.click();}catch(e){document.getElementById("status").textContent="Automatic download was blocked. Tap Download PDF.";}})();</script>' +
      '</body></html>';
    return HtmlService.createHtmlOutput(page).setTitle("NAADIVEDA — Secure PDF Download");
  } catch (err) {
    console.error(err);
    return HtmlService.createHtmlOutput("<h2>NAADIVEDA</h2><p>Unable to retrieve this record. Please contact NAADIVEDA.</p>");
  }
}

function validateRecord_(b, c) {
  if (!b || !c || c.completed !== true) throw new Error("Booking and completed consent are required.");
  if (!String(b.name || "").trim()) throw new Error("Client name is required.");
  if (String(b.name).trim().toLowerCase() !== String(c.clientName || "").trim().toLowerCase()) {
    throw new Error("Booking and consent names do not match.");
  }
  if (!Array.isArray(c.items) || c.items.length !== 5 || c.items.some(v => v !== true)) {
    throw new Error("All five consent acknowledgements are required.");
  }
}

function getPrivateFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(NDV.PROP_FOLDER);
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) {}
  }
  const folder = DriveApp.createFolder(NDV.FOLDER_NAME);
  folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  props.setProperty(NDV.PROP_FOLDER, folder.getId());
  return folder;
}

function buildPdfHtml_(ref, b, c, createdAt) {
  const esc = escapeHtml_;
  const row = (label, value) => '<tr><th>' + esc(label) + '</th><td>' + esc(value || "Not provided") + '</td></tr>';
  const consentLabels = [
    "Understands service scope, technique, fees and limitations.",
    "Agrees only to the body areas discussed.",
    "Understands intimate areas are excluded, remain covered and are never touched.",
    "Has disclosed relevant health information, allergies and sensitivities.",
    "May pause, refuse or withdraw consent at any time."
  ];
  const checks = consentLabels.map((label, i) => '<li>✓ ' + esc(label) + ' <span>ACKNOWLEDGED</span></li>').join("");
  const areas = Array.isArray(b.areas) ? b.areas.join(", ") : b.areas;
  const concerns = Array.isArray(b.concerns) ? b.concerns.join(", ") : b.concerns;
  const signature = esc(c.clientName) + " — Digital Acknowledgement";
  return '<!doctype html><html><head><meta charset="utf-8"><style>' +
    '@page{size:A4;margin:18mm}body{font:11px Arial,sans-serif;color:#24352b;line-height:1.5}header{border-bottom:3px solid #c8a45f;padding-bottom:12px;margin-bottom:18px}h1{color:#123b28;font: bold 25px Georgia;margin:0}header p{margin:3px 0;color:#68766b;letter-spacing:1px}.ref{float:right;text-align:right;color:#123b28;font-weight:bold}.section{margin:15px 0}h2{font: bold 14px Arial;color:#174b30;border-bottom:1px solid #d9e2d7;padding-bottom:5px}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:6px 8px;border-bottom:1px solid #e7ebe4}th{width:34%;color:#536257;background:#f6f8f3}ul{list-style:none;padding:0}li{padding:7px 9px;margin:5px 0;background:#f5f8f2;border:1px solid #e2e9df}li span{float:right;color:#1b6a3e;font-size:9px;font-weight:bold}.sig{margin-top:24px;padding:14px;border:1px solid #d8c79e;background:#fffaf0}.sig strong{display:block;color:#174b30;font:italic bold 18px Georgia;margin:8px 0}.fine{font-size:9px;color:#667267;margin-top:18px}footer{border-top:1px solid #c8a45f;margin-top:22px;padding-top:8px;color:#68766b;font-size:9px}</style></head><body>' +
    '<header><div class="ref">BOOKING REFERENCE<br>' + esc(ref) + '</div><h1>NAADIVEDA</h1><p>TRADITIONAL WELLNESS CENTRE</p><p>OFFICIAL BOOKING & CLIENT CONSENT RECORD</p></header>' +
    '<p><b>Record created:</b> ' + esc(createdAt.toISOString()) + '</p>' +
    '<div class="section"><h2>01 · CLIENT & BOOKING DETAILS</h2><table>' +
    row("Client name", b.name) + row("Booking type", "Individual — one person per booking") +
    row("Home visit location", b.location) + row("PIN code", b.pin) + row("Service interest", b.category) +
    row("Body areas", areas) + row("Requirements / concerns", concerns) + row("Duration", b.duration) +
    '</table></div><div class="section"><h2>02 · CLIENT-PROVIDED HEALTH INFORMATION</h2><table>' +
    row("Recent injury / surgery", b.injury) + row("Tingling / numbness / weakness", b.sensation) +
    row("Oil / skin sensitivity", b.allergy) + row("Relevant health condition", b.healthCondition) +
    row("Current medication", b.medication) + '</table></div>' +
    '<div class="section"><h2>03 · CONSENT CHECKLIST</h2><p>Client confirmed the following acknowledgements:</p><ul>' + checks + '</ul>' +
    row("Consent date", c.date) + row("Acknowledged at (UTC)", c.acknowledgedAt) + '</div>' +
    '<div class="sig"><b>CLIENT DIGITAL ACKNOWLEDGEMENT</b><strong>' + signature + '</strong>' +
    '<div>Status: Acknowledged · System recorded date/time: ' + esc(c.acknowledgedAt || createdAt.toISOString()) + '</div>' +
    '<div class="fine">This is a system-generated acknowledgement record associated with the client name and completed consent checklist. It is not a handwritten signature, certified electronic signature, or independent identity verification. Consent must be reconfirmed in person before the session.</div></div>' +
    '<footer>NAADIVEDA · Confidential client record · Private administrative copy · Download link expires after ' + NDV.TOKEN_TTL_DAYS + ' days.</footer></body></html>';
}

function escapeHtml_(v) {
  return String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function escapeJs_(v) { return String(v || "").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/[\r\n]/g," "); }
function constantTimeEqual_(a, b) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
