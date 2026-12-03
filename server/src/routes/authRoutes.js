import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { getDb } from '../db/database.js';
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { loginSchema, validateBody } from '../middleware/validate.js';
import { hydrateTeam } from '../services/registrationService.js';

const router = Router();

router.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password, role } = req.validated;
    const db = getDb();

    if (role === 'admin') {
      const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email);
      if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
        return res.status(401).json({ error: 'Invalid admin email or password.' });
      }

      const token = signToken({ id: admin.id, email: admin.email, name: admin.name, role: 'admin' });
      setAuthCookie(res, token);

      return res.json({
        user: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: 'admin',
        },
      });
    }

    const team = db.prepare('SELECT * FROM teams WHERE leader_email = ?').get(email);
    if (!team || !(await bcrypt.compare(password, team.password_hash))) {
      return res.status(401).json({ error: 'Invalid team leader email or password.' });
    }

    const token = signToken({
      id: team.id,
      email: team.leader_email,
      registrationId: team.registration_id,
      teamName: team.team_name,
      role: 'team',
    });
    setAuthCookie(res, token);

    return res.json({
      user: {
        id: team.id,
        email: team.leader_email,
        name: team.leader_name,
        teamName: team.team_name,
        registrationId: team.registration_id,
        role: 'team',
      },
      team: hydrateTeam(db, team),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true, message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, (req, res) => {
  const db = getDb();
  if (req.user.role === 'admin') {
    const admin = db
      .prepare('SELECT id, name, email, created_at AS createdAt FROM admins WHERE id = ?')
      .get(req.user.id);
    if (!admin) {
      clearAuthCookie(res);
      return res.status(401).json({ error: 'Admin account no longer exists.' });
    }
    return res.json({ user: { ...admin, role: 'admin' } });
  }

  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.user.id);
  if (!team) {
    clearAuthCookie(res);
    return res.status(401).json({ error: 'Team registration no longer exists.' });
  }

  return res.json({
    user: {
      id: team.id,
      email: team.leader_email,
      name: team.leader_name,
      teamName: team.team_name,
      registrationId: team.registration_id,
      role: 'team',
    },
    team: hydrateTeam(db, team),
  });
});

export default router;
