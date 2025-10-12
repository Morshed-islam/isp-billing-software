import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { toCsv } from '../utils/csv.js';

const router = Router();

const filterSchema = z.object({
  query: z.object({
    date_from: z.coerce.date().optional(),
    date_to: z.coerce.date().optional(),
    category: z.string().optional(),
    format: z.enum(['csv']).default('csv')
  }),
  params: z.object({}),
  body: z.object({}).optional()
});

router.get('/cows', async (_req, res) => {
  const { rows } = await query('select * from cows where deleted_at is null order by tag_number asc');
  const csv = toCsv(rows);
  res.header('Content-Type', 'text/csv');
  res.attachment('cows.csv');
  res.send(csv);
});

router.get('/transactions', validate(filterSchema), async (req, res) => {
  const { date_from, date_to } = req.query as any;
  const where: string[] = [];
  const params: any[] = [];
  if (date_from) { params.push(date_from); where.push(`date >= $${params.length}`); }
  if (date_to) { params.push(date_to); where.push(`date <= $${params.length}`); }
  const sql = `select * from transactions ${where.length ? 'where ' + where.join(' and ') : ''} order by date desc`;
  const { rows } = await query(sql, params);
  const csv = toCsv(rows);
  res.header('Content-Type', 'text/csv');
  res.attachment('transactions.csv');
  res.send(csv);
});

router.get('/expenses', validate(filterSchema), async (req, res) => {
  const { date_from, date_to, category } = req.query as any;
  const where: string[] = [];
  const params: any[] = [];
  if (date_from) { params.push(date_from); where.push(`date >= $${params.length}`); }
  if (date_to) { params.push(date_to); where.push(`date <= $${params.length}`); }
  if (category) { params.push(category); where.push(`category = $${params.length}`); }
  const sql = `select * from expenses ${where.length ? 'where ' + where.join(' and ') : ''} order by date desc`;
  const { rows } = await query(sql, params);
  const csv = toCsv(rows);
  res.header('Content-Type', 'text/csv');
  res.attachment('expenses.csv');
  res.send(csv);
});

export default router;
