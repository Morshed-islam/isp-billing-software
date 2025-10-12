import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { addDays } from 'date-fns';

const router = Router();

const medicineSchema = z.object({
  body: z.object({ name: z.string().min(1), description: z.string().optional().nullable(), default_dose: z.string().optional().nullable(), frequency_days: z.coerce.number().int().positive().optional() })
});

router.post('/master', validate(medicineSchema), async (req, res) => {
  const id = uuidv4();
  const { name, description, default_dose, frequency_days } = req.body;
  await query(
    `insert into medicines (id, name, description, default_dose, frequency_days) values ($1,$2,$3,$4,$5)`,
    [id, name, description, default_dose, frequency_days ?? null]
  );
  res.status(201).json({ id });
});

router.get('/master', async (_req, res) => {
  const { rows } = await query('select * from medicines order by name asc');
  res.json({ data: rows });
});

const today = new Date(); today.setHours(0,0,0,0);
const adminSchema = z.object({
  body: z.object({
    cow_id: z.string().uuid(),
    medicine_id: z.string().uuid().optional(),
    medicine_name: z.string().optional(),
    dose: z.string().min(1),
    date_administered: z.coerce.date().refine(d => d <= today, { message: 'date_administered cannot be in the future' }),
    administered_by: z.string().min(1),
    next_due_date: z.coerce.date().optional().nullable(),
    notes: z.string().optional().nullable()
  }).refine((d)=> d.medicine_id || d.medicine_name, { message: 'medicine_id or medicine_name required' })
});

router.post('/administer', validate(adminSchema), async (req, res) => {
  const id = uuidv4();
  const { cow_id, medicine_id, medicine_name, dose, date_administered, administered_by, next_due_date, notes } = req.body;
  await query(
    `insert into medicine_logs (id, cow_id, medicine_id, medicine_name, dose, date_administered, administered_by, next_due_date, notes)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [id, cow_id, medicine_id ?? null, medicine_name ?? null, dose, date_administered, administered_by, next_due_date ?? null, notes]
  );
  res.status(201).json({ id });
});

router.get('/schedule/upcoming', async (_req, res) => {
  const { rows } = await query(
    `select c.id as cow_id, c.tag_number, m.name, ml.next_due_date
     from medicine_logs ml
     join cows c on c.id = ml.cow_id
     left join medicines m on m.id = ml.medicine_id
     where ml.next_due_date is not null and ml.next_due_date >= current_date
     order by ml.next_due_date asc`
  );
  res.json({ data: rows });
});

export default router;
