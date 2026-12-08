import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import Field from '../components/Field.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

export default function AuthPage({ registering = false }) {
  const { user, loading, authenticate } = useAuth();
  const showToast = useToast();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const title = registering ? 'Create an account' : 'Sign in';

  async function submit(fields) {
    try {
      await authenticate(registering ? 'register' : 'login', fields);
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  if (loading) return <p role="status" className="mx-auto max-w-md text-slate-600">Checking your session…</p>;
  if (user) return <Navigate to={location.state?.from ?? '/profile'} replace />;

  return (
    <section className="panel auth-panel mx-auto max-w-md">
      <h1 className="page-heading">{title}</h1>
      <form className="mt-6 space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        {registering && (
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            maxLength={100}
            error={errors.name?.message}
            registration={register('name', { validate: (value) => Boolean(value.trim()) || 'Enter your name.' })}
          />
        )}
        <Field
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          registration={register('email', {
            required: 'Enter your email address.',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' },
          })}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete={registering ? 'new-password' : 'current-password'}
          error={errors.password?.message}
          registration={register('password', {
            required: 'Enter your password.',
            minLength: registering ? { value: 8, message: 'Use at least 8 characters for your password.' } : undefined,
            validate: (value) => new TextEncoder().encode(value).byteLength <= 72 || 'Use a password with at most 72 UTF-8 bytes.',
          })}
        />
        <button className="button-primary w-full justify-center" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (registering ? 'Creating account…' : 'Signing in…') : title}
        </button>
      </form>
      <p className="mt-6 text-sm text-slate-600">
        {registering ? 'Already have an account? ' : 'New to QuickSell? '}
        <Link className="text-link" to={registering ? '/login' : '/register'} state={location.state}>
          {registering ? 'Sign in' : 'Register'}
        </Link>
      </p>
    </section>
  );
}
