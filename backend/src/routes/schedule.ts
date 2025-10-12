import { Router } from 'express';
import { query } from '../config/db.js';

const router = Router();

router.get('/vaccines', async (_req, res) => {
  const { rows } = await query(
    `select c.id as cow_id, c.tag_number, coalesce(m.name, ml.medicine_name) as medicine, ml.next_due_date
     from medicine_logs ml
     join cows c on c.id = ml.cow_id
     left join medicines m on m.id = ml.medicine_id
     where ml.next_due_date is not null and ml.next_due_date >= current_date
     order by ml.next_due_date asc`
  );
  res.json({ data: rows });
});

export default router;
