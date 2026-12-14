import { useEffect, useState } from 'react';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';

const osm = 'https://www.openstreetmap.org';

function isValidPoint(point) {
  return Number.isFinite(point?.latitude) && Math.abs(point.latitude) <= 85
    && Number.isFinite(point?.longitude) && Math.abs(point.longitude) <= 180;
}

export default function ListingMap({ ad }) {
  const { t } = useLanguage();
  const [result, setResult] = useState(null);
  const savedPoint = isValidPoint(ad.locationPoint) ? ad.locationPoint : null;
  const location = ad.location?.trim();

  useEffect(() => {
    if (savedPoint || !location) return;
    const request = new AbortController();
    marketplace.mapLocation(ad.id, request.signal).then((point) => {
      if (!request.signal.aborted) setResult({ point });
    }).catch(() => {
      if (!request.signal.aborted) setResult({ failed: true });
    });
    return () => request.abort();
  }, [ad.id, location, savedPoint]);

  const point = savedPoint ?? result?.point;
  const { latitude, longitude } = point ?? {};
  const hasPoint = isValidPoint(point);
  const loading = !hasPoint && Boolean(location) && !result;
  const bbox = hasPoint ? [longitude - 0.027, latitude - 0.018, longitude + 0.027, latitude + 0.018].map((value) => value.toFixed(4)).join(',') : '';
  const embed = new URLSearchParams({ bbox, layer: 'mapnik', marker: `${latitude},${longitude}` });

  return (
    <section className="stitch-detail-card stitch-listing-map" aria-labelledby="listing-map-heading">
      <h2 id="listing-map-heading">{t('Listing location')}</h2>
      {location && <p><span className="stitch-icon" aria-hidden="true">location_on</span>{location}</p>}
      {hasPoint ? (
        <div className="stitch-map-content">
          <iframe
            title={t('Map of {location}', { location })}
            src={`${osm}/export/embed.html?${embed}`}
            loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
          />
          <p>{t('Approximate listing area')}</p>
          <a className="stitch-link" href={`${osm}/?mlat=${latitude}&mlon=${longitude}#map=14/${latitude}/${longitude}`} target="_blank" rel="noopener noreferrer">
            {t('Open larger map')}
            <span className="stitch-icon" aria-hidden="true">arrow_outward</span>
          </a>
        </div>
      ) : loading ? (
        <p role="status">{t('Finding this area…')}</p>
      ) : (
        <p className="stitch-map-alert" role="alert">
          {t(result?.failed ? 'The map is temporarily unavailable.' : 'A valid location was not found for this listing.')}
        </p>
      )}
    </section>
  );
}
