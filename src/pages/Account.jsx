import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import { socialApi } from '../api/social.js';
import ProfileAvatar from '../components/ProfileAvatar.jsx';
import SellerCounts from '../components/SellerCounts.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';
import { languages } from '../utils/translations.js';
import './account.css';

export function AccountHeading({ title }) {
  const { t } = useLanguage();
  return (
    <header className="account-heading">
      <Link className="stitch-link" to="/profile"><span className="stitch-icon" aria-hidden="true">arrow_back</span>{t('Account')}</Link>
      <h1>{title}</h1>
    </header>
  );
}

export default function Account() {
  const { user, logout } = useAuth();
  const { language, t } = useLanguage();
  const showToast = useToast();
  const [signingOut, setSigningOut] = useState(false);
  const { data: profile } = useMarketplaceQuery(socialApi.profile, user.id);

  async function signOut() {
    setSigningOut(true);
    try {
      await logout();
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <section className="account-page" aria-labelledby="account-title">
      <header className="account-heading"><h1 id="account-title">{t('Account')}</h1></header>
      <div className="account-layout">
        <section className="account-card" aria-labelledby="account-details">
          <div className="account-identity">
            <ProfileAvatar user={user} />
            <div><h2 id="account-details">{t('Account details')}</h2><strong>{user.name}</strong></div>
          </div>
          {profile && <SellerCounts profile={profile} link />}
          <dl className="account-details">
            <div><dt>{t('Email address')}</dt><dd>{user.email}</dd></div>
            <div><dt>{t('Phone number')}</dt><dd>{user.phone || t('Not provided')}</dd></div>
          </dl>
          <Link className="button-primary" to="/profile/edit">{t('View and edit profile')}</Link>
        </section>
        <nav className="account-card account-menu" aria-label={t('Account')}>
          <Link to="/profile/settings"><span className="stitch-icon" aria-hidden="true">settings</span>{t('Settings')}</Link>
          <Link to="/profile/language"><span className="stitch-icon" aria-hidden="true">language</span>{t('Language')}
            <span className="account-menu-note" lang={language}>{languages.find(({ code }) => code === language).label}</span>
          </Link>
          <Link to="/cart"><span className="stitch-icon" aria-hidden="true">shopping_cart</span>{t('View cart')}</Link>
          <Link to="/profile/settings/install"><span className="stitch-icon" aria-hidden="true">download</span>{t('Install QuickSell Lite')}</Link>
          <button type="button" disabled={signingOut} onClick={signOut}><span className="stitch-icon" aria-hidden="true">logout</span>{t(signingOut ? 'Signing out…' : 'Logout')}</button>
        </nav>
      </div>
    </section>
  );
}

export function LanguageSettings() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <section className="account-page account-narrow">
      <AccountHeading title={t('Language')} />
      <fieldset className="account-card account-language">
        <legend className="sr-only">{t('Choose your display language')}</legend>
        <h2>{t('Choose your display language')}</h2>
        <p>{t('Changes apply immediately on this browser.')}</p>
        <div className="account-language-options">
          {languages.map(({ code, label }) => (
            <label key={code}>
              <span lang={code}>{label}</span>
              <input type="radio" name="display-language" value={code} checked={language === code} onChange={() => setLanguage(code)} />
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
