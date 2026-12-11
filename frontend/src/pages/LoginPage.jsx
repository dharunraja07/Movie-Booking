import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      const redirectTo = location.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8 bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white">Login</h1>
        <p className="text-sm text-zinc-400">Sign in to book movie tickets</p>
      </div>

      {serverError && (
        <div className="p-3 bg-red-950/60 border border-red-800 rounded text-sm text-red-300">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="block text-sm text-zinc-300">Email</label>
          <input
            type="email"
            {...register('email')}
            placeholder="you@example.com"
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
          />
          {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
        </div>

        <div className="space-y-1">
          <label className="block text-sm text-zinc-300">Password</label>
          <input
            type="password"
            {...register('password')}
            placeholder="••••••••"
            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded text-sm text-white focus:outline-none focus:border-red-600"
          />
          {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium rounded transition-colors cursor-pointer"
        >
          {isSubmitting ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="text-sm text-zinc-400 text-center">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-red-500 hover:text-red-400 font-medium">
          Register
        </Link>
      </p>
    </div>
  );
}

