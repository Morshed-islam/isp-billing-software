import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { query } from '../config/db.js';

const router = Router();

const pnlSchema = z.object({ query: z.object({ from: z.coerce.date(), to: z.coerce.date() }), params: z.object({}), body: z.object({}).optional() });

router.get('/pnl', validate(pnlSchema), async (req, res) => {
  const { from, to } = req.query as any;
  const sales = await query('select coalesce(sum(price),0) as total from transactions where type=\'sale\' and date between $1 and $2', [from, to]);
  const purchases = await query('select coalesce(sum(price),0) as total from transactions where type=\'purchase\' and date between $1 and $2', [from, to]);
  const expenses = await query('select coalesce(sum(amount),0) as total from expenses where date between $1 and $2', [from, to]);
  const result = {
    sales: Number(sales.rows[0].total),
    purchases: Number(purchases.rows[0].total),
    expenses: Number(expenses.rows[0].total)
  };
  const net_profit = result.sales - (result.purchases + result.expenses);
  res.json({ ...result, net_profit });
});

router.get('/dashboard', async (_req, res) => {
  const totalActive = await query('select count(*) from cows where status=\'active\' and deleted_at is null');
  const avgWeight = await query('select round(avg(current_weight)::numeric,2) from cows where current_weight is not null and deleted_at is null');
  const last30Sales = await query('select coalesce(sum(price),0) as total from transactions where type=\'sale\' and date >= current_date - interval \"30 days\"');
  const last30Purchases = await query('select coalesce(sum(price),0) as total from transactions where type=\'purchase\' and date >= current_date - interval \"30 days\"');
  const last30Expenses = await query('select coalesce(sum(amount),0) as total from expenses where date >= current_date - interval \"30 days\"');
  const sales_30d = Number(last30Sales.rows[0].total);
  const purchases_30d = Number(last30Purchases.rows[0].total);
  const expenses_30d = Number(last30Expenses.rows[0].total);
  const net_30d = sales_30d - (purchases_30d + expenses_30d);
  res.json({ total_active: Number(totalActive.rows[0].count), average_weight: Number(avgWeight.rows[0].round || 0), sales_30d, purchases_30d, expenses_30d, net_30d });
});

const monthlySchema = z.object({ query: z.object({ year: z.coerce.number().int().min(2000).max(3000) }), params: z.object({}), body: z.object({}).optional() });
router.get('/monthly-pnl', validate(monthlySchema), async (req, res) => {
  const year = Number((req.query as any).year);
  const sql = `
    with months as (
      select generate_series(date_trunc('year', make_date($1,1,1)), date_trunc('year', make_date($1,12,31)), interval '1 month') as m
    )
    select to_char(m.m, 'YYYY-MM') as month,
      coalesce((select sum(price) from transactions t where t.type='sale' and date_trunc('month', t.date) = m.m),0) as sales,
      coalesce((select sum(price) from transactions t where t.type='purchase' and date_trunc('month', t.date) = m.m),0) as purchases,
      coalesce((select sum(amount) from expenses e where date_trunc('month', e.date) = m.m),0) as expenses
    from months m
    order by m.m asc
  `;
  const { rows } = await query(sql, [year]);
  const data = rows.map(r => ({ month: r.month, sales: Number(r.sales), purchases: Number(r.purchases), expenses: Number(r.expenses), net_profit: Number(r.sales) - (Number(r.purchases) + Number(r.expenses)) }));
  res.json({ data });
});

const breakdownSchema = z.object({ query: z.object({ from: z.coerce.date(), to: z.coerce.date() }) });
router.get('/expense-breakdown', validate(breakdownSchema as any), async (req, res) => {
  const { from, to } = req.query as any;
  const { rows } = await query(`select category, sum(amount) as total from expenses where date between $1 and $2 group by category order by category`, [from, to]);
  res.json({ data: rows.map(r => ({ category: r.category, total: Number(r.total) })) });
});

export default router;
