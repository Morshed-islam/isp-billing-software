import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const today = new Date(); today.setHours(0,0,0,0);
const expenseSchema = z.object({
  body: z.object({
    date: z.coerce.date().refine(d => d <= today, { message: 'date cannot be in the future' }),
    amount: z.coerce.number().positive(),
    category: z.enum(['feed','transport','vet','labor','other']),
    description: z.string().min(1),
    related_cow_id: z.string().uuid().nullable().optional()
  })
});

router.post('/', validate(expenseSchema), async (req, res) => {
  const id = uuidv4();
  const { date, amount, category, description, related_cow_id } = req.body;
  await query(
    `insert into expenses (id, date, amount, category, description, related_cow_id)
     values ($1,$2,$3,$4,$5,$6)`,
    [id, date, amount, category, description, related_cow_id]
  );
  res.status(201).json({ id });
});

const listSchema = z.object({ query: z.object({ category: z.enum(['feed','transport','vet','labor','other']).optional(), from: z.coerce.date().optional(), to: z.coerce.date().optional() }) });
router.get('/', validate(listSchema as any), async (req, res) => {
  const { category, from, to } = req.query as any;
  const where: string[] = [];
  const params: any[] = [];
  if (category) { params.push(category); where.push(`category = $${params.length}`); }
  if (from) { params.push(from); where.push(`date >= $${params.length}`); }
  if (to) { params.push(to); where.push(`date <= $${params.length}`); }
  const sql = `select * from expenses ${where.length ? 'where ' + where.join(' and ') : ''} order by date desc`;
  const { rows } = await query(sql, params);
  res.json({ data: rows });
});

export default router;
