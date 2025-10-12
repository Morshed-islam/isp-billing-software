import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const today = new Date(); today.setHours(0,0,0,0);
const txSchema = z.object({
  body: z.object({
    cow_id: z.string().uuid(),
    type: z.enum(['sale','purchase']),
    date: z.coerce.date().refine(d => d <= today, { message: 'date cannot be in the future' }),
    counterparty_name: z.string().min(1),
    price: z.coerce.number().positive(),
    payment_method: z.string().min(1),
    notes: z.string().optional().nullable(),
    invoice_no: z.string().optional().nullable()
  })
});

router.post('/', validate(txSchema), async (req, res) => {
  const id = uuidv4();
  const { cow_id, type, date, counterparty_name, price, payment_method, notes, invoice_no } = req.body;
  await query(
    `insert into transactions (id, cow_id, type, date, counterparty, price, payment_method, notes, invoice_no)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [id, cow_id, type, date, counterparty_name, price, payment_method, notes, invoice_no]
  );
  if (type === 'sale') {
    await query("update cows set status = 'sold', updated_at = now() where id=$1", [cow_id]);
  } else if (type === 'purchase') {
    await query("update cows set status = 'active', updated_at = now() where id=$1", [cow_id]);
  }
  res.status(201).json({ id });
});

const listSchema = z.object({ query: z.object({ cow_id: z.string().uuid().optional(), from: z.coerce.date().optional(), to: z.coerce.date().optional() }) });
router.get('/', validate(listSchema as any), async (req, res) => {
  const { cow_id, from, to } = req.query as any;
  const where: string[] = [];
  const params: any[] = [];
  if (cow_id) { params.push(cow_id); where.push(`cow_id = $${params.length}`); }
  if (from) { params.push(from); where.push(`date >= $${params.length}`); }
  if (to) { params.push(to); where.push(`date <= $${params.length}`); }
  const sql = `select * from transactions ${where.length ? 'where ' + where.join(' and ') : ''} order by date desc`;
  const { rows } = await query(sql, params);
  res.json({ data: rows });
});

export default router;
