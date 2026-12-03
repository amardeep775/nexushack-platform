import { Router } from 'express';
import * as XLSX from 'xlsx';
import { getDb, getSettingsMap } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  adminStatusSchema,
  adminUpdateTeamSchema,
  announcementSchema,
  settingsSchema,
  validateBody,
} from '../middleware/validate.js';
import {
  deleteTeamByAdmin,
  hydrateTeam,
  updateTeamByAdmin,
  updateTeamStatusByAdmin,
} from '../services/registrationService.js';
import {
  getGoogleSheetsStatus,
  SHEET_HEADERS,
  testGoogleSheetsConnection,
} from '../services/googleSheets.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/overview', (_req, res) => {
  const db = getDb();
  const teams = db.prepare('SELECT * FROM teams ORDER BY datetime(created_at) DESC, id DESC').all();
  const memberCounts = db
    .prepare('SELECT team_id, COUNT(*) AS count FROM team_members GROUP BY team_id')
    .all();

  const memberCountMap = new Map(memberCounts.map((r) => [r.team_id, r.count]));
  let totalParticipants = 0;
  let approvedCount = 0;
  let pendingCount = 0;
  let rejectedCount = 0;
  const collegeMap = new Map();
  const trackMap = new Map();
  const dayMap = new Map();

  for (const t of teams) {
    totalParticipants += 1 + (memberCountMap.get(t.id) || 0);
    if (t.status === 'Approved') approvedCount += 1;
    else if (t.status === 'Rejected') rejectedCount += 1;
    else pendingCount += 1;

    const college = t.college_name.trim();
    collegeMap.set(college, (collegeMap.get(college) || 0) + 1);

    const track = t.track || 'Open Innovation';
    trackMap.set(track, (trackMap.get(track) || 0) + 1);

    const day = t.created_at.slice(0, 10);
    dayMap.set(day, (dayMap.get(day) || 0) + 1);
  }

  const topColleges = Array.from(collegeMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const trackBreakdown = Array.from(trackMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const registrationsByDay = Array.from(dayMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, registrations]) => ({ date, registrations }));

  const recentTeams = teams.slice(0, 6).map((t) => hydrateTeam(db, t));

  res.json({
    stats: {
      totalTeams: teams.length,
      totalParticipants,
      totalColleges: collegeMap.size,
      approvedCount,
      pendingCount,
      rejectedCount,
    },
    analytics: {
      registrationsByDay,
      statusBreakdown: [
        { name: 'Approved', value: approvedCount, color: '#10b981' },
        { name: 'Pending', value: pendingCount, color: '#f59e0b' },
        { name: 'Rejected', value: rejectedCount, color: '#f43f5e' },
      ],
      topColleges,
      trackBreakdown,
    },
    recentTeams,
    sheetsStatus: getGoogleSheetsStatus(),
  });
});

router.get('/teams', (req, res) => {
  const db = getDb();
  const search = (req.query.search || '').toString().trim().toLowerCase();
  const status = (req.query.status || '').toString().trim();
  const college = (req.query.college || '').toString().trim().toLowerCase();

  let rows = db.prepare('SELECT * FROM teams ORDER BY datetime(created_at) DESC, id DESC').all();

  if (search) {
    rows = rows.filter(
      (t) =>
        t.team_name.toLowerCase().includes(search) ||
        t.registration_id.toLowerCase().includes(search) ||
        t.leader_name.toLowerCase().includes(search) ||
        t.leader_email.toLowerCase().includes(search)
    );
  }

  if (status && status !== 'All') {
    rows = rows.filter((t) => t.status === status);
  }

  if (college && college !== 'all') {
    rows = rows.filter((t) => t.college_name.toLowerCase() === college);
  }

  const allColleges = db
    .prepare('SELECT DISTINCT college_name AS collegeName FROM teams ORDER BY college_name ASC')
    .all()
    .map((r) => r.collegeName);

  res.json({
    teams: rows.map((t) => hydrateTeam(db, t)),
    colleges: allColleges,
  });
});

router.get('/teams/:id', (req, res) => {
  const db = getDb();
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(Number(req.params.id));
  if (!team) {
    return res.status(404).json({ error: 'Team not found.' });
  }
  return res.json({ team: hydrateTeam(db, team) });
});

