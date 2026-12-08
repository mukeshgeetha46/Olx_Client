import { Link } from 'react-router-dom';
import { mediaUrl } from '../api/http.js';
import { formatPrice } from '../utils/price.js';

export default function AdGrid({ result, emptyMessage, actions }) {
  if (result.loading) return <p role="status" className="text-slate-600">Loading ads…</p>;
  if (result.error) return <p className="text-slate-700">{result.error}</p>;
  if (!result.data.ads.length) return <p className="market-empty"><span className="search-icon" aria-hidden="true" />{emptyMessage}</p>;

  return (
    <ul className={`grid gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 ${actions ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'}`}>
      {result.data.ads.map((ad) => (
        <li className="listing-card group flex min-w-0 flex-col overflow-hidden" key={ad.id}>
          <Link to={`/ads/${ad.id}`} className="block flex-1 focus-visible:-outline-offset-2">
            <div className="listing-photo flex aspect-[4/3] items-center justify-center overflow-hidden text-xs">
              {ad.images[0] ? <img className="h-full w-full object-cover" src={mediaUrl(ad.images[0].url)} alt="" loading="lazy" /> : 'No photo'}
            </div>
            <div className="space-y-1.5 p-3 sm:p-4">
              <p className="truncate text-xs font-medium text-slate-500">{ad.category.name}</p>
              <h3 className="line-clamp-2 break-words text-sm font-semibold group-hover:text-emerald-800 sm:text-base">{ad.title}</h3>
              <p className="break-words text-xl font-bold tracking-tight text-emerald-900" aria-label={`Price ${formatPrice(ad.price)}`}>{formatPrice(ad.price)}</p>
              <p className="truncate text-sm text-slate-600">{ad.location}</p>
            </div>
          </Link>
          {actions && <div className="border-t border-slate-200 p-3 sm:p-4">{actions(ad)}</div>}
        </li>
      ))}
    </ul>
  );
}
