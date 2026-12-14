import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useToast } from '../hooks/useToast.js';

export default function ShareListing({ id, title }) {
  const { t } = useLanguage();
  const showToast = useToast();
  const [open, setOpen] = useState(false);
  const [manualCopy, setManualCopy] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const copyInput = useRef(null);
  const panelId = useId();
  const url = new URL(`/ads/${encodeURIComponent(id)}`, window.location.origin).href;

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (open && manualCopy) {
      copyInput.current?.focus();
      copyInput.current?.select();
    }
  }, [open, manualCopy]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      trigger.current?.focus();
      setOpen(false);
      showToast({ kind: 'success', message: t('Link copied.') });
    } catch {
      setManualCopy(true);
    }
  }

  const email = `mailto:?subject=${encodeURIComponent(title.replace(/[\r\n]+/g, ' '))}&body=${encodeURIComponent(url)}`;
  const facebook = `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url })}`;
  const twitter = `https://x.com/intent/tweet?${new URLSearchParams({ text: title, url })}`;

  return (
    <div ref={root} className="stitch-share" onKeyDown={(event) => {
      if (open && event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    }} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} className="stitch-share-trigger" type="button" aria-label={t('Share listing')}
        title={t('Share listing')} aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => {
          setManualCopy(false);
          setOpen(!open);
        }}>
        <span className="stitch-icon" aria-hidden="true">share</span>
      </button>
      {open && (
        <ul className="stitch-share-panel" id={panelId} aria-label={t('Share listing')}>
          <li>
            <button type="button" onClick={copy}><span className="stitch-icon" aria-hidden="true">link</span>{t('Copy link')}</button>
            {manualCopy && <label className="stitch-share-copy">
              {t('Copy this link:')}
              <input ref={copyInput} value={url} readOnly onFocus={(event) => event.target.select()} />
            </label>}
          </li>
          <li><a href={email}><span className="stitch-icon" aria-hidden="true">mail</span>{t('Email')}</a></li>
          <li><a href={facebook} target="_blank" rel="noopener noreferrer"><span className="stitch-share-brand" aria-hidden="true">f</span>Facebook</a></li>
          <li><a href={twitter} target="_blank" rel="noopener noreferrer"><span className="stitch-share-brand" aria-hidden="true">𝕏</span>X / Twitter</a></li>
        </ul>
      )}
    </div>
  );
}
