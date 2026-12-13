import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import MarkSoldDialog from '../components/MarkSoldDialog.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';
import './saved-ads.css';

const statusLabels = { active: 'Active', pending: 'Pending review', sold: 'Sold', rejected: 'Rejected' };
const statusOrder = ['active', 'sold', 'pending', 'rejected'];

function SavedAds({ favorites = false }) {
  const { t } = useLanguage();
  const [revision, setRevision] = useState(0);
  const [pending, setPending] = useState(null);
  const [saleAd, setSaleAd] = useState(null);
  const [status, setStatus] = useState('active');
  const showToast = useToast();
  const result = useMarketplaceQuery(favorites ? marketplace.favorites : marketplace.mine, revision);
  const ads = result.data?.ads ?? [];
  const counts = Object.fromEntries(statusOrder.map((value) => [value, ads.filter((ad) => ad.status === value).length]));
  const visible = !favorites && result.data ? { ...result, data: { ...result.data, ads: ads.filter((ad) => ad.status === status) } } : result;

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

  function saleSaved() {
    setSaleAd(null);
    setStatus('sold');
    setRevision((previous) => previous + 1);
    showToast({ kind: 'success', message: t('Ad marked as sold.') });
  }

  function imageOverlay(ad) {
    if (favorites) {
      return (
        <button type="button" className="saved-heart" aria-label={`Remove ${ad.title} from favorites`} disabled={pending !== null} onClick={() => update(ad.id, marketplace.removeFavorite, 'Removed from favorites.')}>
          <span aria-hidden="true">♥</span>
        </button>
      );
    }
    return <span className={`managed-status managed-status-${ad.status}`}>{t(statusLabels[ad.status])}</span>;
  }

  function actions(ad) {
    return (
      <div aria-busy={pending === ad.id}>
        {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
        <div className="managed-controls">
          <Link className="managed-control" to={`/ads/${ad.id}/edit`}>{t('Edit')}</Link>
          {ad.status === 'active' && (
            <button type="button" className="managed-control" disabled={pending !== null} onClick={() => setSaleAd(ad)}>{t('Mark as sold')}</button>
          )}
          <button type="button" className="managed-delete" disabled={pending !== null} onClick={() => deleteAd(ad)}>{t('Delete')}</button>
        </div>
      </div>
    );
  }

  return (
    <section className="stitch-saved">
      <div className="stitch-saved-heading">
        <div>
          <h1>{t(favorites ? 'Favorites' : 'My Ads')}</h1>
          <p>{t(favorites ? 'Listings you saved to compare or message sellers later.' : 'Manage your active listings, update pricing, or mark items as sold.')}</p>
        </div>
        {favorites ? (result.data && <p className="saved-count" aria-live="polite">{t(ads.length === 1 ? '{count} saved ad' : '{count} saved ads', { count: ads.length })}</p>) : (
          <div className="managed-status-picker" role="group" aria-label="Filter my ads by status">
            {statusOrder.filter((value) => value === 'active' || value === 'sold' || value === status || counts[value] > 0).map((value) => (
              <button className="stitch-chip" type="button" key={value} aria-pressed={value === status} onClick={() => setStatus(value)}>
                {t(statusLabels[value])}{result.data && ` (${counts[value]})`}
              </button>
            ))}
          </div>
        )}
      </div>
      <AdGrid result={visible} actions={favorites ? undefined : actions} imageOverlay={imageOverlay} stitch managed={!favorites}
        emptyMessage={t(favorites ? 'You have no active favorites.' : ads.length ? 'You have no ads with status: {status}.' : 'You haven’t posted any ads yet.', { status: t(statusLabels[status]) })} />
      {saleAd && <MarkSoldDialog ad={saleAd} onClose={() => setSaleAd(null)} onSold={saleSaved} />}
    </section>
  );
}

export function Favorites() {
  return <SavedAds favorites />;
}

export function MyAds() {
  return <SavedAds />;
}
