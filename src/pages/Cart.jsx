import { Link } from 'react-router-dom';
import { mediaUrl } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../hooks/useCart.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { formatRupees } from '../utils/price.js';
import { AccountHeading } from './Account.jsx';

async function loadListing(id, signal) {
  try {
    const ad = await marketplace.get(id, signal);
    return ad.status === 'active' ? ad : null;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

function CartItem({ item, remove }) {
  const { t } = useLanguage();
  const { data: ad, loading, error } = useMarketplaceQuery(loadListing, item.id);
  const image = ad?.images[0];

  return (
    <li className="account-cart-row">
      {image && <img src={mediaUrl(image.url)} alt="" loading="lazy" />}
      <div>
        <h2>{ad?.title ?? item.title}</h2>
        {ad ? <p>{formatRupees(ad.price)} · {ad.location}</p> : (
          <p>{loading ? t('Loading ad…') : error || t('This listing is no longer available.')}</p>
        )}
      </div>
      <div className="account-cart-actions">
        {ad && <Link className="stitch-link" to={`/ads/${ad.id}`}>{t('View ad')}</Link>}
        <button type="button" className="account-cart-remove" aria-label={`${t('Remove')} · ${ad?.title ?? item.title}`} onClick={() => remove(item.id)}>{t('Remove')}</button>
      </div>
    </li>
  );
}

export default function Cart() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { items, remove } = useCart(user.id);

  return (
    <section className="account-page">
      <AccountHeading title={t('Cart')} />
      <p className="account-description">{t('Listings you plan to ask sellers about.')}</p>
      {items.length ? (
        <ul className="account-card account-cart">
          {items.map((item) => <CartItem key={item.id} item={item} remove={remove} />)}
        </ul>
      ) : (
        <div className="account-card account-empty">
          <p>{t('Your cart is empty.')}</p><Link className="button-primary" to="/ads">{t('Browse ads')}</Link>
        </div>
      )}
    </section>
  );
}
