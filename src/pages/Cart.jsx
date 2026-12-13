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
  const { language, t } = useLanguage();
  const { items, remove } = useCart(user.id);
  const purchases = useMarketplaceQuery(marketplace.purchases, user.id);
  const purchaseItems = purchases.data ?? [];
  const purchasedAdIds = new Set(purchaseItems.map(({ adId }) => adId));
  const savedItems = items.filter(({ id }) => !purchasedAdIds.has(id));
  const saleDate = new Intl.DateTimeFormat(language === 'en' ? 'en-IN' : language, { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

  return (
    <section className="account-page">
      <AccountHeading title={t('Cart')} />
      <p className="account-description">{t('Listings you plan to ask sellers about.')}</p>
      {savedItems.length ? (
        <ul className="account-card account-cart">
          {savedItems.map((item) => <CartItem key={item.id} item={item} remove={remove} />)}
        </ul>
      ) : (
        <div className="account-card account-empty">
          <p>{t(purchaseItems.length ? 'You have no saved listings.' : 'Your cart is empty.')}</p><Link className="button-primary" to="/ads">{t('Browse ads')}</Link>
        </div>
      )}
      <section className="account-purchases" aria-labelledby="purchases-heading">
        <h2 id="purchases-heading">{t('Purchased')}</h2>
        {purchases.loading && <p className="account-card" role="status">{t('Loading purchases…')}</p>}
        {purchases.error && <p className="account-card" role="alert">{purchases.error}</p>}
        {purchases.data && (purchaseItems.length ? (
          <ul className="account-card account-cart">
            {purchaseItems.map(({ id, adId, adTitle, listedPrice, location, createdAt }) => (
              <li className="account-cart-row" key={id}>
                <div>
                  <h3>{adTitle}</h3>
                  <p>{t('Listed at {price}', { price: formatRupees(listedPrice) })} · {location}</p>
                  <p>{t('Marked sold on {date}', { date: saleDate.format(new Date(createdAt)) })}</p>
                </div>
                {adId && <Link className="stitch-link" to={`/ads/${adId}`}>{t('View ad')}</Link>}
              </li>
            ))}
          </ul>
        ) : <p className="account-card">{t('No purchases have been recorded yet.')}</p>)}
      </section>
    </section>
  );
}
