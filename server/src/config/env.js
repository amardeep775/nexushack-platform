import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../..');
const repoRoot = path.resolve(serverRoot, '..');

// Load server/.env first, then fallback to root .env
dotenv.config({ path: path.join(serverRoot, '.env') });
dotenv.config({ path: path.join(repoRoot, '.env') });

const rawMode = (process.env.GOOGLE_SHEETS_MODE || 'local_ledger').trim().toLowerCase();
const validModes = new Set(['service_account', 'apps_script', 'local_ledger']);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5001),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'nexushack-dev-only-jwt-secret-change-in-production-2027'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dbPath: path.resolve(serverRoot, process.env.DB_PATH || './data/nexushack.db'),
  serverRoot,
  adminSeed: {
    name: process.env.ADMIN_NAME || 'Platform Administrator',
    email: (process.env.ADMIN_EMAIL || 'admin@nexushack.dev').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || 'Admin@Nexus2027!',
  },
  googleSheets: {
    mode: validModes.has(rawMode) ? rawMode : 'local_ledger',
    spreadsheetId: (process.env.GOOGLE_SPREADSHEET_ID || '').trim(),
    sheetName: (process.env.GOOGLE_SHEET_NAME || 'Registrations').trim(),
    serviceAccountEmail: (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim(),
    privateKey: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim(),
    appsScriptUrl: (process.env.GOOGLE_APPS_SCRIPT_URL || '').trim(),
    appsScriptSecret: (process.env.GOOGLE_APPS_SCRIPT_SECRET || '').trim(),
  },
};

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET must be set in production.');
}
