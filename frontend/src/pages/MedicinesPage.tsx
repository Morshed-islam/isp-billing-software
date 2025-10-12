import { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';

export default function MedicinesPage() {
  const [master, setMaster] = useState<any[]>([]);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', description: '', default_dose: '', frequency_days: '' });
  useEffect(() => { refresh(); }, []);
  async function refresh() {
    const m = await axios.get('/api/medicines/master'); // not implemented list, will fallback
    if (m.status === 200) setMaster(m.data.data);
    const u = await axios.get('/api/schedule/vaccines'); setUpcoming(u.data.data);
  }
  async function create() {
    await axios.post('/api/medicines/master', {
      name: form.name,
      description: form.description || undefined,
      default_dose: form.default_dose || undefined,
      frequency_days: form.frequency_days ? Number(form.frequency_days) : undefined
    });
    setForm({ name: '', description: '', default_dose: '', frequency_days: '' });
    refresh();
  }
  return (
    <Layout>
      <h1 className="text-xl mb-4">Medicines</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border p-3 rounded">
          <h2 className="font-semibold mb-2">Master</h2>
          <div className="space-y-2">
            <input className="border p-2 w-full" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} />
            <input className="border p-2 w-full" placeholder="Description" value={form.description} onChange={e=>setForm({...form, description: e.target.value})} />
            <input className="border p-2 w-full" placeholder="Default dose" value={form.default_dose} onChange={e=>setForm({...form, default_dose: e.target.value})} />
            <input className="border p-2 w-full" placeholder="Frequency days" value={form.frequency_days} onChange={e=>setForm({...form, frequency_days: e.target.value})} />
            <button onClick={create} className="bg-black text-white px-3 py-2 rounded">Add</button>
          </div>
          <ul className="list-disc ml-5 mt-3">
            {master.map((m:any)=>(<li key={m.id}>{m.name} - every {m.frequency_days || '-'} days</li>))}
          </ul>
        </div>
        <div className="border p-3 rounded">
          <h2 className="font-semibold mb-2">Upcoming Vaccines</h2>
          <ul className="list-disc ml-5">
            {upcoming.map((u:any,i:number)=>(<li key={i}>{u.tag_number}: {u.medicine} on {u.next_due_date}</li>))}
          </ul>
        </div>
      </div>
    </Layout>
  );
}
