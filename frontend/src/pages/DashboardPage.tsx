import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';

export default function DashboardPage() {
  const [data, setData] = useState<{ total_active: number; average_weight: number; sales_30d: number; purchases_30d: number; expenses_30d: number; net_30d: number } | null>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  useEffect(() => {
    axios.get('/api/reports/dashboard').then(r => setData(r.data));
    axios.get('/api/schedule/vaccines').then(r => setSchedule(r.data.data));
  }, []);
  return (
    <Layout>
      <h1 className="text-xl mb-4">Dashboard</h1>
      {!data ? 'Loading...' : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="border p-4 rounded"><div className="text-sm">Active Cows</div><div className="text-2xl">{data.total_active}</div></div>
          <div className="border p-4 rounded"><div className="text-sm">Average Weight</div><div className="text-2xl">{data.average_weight} kg</div></div>
          <div className="border p-4 rounded"><div className="text-sm">Sales (30d)</div><div className="text-2xl">${data.sales_30d.toFixed(2)}</div></div>
          <div className="border p-4 rounded"><div className="text-sm">Purchases (30d)</div><div className="text-2xl">${data.purchases_30d.toFixed(2)}</div></div>
          <div className="border p-4 rounded"><div className="text-sm">Expenses (30d)</div><div className="text-2xl">${data.expenses_30d.toFixed(2)}</div></div>
          <div className="border p-4 rounded"><div className="text-sm">Net (30d)</div><div className="text-2xl">${data.net_30d.toFixed(2)}</div></div>
        </div>
      )}

      <h2 className="text-lg mb-2">Upcoming Vaccines</h2>
      <div className="border rounded overflow-auto">
        <table className="min-w-full">
          <thead><tr><th className="text-left p-2">Tag</th><th className="text-left p-2">Medicine</th><th className="text-left p-2">Next Due</th></tr></thead>
          <tbody>
            {schedule.map((s, i) => (
              <tr key={i} className="border-t"><td className="p-2">{s.tag_number}</td><td className="p-2">{s.medicine}</td><td className="p-2">{s.next_due_date}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
