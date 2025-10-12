import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { getPagination } from '../utils/pagination.js';

const router = Router();

const today = new Date();
today.setHours(0,0,0,0);

const baseCowSchema = z.object({
  tag_number: z.string().min(1),
  name: z.string().optional().nullable(),
  breed: z.string().optional().nullable(),
  sex: z.enum(['M','F']),
  dob: z.coerce.date().optional().nullable().refine(d => !d || d <= today, { message: 'dob cannot be in the future' }),
  purchase_date: z.coerce.date().optional().nullable().refine(d => !d || d <= today, { message: 'purchase_date cannot be in the future' }),
  purchase_price: z.coerce.number().nonnegative().optional().nullable(),
  current_weight: z.coerce.number().nonnegative().optional().nullable(),
  location: z.string().optional().nullable(),
  status: z.enum(['active','sold','dead']).default('active'),
  notes: z.string().optional().nullable(),
  photo_url: z.string().url().optional().nullable()
});

const listSchema = z.object({
  query: z.object({
    search: z.string().optional(),
    status: z.enum(['active','sold','dead']).optional(),
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().optional()
  }),
  params: z.object({}),
  body: z.object({}).optional()
});

router.get('/', validate(listSchema), async (req, res) => {
  const { search, status } = req.query as any;
  const { limit, offset } = getPagination(Number(req.query.page), Number(req.query.limit));
  const where: string[] = ['deleted_at is null'];
  const params: any[] = [];
  if (search) { params.push(`%${search}%`); where.push('(tag_number ilike $' + params.length + ' or name ilike $' + params.length + ')'); }
  if (status) { params.push(status); where.push('status = $' + params.length); }
  params.push(limit); params.push(offset);
  const { rows } = await query(
    `select * from cows where ${where.join(' and ')} order by tag_number asc limit $${params.length-1} offset $${params.length}`,
    params
  );
  res.json({ data: rows });
});

const createSchema = z.object({ body: baseCowSchema });
router.post('/', validate(createSchema), async (req, res) => {
  const id = uuidv4();
  const cow = req.body;
  try {
    await query(
      `insert into cows (id, tag_number, name, breed, sex, dob, purchase_date, purchase_price, current_weight, location, status, notes, photo_url)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [id, cow.tag_number, cow.name, cow.breed, cow.sex, cow.dob, cow.purchase_date, cow.purchase_price, cow.current_weight, cow.location, cow.status, cow.notes, cow.photo_url]
    );
  } catch (e: any) {
    if (e.code === '23505') return res.status(409).json({ error: 'tag_number must be unique' });
    throw e;
  }
  res.status(201).json({ id, ...cow });
});

const idParam = z.object({ params: z.object({ id: z.string().uuid() }) , body: z.object({}).optional(), query: z.object({}).optional()});
router.get('/:id', validate(idParam), async (req, res) => {
  const id = req.params.id;
  const { rows } = await query('select * from cows where id=$1 and deleted_at is null', [id]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  const cow = rows[0];
  const [weights, meds] = await Promise.all([
    query('select * from weight_logs where cow_id=$1 order by date desc limit 5', [id]),
    query('select * from medicine_logs where cow_id=$1 order by date_administered desc limit 5', [id])
  ]);
  res.json({ ...cow, last_weights: weights.rows, last_medicines: meds.rows });
});

router.get('/:id/history', validate(idParam), async (req, res) => {
  const id = req.params.id;
  const cow = await query('select * from cows where id=$1 and deleted_at is null', [id]);
  if (!cow.rows.length) return res.status(404).json({ error: 'Not found' });
  const [weights, meds, txs, expenses] = await Promise.all([
    query('select * from weight_logs where cow_id=$1 order by date desc', [id]),
    query('select * from medicine_logs where cow_id=$1 order by date_administered desc', [id]),
    query('select * from transactions where cow_id=$1 order by date desc', [id]),
    query('select * from expenses where related_cow_id=$1 order by date desc', [id])
  ]);
  res.json({ cow: cow.rows[0], weights: weights.rows, medicines: meds.rows, transactions: txs.rows, expenses: expenses.rows });
});

const updateSchema = z.object({ params: z.object({ id: z.string().uuid() }), body: baseCowSchema.partial() });
router.put('/:id', validate(updateSchema), async (req, res) => {
  const id = req.params.id;
  const fields = req.body;
  const columns = Object.keys(fields);
  if (!columns.length) return res.status(400).json({ error: 'No fields to update' });
  const set = columns.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const values = Object.values(fields);
  values.push(id);
  try {
    const result = await query(`update cows set ${set}, updated_at = now() where id = $${values.length} and deleted_at is null returning *`, values);
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    if (e.code === '23505') return res.status(409).json({ error: 'tag_number must be unique' });
    throw e;
  }
});

router.delete('/:id', validate(idParam), async (req, res) => {
  const id = req.params.id;
  const result = await query("update cows set deleted_at = now() where id=$1 and deleted_at is null returning id", [id]);
  if (!result.rows.length) return res.status(404).json({ error: 'Not found' });
  res.status(204).send();
});

export default router;
