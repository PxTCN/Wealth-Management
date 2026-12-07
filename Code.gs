// วางโค้ดนี้ใน Extensions → Apps Script ของ Google Sheet แล้ว Deploy เป็น Web app
const TOKEN = 'ตั้งรหัสของคุณที่นี่';   // ตั้งรหัสอะไรก็ได้ (ยาวๆ) แล้วใส่รหัสเดียวกันในแอป

function doGet(e) { return out(handle(e.parameter, null)); }
function doPost(e) { const b = JSON.parse(e.postData.contents); return out(handle(b, b)); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function handle(p, b) {
  if (p.token !== TOKEN) return {ok: false, error: 'รหัสไม่ถูกต้อง'};
  const ss = SpreadsheetApp.getActive(), tz = ss.getSpreadsheetTimeZone();
  if (p.action === 'read') {
    const tabs = {};
    ss.getSheets().forEach(function (s) {
      tabs[s.getName()] = s.getDataRange().getValues().map(function (r) {
        return r.map(function (c) { return c instanceof Date ? Utilities.formatDate(c, tz, 'yyyy-MM-dd') : c; });
      });
    });
    return {ok: true, tabs: tabs};
  }
  if (p.action === 'write') {
    Object.keys(b.tabs).forEach(function (name) {
      const v = b.tabs[name], s = ss.getSheetByName(name) || ss.insertSheet(name);
      s.clear();
      if (!v.length) return;
      const w = v[0].length;
      (b.text && b.text[name] || []).forEach(function (c) { s.getRange(1, c, v.length, 1).setNumberFormat('@'); });
      s.getRange(1, 1, v.length, w).setValues(v);
    });
    return {ok: true};
  }
  return {ok: false, error: 'ไม่รู้จักคำสั่ง'};
}
