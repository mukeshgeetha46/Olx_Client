import { Link, useParams } from 'react-router-dom';
import { mediaUrl } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import AdActions from '../components/AdActions.jsx';
import AdGallery from '../components/AdGallery.jsx';
import StartChat from '../components/StartChat.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { formatPrice } from '../utils/price.js';

export default function AdDetail() {
  const { id } = useParams();
  const { user, loading: sessionLoading } = useAuth();
  const { data: ad, loading, error } = useMarketplaceQuery(marketplace.get, id);
  if (loading) return <p role="status" className="text-slate-600">Loading ad…</p>;
  if (error) return <><h1 className="page-heading">{error}</h1><Link className="text-link mt-4 inline-block" to="/ads">Browse ads</Link></>;

  return (
    <article className="space-y-5">
      <Link className="text-link text-sm" to="/ads">Browse ads</Link>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <AdGallery key={ad.id} images={ad.images} title={ad.title} />
        <div className="min-w-0 space-y-4">
          <section className="panel space-y-3">
            <p className="text-sm font-semibold text-emerald-900">{ad.category.name}</p>
            <h1 className="page-heading break-words">{ad.title}</h1>
            <p className="break-words text-3xl font-bold text-emerald-900" aria-label={`Price ${formatPrice(ad.price)}`}>{formatPrice(ad.price)}</p>
            <p className="break-words text-slate-600">{ad.location}</p>
            {ad.status !== 'active' && (
              <p className="text-sm font-semibold text-slate-700">{ad.status === 'pending' ? 'Pending review' : (ad.status === 'sold' ? 'Sold' : 'Rejected')}</p>
            )}
            {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
            {user?.id === ad.seller.id && <Link className="button-secondary" to={`/ads/${ad.id}/edit`}>Edit ad</Link>}
            {ad.status === 'active' && !sessionLoading && <AdActions key={`${ad.id}-${user?.id}`} ad={ad} user={user} />}
          </section>
          <section className="panel" aria-labelledby="seller-heading">
            <h2 className="text-sm font-semibold text-slate-600" id="seller-heading">Seller</h2>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 font-semibold text-emerald-900" aria-hidden="true">
                {ad.seller.avatarUrl ? <img className="h-full w-full object-cover" src={mediaUrl(ad.seller.avatarUrl)} alt="" /> : ad.seller.name.slice(0, 1).toUpperCase()}
              </div>
              <p className="min-w-0 break-words font-semibold">{ad.seller.name}</p>
            </div>
            {ad.status === 'active' && !sessionLoading && user?.id !== ad.seller.id && <StartChat adId={ad.id} user={user} />}
          </section>
        </div>
      </div>
      <section className="panel space-y-2" aria-labelledby="description-heading">
        <h2 className="text-lg font-bold" id="description-heading">Description</h2>
        <p className="whitespace-pre-wrap break-words text-slate-700">{ad.description}</p>
      </section>
    </article>
  );
}
