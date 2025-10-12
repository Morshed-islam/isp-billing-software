import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

const today = new Date(); today.setHours(0,0,0,0);
const feedingSchema = z.object({
  body: z.object({ cow_id: z.string().uuid().nullable().optional(), date: z.coerce.date().refine(d => d <= today, { message: 'date cannot be in the future' }), feed_type: z.string().min(1), quantity_kg: z.coerce.number().positive(), cost: z.coerce.number().nonnegative(), notes: z.string().optional().nullable() })
});

router.post('/', validate(feedingSchema), async (req, res) => {
  const id = uuidv4();
  const { cow_id, date, feed_type, quantity_kg, cost, notes } = req.body;
  await query(
    `insert into feeding_logs (id, cow_id, date, feed_type, quantity, cost, notes) values ($1,$2,$3,$4,$5,$6,$7)`,
    [id, cow_id ?? null, date, feed_type, quantity_kg, cost, notes]
  );
  res.status(201).json({ id });
});

export default router;
