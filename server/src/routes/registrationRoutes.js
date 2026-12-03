import { Router } from 'express';
import { registrationLimiter } from '../middleware/rateLimiter.js';
import { registerTeamSchema, validateBody } from '../middleware/validate.js';
import { registerTeam } from '../services/registrationService.js';

const router = Router();

router.post('/', registrationLimiter, validateBody(registerTeamSchema), async (req, res, next) => {
  try {
    const result = await registerTeam(req.validated);
    return res.status(result.alreadySubmitted ? 200 : 201).json({
      message: result.alreadySubmitted
        ? 'Your team registration was already recorded.'
        : 'Team registered and synced to Google Sheets successfully.',
      alreadySubmitted: result.alreadySubmitted,
      team: result.team,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
