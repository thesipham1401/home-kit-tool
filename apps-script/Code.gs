var SECRET = 'change-me-shared-secret'; // must equal SHARED_SECRET in src/config.ts
var SHEET_NAME = 'Scans';
var CCCD_COL = 1;       // column A
var SCANDATE_COL = 10;  // column J

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) {
      return jsonOut({ status: 'error', message: 'Unauthorized' });
    }
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    sheet.getRange(1, CCCD_COL, sheet.getMaxRows(), 1).setNumberFormat('@');
    var existingDate = findScanDateByCccd(sheet, String(body.cccdNumber));
    if (existingDate !== null) {
      return jsonOut({ status: 'duplicate', firstScanDate: existingDate });
    }
    sheet.appendRow(body.row);
    return jsonOut({ status: 'ok' });
  } catch (err) {
    return jsonOut({ status: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function findScanDateByCccd(sheet, cccd) {
  var last = sheet.getLastRow();
  if (last < 2) return null; // row 1 is the header
  var values = sheet.getRange(2, 1, last - 1, SCANDATE_COL).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][CCCD_COL - 1]) === cccd) {
      return String(values[i][SCANDATE_COL - 1]);
    }
  }
  return null;
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
