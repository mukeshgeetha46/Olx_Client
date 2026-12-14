import { useState, useSyncExternalStore } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

const listeners = new Set();
let installState = {
  prompt: null,
  installed: window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
};

function setInstallState(state) {
  installState = { ...installState, ...state };
  for (const listener of listeners) listener();
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  setInstallState({ prompt: event });
});

window.addEventListener('appinstalled', () => setInstallState({ prompt: null, installed: true }));

function subscribe(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function snapshot() {
  return installState;
}

export default function InstallQuickSell() {
  const { t } = useLanguage();
  const { prompt, installed } = useSyncExternalStore(subscribe, snapshot);
  const [installing, setInstalling] = useState(false);
  const [installFailed, setInstallFailed] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const nativeInstall = typeof navigator.install === 'function';
  const canInstall = nativeInstall || Boolean(prompt);

  async function install() {
    setInstalling(true);
    setInstallFailed(false);
    setCancelled(false);
    try {
      if (nativeInstall) {
        await navigator.install();
        setInstallState({ prompt: null, installed: true });
      } else if (prompt) {
        setInstallState({ prompt: null });
        await prompt.prompt();
        const { outcome } = await prompt.userChoice;
        if (outcome === 'accepted') setInstallState({ installed: true });
        setCancelled(outcome === 'dismissed');
      }
    } catch (error) {
      setCancelled(error.name === 'AbortError');
      setInstallFailed(true);
    } finally {
      setInstalling(false);
    }
  }

  return (
    <div className="settings-form">
      <h2>{t('Install QuickSell Lite')}</h2>
      {installed ? <p role="status">{t('QuickSell Lite is installed.')}</p> : (
        <>
          <p>{t('Add QuickSell to your home screen or desktop for quick access.')}</p>
          {canInstall && (
            <div className="settings-actions">
              <button type="button" className="button-primary" onClick={install} disabled={installing}>
                {t(installing ? 'Opening installer…' : 'Install app')}
              </button>
            </div>
          )}
          {cancelled && <p role="status">{t('Installation canceled.')}</p>}
          {(!canInstall || installFailed) && (
            <ul>
              <li>{t('Chrome or Edge: Open the browser menu and choose Install QuickSell Lite or Add to home screen.')}</li>
              <li>{t('iPhone or iPad: In Safari, tap Share, then Add to Home Screen.')}</li>
              <li>{t('Mac Safari: Choose File, then Add to Dock.')}</li>
            </ul>
          )}
        </>
      )}
    </div>
  );
}
