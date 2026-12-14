import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { apiErrorMessage, mediaUrl } from '../api/http.js';
import Field from '../components/Field.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { AccountHeading } from './Account.jsx';
import './profile.css';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

function validateAvatar(file) {
  if (!file) return true;
  if (!imageTypes.includes(file.type)) return 'Choose a JPG, PNG, or WebP image.';
  return file.size <= 5 * 1024 * 1024 || 'Choose an image of 5 MB or less.';
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();
  const showToast = useToast();
  const [previewUrl, setPreviewUrl] = useState(null);
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: user.name, phone: user.phone ?? '', avatar: null },
  });
  const candidate = watch('avatar')?.[0];

  useEffect(() => {
    if (!candidate || validateAvatar(candidate) !== true) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(candidate);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [candidate]);

  async function save({ name, phone, avatar }) {
    const fields = new FormData();
    fields.set('name', name);
    fields.set('phone', phone);
    if (avatar?.[0]) fields.set('avatar', avatar[0]);

    try {
      const saved = await updateProfile(fields);
      reset({ name: saved.name, phone: saved.phone ?? '', avatar: null });
      showToast({ kind: 'success', message: t('Profile saved.') });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  const image = previewUrl ?? (user.avatarUrl ? mediaUrl(user.avatarUrl) : null);

  return (
    <section className="stitch-profile" aria-label={t('Edit profile')}>
      <AccountHeading title={t('Edit profile')} />
      <p className="account-description">{t('Keep your seller details and contact information up to date for buyers.')}</p>
      <form className="stitch-profile-card" onSubmit={handleSubmit(save)} noValidate>
        <div className="stitch-profile-photo">
          <div className="stitch-profile-avatar">
            {image ? <img className="h-full w-full object-cover" alt="" src={image} /> : <span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <label className="stitch-photo-label" htmlFor="avatar">{t('Profile photo')}</label>
            <div className="stitch-photo-controls">
              <span className="stitch-file-picker">
                <span aria-hidden="true">{t('Choose file')}</span>
                <input
                  id="avatar" type="file" accept="image/jpeg,image/png,image/webp"
                  aria-invalid={Boolean(errors.avatar)}
                  aria-describedby={errors.avatar ? 'avatar-help avatar-error' : 'avatar-help'}
                  {...register('avatar', { validate: (files) => validateAvatar(files?.[0]) })}
                />
              </span>
              <p id="avatar-help">{t('JPG, PNG, or WebP up to 5 MB.')}</p>
            </div>
            {candidate && <p className="stitch-selected-file">{candidate.name}</p>}
            {errors.avatar && <p id="avatar-error" role="alert" className="text-sm text-red-700">{t(errors.avatar.message)}</p>}
          </div>
        </div>
        <Field
          id="profile-name"
          label={t('Name')}
          autoComplete="name"
          maxLength={100}
          error={errors.name && t(errors.name.message)}
          registration={register('name', { validate: (value) => Boolean(value.trim()) || 'Enter your name.' })}
        />
        <Field
          id="profile-phone"
          label={t('Phone number')}
          type="tel"
          autoComplete="tel"
          maxLength={32}
          error={errors.phone?.message}
          registration={register('phone')}
        />
        <div>
          <label htmlFor="profile-email">{t('Email address')}</label>
          <input id="profile-email" className="field" type="email" value={user.email} readOnly />
        </div>
        <div className="stitch-profile-submit">
          <button type="submit" className="button-primary" disabled={isSubmitting}>{t(isSubmitting ? 'Saving…' : 'Save profile')}</button>
        </div>
      </form>
    </section>
  );
}
