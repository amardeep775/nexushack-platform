import bcrypt from 'bcryptjs';
import { env } from '../src/config/env.js';
import { getDb } from '../src/db/database.js';

async function seedAdmin() {
  const db = getDb();
  const email = env.adminSeed.email;
  const password = env.adminSeed.password;
  const name = env.adminSeed.name;
  const hash = await bcrypt.hash(password, 12);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO admins (name, email, password_hash, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(email) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash`
  ).run(name, email, hash, now);

  console.log(`Admin account ready: ${email} (${name})`);
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err);
  process.exit(1);
});
