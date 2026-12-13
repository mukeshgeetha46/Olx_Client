import { Link } from 'react-router-dom';
import { mediaUrl } from '../api/http.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatPrice, formatRupees } from '../utils/price.js';

function listedAgo(date, relativeTime) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (relativeTime && Number.isFinite(minutes)) {
    if (minutes < 60) return relativeTime.format(-minutes, 'minute');
    if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), 'hour');
    return relativeTime.format(-Math.floor(minutes / 1440), 'day');
  }
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export default function AdGrid({ result, emptyMessage, actions, imageOverlay, stitch = false, managed = false }) {
  const { language, t } = useLanguage();
  if (result.loading) return <p role="status" className="text-slate-600">{t('Loading ads…')}</p>;
  if (result.error) return <p className="text-slate-700">{result.error}</p>;
  if (!result.data.ads.length) return <p className="market-empty"><span className="search-icon" aria-hidden="true" />{emptyMessage}</p>;
  const relativeTime = language === 'en' ? null : new Intl.RelativeTimeFormat(language, { numeric: 'auto', style: 'short' });

  return (
    <ul className={stitch ? 'stitch-listings' : `grid gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 ${actions ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'}`}>
      {result.data.ads.map((ad) => (
        <li className="listing-card group relative flex min-w-0 flex-col overflow-hidden" key={ad.id}>
          <Link to={`/ads/${ad.id}`} className="block flex-1 focus-visible:-outline-offset-2">
            <div className="listing-photo flex aspect-[4/3] items-center justify-center overflow-hidden text-xs">
              {ad.images[0] ? <img className="h-full w-full object-cover" src={mediaUrl(ad.images[0].url)} alt="" loading="lazy" /> : t('No photo')}
            </div>
            {stitch ? <div className="stitch-card-copy">
              <div className="stitch-card-meta"><span>{ad.category.name}</span>{managed ? <p>{ad.location}</p> : <time dateTime={ad.createdAt}>{listedAgo(ad.createdAt, relativeTime)}</time>}</div>
              <h3>{ad.title}</h3>
              {managed ? <strong className="managed-card-price">{formatRupees(ad.price)}</strong> : (
                <div className="stitch-card-bottom"><strong>{formatRupees(ad.price)}</strong><p><span className="stitch-icon" aria-hidden="true">location_on</span><span>{ad.location}</span></p></div>
              )}
            </div> : <div className="space-y-1.5 p-3 sm:p-4">
              <p className="truncate text-xs font-medium text-slate-500">{ad.category.name}</p>
              <h3 className="line-clamp-2 break-words text-sm font-semibold group-hover:text-emerald-800 sm:text-base">{ad.title}</h3>
              <p className="break-words text-xl font-bold tracking-tight text-emerald-900" aria-label={`Price ${formatPrice(ad.price)}`}>{formatPrice(ad.price)}</p>
              <p className="truncate text-sm text-slate-600">{ad.location}</p>
            </div>}
          </Link>
          {imageOverlay?.(ad)}
          {actions && <div className={managed ? 'managed-card-actions' : 'border-t border-slate-200 p-3 sm:p-4'}>{actions(ad)}</div>}
        </li>
      ))}
    </ul>
  );
}
