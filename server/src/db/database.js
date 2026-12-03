import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

let dbInstance = null;

const DEFAULT_SETTINGS = {
  hackathon_name: 'NEXUSHACK 2027',
  min_team_size: '2',
  max_team_size: '4',
  registration_open: 'true',
  registration_deadline: '2027-03-15T23:59:59.000Z',
  allow_team_edits_when_approved: 'false',
};

export function getDb(customPath) {
  if (dbInstance) return dbInstance;

  const targetPath = customPath || env.dbPath;
  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new DatabaseSync(targetPath);
  db.exec(schemaSql);

  const now = new Date().toISOString();
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)'
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, value, now);
  }

  // Seed default welcome announcement if empty
  const annCount = db.prepare('SELECT COUNT(*) AS count FROM announcements').get();
  if (annCount.count === 0) {
    db.prepare(
      'INSERT INTO announcements (title, message, priority, created_by, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(
      'Welcome to NexusHack 2027!',
      'Registrations are officially open. Complete your team profile, monitor your approval status here, and stay tuned for mentor office hours and API credit drops.',
      'important',
      'NexusHack Organizing Team',
      now
    );
  }

  // Ensure an initial admin exists if none exist yet
  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get();
  if (adminCount.count === 0) {
    const hash = bcrypt.hashSync(env.adminSeed.password, 12);
    db.prepare(
      'INSERT INTO admins (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)'
    ).run(env.adminSeed.name, env.adminSeed.email, hash, now);
  }

  dbInstance = db;
  return dbInstance;
}

export function getSettingsMap() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return {
    hackathonName: map.hackathon_name || DEFAULT_SETTINGS.hackathon_name,
    minTeamSize: Math.max(1, Number(map.min_team_size || DEFAULT_SETTINGS.min_team_size)),
    maxTeamSize: Math.max(1, Number(map.max_team_size || DEFAULT_SETTINGS.max_team_size)),
    registrationOpen: (map.registration_open ?? DEFAULT_SETTINGS.registration_open) === 'true',
    registrationDeadline: map.registration_deadline || DEFAULT_SETTINGS.registration_deadline,
    allowTeamEditsWhenApproved:
      (map.allow_team_edits_when_approved ?? DEFAULT_SETTINGS.allow_team_edits_when_approved) ===
      'true',
  };
}
