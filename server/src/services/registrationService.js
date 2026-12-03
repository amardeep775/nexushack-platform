import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { getDb, getSettingsMap } from '../db/database.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  appendRegistrationToSheet,
  deleteRegistrationFromSheet,
  updateRegistrationInSheet,
} from './googleSheets.js';

function generateRegistrationId(db) {
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const bytes = crypto.randomBytes(6);
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += charset[bytes[i] % charset.length];
    }
    const candidate = `NXH-2027-${suffix}`;
    const exists = db.prepare('SELECT id FROM teams WHERE registration_id = ?').get(candidate);
    if (!exists) return candidate;
  }
  throw new AppError('Could not generate unique registration ID. Please retry.', 500);
}

function assertTeamSizeAndEmails(leaderEmail, members, minSize, maxSize) {
  const totalSize = 1 + members.length;
  if (totalSize < minSize) {
    const minAdditional = Math.max(0, minSize - 1);
    throw new AppError(
      `Minimum team size is ${minSize} (Team Leader + at least ${minAdditional} member${minAdditional === 1 ? '' : 's'}).`,
      400
    );
  }
  if (totalSize > maxSize) {
    throw new AppError(
      `Maximum team size is ${maxSize} total members including the Team Leader.`,
      400
    );
  }

  const seenEmails = new Set([leaderEmail.toLowerCase()]);
  for (let i = 0; i < members.length; i += 1) {
    const email = members[i].email.toLowerCase();
    if (seenEmails.has(email)) {
      throw new AppError(
        `Duplicate email detected in team roster (${members[i].email}). Each participant must have a unique email.`,
        400
      );
    }
    seenEmails.add(email);
  }
}

export function hydrateTeam(db, teamRow) {
  if (!teamRow) return null;
  const members = db
    .prepare(
      'SELECT id, full_name AS fullName, email, phone, college_name AS collegeName, member_order AS memberOrder FROM team_members WHERE team_id = ? ORDER BY member_order ASC, id ASC'
    )
    .all(teamRow.id);

  return {
    id: teamRow.id,
    registrationId: teamRow.registration_id,
    teamName: teamRow.team_name,
    leaderName: teamRow.leader_name,
    leaderEmail: teamRow.leader_email,
    leaderPhone: teamRow.leader_phone,
    collegeName: teamRow.college_name,
    track: teamRow.track,
    projectIdea: teamRow.project_idea,
    status: teamRow.status,
    reviewNote: teamRow.review_note,
    sheetSynced: Boolean(teamRow.sheet_synced),
    sheetSyncTarget: teamRow.sheet_sync_target,
    createdAt: teamRow.created_at,
    updatedAt: teamRow.updated_at,
    members,
    totalMembers: 1 + members.length,
  };
}

