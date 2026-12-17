import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { formatRupees } from '../utils/price.js';
import DemoPackageCheckout from './DemoPackageCheckout.jsx';

export default function ListingPackages({ renderEditor }) {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const reference = params.get('packagePayment') ?? params.get('razorpay_payment_link_reference_id');
  const checked = useRef(null);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [demoOrder, setDemoOrder] = useState(null);
  const { data, loading, error } = useMarketplaceQuery(marketplace.listingPackages, '', revision);

  useEffect(() => {
    if (!reference || checked.current === reference) return;
    checked.current = reference;
    setBusy(true);
    marketplace.confirmPackage({ reference }).then(({ status }) => {
      setNotice(status === 'credited' ? 'Payment confirmed. Your listing credits are ready.' : 'Payment is not confirmed yet.');
      setRevision((value) => value + 1);
    }).catch((failure) => setNotice(apiErrorMessage(failure))).finally(() => {
      setBusy(false);
      setParams({}, { replace: true });
    });
  }, [reference, setParams]);

  async function checkout(code) {
    setBusy(true);
    setNotice('');
    try {
      const { checkoutUrl } = await marketplace.packageCheckout(code);
      window.location.assign(checkoutUrl);
    } catch (failure) {
      setNotice(apiErrorMessage(failure));
      setBusy(false);
    }
  }

  async function checkPayment(id) {
    setBusy(true);
    try {
      const { status } = await marketplace.confirmPackage({ id });
      setNotice(status === 'credited' ? 'Payment confirmed. Your listing credits are ready.'
        : status === 'closed' ? 'This checkout has expired or been cancelled.' : 'Payment is not confirmed yet.');
      setRevision((value) => value + 1);
    } catch (failure) {
      setNotice(apiErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  async function completeDemo() {
    setBusy(true);
    setNotice('');
    try {
      const payment = marketplace.completeDemoPackage({ code: demoOrder.item.code, requestId: demoOrder.requestId });
      const processing = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? undefined
        : new Promise((resolve) => window.setTimeout(resolve, 650));
      await Promise.all([payment, processing]);
      setDemoOrder({ ...demoOrder, credited: true });
    } catch (failure) {
      setNotice(apiErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  if (loading || reference) return <p role="status">{t(reference ? 'Checking package payment…' : 'Loading listing packages…')}</p>;
  if (error) return <p role="alert">{error}</p>;
  if (data.credits > 0) return (
    <>
      {notice && <p className="listing-package-notice" role="status">{t(notice)}</p>}
      {data.pending.length > 0 && (
        <div className="listing-package-notice">
          {data.pending.map(({ id, packageCode }) => (
            <button key={id} className="stitch-link" type="button" onClick={() => checkPayment(id)} disabled={!data.enabled || busy}>
              {t('Check {package} payment', { package: t(data.packages.find(({ code }) => code === packageCode)?.name ?? packageCode) })}
            </button>
          ))}
        </div>
      )}
      {renderEditor(() => setRevision((value) => value + 1))}
    </>
  );

  if (demoOrder) return (
    <DemoPackageCheckout
      item={demoOrder.item}
      busy={busy}
      credited={demoOrder.credited}
      error={notice}
      onConfirm={completeDemo}
      onCancel={() => {
        setDemoOrder(null);
        setNotice('');
      }}
      onContinue={() => {
        setDemoOrder(null);
        setRevision((value) => value + 1);
      }}
    />
  );

  return (
    <section className="listing-package-page">
      <header>
        <h1>{t('Choose a listing package')}</h1>
        <p>{t('You’ve used your free listing. Each credit lets you post one more ad.')}</p>
      </header>
      {notice && <p className="listing-package-notice" role="status">{t(notice)}</p>}
      {data.demo && <p>{t('This is a simulated payment. No money will be charged.')}</p>}
      {!data.demo && !data.enabled && <p role="status">{t('Package payments are currently unavailable.')}</p>}
      <ul className="listing-package-grid">
        {data.packages.map((item) => {
          const pending = data.pending.find((payment) => payment.packageCode === item.code);
          return (
            <li className="listing-package-card" key={item.code}>
              <h2>{t(item.name)}</h2>
              <strong>{formatRupees(item.amount / 100)}</strong>
              <p>{t(item.credits === 1 ? '{count} additional listing' : '{count} additional listings', { count: item.credits })}</p>
              <button className="button-primary" type="button" onClick={() => {
                if (data.demo) {
                  setNotice('');
                  setDemoOrder({ item, requestId: crypto.randomUUID() });
                } else {
                  checkout(item.code);
                }
              }} disabled={(!data.demo && !data.enabled) || busy}>
                {t(data.demo ? 'Try demo checkout' : pending ? 'Resume payment' : 'Buy package')}
              </button>
              {pending && !data.demo && <button className="stitch-link" type="button" onClick={() => checkPayment(pending.id)} disabled={!data.enabled || busy}>{t('Check payment')}</button>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