router.patch('/teams/:id/status', validateBody(adminStatusSchema), async (req, res, next) => {
  try {
    const updated = await updateTeamStatusByAdmin(
      Number(req.params.id),
      req.validated.status,
      req.validated.reviewNote
    );
    return res.json({
      message: `Team marked as ${req.validated.status} and synced.`,
      team: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/teams/:id', validateBody(adminUpdateTeamSchema), async (req, res, next) => {
  try {
    const updated = await updateTeamByAdmin(Number(req.params.id), req.validated);
    return res.json({
      message: 'Registration updated and synced successfully.',
      team: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/teams/:id', async (req, res, next) => {
  try {
    const result = await deleteTeamByAdmin(Number(req.params.id));
    return res.json({
      message: `Registration ${result.registrationId} deleted.`,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/members', (req, res) => {
  const db = getDb();
  const search = (req.query.search || '').toString().trim().toLowerCase();
  const teams = db.prepare('SELECT * FROM teams ORDER BY datetime(created_at) DESC').all();

  const participants = [];
  for (const t of teams) {
    participants.push({
      key: `leader-${t.id}`,
      teamId: t.id,
      registrationId: t.registration_id,
      teamName: t.team_name,
      role: 'Team Leader',
      fullName: t.leader_name,
      email: t.leader_email,
      phone: t.leader_phone,
      collegeName: t.college_name,
      status: t.status,
    });

    const members = db
      .prepare('SELECT * FROM team_members WHERE team_id = ? ORDER BY member_order ASC')
      .all(t.id);
    for (const m of members) {
      participants.push({
        key: `member-${m.id}`,
        teamId: t.id,
        registrationId: t.registration_id,
        teamName: t.team_name,
        role: 'Member',
        fullName: m.full_name,
        email: m.email,
        phone: m.phone,
        collegeName: m.college_name,
        status: t.status,
      });
    }
  }

  const filtered = search
    ? participants.filter(
        (p) =>
          p.fullName.toLowerCase().includes(search) ||
          p.email.toLowerCase().includes(search) ||
          p.teamName.toLowerCase().includes(search) ||
          p.registrationId.toLowerCase().includes(search) ||
          p.collegeName.toLowerCase().includes(search)
      )
    : participants;

  res.json({ participants: filtered, total: filtered.length });
});

router.get('/export', (req, res) => {
  const format = (req.query.format || 'csv').toString().toLowerCase();
  const db = getDb();
  const teams = db
    .prepare('SELECT * FROM teams ORDER BY datetime(created_at) DESC, id DESC')
    .all()
    .map((t) => hydrateTeam(db, t));

  const rows = [
    [...SHEET_HEADERS, 'Track'],
    ...teams.map((t) => [
      t.registrationId,
      t.createdAt,
      t.teamName,
      t.leaderName,
      t.leaderEmail,
      t.leaderPhone,
      t.collegeName,
      t.members.map((m) => m.fullName).join(', ') || 'None',
      t.members.map((m) => m.email).join(', ') || 'N/A',
      t.members.map((m) => m.phone).join(', ') || 'N/A',
      t.status,
      t.track,
    ]),
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Registrations');

  if (format === 'xlsx') {
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="nexushack-2027-registrations.xlsx"'
    );
    return res.send(buffer);
  }

  const csv = XLSX.utils.sheet_to_csv(ws);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="nexushack-2027-registrations.csv"');
  return res.send(csv);
});

router.get('/announcements', (_req, res) => {
  const db = getDb();
  const announcements = db
    .prepare(
      'SELECT id, title, message, priority, created_by AS createdBy, created_at AS createdAt FROM announcements ORDER BY datetime(created_at) DESC, id DESC'
    )
    .all();
  res.json({ announcements });
});

router.post('/announcements', validateBody(announcementSchema), (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      'INSERT INTO announcements (title, message, priority, created_by, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(
      req.validated.title,
      req.validated.message,
      req.validated.priority,
      req.user.name || req.user.email,
      now
    );

  const created = db
    .prepare(
      'SELECT id, title, message, priority, created_by AS createdBy, created_at AS createdAt FROM announcements WHERE id = ?'
    )
    .get(Number(result.lastInsertRowid));

  res.status(201).json({
    message: 'Announcement broadcast to all teams.',
    announcement: created,
  });
});

router.delete('/announcements/:id', (req, res) => {
  const db = getDb();
  const info = db.prepare('DELETE FROM announcements WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Announcement not found.' });
  }
  return res.json({ deleted: true });
});

router.get('/settings', (_req, res) => {
  res.json({
    settings: getSettingsMap(),
    sheetsStatus: getGoogleSheetsStatus(),
  });
});

router.put('/settings', validateBody(settingsSchema), (req, res) => {
  const db = getDb();
  const now = new Date().toISOString();
  const entries = {
    hackathon_name: req.validated.hackathonName,
    min_team_size: String(req.validated.minTeamSize),
    max_team_size: String(req.validated.maxTeamSize),
    registration_open: String(req.validated.registrationOpen),
    registration_deadline: new Date(req.validated.registrationDeadline).toISOString(),
    allow_team_edits_when_approved: String(req.validated.allowTeamEditsWhenApproved),
  };

  const upsert = db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
  );
  for (const [k, v] of Object.entries(entries)) {
    upsert.run(k, v, now);
  }

  res.json({
    message: 'Platform settings saved.',
    settings: getSettingsMap(),
  });
});

router.post('/settings/test-sheets', async (_req, res, next) => {
  try {
    const result = await testGoogleSheetsConnection();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