export async function registerTeam(input) {
  const db = getDb();
  const settings = getSettingsMap();

  if (!settings.registrationOpen) {
    throw new AppError('Team registrations are currently closed by the organizers.', 403);
  }

  if (Date.now() > Date.parse(settings.registrationDeadline)) {
    throw new AppError('The registration deadline has passed.', 403);
  }

  // Prevent accidental duplicate submissions via idempotency key
  if (input.idempotencyKey) {
    const existingByKey = db
      .prepare('SELECT * FROM teams WHERE idempotency_key = ?')
      .get(input.idempotencyKey);
    if (existingByKey) {
      return {
        team: hydrateTeam(db, existingByKey),
        alreadySubmitted: true,
      };
    }
  }

  assertTeamSizeAndEmails(
    input.leaderEmail,
    input.members,
    settings.minTeamSize,
    settings.maxTeamSize
  );

  const normalizedName = input.teamName.trim().toLowerCase();
  const duplicateTeam = db
    .prepare('SELECT id FROM teams WHERE team_name_normalized = ?')
    .get(normalizedName);
  if (duplicateTeam) {
    throw new AppError(
      `Team name "${input.teamName}" is already registered. Please choose another name.`,
      409
    );
  }

  const duplicateLeaderEmail = db
    .prepare('SELECT id FROM teams WHERE leader_email = ?')
    .get(input.leaderEmail.toLowerCase());
  if (duplicateLeaderEmail) {
    throw new AppError(
      `A team is already registered with leader email ${input.leaderEmail}.`,
      409
    );
  }

  const registrationId = generateRegistrationId(db);
  const passwordHash = await bcrypt.hash(input.password, 12);
  const now = new Date().toISOString();

  db.exec('BEGIN IMMEDIATE');
  let insertedTeamId = null;

  try {
    const result = db
      .prepare(
        `INSERT INTO teams (
          registration_id, team_name, team_name_normalized,
          leader_name, leader_email, leader_phone, college_name,
          track, project_idea, password_hash, status, review_note,
          sheet_synced, sheet_sync_target, idempotency_key, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', '', 0, '', ?, ?, ?)`
      )
      .run(
        registrationId,
        input.teamName.trim(),
        normalizedName,
        input.leaderName.trim(),
        input.leaderEmail.toLowerCase(),
        input.leaderPhone.trim(),
        input.collegeName.trim(),
        input.track.trim(),
        input.projectIdea.trim(),
        passwordHash,
        input.idempotencyKey || null,
        now,
        now
      );

    insertedTeamId = Number(result.lastInsertRowid);

    const insertMember = db.prepare(
      'INSERT INTO team_members (team_id, full_name, email, phone, college_name, member_order) VALUES (?, ?, ?, ?, ?, ?)'
    );

    input.members.forEach((member, idx) => {
      insertMember.run(
        insertedTeamId,
        member.fullName.trim(),
        member.email.toLowerCase(),
        member.phone.trim(),
        member.collegeName.trim(),
        idx
      );
    });

    const teamRow = db.prepare('SELECT * FROM teams WHERE id = ?').get(insertedTeamId);
    const hydrated = hydrateTeam(db, teamRow);

    // Sync to Google Sheets BEFORE committing so success is only returned when saved
    const sheetResult = await appendRegistrationToSheet(hydrated);

    db.prepare('UPDATE teams SET sheet_synced = ?, sheet_sync_target = ? WHERE id = ?').run(
      sheetResult.synced ? 1 : 0,
      sheetResult.target || '',
      insertedTeamId
    );

    db.exec('COMMIT');

    const finalTeam = hydrateTeam(
      db,
      db.prepare('SELECT * FROM teams WHERE id = ?').get(insertedTeamId)
    );

    return { team: finalTeam, alreadySubmitted: false };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore rollback failure if already closed
    }
    if (err instanceof AppError) throw err;
    throw new AppError(
      `Registration could not be saved to Google Sheets: ${err.message}`,
      502
    );
  }
}

export async function updateTeamByLeader(teamId, input) {
  const db = getDb();
  const settings = getSettingsMap();
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  if (!existing) {
    throw new AppError('Team registration not found.', 404);
  }

  if (existing.status === 'Approved' && !settings.allowTeamEditsWhenApproved) {
    throw new AppError(
      'Your registration is already Approved and locked. Contact organizers if you need urgent changes.',
      403
    );
  }

  assertTeamSizeAndEmails(
    existing.leader_email,
    input.members,
    settings.minTeamSize,
    settings.maxTeamSize
  );

  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');

  try {
    db.prepare(
      `UPDATE teams SET
        leader_name = ?, leader_phone = ?, college_name = ?,
        track = ?, project_idea = ?, updated_at = ?
      WHERE id = ?`
    ).run(
      input.leaderName.trim(),
      input.leaderPhone.trim(),
      input.collegeName.trim(),
      input.track.trim(),
      input.projectIdea.trim(),
      now,
      teamId
    );

    db.prepare('DELETE FROM team_members WHERE team_id = ?').run(teamId);
    const insertMember = db.prepare(
      'INSERT INTO team_members (team_id, full_name, email, phone, college_name, member_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    input.members.forEach((member, idx) => {
      insertMember.run(
        teamId,
        member.fullName.trim(),
        member.email.toLowerCase(),
        member.phone.trim(),
        member.collegeName.trim(),
        idx
      );
    });

    const updated = hydrateTeam(db, db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId));
    const sheetResult = await updateRegistrationInSheet(updated);
    db.prepare('UPDATE teams SET sheet_synced = ?, sheet_sync_target = ? WHERE id = ?').run(
      sheetResult.synced ? 1 : 0,
      sheetResult.target || '',
      teamId
    );
    db.exec('COMMIT');

    return hydrateTeam(db, db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId));
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    if (err instanceof AppError) throw err;
    throw new AppError(`Could not update registration: ${err.message}`, 502);
  }
}

