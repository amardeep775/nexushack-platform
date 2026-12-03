import fs from 'node:fs';
import path from 'node:path';
import { google } from 'googleapis';
import { env } from '../config/env.js';

export const SHEET_HEADERS = [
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

function formatTeamRow(team) {
  const members = Array.isArray(team.members) ? team.members : [];
  const memberNames = members.map((m) => m.fullName || m.full_name).join(', ') || 'None (Solo Leader)';
  const memberEmails = members.map((m) => m.email).join(', ') || 'N/A';
  const memberPhones = members.map((m) => m.phone).join(', ') || 'N/A';

  return [
    team.registrationId,
    team.createdAt,
    team.teamName,
    team.leaderName,
    team.leaderEmail,
    team.leaderPhone,
    team.collegeName,
    memberNames,
    memberEmails,
    memberPhones,
    team.status || 'Pending',
  ];
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLines(content) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i += 1) {
    const ch = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.some((v) => v.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function getLocalLedgerPath() {
  return path.join(env.serverRoot, 'data', 'sheets_ledger.csv');
}

function writeLocalLedger(rows) {
  const ledgerPath = getLocalLedgerPath();
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  const csvContent = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n') + '\n';
  fs.writeFileSync(ledgerPath, csvContent, 'utf8');
}

function readLocalLedger() {
  const ledgerPath = getLocalLedgerPath();
  if (!fs.existsSync(ledgerPath)) {
    return [SHEET_HEADERS];
  }
  const parsed = parseCsvLines(fs.readFileSync(ledgerPath, 'utf8'));
  return parsed.length > 0 ? parsed : [SHEET_HEADERS];
}

function getSheetsClient() {
  const { spreadsheetId, serviceAccountEmail, privateKey } = env.googleSheets;
  if (!spreadsheetId || !serviceAccountEmail || !privateKey) {
    throw new Error(
      'Google Sheets API credentials are incomplete. Set GOOGLE_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY.'
    );
  }

  const auth = new google.auth.JWT({
    email: serviceAccountEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

async function ensureSheetHeaders(sheets) {
  const { spreadsheetId, sheetName } = env.googleSheets;
  const headerRange = `${sheetName}!A1:K1`;
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: headerRange,
  });

  const firstRow = existing.data.values?.[0] || [];
  if (firstRow.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: headerRange,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [SHEET_HEADERS],
      },
    });
  }
}

async function callAppsScript(payload) {
  const { appsScriptUrl, appsScriptSecret } = env.googleSheets;
  if (!appsScriptUrl) {
    throw new Error('GOOGLE_APPS_SCRIPT_URL is not configured.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: appsScriptSecret || undefined,
        ...payload,
      }),
      signal: controller.signal,
    });

    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }

    if (!response.ok || (json && json.ok === false)) {
      throw new Error(json?.error || `Google Apps Script request failed (${response.status}).`);
    }

    return json || { ok: true };
  } finally {
    clearTimeout(timeout);
  }
}

export function getGoogleSheetsStatus() {
  const mode = env.googleSheets.mode;
  const configured =
    mode === 'service_account'
      ? Boolean(
          env.googleSheets.spreadsheetId &&
            env.googleSheets.serviceAccountEmail &&
            env.googleSheets.privateKey
        )
      : mode === 'apps_script'
        ? Boolean(env.googleSheets.appsScriptUrl)
        : true;

  return {
    mode,
    configured,
    sheetName: env.googleSheets.sheetName,
    spreadsheetIdMasked: env.googleSheets.spreadsheetId
      ? `${env.googleSheets.spreadsheetId.slice(0, 6)}...${env.googleSheets.spreadsheetId.slice(-4)}`
      : null,
    localLedgerPath: mode === 'local_ledger' ? 'server/data/sheets_ledger.csv' : null,
  };
}

export async function appendRegistrationToSheet(team) {
  const row = formatTeamRow(team);
  const mode = env.googleSheets.mode;

  if (mode === 'service_account') {
    const sheets = getSheetsClient();
    await ensureSheetHeaders(sheets);
    await sheets.spreadsheets.values.append({
      spreadsheetId: env.googleSheets.spreadsheetId,
      range: `${env.googleSheets.sheetName}!A:K`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [row],
      },
    });
    return { synced: true, target: 'google_sheets_api' };
  }

  if (mode === 'apps_script') {
    await callAppsScript({
      action: 'append',
      sheetName: env.googleSheets.sheetName,
      headers: SHEET_HEADERS,
      row,
      registrationId: team.registrationId,
    });
    return { synced: true, target: 'google_apps_script' };
  }

  // Local ledger fallback for development & testing without credentials
  const rows = readLocalLedger();
  const existingIdx = rows.findIndex((r, idx) => idx > 0 && r[0] === team.registrationId);
  if (existingIdx >= 0) {
    rows[existingIdx] = row;
  } else {
    rows.push(row);
  }
  writeLocalLedger(rows);
  return { synced: true, target: 'local_ledger' };
}

