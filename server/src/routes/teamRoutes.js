import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  changePasswordSchema,
  updateTeamProfileSchema,
  validateBody,
} from '../middleware/validate.js';
import { hydrateTeam, updateTeamByLeader } from '../services/registrationService.js';

const router = Router();

router.use(requireAuth, requireRole('team'));

router.get('/me', (req, res) => {
  const db = getDb();
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.user.id);
  if (!team) {
    return res.status(404).json({ error: 'Team registration not found.' });
  }
  return res.json({ team: hydrateTeam(db, team) });
});

router.put('/me', validateBody(updateTeamProfileSchema), async (req, res, next) => {
  try {
    const updated = await updateTeamByLeader(req.user.id, req.validated);
    return res.json({
      message: 'Team details updated and synced successfully.',
      team: updated,
    });
  } catch (err) {
    return next(err);
  }
});

router.put('/password', validateBody(changePasswordSchema), async (req, res, next) => {
  try {
    const db = getDb();
    const team = db.prepare('SELECT id, password_hash FROM teams WHERE id = ?').get(req.user.id);
    if (!team) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    const valid = await bcrypt.compare(req.validated.currentPassword, team.password_hash);
    if (!valid) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(req.validated.newPassword, 12);
    db.prepare('UPDATE teams SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      newHash,
      new Date().toISOString(),
      req.user.id
    );

    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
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

export default router;
