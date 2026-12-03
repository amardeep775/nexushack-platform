import { z } from 'zod';

const phoneRegex = /^[+]?[\d\s\-().]{7,20}$/;

const cleanStr = (min, max, label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);

const emailField = (label = 'Email') =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .toLowerCase()
    .email(`Please enter a valid ${label.toLowerCase()}`);

const phoneField = (label = 'Phone number') =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .regex(phoneRegex, `Please enter a valid ${label.toLowerCase()} (7-20 digits)`)
    .refine((val) => val.replace(/\D/g, '').length >= 10, {
      message: `${label} must contain at least 10 digits`,
    });

export const memberSchema = z.object({
  fullName: cleanStr(2, 80, 'Member full name'),
  email: emailField('Member email'),
  phone: phoneField('Member phone number'),
  collegeName: cleanStr(2, 120, 'Member college / university'),
});

export const registerTeamSchema = z.object({
  teamName: cleanStr(2, 60, 'Team name'),
  leaderName: cleanStr(2, 80, 'Team leader name'),
  leaderEmail: emailField('Team leader email'),
  leaderPhone: phoneField('Team leader phone number'),
  collegeName: cleanStr(2, 120, 'College / University name'),
  track: z.string().trim().min(2).max(80).optional().default('AI & Autonomous Agents'),
  projectIdea: z.string().trim().max(500).optional().default(''),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password must be at most 100 characters'),
  members: z.array(memberSchema).default([]),
  idempotencyKey: z.string().trim().max(120).optional(),
});

export const loginSchema = z.object({
  email: emailField('Email'),
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
  role: z.enum(['team', 'admin']),
});

export const updateTeamProfileSchema = z.object({
  leaderName: cleanStr(2, 80, 'Team leader name'),
  leaderPhone: phoneField('Team leader phone number'),
  collegeName: cleanStr(2, 120, 'College / University name'),
  track: z.string().trim().min(2).max(80),
  projectIdea: z.string().trim().max(500).optional().default(''),
  members: z.array(memberSchema).default([]),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100, 'New password must be at most 100 characters'),
});

export const adminStatusSchema = z.object({
  status: z.enum(['Pending', 'Approved', 'Rejected']),
  reviewNote: z.string().trim().max(400).optional().default(''),
});

export const adminUpdateTeamSchema = z.object({
  teamName: cleanStr(2, 60, 'Team name'),
  leaderName: cleanStr(2, 80, 'Team leader name'),
  leaderEmail: emailField('Team leader email'),
  leaderPhone: phoneField('Team leader phone number'),
  collegeName: cleanStr(2, 120, 'College / University name'),
  track: z.string().trim().min(2).max(80),
  projectIdea: z.string().trim().max(500).optional().default(''),
  status: z.enum(['Pending', 'Approved', 'Rejected']),
  reviewNote: z.string().trim().max(400).optional().default(''),
  members: z.array(memberSchema).default([]),
});

export const announcementSchema = z.object({
  title: cleanStr(3, 120, 'Title'),
  message: cleanStr(5, 1000, 'Message'),
  priority: z.enum(['info', 'important', 'urgent']).default('info'),
});

export const settingsSchema = z
  .object({
    hackathonName: cleanStr(2, 60, 'Hackathon name'),
    minTeamSize: z.coerce.number().int().min(1).max(6),
    maxTeamSize: z.coerce.number().int().min(1).max(10),
    registrationOpen: z.boolean(),
    registrationDeadline: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
      message: 'Valid ISO date is required for registration deadline',
    }),
    allowTeamEditsWhenApproved: z.boolean(),
  })
  .refine((data) => data.minTeamSize <= data.maxTeamSize, {
    message: 'Minimum team size cannot exceed maximum team size',
    path: ['minTeamSize'],
  });

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return res.status(400).json({
        error: details[0]?.message || 'Invalid input data',
        details,
      });
    }
    req.validated = parsed.data;
    return next();
  };
}
