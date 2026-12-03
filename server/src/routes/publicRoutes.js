import { Router } from 'express';
import { getDb, getSettingsMap } from '../db/database.js';

const router = Router();

export const TRACKS = [
  'AI & Autonomous Agents',
  'Web3 & Zero-Knowledge Security',
  'FinTech & Real-Time Payments',
  'HealthTech & Bio-Intelligence',
  'ClimateTech & Smart Grids',
  'Open Innovation',
];

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'nexushack-api', timestamp: new Date().toISOString() });
});

router.get('/config', (_req, res) => {
  const settings = getSettingsMap();
  const db = getDb();
  const teamCountRow = db.prepare('SELECT COUNT(*) AS count FROM teams').get();
  const memberCountRow = db.prepare('SELECT COUNT(*) AS count FROM team_members').get();
  const collegeCountRow = db
    .prepare('SELECT COUNT(DISTINCT LOWER(TRIM(college_name))) AS count FROM teams')
    .get();

  res.json({
    ...settings,
    tracks: TRACKS,
    stats: {
      registeredTeams: teamCountRow.count,
      totalParticipants: teamCountRow.count + memberCountRow.count,
      collegesRepresented: collegeCountRow.count,
    },
  });
});

export default router;
