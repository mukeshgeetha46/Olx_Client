import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { NavLink, Navigate, useParams } from 'react-router-dom';
import { apiErrorMessage } from '../api/http.js';
import Field from '../components/Field.jsx';
import InstallQuickSell from '../components/InstallQuickSell.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { AccountHeading } from './Account.jsx';
import './profile-settings.css';

const basePath = '/profile/settings';
const sections = [
  ['privacy', 'Privacy'], ['notifications', 'Notifications'], ['logout-all', 'Log out from all devices'],
  ['delete', 'Delete account'], ['chat-safety', 'Chat safety tips'],
  ['install', 'Install QuickSell Lite'],
];

function Privacy() {
  const { t } = useLanguage();
  const { changePassword } = useAuth();
  const showToast = useToast();
  const [error, setError] = useState('');
  const { register, getValues, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  async function save({ currentPassword, newPassword }) {
    setError('');
    try {
      await changePassword({ currentPassword, newPassword });
      showToast({ kind: 'success', message: t('Password changed. Sign in with your new password.') });
    } catch (failure) {
      setError(apiErrorMessage(failure));
    }
  }

  return (
    <form className="settings-form" onSubmit={handleSubmit(save)} noValidate>
      <h2>{t('Change password')}</h2>
      <Field id="current-password" type="password" label={t('Current password')} autoComplete="current-password" error={errors.currentPassword?.message}
        registration={register('currentPassword', { required: t('Enter your current password.') })} />
      <Field id="new-password" type="password" label={t('New password')} autoComplete="new-password" aria-describedby={errors.newPassword ? 'new-password-error' : 'new-password-help'} error={errors.newPassword?.message}
        registration={register('newPassword', { validate: (value) => (
          value.length >= 10 && /\p{L}/u.test(value) && /\p{N}/u.test(value) && new TextEncoder().encode(value).length <= 72
        ) || t('Use at least 10 characters, including a letter and a number, and at most 72 UTF-8 bytes.') })} />
      <p id="new-password-help">{t('Use at least 10 characters, including a letter and a number, and at most 72 UTF-8 bytes.')}</p>
      <Field id="confirm-password" type="password" label={t('Confirm new password')} autoComplete="new-password" error={errors.confirmation?.message}
        registration={register('confirmation', { validate: (value) => Boolean(value) && value === getValues('newPassword') || t('Passwords must match.') })} />
      {error && <p role="alert" className="settings-error">{t(error)}</p>}
      <div className="settings-actions"><button className="button-primary" type="submit" disabled={isSubmitting}>{t('Change password')}</button></div>
    </form>
  );
}

function Notifications() {
  const { t } = useLanguage();
  const { user, saveNotifications } = useAuth();
  const showToast = useToast();
  const [enabled, setEnabled] = useState(user.chatNotifications !== false);
  const [saving, setSaving] = useState(false);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await saveNotifications({ chatNotifications: enabled });
      showToast({ kind: 'success', message: t('Notification preference saved.') });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="settings-form" onSubmit={save}>
      <h2>{t('Notifications')}</h2>
      <label className="settings-toggle"><span>{t('Chat notifications')}</span>
        <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} disabled={saving} aria-describedby="chat-notification-help" />
      </label>
      <p id="chat-notification-help">{t('Show an alert for new messages while you browse QuickSell outside Chats.')}</p>
      <div className="settings-actions"><button className="button-primary" type="submit" disabled={saving || enabled === (user.chatNotifications !== false)}>{t(saving ? 'Saving…' : 'Save preferences')}</button></div>
    </form>
  );
}

function SessionAction({ deleting }) {
  const { t } = useLanguage();
  const { logoutAll, deleteAccount } = useAuth();
  const showToast = useToast();
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const { register, reset, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const title = deleting ? 'Delete account' : 'Log out from all devices';
  const description = deleting
    ? 'Your account, listings, and chat history will be permanently deleted.'
    : 'This will end your QuickSell session on every device, including this one.';

  async function confirm(fields) {
    setError('');
    try {
      if (deleting) await deleteAccount({ currentPassword: fields.currentPassword });
      else await logoutAll();
      dialog.current?.close();
      showToast({ kind: 'success', message: t(deleting ? 'Account deleted.' : 'Signed out on all devices.') });
    } catch (failure) {
      setError(apiErrorMessage(failure));
    }
  }

  return (
    <div className="settings-form">
      <h2>{t(title)}</h2>
      <p>{t(description)}</p>
      <div className="settings-actions">
        <button type="button" className={deleting ? 'settings-danger' : 'button-primary'} onClick={() => {
          reset();
          setError('');
          dialog.current.showModal();
        }}>{t(title)}</button>
      </div>
      <dialog ref={dialog} className="settings-dialog" aria-labelledby="settings-dialog-title"
        onCancel={(event) => { if (isSubmitting) event.preventDefault(); }}>
        <form className="settings-form" onSubmit={handleSubmit(confirm)} noValidate>
          <h2 id="settings-dialog-title">{t(title)}</h2>
          <p>{t(description)}</p>
          {deleting && <Field id="delete-password" type="password" label={t('Current password')} autoComplete="current-password"
            error={errors.currentPassword?.message} registration={register('currentPassword', { required: t('Enter your current password.') })} />}
          {error && <p role="alert" className="settings-error">{t(error)}</p>}
          <div className="settings-actions">
            <button type="button" className="button-secondary" disabled={isSubmitting} onClick={() => dialog.current.close()}>{t('Cancel')}</button>
            <button type="submit" className={deleting ? 'settings-danger' : 'button-primary'} disabled={isSubmitting}>
              {t(isSubmitting ? 'Submitting…' : deleting ? 'Delete account' : 'Logout')}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function ChatSafety() {
  const { t } = useLanguage();
  return (
    <div className="settings-form">
      <h2>{t('Chat safety tips')}</h2>
      <ul>
        <li>{t('Keep conversations in QuickSell chat and use Report ad if a listing looks suspicious.')}</li>
        <li>{t('Keep passwords and one-time codes private.')}</li>
        <li>{t('Meet in a public place and inspect the item before you pay.')}</li>
      </ul>
    </div>
  );
}

const panels = {
  privacy: <Privacy />,
  notifications: <Notifications />,
  'logout-all': <SessionAction key="logout-all" />,
  delete: <SessionAction key="delete" deleting />,
  'chat-safety': <ChatSafety />,
  install: <InstallQuickSell />,
};

export default function ProfileSettings() {
  const { t } = useLanguage();
  const { section = 'privacy' } = useParams();
  if (!Object.hasOwn(panels, section)) return <Navigate to={basePath} replace />;

  return (
    <section className="account-page settings-page">
      <AccountHeading title={t('Settings')} />
      <div className="settings-layout">
        <nav className="account-card settings-menu" aria-label={t('Settings')}>
          {sections.map(([key, title]) => (
            <NavLink key={key} to={key === 'privacy' ? basePath : `${basePath}/${key}`} end>{t(title)}</NavLink>
          ))}
        </nav>
        <div className="account-card">{panels[section]}</div>
      </div>
    </section>
  );
}
