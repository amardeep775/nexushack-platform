/**
 * NexusHack 2027 - Google Apps Script Web App Bridge
 *
 * Deployment steps:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs.
 * 3. (Recommended) In Project Settings -> Script Properties, add:
 *    APPS_SCRIPT_SECRET = <same value as GOOGLE_APPS_SCRIPT_SECRET in .env>
 * 4. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL into GOOGLE_APPS_SCRIPT_URL in .env
 *    and set GOOGLE_SHEETS_MODE=apps_script.
 */

const DEFAULT_HEADERS = [
  'Registration ID',
  'Registration Date and Time',
  'Team Name',
  'Team Leader Name',
  'Team Leader Email',
  'Team Leader Phone',
  'College Name',
  "All Team Members' Names",
  "All Team Members' Emails",
  "All Team Members' Phone Numbers",
  'Registration Status',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('APPS_SCRIPT_SECRET');

    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonResponse({ ok: false, error: 'Unauthorized webhook secret' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetName = payload.sheetName || 'Registrations';
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(payload.headers || DEFAULT_HEADERS);
      sheet.getRange(1, 1, 1, DEFAULT_HEADERS.length).setFontWeight('bold');
    }

    const action = payload.action || 'append';

    if (action === 'ping') {
      return jsonResponse({ ok: true, message: 'Apps Script connection verified' });
    }

    if (action === 'append') {
      sheet.appendRow(payload.row);
      return jsonResponse({ ok: true, action: 'append', registrationId: payload.registrationId });
    }

    if (action === 'upsert') {
      const idx = findRowByRegistrationId(sheet, payload.registrationId);
      if (idx > 1) {
        sheet.getRange(idx, 1, 1, payload.row.length).setValues([payload.row]);
      } else {
        sheet.appendRow(payload.row);
      }
      return jsonResponse({ ok: true, action: 'upsert', registrationId: payload.registrationId });
    }

    if (action === 'delete') {
      const idx = findRowByRegistrationId(sheet, payload.registrationId);
      if (idx > 1) {
        sheet.deleteRow(idx);
      }
      return jsonResponse({ ok: true, action: 'delete', registrationId: payload.registrationId });
    }

    return jsonResponse({ ok: false, error: 'Unsupported action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function findRowByRegistrationId(sheet, registrationId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;
  const values = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === String(registrationId).trim()) {
      return i + 2;
    }
  }
  return -1;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
