import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Layout from '../components/Layout';

export default function CowsListPage() {
  const [cows, setCows] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  useEffect(() => { fetch(); }, []);
  async function fetch() {
    const params: any = {};
    if (search) params.search = search;
    if (status) params.status = status;
    const { data } = await axios.get('/api/cows', { params });
    setCows(data.data);
  }

  const schema = z.object({
    tag_number: z.string().min(1),
    name: z.string().optional(),
    breed: z.string().optional(),
    sex: z.enum(['M','F']),
    dob: z.string().optional(),
    purchase_date: z.string().optional(),
    purchase_price: z.coerce.number().nonnegative().optional(),
    current_weight: z.coerce.number().nonnegative().optional(),
    location: z.string().optional(),
    notes: z.string().optional(),
    photo_url: z.string().url().optional()
  });
  type FormData = z.infer<typeof schema>;
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onCreate(values: FormData) {
    await axios.post('/api/cows', {
      ...values,
      dob: values.dob ? values.dob : undefined,
      purchase_date: values.purchase_date ? values.purchase_date : undefined
    });
    reset(); setShowCreate(false); fetch();
  }
  return (
    <Layout>
      <div className="flex items-end gap-2 mb-3">
        <div>
          <label className="block text-sm">Search</label>
          <input value={search} onChange={e=>setSearch(e.target.value)} className="border p-2" placeholder="tag or name" />
        </div>
        <div>
          <label className="block text-sm">Status</label>
          <select value={status} onChange={e=>setStatus(e.target.value)} className="border p-2">
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="dead">Dead</option>
          </select>
        </div>
        <button onClick={fetch} className="bg-black text-white px-3 py-2 rounded">Filter</button>
        <button onClick={()=>setShowCreate(s=>!s)} className="px-3 py-2 rounded border">{showCreate?'Close':'New Cow'}</button>
      </div>
      {showCreate && (
        <form onSubmit={handleSubmit(onCreate)} className="border rounded p-3 mb-4 grid grid-cols-2 gap-2">
          <div><label className="block text-sm">Tag<input className="border p-2 w-full" {...register('tag_number')} /></label>{errors.tag_number && <div className="text-xs text-red-600">{errors.tag_number.message as any}</div>}</div>
          <div><label className="block text-sm">Name<input className="border p-2 w-full" {...register('name')} /></label></div>
          <div><label className="block text-sm">Breed<input className="border p-2 w-full" {...register('breed')} /></label></div>
          <div><label className="block text-sm">Sex<select className="border p-2 w-full" {...register('sex')}><option value="M">M</option><option value="F">F</option></select></label></div>
          <div><label className="block text-sm">DOB<input type="date" className="border p-2 w-full" {...register('dob')} /></label></div>
          <div><label className="block text-sm">Purchase Date<input type="date" className="border p-2 w-full" {...register('purchase_date')} /></label></div>
          <div><label className="block text-sm">Purchase Price<input type="number" step="0.01" className="border p-2 w-full" {...register('purchase_price')} /></label></div>
          <div><label className="block text-sm">Current Weight (kg)<input type="number" step="0.1" className="border p-2 w-full" {...register('current_weight')} /></label></div>
          <div className="col-span-2"><label className="block text-sm">Location<input className="border p-2 w-full" {...register('location')} /></label></div>
          <div className="col-span-2"><label className="block text-sm">Photo URL<input className="border p-2 w-full" {...register('photo_url')} /></label></div>
          <div className="col-span-2"><label className="block text-sm">Notes<textarea className="border p-2 w-full" {...register('notes')} /></label></div>
          <div className="col-span-2"><button disabled={isSubmitting} className="bg-black text-white px-3 py-2 rounded">Create</button></div>
        </form>
      )}
      <div className="border rounded overflow-auto">
        <table className="min-w-full">
          <thead><tr><th className="text-left p-2">Tag</th><th className="text-left p-2">Name</th><th className="text-left p-2">Breed</th><th className="text-left p-2">Sex</th><th className="text-left p-2">Weight</th><th className="text-left p-2">Status</th></tr></thead>
          <tbody>
            {cows.map(c => (
              <tr key={c.id} className="border-t hover:bg-gray-50">
                <td className="p-2"><Link className="text-blue-600" to={`/cows/${c.id}`}>{c.tag_number}</Link></td>
                <td className="p-2">{c.name}</td>
                <td className="p-2">{c.breed}</td>
                <td className="p-2">{c.sex}</td>
                <td className="p-2">{c.current_weight ?? '-'}</td>
                <td className="p-2">{c.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
