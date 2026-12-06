import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { apiErrorMessage, mediaUrl } from '../api/http.js';
import Field from '../components/Field.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];

function validateAvatar(file) {
  if (!file) return true;
  if (!imageTypes.includes(file.type)) return 'Choose a JPG, PNG, or WebP image.';
  return file.size <= 5 * 1024 * 1024 || 'Choose an image of 5 MB or less.';
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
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
      showToast({ kind: 'success', message: 'Profile saved.' });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  const image = previewUrl ?? (user.avatarUrl ? mediaUrl(user.avatarUrl) : null);

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="page-heading mb-5">Profile</h1>
      <form className="panel space-y-6" onSubmit={handleSubmit(save)} noValidate>
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-2xl font-semibold text-emerald-900">
            {image ? <img className="h-full w-full object-cover" alt="Profile avatar" src={image} /> : <span aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700" htmlFor="avatar">Profile photo</label>
            <input
              id="avatar"
              className="block w-full text-sm text-slate-700 file:mr-2 file:cursor-pointer file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-emerald-900"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-invalid={Boolean(errors.avatar)}
              aria-describedby={errors.avatar ? 'avatar-help avatar-error' : 'avatar-help'}
              {...register('avatar', { validate: (files) => validateAvatar(files?.[0]) })}
            />
            <p id="avatar-help" className="text-sm text-slate-500">JPG, PNG, or WebP up to 5 MB.</p>
            {errors.avatar && <p id="avatar-error" className="text-sm text-red-700">{errors.avatar.message}</p>}
          </div>
        </div>
        <Field
          id="profile-name"
          label="Name"
          autoComplete="name"
          maxLength={100}
          error={errors.name?.message}
          registration={register('name', { validate: (value) => Boolean(value.trim()) || 'Enter your name.' })}
        />
        <Field
          id="profile-phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          maxLength={32}
          error={errors.phone?.message}
          registration={register('phone')}
        />
        <dl className="space-y-1 text-sm">
          <dt className="font-semibold text-slate-700">Email address</dt>
          <dd className="break-words text-slate-600">{user.email}</dd>
        </dl>
        <button type="submit" className="button-primary" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save profile'}</button>
      </form>
    </section>
  );
}
