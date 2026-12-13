import { useEffect, useRef, useState } from 'react';
import { apiErrorMessage } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';

export default function MarkSoldDialog({ ad, onClose, onSold }) {
  const { t } = useLanguage();
  const dialog = useRef(null);
  const savingRef = useRef(false);
  const [choice, setChoice] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { data, loading, error: loadError } = useMarketplaceQuery(marketplace.interestedBuyers, ad.id);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!choice || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError('');
    try {
      await marketplace.markSold(ad.id, choice === 'outside' ? null : Number(choice));
      dialog.current?.close();
      onSold();
    } catch (failure) {
      setError(apiErrorMessage(failure));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog} className="stitch-sold-dialog" aria-labelledby="sold-heading" onClose={onClose}
      onCancel={(event) => { if (savingRef.current) event.preventDefault(); }}
    >
      <form onSubmit={submit}>
        <header>
          <h2 id="sold-heading">{t('Mark as sold')}</h2>
          <p>{ad.title}</p>
        </header>
        <fieldset disabled={saving || loading}>
          <legend>{t('Who bought this item?')}</legend>
          <p>{t('Select a buyer who messaged you about this ad, or choose someone outside QuickSell.')}</p>
          {loading && <p role="status">{t('Loading interested buyers…')}</p>}
          {loadError && <p role="alert" className="stitch-sold-error">{loadError}</p>}
          {data?.length === 0 && <p>{t('No buyers have messaged about this ad yet.')}</p>}
          <div className="stitch-sold-choices">
            {(data ?? []).map(({ id, name }) => (
              <label key={id}>
                <input type="radio" name="sale-buyer" value={id} checked={choice === String(id)} onChange={(event) => setChoice(event.target.value)} />
                <span>{name}</span>
              </label>
            ))}
            <label>
              <input type="radio" name="sale-buyer" value="outside" checked={choice === 'outside'} onChange={(event) => setChoice(event.target.value)} />
              <span>{t('Someone outside QuickSell')}</span>
            </label>
          </div>
        </fieldset>
        {error && <p role="alert" className="stitch-sold-error">{error}</p>}
        <div className="stitch-sold-actions">
          <button className="button-secondary" type="button" disabled={saving} onClick={() => dialog.current.close()}>{t('Cancel')}</button>
          <button className="button-primary" type="submit" disabled={!choice || saving}>{t(saving ? 'Saving…' : 'Confirm sale')}</button>
        </div>
      </form>
    </dialog>
  );
}
