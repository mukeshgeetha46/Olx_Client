import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';

const statusLabels = { active: 'Active', pending: 'Pending review', sold: 'Sold', rejected: 'Rejected' };

function SavedAds({ favorites = false }) {
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(null);
  const showToast = useToast();
  const result = useMarketplaceQuery(favorites ? marketplace.favorites : marketplace.mine, revision);

  async function update(id, action, message) {
    setPending(id);
    try {
      await action(id);
      setRevision((previous) => previous + 1);
      showToast({ kind: 'success', message });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setPending(null);
    }
  }

  function deleteAd(ad) {
    if (!window.confirm(`Delete “${ad.title}”?`)) return;
    void update(ad.id, marketplace.delete, 'Ad deleted.');
  }

  function actions(ad) {
    if (favorites) {
      return (
        <button type="button" className="button-secondary" disabled={pending !== null} onClick={() => update(ad.id, marketplace.removeFavorite, 'Removed from favorites.')}>
          {pending === ad.id ? 'Removing…' : 'Remove favorite'}
        </button>
      );
    }

    return (
      <div className="space-y-2" aria-busy={pending === ad.id}>
        <p className="text-sm font-semibold">{statusLabels[ad.status]}</p>
        {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <Link className="button-secondary" to={`/ads/${ad.id}/edit`}>Edit</Link>
          {ad.status === 'active' && (
            <button type="button" className="button-secondary" disabled={pending !== null} onClick={() => update(ad.id, marketplace.markSold, 'Ad marked as sold.')}>Mark as sold</button>
          )}
          <button type="button" className="px-2 py-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-60" disabled={pending !== null} onClick={() => deleteAd(ad)}>Delete</button>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-heading">{favorites ? 'Favorites' : 'My Ads'}</h1>
        <Link className={favorites ? 'button-secondary' : 'button-primary'} to={favorites ? '/ads' : '/post-ad'}>{favorites ? 'Browse ads' : 'Post ad'}</Link>
      </div>
      <AdGrid result={result} actions={actions} emptyMessage={favorites ? 'You have no active favorites.' : 'You haven’t posted any ads yet.'} />
    </section>
  );
}

export function Favorites() {
  return <SavedAds favorites />;
}

export function MyAds() {
  return <SavedAds />;
}
