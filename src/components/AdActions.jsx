import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';

export function FavoriteButton({ id }) {
  const showToast = useToast();
  const saved = useMarketplaceQuery(marketplace.favorite, id);
  const [selection, setSelection] = useState(null);
  const [saving, setSaving] = useState(false);
  const favorite = selection ?? saved.data?.favorite ?? false;

  async function toggle() {
    if (saving) return;
    const next = !favorite;
    setSelection(next);
    setSaving(true);
    try {
      const updated = next ? await marketplace.addFavorite(id) : await marketplace.removeFavorite(id);
      setSelection(updated?.favorite ?? next);
    } catch (error) {
      setSelection(favorite);
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button" onClick={toggle} aria-pressed={favorite} aria-label={favorite ? 'Remove favorite' : 'Favorite ad'}
      className="stitch-detail-favorite"
      disabled={saved.loading || Boolean(saved.error)} aria-disabled={saving || undefined}
    >
      {favorite ? <span className="stitch-detail-heart" aria-hidden="true">♥</span> : (
        <span className="stitch-icon" aria-hidden="true">favorite</span>
      )}
    </button>
  );
}

function ReportForm({ id }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const showToast = useToast();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ defaultValues: { reason: '' } });

  async function submit(fields) {
    try {
      await marketplace.report(id, fields);
      setOpen(false);
      setSent(true);
      showToast({ kind: 'success', message: 'Report submitted.' });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  if (sent) return <p role="status" className="text-sm text-slate-600">{t('Report submitted')}</p>;
  if (!open) return <button type="button" className="text-link text-sm" onClick={() => setOpen(true)}>{t('Report ad')}</button>;

  return (
    <form onSubmit={handleSubmit(submit)} className="w-full space-y-3 rounded-lg border border-slate-200 p-3" noValidate>
      <label className="block text-sm font-semibold" htmlFor="report-reason">{t('Reason for reporting')}</label>
      <textarea
        id="report-reason" rows={3} maxLength={500} className="field" aria-invalid={Boolean(errors.reason)}
        aria-describedby={errors.reason ? 'report-reason-error' : undefined}
        {...register('reason', { validate: (value) => Boolean(value.trim()) || 'Enter a reason for your report.' })}
      />
      {errors.reason && <p id="report-reason-error" className="text-sm text-red-700">{errors.reason.message}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="button-primary" disabled={isSubmitting}>{t(isSubmitting ? 'Submitting…' : 'Submit report')}</button>
        <button type="button" className="text-link text-sm" disabled={isSubmitting} onClick={() => { reset(); setOpen(false); }}>{t('Cancel')}</button>
      </div>
    </form>
  );
}

export default function AdActions({ ad, user }) {
  const location = useLocation();

  return (
    <div className="stitch-detail-actions">
      {user ? (
        user.id !== ad.seller.id && <ReportForm id={ad.id} />
      ) : (
        <Link className="stitch-link" to="/login" state={{ from: location }}>Sign in to favorite or report this ad</Link>
      )}
    </div>
  );
}
