import { useEffect, useState } from 'react';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const osm = 'https://www.openstreetmap.org';

function MapContent({ ad }) {
  const { t } = useLanguage();
  const [resolved, setResolved] = useState(undefined);
  const point = ad.locationPoint ?? resolved;

  useEffect(() => {
    if (ad.locationPoint) return;
    const request = new AbortController();
    marketplace.mapLocation(ad.id, request.signal).then((point) => {
      if (!request.signal.aborted) setResolved(point ?? null);
    }).catch(() => {
      if (!request.signal.aborted) setResolved(null);
    });
    return () => request.abort();
  }, [ad.id, ad.locationPoint]);

  const { latitude, longitude } = point ?? {};
  const hasPoint = Number.isFinite(latitude) && Number.isFinite(longitude);
  const marker = hasPoint ? `${latitude},${longitude}` : '';
  const bbox = hasPoint ? [longitude - 0.027, latitude - 0.018, longitude + 0.027, latitude + 0.018].map((value) => value.toFixed(4)).join(',') : '';
  const mapUrl = hasPoint
    ? `${osm}/?mlat=${latitude}&mlon=${longitude}#map=14/${latitude}/${longitude}`
    : `${osm}/search?${new URLSearchParams({ query: ad.location })}`;

  return (
    <div className="stitch-map-content">
      {hasPoint ? (
        <iframe
          title={t('Map of {location}', { location: ad.location })}
          src={`${osm}/export/embed.html?${new URLSearchParams({ bbox, layer: 'mapnik', marker })}`}
          loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <p role="status">{t(point === undefined ? 'Finding this area…' : 'Use map search to look up this location.')}</p>
      )}
      {hasPoint && <p>{t('Approximate listing area')}</p>}
      <a className="stitch-link" href={mapUrl} target="_blank" rel="noopener noreferrer">
        {t(hasPoint ? 'Open larger map' : 'Search OpenStreetMap')}
        <span className="stitch-icon" aria-hidden="true">arrow_outward</span>
      </a>
    </div>
  );
}

export default function ListingMap({ ad }) {
  const { t } = useLanguage();
  const [hasOpened, setHasOpened] = useState(false);

  return (
    <section className="stitch-detail-card stitch-listing-map" aria-labelledby="listing-map-heading">
      <h2 id="listing-map-heading">{t('Listing location')}</h2>
      <p><span className="stitch-icon" aria-hidden="true">location_on</span>{ad.location}</p>
      <details onToggle={(event) => { if (event.currentTarget.open) setHasOpened(true); }}>
        <summary className="stitch-link">{t('View map')}</summary>
        {hasOpened && <MapContent ad={ad} />}
      </details>
    </section>
  );
}
