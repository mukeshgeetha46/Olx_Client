import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatRupees } from '../utils/price.js';

export default function DemoPackageCheckout({ item, busy, credited, error, onConfirm, onCancel, onContinue }) {
  const { t } = useLanguage();
  const heading = useRef(null);
  const listings = t(item.credits === 1 ? '{count} additional listing' : '{count} additional listings', { count: item.credits });

  useEffect(() => {
    heading.current?.focus();
  }, [credited]);

  return (
    <section className="demo-checkout" aria-labelledby="demo-checkout-title">
      <header className="demo-checkout-header">
        <p>QuickSell</p>
        <span>{t('Demo checkout')}</span>
      </header>
      <div className="demo-checkout-body">
        <div className="demo-checkout-stage">
          <div className="demo-checkout-mark" data-state={credited ? 'credited' : busy ? 'processing' : 'ready'} aria-hidden="true">
            <i />
          </div>
          <h1 id="demo-checkout-title" ref={heading} tabIndex={-1}>
            {t(credited ? 'Demo payment complete' : 'Review your package')}
          </h1>
          <p role="status">
            {t(busy ? 'Processing demo payment…' : credited ? 'Your listing credits are ready.' : 'This is a simulated payment. No money will be charged.')}
          </p>
        </div>
        <div className="demo-checkout-summary">
          <div>
            <h2>{t(item.name)}</h2>
            <p>{listings}</p>
          </div>
          <div className="demo-checkout-amount">
            <small>{t(credited ? 'Amount charged' : 'Package price')}</small>
            <strong>{formatRupees(credited ? 0 : item.amount / 100)}</strong>
          </div>
        </div>
        {error && <p className="demo-checkout-error" role="alert">{t(error)}</p>}
        <div className="demo-checkout-actions">
          {credited ? (
            <button className="button-primary" type="button" onClick={onContinue}>{t('Post an ad')}</button>
          ) : (
            <>
              <button className="button-secondary" type="button" disabled={busy} onClick={onCancel}>{t('Cancel')}</button>
              <button className="button-primary" type="button" disabled={busy} onClick={onConfirm}>{t('Simulate payment')}</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
