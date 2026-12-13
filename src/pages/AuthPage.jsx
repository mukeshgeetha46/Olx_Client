import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import './auth.css';

function AuthField({ id, label, icon, action, accessory, registration, error, ...input }) {
  return (
    <div className="stitch-auth-field">
      <div className="stitch-auth-label"><label htmlFor={id}>{label}</label>{action}</div>
      <div className={`stitch-auth-input${icon ? ' has-icon' : ''}${accessory ? ' has-accessory' : ''}`}>
        {icon && <span className="stitch-icon" aria-hidden="true">{icon}</span>}
        <input id={id} className="field" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...input} {...registration} />
        {accessory}
      </div>
      {error && <p className="text-sm text-red-700" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function AuthPage({ registering = false }) {
  const { user, loading, authenticate } = useAuth();
  const { t } = useLanguage();
  const showToast = useToast();
  const location = useLocation();
  const help = useRef(null);
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const heading = registering ? 'Create your account' : 'Welcome back';
  const submitLabel = registering ? 'Create account' : 'Sign in';

  async function submit(fields) {
    try {
      await authenticate(registering ? 'register' : 'login', fields);
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  if (loading) return <p role="status" className="mx-auto max-w-md text-slate-600">{t('Checking your session…')}</p>;
  if (user) return <Navigate to={location.state?.from ?? '/profile'} replace />;

  return (
    <section className="stitch-auth" aria-labelledby="auth-heading">
      <header>
        <Link className="brand" to="/"><span className="brand-mark" aria-hidden="true"><span className="stitch-icon">north_east</span></span>QuickSell</Link>
        <h1 id="auth-heading">{t(heading)}</h1>
        <p>{t(registering ? 'Join neighbors buying and selling locally with zero listing fees.' : 'Sign in to manage your ads, favorites, and seller chats.')}</p>
      </header>
      <form className="stitch-auth-card" onSubmit={handleSubmit(submit)} noValidate>
        {registering && (
          <AuthField
            id="name"
            label={t('Full name')}
            placeholder={t('Enter your full name')}
            autoComplete="name"
            maxLength={100}
            error={errors.name?.message}
            registration={register('name', { validate: (value) => Boolean(value.trim()) || 'Enter your name.' })}
          />
        )}
        <AuthField
          id="email"
          label={t('Email address')}
          type="email"
          icon="mail"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          registration={register('email', {
            required: 'Enter your email address.',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' },
          })}
        />
        {registering && <AuthField id="signup-phone" label={t('Phone number')} type="tel" autoComplete="tel" placeholder={t('Enter your phone number')} maxLength={32} error={errors.phone?.message}
          registration={register('phone', { maxLength: { value: 32, message: 'Use 32 characters or fewer for your phone number.' } })} />}
        <AuthField
          id="password"
          label={t('Password')}
          type={showPassword ? 'text' : 'password'}
          icon="lock"
          placeholder={t(registering ? 'At least 8 characters' : 'Enter your password')}
          action={!registering && <button className="stitch-auth-link" type="button" onClick={() => help.current.showModal()}>{t('Forgot password?')}</button>}
          accessory={<button className="stitch-password-toggle" type="button" aria-controls="password" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}><span className="stitch-icon" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span></button>}
          autoComplete={registering ? 'new-password' : 'current-password'}
          error={errors.password?.message}
          registration={register('password', {
            required: 'Enter your password.',
            minLength: registering ? { value: 8, message: 'Use at least 8 characters for your password.' } : undefined,
            validate: (value) => new TextEncoder().encode(value).byteLength <= 72 || 'Use a password with at most 72 UTF-8 bytes.',
          })}
        />
        <button className="button-primary w-full justify-center" type="submit" disabled={isSubmitting}>
          {t(isSubmitting ? (registering ? 'Creating account…' : 'Signing in…') : submitLabel)}
        </button>
      </form>
      <p className="stitch-auth-switch">
        {t(registering ? 'Already have an account?' : 'New to QuickSell?')}{' '}
        <Link className="stitch-auth-link" to={registering ? '/login' : '/register'} state={location.state}>
          {t(registering ? 'Sign in' : 'Create an account')}
        </Link>
      </p>
      {!registering && <dialog ref={help} className="stitch-auth-dialog" aria-labelledby="reset-heading">
        <h2 id="reset-heading">{t('Forgot password?')}</h2>
        <p>Password reset is currently unavailable on QuickSell.</p>
        <form method="dialog"><button className="button-primary">{t('Back to sign in')}</button></form>
      </dialog>}
    </section>
  );
}
