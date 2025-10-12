import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

const schema = z.object({ email: z.string().email(), password: z.string().min(8) });

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });
  return (
    <div className="max-w-sm mx-auto mt-20 border p-6 rounded">
      <h1 className="text-xl mb-4">Login</h1>
      <form onSubmit={handleSubmit(async (v) => { await login(v.email, v.password); navigate('/'); })}>
        <label className="block mb-2">Email<input className="border w-full p-2" type="email" {...register('email')} /></label>
        {errors.email && <div className="text-red-600 text-sm">{errors.email.message}</div>}
        <label className="block mb-2 mt-3">Password<input className="border w-full p-2" type="password" {...register('password')} /></label>
        {errors.password && <div className="text-red-600 text-sm">{errors.password.message}</div>}
        <button disabled={isSubmitting} className="mt-4 bg-black text-white px-4 py-2 rounded">Login</button>
      </form>
      <p className="text-xs mt-3">Seed admin: admin@cattle.care / password123</p>
    </div>
  );
}
