import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

export default function CowDetailPage() {
  const { id } = useParams();
  const [cow, setCow] = useState<any | null>(null);
  const [history, setHistory] = useState<any | null>(null);
  useEffect(() => {
    if (!id) return;
    axios.get(`/api/cows/${id}`).then(r => setCow(r.data));
    axios.get(`/api/cows/${id}/history`).then(r => setHistory(r.data));
  }, [id]);
  if (!cow) return <Layout>Loading...</Layout>;

  const editSchema = z.object({
    name: z.string().optional(),
    breed: z.string().optional(),
    sex: z.enum(['M','F']).optional(),
    current_weight: z.coerce.number().nonnegative().optional(),
    location: z.string().optional(),
    status: z.enum(['active','sold','dead']).optional(),
    notes: z.string().optional(),
    photo_url: z.string().url().optional()
  });
  type EditForm = z.infer<typeof editSchema>;
  const { register: regEdit, handleSubmit: handleEdit, reset: resetEdit, formState: { isSubmitting: subEdit } } = useForm<EditForm>({ resolver: zodResolver(editSchema), values: {
    name: cow.name || '', breed: cow.breed || '', sex: cow.sex, current_weight: cow.current_weight || undefined, location: cow.location || '', status: cow.status, notes: cow.notes || '', photo_url: cow.photo_url || ''
  } as any });
  async function onEdit(values: EditForm) {
    await axios.put(`/api/cows/${id}`, values);
    const fresh = await axios.get(`/api/cows/${id}`); setCow(fresh.data);
  }
  async function onDelete() {
    if (!confirm('Soft delete this cow?')) return;
    await axios.delete(`/api/cows/${id}`);
    window.history.back();
  }

  const txSchema = z.object({ type: z.enum(['sale','purchase']), date: z.string(), counterparty_name: z.string().min(1), price: z.coerce.number().positive(), payment_method: z.string().min(1), notes: z.string().optional(), invoice_no: z.string().optional() });
  type TxForm = z.infer<typeof txSchema>;
  const { register: regTx, handleSubmit: handleTx, reset: resetTx, formState: { isSubmitting: subTx } } = useForm<TxForm>({ resolver: zodResolver(txSchema), defaultValues: { type: 'purchase', payment_method: 'cash' } as any });
  async function onTx(values: TxForm) {
    await axios.post('/api/transactions', { ...values, cow_id: id });
    resetTx(); axios.get(`/api/cows/${id}/history`).then(r => setHistory(r.data));
  }

  const expSchema = z.object({ date: z.string(), amount: z.coerce.number().positive(), category: z.enum(['feed','transport','vet','labor','other']), description: z.string().min(1) });
  type ExpForm = z.infer<typeof expSchema>;
  const { register: regExp, handleSubmit: handleExp, reset: resetExp, formState: { isSubmitting: subExp } } = useForm<ExpForm>({ resolver: zodResolver(expSchema), defaultValues: { category: 'feed' } as any });
  async function onExp(values: ExpForm) {
    await axios.post('/api/expenses', { ...values, related_cow_id: id });
    resetExp(); axios.get(`/api/cows/${id}/history`).then(r => setHistory(r.data));
  }
  return (
    <Layout>
      <h1 className="text-xl mb-2">{cow.tag_number} - {cow.name}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border p-3 rounded">
          <h2 className="font-semibold mb-2">Overview</h2>
          <div>Breed: {cow.breed}</div>
          <div>Sex: {cow.sex}</div>
          <div>Weight: {cow.current_weight ?? '-'}</div>
          <div>Status: {cow.status}</div>
          <div>Location: {cow.location}</div>
          <button onClick={onDelete} className="mt-3 text-sm border px-3 py-1 rounded">Delete</button>
        </div>
        <div className="border p-3 rounded">
          <h2 className="font-semibold mb-2">Recent Weights</h2>
          <ul className="list-disc ml-5">
            {(cow.last_weights||[]).map((w:any,i:number)=>(<li key={i}>{w.date}: {w.weight} kg</li>))}
          </ul>
        </div>
      </div>

      <div className="border p-3 rounded mt-4">
        <h2 className="font-semibold mb-2">Edit Cow</h2>
        <form onSubmit={handleEdit(onEdit)} className="grid grid-cols-2 gap-2">
          <input className="border p-2" placeholder="Name" {...regEdit('name')} />
          <input className="border p-2" placeholder="Breed" {...regEdit('breed')} />
          <select className="border p-2" {...regEdit('sex')}>
            <option value="M">M</option>
            <option value="F">F</option>
          </select>
          <input className="border p-2" type="number" step="0.1" placeholder="Current Weight" {...regEdit('current_weight')} />
          <input className="border p-2" placeholder="Location" {...regEdit('location')} />
          <select className="border p-2" {...regEdit('status')}>
            <option value="active">active</option>
            <option value="sold">sold</option>
            <option value="dead">dead</option>
          </select>
          <input className="border p-2 col-span-2" placeholder="Photo URL" {...regEdit('photo_url')} />
          <textarea className="border p-2 col-span-2" placeholder="Notes" {...regEdit('notes')} />
          <button disabled={subEdit} className="bg-black text-white px-3 py-2 rounded col-span-2">Save Changes</button>
        </form>
      </div>

      {!history ? null : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="border p-3 rounded">
            <h2 className="font-semibold mb-2">Transactions</h2>
            <ul className="list-disc ml-5">
              {(history.transactions||[]).map((t:any,i:number)=>(<li key={i}>{t.date}: {t.type} ${t.price}</li>))}
            </ul>
            <form onSubmit={handleTx(onTx)} className="grid grid-cols-2 gap-2 mt-3">
              <select className="border p-2" {...regTx('type')}><option value="purchase">purchase</option><option value="sale">sale</option></select>
              <input className="border p-2" type="date" {...regTx('date')} />
              <input className="border p-2" placeholder="Counterparty" {...regTx('counterparty_name')} />
              <input className="border p-2" type="number" step="0.01" placeholder="Price" {...regTx('price')} />
              <input className="border p-2" placeholder="Payment method" {...regTx('payment_method')} />
              <input className="border p-2" placeholder="Invoice no (opt)" {...regTx('invoice_no')} />
              <input className="border p-2 col-span-2" placeholder="Notes (opt)" {...regTx('notes')} />
              <button disabled={subTx} className="bg-black text-white px-3 py-2 rounded col-span-2">Add Transaction</button>
            </form>
          </div>
          <div className="border p-3 rounded">
            <h2 className="font-semibold mb-2">Medicines</h2>
            <ul className="list-disc ml-5">
              {(history.medicines||[]).map((m:any,i:number)=>(<li key={i}>{m.date_administered}: {m.medicine_name || m.medicine_id} ({m.dose})</li>))}
            </ul>
          </div>
          <div className="border p-3 rounded md:col-span-2">
            <h2 className="font-semibold mb-2">Expenses</h2>
            <ul className="list-disc ml-5">
              {(history.expenses||[]).map((e:any,i:number)=>(<li key={i}>{e.date}: {e.category} ${e.amount} - {e.description}</li>))}
            </ul>
            <form onSubmit={handleExp(onExp)} className="grid grid-cols-2 gap-2 mt-3">
              <input className="border p-2" type="date" {...regExp('date')} />
              <select className="border p-2" {...regExp('category')}>
                <option value="feed">feed</option>
                <option value="transport">transport</option>
                <option value="vet">vet</option>
                <option value="labor">labor</option>
                <option value="other">other</option>
              </select>
              <input className="border p-2" type="number" step="0.01" placeholder="Amount" {...regExp('amount')} />
              <input className="border p-2 col-span-2" placeholder="Description" {...regExp('description')} />
              <button disabled={subExp} className="bg-black text-white px-3 py-2 rounded col-span-2">Add Expense</button>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