export async function updateTeamByAdmin(teamId, input) {
  const db = getDb();
  const settings = getSettingsMap();
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  if (!existing) {
    throw new AppError('Team not found.', 404);
  }

  assertTeamSizeAndEmails(
    input.leaderEmail,
    input.members,
    settings.minTeamSize,
    settings.maxTeamSize
  );

  const normalizedName = input.teamName.trim().toLowerCase();
  const conflictName = db
    .prepare('SELECT id FROM teams WHERE team_name_normalized = ? AND id != ?')
    .get(normalizedName, teamId);
  if (conflictName) {
    throw new AppError(`Another team already uses the name "${input.teamName}".`, 409);
  }

  const conflictEmail = db
    .prepare('SELECT id FROM teams WHERE leader_email = ? AND id != ?')
    .get(input.leaderEmail.toLowerCase(), teamId);
  if (conflictEmail) {
    throw new AppError(`Another team already uses leader email ${input.leaderEmail}.`, 409);
  }

  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare(
      `UPDATE teams SET
        team_name = ?, team_name_normalized = ?,
        leader_name = ?, leader_email = ?, leader_phone = ?, college_name = ?,
        track = ?, project_idea = ?, status = ?, review_note = ?, updated_at = ?
      WHERE id = ?`
    ).run(
      input.teamName.trim(),
      normalizedName,
      input.leaderName.trim(),
      input.leaderEmail.toLowerCase(),
      input.leaderPhone.trim(),
      input.collegeName.trim(),
      input.track.trim(),
      input.projectIdea.trim(),
      input.status,
      input.reviewNote.trim(),
      now,
      teamId
    );

    db.prepare('DELETE FROM team_members WHERE team_id = ?').run(teamId);
    const insertMember = db.prepare(
      'INSERT INTO team_members (team_id, full_name, email, phone, college_name, member_order) VALUES (?, ?, ?, ?, ?, ?)'
    );
    input.members.forEach((member, idx) => {
      insertMember.run(
        teamId,
        member.fullName.trim(),
        member.email.toLowerCase(),
        member.phone.trim(),
        member.collegeName.trim(),
        idx
      );
    });

    const updated = hydrateTeam(db, db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId));
    await updateRegistrationInSheet(updated);
    db.exec('COMMIT');
    return updated;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    if (err instanceof AppError) throw err;
    throw new AppError(`Failed to update team: ${err.message}`, 502);
  }
}

export async function updateTeamStatusByAdmin(teamId, status, reviewNote = '') {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  if (!existing) {
    throw new AppError('Team not found.', 404);
  }

  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('UPDATE teams SET status = ?, review_note = ?, updated_at = ? WHERE id = ?').run(
      status,
      reviewNote.trim(),
      now,
      teamId
    );
    const updated = hydrateTeam(db, db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId));
    await updateRegistrationInSheet(updated);
    db.exec('COMMIT');
    return updated;
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw new AppError(`Failed to update registration status: ${err.message}`, 502);
  }
}

export async function deleteTeamByAdmin(teamId) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM teams WHERE id = ?').get(teamId);
  if (!existing) {
    throw new AppError('Team not found.', 404);
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM teams WHERE id = ?').run(teamId);
    await deleteRegistrationFromSheet(existing.registration_id);
    db.exec('COMMIT');
    return { deleted: true, registrationId: existing.registration_id };
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // ignore
    }
    throw new AppError(`Failed to delete registration: ${err.message}`, 502);
  }
}