export async function updateRegistrationInSheet(team) {
  const row = formatTeamRow(team);
  const mode = env.googleSheets.mode;

  if (mode === 'service_account') {
    const sheets = getSheetsClient();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: env.googleSheets.spreadsheetId,
      range: `${env.googleSheets.sheetName}!A:A`,
    });
    const colA = res.data.values || [];
    const rowIndex = colA.findIndex((cell) => cell[0] === team.registrationId);
    if (rowIndex > 0) {
      const sheetRowNumber = rowIndex + 1;
      await sheets.spreadsheets.values.update({
        spreadsheetId: env.googleSheets.spreadsheetId,
        range: `${env.googleSheets.sheetName}!A${sheetRowNumber}:K${sheetRowNumber}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [row] },
      });
    } else {
      await appendRegistrationToSheet(team);
    }
    return { synced: true, target: 'google_sheets_api' };
  }

  if (mode === 'apps_script') {
    await callAppsScript({
      action: 'upsert',
      sheetName: env.googleSheets.sheetName,
      headers: SHEET_HEADERS,
      row,
      registrationId: team.registrationId,
    });
    return { synced: true, target: 'google_apps_script' };
  }

  const rows = readLocalLedger();
  const existingIdx = rows.findIndex((r, idx) => idx > 0 && r[0] === team.registrationId);
  if (existingIdx >= 0) {
    rows[existingIdx] = row;
  } else {
    rows.push(row);
  }
  writeLocalLedger(rows);
  return { synced: true, target: 'local_ledger' };
}

export async function deleteRegistrationFromSheet(registrationId) {
  const mode = env.googleSheets.mode;

  if (mode === 'service_account') {
    const sheets = getSheetsClient();
    const meta = await sheets.spreadsheets.get({
      spreadsheetId: env.googleSheets.spreadsheetId,
    });
    const sheetMeta = meta.data.sheets?.find(
      (s) => s.properties?.title === env.googleSheets.sheetName
    );
    if (!sheetMeta) return { synced: false, target: 'google_sheets_api' };

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: env.googleSheets.spreadsheetId,
      range: `${env.googleSheets.sheetName}!A:A`,
    });
    const colA = res.data.values || [];
    const rowIndex = colA.findIndex((cell) => cell[0] === registrationId);
    if (rowIndex > 0) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: env.googleSheets.spreadsheetId,
        requestBody: {
          requests: [
            {
              deleteDimension: {
                range: {
                  sheetId: sheetMeta.properties.sheetId,
                  dimension: 'ROWS',
                  startIndex: rowIndex,
                  endIndex: rowIndex + 1,
                },
              },
            },
          ],
        },
      });
    }
    return { synced: true, target: 'google_sheets_api' };
  }

  if (mode === 'apps_script') {
    await callAppsScript({
      action: 'delete',
      sheetName: env.googleSheets.sheetName,
      registrationId,
    });
    return { synced: true, target: 'google_apps_script' };
  }

  const rows = readLocalLedger();
  const filtered = rows.filter((r, idx) => idx === 0 || r[0] !== registrationId);
  writeLocalLedger(filtered);
  return { synced: true, target: 'local_ledger' };
}

export async function testGoogleSheetsConnection() {
  const mode = env.googleSheets.mode;

  if (mode === 'service_account') {
    const sheets = getSheetsClient();
    const meta = await sheets.spreadsheets.get({
      spreadsheetId: env.googleSheets.spreadsheetId,
      fields: 'properties.title,sheets.properties.title',
    });
    await ensureSheetHeaders(sheets);
    return {
      ok: true,
      mode,
      message: `Connected to spreadsheet "${meta.data.properties?.title || 'Google Sheet'}"`,
    };
  }

  if (mode === 'apps_script') {
    await callAppsScript({ action: 'ping', sheetName: env.googleSheets.sheetName });
    return {
      ok: true,
      mode,
      message: 'Google Apps Script webhook responded successfully.',
    };
  }

  const rows = readLocalLedger();
  writeLocalLedger(rows);
  return {
    ok: true,
    mode,
    message: `Local Sheet Ledger active (${rows.length - 1} synced rows in server/data/sheets_ledger.csv). Switch GOOGLE_SHEETS_MODE in .env to enable live Google Sheets sync.`,
  };
}
