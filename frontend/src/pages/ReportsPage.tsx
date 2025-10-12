import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';

export default function ReportsPage() {
  const [pnl, setPnl] = useState<any[]>([]);
  const [breakdown, setBreakdown] = useState<any[]>([]);
  const [year, setYear] = useState(new Date().getFullYear());
  useEffect(() => {
    axios.get('/api/reports/monthly-pnl', { params: { year }}).then(r => setPnl(r.data.data));
    const from = `${year}-01-01`; const to = `${year}-12-31`;
    axios.get('/api/reports/expense-breakdown', { params: { from, to } }).then(r => setBreakdown(r.data.data));
  }, [year]);
  return (
    <Layout>
      <h1 className="text-xl mb-4">Reports</h1>
      <div className="mb-3">
        <label className="mr-2">Year</label>
        <input className="border p-1 w-24" type="number" value={year} onChange={e=>setYear(Number(e.target.value))} />
      </div>
      <div className="border p-3 rounded mb-4">
        <h2 className="font-semibold mb-2">Monthly P&L</h2>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <LineChart data={pnl}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="sales" stroke="#16a34a" />
              <Line type="monotone" dataKey="purchases" stroke="#2563eb" />
              <Line type="monotone" dataKey="expenses" stroke="#dc2626" />
              <Line type="monotone" dataKey="net_profit" stroke="#111827" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border p-3 rounded">
        <h2 className="font-semibold mb-2">Expense Breakdown</h2>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={breakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="total" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}
