import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import { useAdminMutation } from '../../hooks/useAdminMutation.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import { formatPrice } from '../../utils/price.js';
import AdminList from './AdminList.jsx';

function RejectForm({ onReject, cancel, pending }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { reason: '' } });

  return (
    <form className="mt-3 max-w-xl space-y-2 rounded-lg border border-slate-200 p-3" onSubmit={handleSubmit(({ reason }) => onReject(reason))} noValidate>
      <label htmlFor="rejection-reason" className="block text-sm font-semibold">Rejection reason</label>
      <textarea
        id="rejection-reason" className="field" rows={3} maxLength={500} aria-invalid={Boolean(errors.reason)}
        aria-describedby={errors.reason ? 'rejection-error' : undefined}
        {...register('reason', { validate: (value) => Boolean(value.trim()) || 'Enter a rejection reason.' })}
      />
      {errors.reason && <p className="text-sm text-red-700" id="rejection-error">{errors.reason.message}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" className="button-primary" disabled={pending}>{pending ? 'Saving…' : 'Reject ad'}</button>
        <button type="button" className="text-link px-2 text-sm" onClick={cancel} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}

export default function AdminAds() {
  const [status, setStatus] = useState('pending');
  const [rejecting, setRejecting] = useState(null);
  const { pending, revision, run } = useAdminMutation();
  const result = useMarketplaceQuery(adminApi.ads, status, revision);

  async function moderate(ad, next, reason) {
    const fields = next === 'active' ? { status: next } : { status: next, reason };
    if (await run(() => adminApi.moderateAd(ad.id, fields), next === 'active' ? 'Ad approved.' : 'Ad rejected.')) {
      setRejecting(null);
    }
  }

  function remove(ad) {
    if (!window.confirm(`Delete “${ad.title}”?`)) return;
    void run(() => adminApi.deleteAd(ad.id), 'Ad deleted.');
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold">Ads moderation</h2>
        <div className="w-full space-y-1 sm:w-48">
          <label className="block text-sm font-semibold" htmlFor="moderation-status">Ad status</label>
          <select id="moderation-status" className="field" value={status} onChange={(event) => { setStatus(event.target.value); setRejecting(null); }}>
            <option value="pending">Pending review</option>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>
      <AdminList result={result} empty={status === 'pending' ? 'No ads are waiting for review.' : 'No ads match this status.'} render={(ad) => (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <Link className="text-link break-words" to={`/ads/${ad.id}`}>{ad.title}</Link>
              <p className="break-words text-sm text-slate-600">{ad.seller.name} · {ad.category.name} · {formatPrice(ad.price)}</p>
              <p className="text-sm font-semibold capitalize">{ad.status}</p>
              {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ad.status === 'pending' && (
                <>
                  <button className="button-primary" type="button" disabled={pending} onClick={() => moderate(ad, 'active')}>Approve</button>
                  <button className="button-secondary" type="button" disabled={pending} onClick={() => setRejecting(ad.id)}>Reject</button>
                </>
              )}
              <button className="px-2 py-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-60" type="button" disabled={pending} onClick={() => remove(ad)}>Delete</button>
            </div>
          </div>
          {rejecting === ad.id && <RejectForm pending={pending} cancel={() => setRejecting(null)} onReject={(reason) => moderate(ad, 'rejected', reason)} />}
        </>
      )} />
    </section>
  );
}
