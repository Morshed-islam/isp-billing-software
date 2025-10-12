# Sample API Tests (curl)

Assumes token in $TOKEN.

```bash
# P&L
curl -H "Authorization: Bearer $TOKEN" "http://localhost:4000/api/reports/pnl?from=2025-01-01&to=2025-12-31"

# Monthly P&L
curl -H "Authorization: Bearer $TOKEN" "http://localhost:4000/api/reports/monthly-pnl?year=2025"

# Expense breakdown
curl -H "Authorization: Bearer $TOKEN" "http://localhost:4000/api/reports/expense-breakdown?from=2025-01-01&to=2025-12-31"

# Export CSV
curl -H "Authorization: Bearer $TOKEN" -L -o cows.csv "http://localhost:4000/api/export/cows"
```
