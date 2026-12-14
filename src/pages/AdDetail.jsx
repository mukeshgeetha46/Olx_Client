import { Link, useLocation, useParams } from 'react-router-dom';
import { mediaUrl } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import AdActions, { FavoriteButton } from '../components/AdActions.jsx';
import AdGallery from '../components/AdGallery.jsx';
import FollowSeller from '../components/FollowSeller.jsx';
import ListingMap from '../components/ListingMap.jsx';
import ShareListing from '../components/ShareListing.jsx';
import StartChat from '../components/StartChat.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';
import { formatRupees } from '../utils/price.js';
import './detail.css';

const postedDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });
const statusLabels = { pending: 'Pending review', sold: 'Sold', rejected: 'Rejected' };

function CartAction({ ad, user }) {
  const { t } = useLanguage();
  const showToast = useToast();
  const { items, add } = useCart(user.id);
  if (items.some(({ id }) => id === ad.id)) return <Link className="button-secondary stitch-cart-action" to="/cart">{t('View cart')}</Link>;

  return <button className="button-secondary stitch-cart-action" type="button" onClick={() => {
    add(ad);
    showToast({ kind: 'success', message: t('Added to cart.') });
  }}>{t('Add to cart')}</button>;
}

export default function AdDetail() {
  const { id } = useParams();
  const location = useLocation();
  const { t } = useLanguage();
  const { user, loading: sessionLoading } = useAuth();
  const { data: ad, loading, error } = useMarketplaceQuery(marketplace.get, id);
  if (loading) return <p role="status" className="text-slate-600">{t('Loading ad…')}</p>;
  if (error) return <><h1 className="page-heading">{error}</h1><Link className="text-link mt-4 inline-block" to="/ads">{t('Browse ads')}</Link></>;
  const ownAd = user?.id === ad.seller.id;
  const showActions = ad.status === 'active' && !sessionLoading;
  const price = formatRupees(ad.price);

  return (
    <article className="stitch-detail">
      <nav className="stitch-breadcrumb" aria-label="Breadcrumb">
        <Link className="stitch-link" to="/ads"><span className="stitch-icon" aria-hidden="true">arrow_back</span>{t('Browse ads')}</Link>
        <span aria-hidden="true">/</span><Link to={`/ads?categoryId=${ad.category.id}`}>{ad.category.name}</Link>
        <span aria-hidden="true">/</span><span aria-current="page">{ad.title}</span>
      </nav>
      <div className="stitch-detail-grid">
        <AdGallery key={ad.id} images={ad.images} title={ad.title} />
        <div className="stitch-detail-sidebar">
          <section className="stitch-detail-card stitch-summary">
            <div className="stitch-summary-top">
              <Link className="stitch-category-tag" to={`/ads?categoryId=${ad.category.id}`}>{ad.category.name}</Link>
              {ad.status === 'active' && <div className="stitch-summary-actions">
                <ShareListing key={ad.id} id={ad.id} title={ad.title} />
                {showActions && (user ? <FavoriteButton key={`${ad.id}-${user.id}`} id={ad.id} /> : (
                  <Link className="stitch-detail-favorite" aria-label="Sign in to favorite this ad" to="/login" state={{ from: location }}><span className="stitch-icon" aria-hidden="true">favorite</span></Link>
                ))}
              </div>}
            </div>
            <h1>{ad.title}</h1>
            <p className="stitch-detail-price" aria-label={`Price ${price}`}>{price}</p>
            <p className="stitch-detail-location"><span className="stitch-icon" aria-hidden="true">location_on</span>{ad.location}</p>
            {ad.status !== 'active' && <p className="text-sm font-semibold">{t(statusLabels[ad.status] ?? ad.status)}</p>}
            {ad.rejectionReason && <p className="break-words text-sm text-red-700">{ad.rejectionReason}</p>}
            {ownAd && <Link className="button-secondary mt-3" to={`/ads/${ad.id}/edit`}>{t('Edit ad')}</Link>}
            {showActions && user && !ownAd && <CartAction ad={ad} user={user} />}
            {showActions && !ownAd && <AdActions key={`${ad.id}-${user?.id}`} ad={ad} user={user} />}
          </section>
          <section className="stitch-detail-card" aria-labelledby="seller-heading">
            <h2 className="stitch-seller-label" id="seller-heading">{t('Seller')}</h2>
            <div className="stitch-seller-profile">
              <div className="stitch-seller-avatar" aria-hidden="true">
                {ad.seller.avatarUrl ? <img className="h-full w-full object-cover" src={mediaUrl(ad.seller.avatarUrl)} alt="" /> : ad.seller.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 break-words">
                <Link className="stitch-link font-semibold" to={ownAd ? '/profile' : `/sellers/${ad.seller.id}`}>{ad.seller.name}</Link>
                {ad.seller.memberSince && <p className="stitch-seller-label">Member since {ad.seller.memberSince}</p>}
              </div>
              {showActions && !ownAd && <FollowSeller key={ad.seller.id} sellerId={ad.seller.id} />}
            </div>
            {showActions && !ownAd && <StartChat adId={ad.id} user={user} />}
          </section>
          <ListingMap key={ad.id} ad={ad} />
        </div>
        <section className="stitch-detail-card stitch-description" aria-labelledby="description-heading">
          <header><h2 id="description-heading">{t('Description')}</h2><span>AD #QS-{ad.id}</span></header>
          <p>{ad.description}</p>
          <dl>
            <div><dt>{t('Category')}</dt><dd>{ad.category.name}</dd></div>
            <div><dt>{t('Location')}</dt><dd>{ad.location}</dd></div>
            <div><dt>Posted</dt><dd><time dateTime={ad.createdAt}>{postedDate.format(new Date(ad.createdAt))}</time></dd></div>
          </dl>
        </section>
      </div>
    </article>
  );
}
