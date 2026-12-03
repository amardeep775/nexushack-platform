import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate test database in temp dir and avoid polluting workspace data
process.env.NODE_ENV = 'test';
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexushack-e2e-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');
process.env.GOOGLE_SHEETS_MODE = 'local_ledger';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

const app = createApp();
const server = app.listen(0);
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/api`;

async function request(endpoint, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const setCookie = res.headers.get('set-cookie');
  const nextCookie = setCookie ? setCookie.split(';')[0] : cookie;
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  return { status: res.status, data, cookie: nextCookie, headers: res.headers };
}

try {
  console.log('1. Checking public health & config...');
  const health = await request('/public/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const cfg = await request('/public/config');
  assert.equal(cfg.status, 200);
  assert.equal(cfg.data.minTeamSize, 2);
  assert.equal(cfg.data.maxTeamSize, 4);

  console.log('2. Testing input validation & team size enforcement...');
  const tooSmall = await request('/registrations', {
    method: 'POST',
    body: {
      teamName: 'Solo Test',
      leaderName: 'Alice',
      leaderEmail: 'alice@uni.edu',
      leaderPhone: '+919876543210',
      collegeName: 'MIT',
      password: 'Password123!',
      members: [],
    },
  });
  assert.equal(tooSmall.status, 400);

  console.log('3. Registering valid team & verifying Google Sheets sync...');
  const idemKey = `e2e-${Date.now()}`;
  const regPayload = {
    teamName: 'Quantum Phoenix E2E',
    leaderName: 'Aarav Sharma',
    leaderEmail: 'aarav.e2e@iitd.ac.in',
    leaderPhone: '+91 98765 43210',
    collegeName: 'IIT Delhi',
    track: 'AI & Autonomous Agents',
    projectIdea: 'Autonomous incident response mesh',
    password: 'StrongPassword2027!',
    members: [
      {
        fullName: 'Diya Patel',
        email: 'diya.e2e@iitd.ac.in',
        phone: '+91 98765 11111',
        collegeName: 'IIT Delhi',
      },
    ],
    idempotencyKey: idemKey,
  };

  const reg = await request('/registrations', { method: 'POST', body: regPayload });
  assert.equal(reg.status, 201);
  assert.match(reg.data.team.registrationId, /^NXH-2027-[A-Z0-9]{6}$/);
  assert.equal(reg.data.team.sheetSynced, true);

  const regId = reg.data.team.registrationId;
  const teamDbId = reg.data.team.id;

  // Verify ledger contains registration ID & NEVER contains password
  const ledgerPath = path.join(env.serverRoot, 'data', 'sheets_ledger.csv');
  const ledgerContent = fs.readFileSync(ledgerPath, 'utf8');
  assert.ok(ledgerContent.includes(regId), 'Registration ID must exist in sheets_ledger.csv');
  assert.ok(!ledgerContent.includes('StrongPassword2027!'), 'Password must NEVER be in sheet');

  console.log('4. Verifying duplicate & idempotency protections...');
  const idemRepeat = await request('/registrations', { method: 'POST', body: regPayload });
  assert.equal(idemRepeat.status, 200);
  assert.equal(idemRepeat.data.alreadySubmitted, true);

  const dupName = await request('/registrations', {
    method: 'POST',
    body: { ...regPayload, idempotencyKey: `other-${Date.now()}`, leaderEmail: 'other@uni.edu' },
  });
  assert.equal(dupName.status, 409);

  console.log('5. Testing Team authentication, profile update, and RBAC isolation...');
  const teamLogin = await request('/auth/login', {
    method: 'POST',
    body: {
      email: 'aarav.e2e@iitd.ac.in',
      password: 'StrongPassword2027!',
      role: 'team',
    },
  });
  assert.equal(teamLogin.status, 200);
  const teamCookie = teamLogin.cookie;

  // Team MUST be forbidden from admin routes
  const forbiddenAdmin = await request('/admin/overview', { cookie: teamCookie });
  assert.equal(forbiddenAdmin.status, 403);

  const teamUpdate = await request('/team/me', {
    method: 'PUT',
    cookie: teamCookie,
    body: {
      leaderName: 'Aarav Sharma',
      leaderPhone: '+91 98765 43210',
      collegeName: 'IIT Delhi',
      track: 'AI & Autonomous Agents',
      projectIdea: 'Updated autonomous security copilot',
      members: [
        ...regPayload.members,
        {
          fullName: 'Kabir Mehta',
          email: 'kabir.e2e@iitd.ac.in',
          phone: '+91 98765 22222',
          collegeName: 'IIT Delhi',
        },
      ],
    },
  });
  assert.equal(teamUpdate.status, 200);
  assert.equal(teamUpdate.data.team.totalMembers, 3);

  const passChange = await request('/team/password', {
    method: 'PUT',
    cookie: teamCookie,
    body: {
      currentPassword: 'StrongPassword2027!',
      newPassword: 'UpdatedPassword2027!',
    },
  });
  assert.equal(passChange.status, 200);

  console.log('6. Testing Admin authentication, analytics, moderation, announcements & export...');
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: {
      email: env.adminSeed.email,
      password: env.adminSeed.password,
      role: 'admin',
    },
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = adminLogin.cookie;

  const overview = await request('/admin/overview', { cookie: adminCookie });
  assert.equal(overview.status, 200);
  assert.ok(overview.data.stats.totalTeams >= 1);
  assert.ok(overview.data.stats.totalParticipants >= 3);

  const approve = await request(`/admin/teams/${teamDbId}/status`, {
    method: 'PATCH',
    cookie: adminCookie,
    body: { status: 'Approved', reviewNote: 'Strong technical proposal!' },
  });
  assert.equal(approve.status, 200);
  assert.equal(approve.data.team.status, 'Approved');

  const announce = await request('/admin/announcements', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'E2E Test Briefing',
      message: 'Hardware lab opens at 10 AM.',
      priority: 'important',
    },
  });
  assert.equal(announce.status, 201);

  const teamAnns = await request('/team/announcements', { cookie: teamCookie });
  assert.equal(teamAnns.status, 200);
  assert.ok(teamAnns.data.announcements.some((a) => a.title === 'E2E Test Briefing'));

  const csvExport = await request('/admin/export?format=csv', { cookie: adminCookie });
  assert.equal(csvExport.status, 200);
  assert.ok(csvExport.data.includes(regId));

  // Cleanup test team & announcement
  await request(`/admin/announcements/${announce.data.announcement.id}`, {
    method: 'DELETE',
    cookie: adminCookie,
  });
  const del = await request(`/admin/teams/${teamDbId}`, {
    method: 'DELETE',
    cookie: adminCookie,
  });
  assert.equal(del.status, 200);

  console.log('ALL E2E CHECKS PASSED SUCCESSFULLY!');
} finally {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
