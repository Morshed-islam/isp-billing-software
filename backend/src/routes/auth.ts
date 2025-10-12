import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  })
});

router.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password } = req.body;
  const existing = await query('select id from users where email=$1', [email]);
  if (existing.rows.length) return res.status(409).json({ error: 'Email already registered' });
  const hash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  await query('insert into users (id, email, password_hash, role) values ($1,$2,$3,$4)', [id, email, hash, 'admin']);
  return res.status(201).json({ id, email });
});

const loginSchema = z.object({
  body: z.object({ email: z.string().email(), password: z.string() })
});

router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await query<{ id: string; email: string; password_hash: string; role: string }>(
    'select id, email, password_hash, role from users where email=$1',
    [email]
  );
  if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
  const user = rows[0];
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  return res.json({ token });
});

export default router;
