'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthProvider';
import { ApiClientError } from '@/lib/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'CUSTOMER' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await register(form);
      router.push(user.role === 'ARTIST' ? '/dashboard/artist' : '/dashboard/customer');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-display text-3xl text-blush-900">Create your account</h1>
      <p className="mt-2 text-sm text-blush-900/70">Join as a bride-to-be or as a makeup artist.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div className="flex gap-3">
          {[
            { value: 'CUSTOMER', label: "I'm a Bride" },
            { value: 'ARTIST', label: "I'm an Artist" },
          ].map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => setForm({ ...form, role: option.value })}
              className={`flex-1 rounded-xl border px-4 py-2 text-sm font-medium ${
                form.role === option.value
                  ? 'border-blush-500 bg-blush-100 text-blush-800'
                  : 'border-blush-200 text-blush-900/70'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <input
          name="name"
          placeholder="Full name"
          required
          value={form.name}
          onChange={handleChange}
          className="rounded-lg border border-blush-200 px-4 py-2 focus:border-blush-500 focus:outline-none"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={handleChange}
          className="rounded-lg border border-blush-200 px-4 py-2 focus:border-blush-500 focus:outline-none"
        />
        <input
          name="phone"
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={handleChange}
          className="rounded-lg border border-blush-200 px-4 py-2 focus:border-blush-500 focus:outline-none"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          minLength={6}
          value={form.password}
          onChange={handleChange}
          className="rounded-lg border border-blush-200 px-4 py-2 focus:border-blush-500 focus:outline-none"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-blush-600 px-6 py-3 font-medium text-white hover:bg-blush-700 disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account...' : 'Sign up'}
        </button>
      </form>

      <p className="mt-6 text-sm text-blush-900/70">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-blush-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
