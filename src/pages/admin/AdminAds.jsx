import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import { mediaUrl } from '../../api/http.js';
import { useAdminMutation } from '../../hooks/useAdminMutation.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import { formatPrice } from '../../utils/price.js';
import AdminList from './AdminList.jsx';

const statuses = {
  all: 'All statuses', pending: 'Pending review', active: 'Active', sold: 'Sold', rejected: 'Rejected',
};

function AdThumbnail({ url }) {
  const [failedUrl, setFailedUrl] = useState(null);
  return (
    <div className="admin-ad-thumbnail">
      {url && failedUrl !== url ? (
        <img src={mediaUrl(url)} alt="" width="72" height="64" loading="lazy" onError={() => setFailedUrl(url)} />
      ) : (
        <span><span className="stitch-icon" aria-hidden="true">photo_camera</span>No photo</span>
      )}
    </div>
  );
}

function RejectForm({ onReject, cancel, pending }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { reason: '' } });

  return (
    <form className="admin-reject-form" onSubmit={handleSubmit(({ reason }) => onReject(reason))} noValidate>
      <label htmlFor="rejection-reason">Rejection reason</label>
      <textarea
        id="rejection-reason" className="field" rows={3} maxLength={500} autoFocus aria-invalid={Boolean(errors.reason)}
        aria-describedby={errors.reason ? 'rejection-error' : undefined}
        {...register('reason', { validate: (value) => Boolean(value.trim()) || 'Enter a rejection reason.' })}
      />
      {errors.reason && <p className="text-sm text-red-700" id="rejection-error">{errors.reason.message}</p>}
      <div className="admin-actions">
        <button type="submit" className="admin-action is-primary" disabled={pending}>{pending ? 'Saving…' : 'Reject ad'}</button>
        <button type="button" className="admin-action" onClick={cancel} disabled={pending}>Cancel</button>
      </div>
    </form>
  );
}

export default function AdminAds() {
  const [params, setParams] = useSearchParams();
  const requestedStatus = params.get('status');
  const status = Object.hasOwn(statuses, requestedStatus) ? requestedStatus : 'all';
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
    <section className="admin-stack" aria-labelledby="admin-ads-title">
      <div className="admin-list-heading">
        <div className="admin-list-title">
          <h2 id="admin-ads-title">Ads moderation</h2>
          {result.data && <span role="status">{result.data.length} {result.data.length === 1 ? 'listing' : 'listings'}</span>}
        </div>
        <div className="admin-select admin-status-filter">
          <label htmlFor="moderation-status">Ad status</label>
          <select id="moderation-status" className="field" value={status} onChange={(event) => {
            setParams(event.target.value === 'all' ? {} : { status: event.target.value });
            setRejecting(null);
          }}>
            {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>
      <AdminList result={result} empty={status === 'pending' ? 'No ads are waiting for review.' : 'No ads match this status.'} render={(ad) => (
        <>
          <div className="admin-row">
            <div className="admin-ad-summary">
              <AdThumbnail url={ad.images?.[0]?.url} />
              <div className="admin-row-copy">
                <div className="admin-row-title">
                  <Link className="admin-item-name" to={`/ads/${ad.id}`}>{ad.title}</Link>
                  <span className={`admin-badge is-${ad.status}`}>{statuses[ad.status]}</span>
                </div>
                <p>{ad.seller.name} · {ad.category.name} · {formatPrice(ad.price)}</p>
                {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
              </div>
            </div>
            <div className="admin-actions">
              {ad.status === 'pending' ? (
                <>
                  <button className="admin-action is-primary" type="button" disabled={pending} onClick={() => moderate(ad, 'active')}>Approve</button>
                  <button className="admin-action is-text is-danger" type="button" disabled={pending} onClick={() => setRejecting(ad.id)}>Reject</button>
                </>
              ) : <Link className="admin-action" to={`/ads/${ad.id}`}>Inspect</Link>}
              <button className="admin-action is-text is-danger" type="button" disabled={pending} onClick={() => remove(ad)}>Delete</button>
            </div>
          </div>
          {rejecting === ad.id && <RejectForm pending={pending} cancel={() => setRejecting(null)} onReject={(reason) => moderate(ad, 'rejected', reason)} />}
        </>
      )} />
    </section>
  );
}
