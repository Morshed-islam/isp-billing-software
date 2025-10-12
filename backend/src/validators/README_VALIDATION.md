Key validation rules implemented with zod across routes:

- Cows: required `tag_number`, `sex` in M/F, non-future `dob` and `purchase_date`, nonnegative numeric fields
- Transactions: non-future `date`, positive `price`, type in sale/purchase; on sale, cow status becomes `sold`
- Expenses: non-future `date`, positive `amount`, allowed categories, optional related cow
- Medicines master: name required, optional frequency_days positive integer
- Medicine administration: either `medicine_id` or `medicine_name`; non-future `date_administered`; optional `next_due_date`
- Weight logs: non-future `date`, positive `weight_kg`
- Feeding logs: non-future `date`, positive `quantity_kg`, nonnegative `cost`
