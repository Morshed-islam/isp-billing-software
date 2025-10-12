import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const today = new Date(); today.setHours(0,0,0,0);
const weightSchema = z.object({
  body: z.object({ cow_id: z.string().uuid(), date: z.coerce.date().refine(d => d <= today, { message: 'date cannot be in the future' }), weight_kg: z.coerce.number().positive(), notes: z.string().optional().nullable() })
});

router.post('/', validate(weightSchema), async (req, res) => {
  const id = uuidv4();
  const { cow_id, date, weight_kg, notes } = req.body;
  await query(
    `insert into weight_logs (id, cow_id, date, weight, notes) values ($1,$2,$3,$4,$5)`,
    [id, cow_id, date, weight_kg, notes]
  );
  await query('update cows set current_weight=$1, updated_at=now() where id=$2', [weight_kg, cow_id]);
  res.status(201).json({ id });
});

export default router;
