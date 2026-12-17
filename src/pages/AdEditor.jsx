import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiErrorMessage, mediaUrl } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import CategoryOptions from '../components/CategoryOptions.jsx';
import Field from '../components/Field.jsx';
import LocationPicker from '../components/LocationPicker.jsx';
import ListingPackages from '../components/ListingPackages.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';
import { validatePrice } from '../utils/price.js';
import './editor.css';

const maxImages = 5;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const requiredText = (message) => (value) => Boolean(value.trim()) || message;

function AdForm({ categories, ad, onLimit }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const showToast = useToast();
  const [retained, setRetained] = useState(ad?.images ?? []);
  const [added, setAdded] = useState([]);
  const [imageError, setImageError] = useState('');
  const localUrls = useRef(new Set());
  const filePicker = useRef(null);
  const { register, handleSubmit, control, setValue, getValues, clearErrors, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title: ad?.title ?? '', description: ad?.description ?? '', price: ad?.price ?? '',
      categoryId: ad ? String(ad.categoryId) : '', location: ad?.location ?? '', locationToken: '',
    },
  });

  useEffect(() => {
    const urls = localUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function addImages(event) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    if (retained.length + added.length + files.length > maxImages) {
      setImageError('An ad can have up to five images.');
      return;
    }
    if (files.some((file) => !allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setImageError('Choose JPG, PNG, or WebP images of 5 MB or less.');
      return;
    }

    const previews = files.map((file) => {
      const url = URL.createObjectURL(file);
      localUrls.current.add(url);
      return { file, url };
    });
    setAdded((current) => [...current, ...previews]);
    setImageError('');
  }

  function removeAdded(url) {
    URL.revokeObjectURL(url);
    localUrls.current.delete(url);
    setAdded((current) => current.filter((image) => image.url !== url));
    setImageError('');
  }

  function removeRetained(id) {
    setRetained((current) => current.filter((image) => image.id !== id));
    setImageError('');
  }

  async function submit({ locationToken, ...fields }) {
    const body = new FormData();
    for (const [field, value] of Object.entries(fields)) body.set(field, value.trim());
    if (locationToken) body.set('locationToken', locationToken);
    if (ad) body.set('keepImageIds', JSON.stringify(retained.map(({ id }) => id)));
    for (const { file } of added) body.append('images', file);

    try {
      const saved = ad ? await marketplace.update(ad.id, body) : await marketplace.create(body);
      showToast({ kind: 'success', message: saved.status === 'pending' ? 'Ad submitted for review.' : 'Ad updated.' });
      navigate(`/ads/${saved.id}`, { replace: true });
    } catch (error) {
      if (error.response?.status === 402) onLimit?.();
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  const previews = [
    ...retained.map(({ id, url }) => ({ key: id, url: mediaUrl(url), remove: () => removeRetained(id) })),
    ...added.map(({ url }) => ({ key: url, url, remove: () => removeAdded(url) })),
  ];

  return (
    <form className="stitch-editor-card" onSubmit={handleSubmit(submit)} noValidate>
      <Field id="ad-title" label={t('Title')} placeholder="e.g. Samsung Galaxy S26 256GB — Like New" maxLength={150} error={errors.title?.message} registration={register('title', { validate: requiredText('Enter a title.') })} />
      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-slate-700" htmlFor="ad-description">{t('Description')}</label>
        <textarea
          id="ad-description" className="field resize-y" maxLength={12000}
          placeholder="Mention condition, included accessories, warranty status, and pickup preferences…"
          aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined}
          {...register('description', { validate: requiredText('Enter a description.') })}
        />
        {errors.description && <p id="description-error" className="text-sm text-red-700">{errors.description.message}</p>}
      </div>
      <div className="stitch-editor-price-category">
        <Field id="ad-price" label={t('Price (₹)')} placeholder="20000" inputMode="decimal" error={errors.price?.message} registration={register('price', { validate: validatePrice })} />
        <div className="stitch-editor-category space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700" htmlFor="ad-category">{t('Category')}</label>
          <select id="ad-category" className="field" aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? 'category-error' : undefined} {...register('categoryId', { required: 'Choose a category.' })}>
            <option value="">{t('Choose a category')}</option>
            <CategoryOptions categories={categories} />
          </select>
          {errors.categoryId && <p id="category-error" className="text-sm text-red-700">{errors.categoryId.message}</p>}
        </div>
      </div>
      <LocationPicker control={control} setValue={setValue} getValues={getValues} clearErrors={clearErrors} savedLocation={ad?.location} />
      <div className="stitch-editor-photos" role="group" aria-labelledby="editor-photos-label">
        <div className="stitch-editor-photo-heading">
          <h2 id="editor-photos-label">{t('Photos')}</h2>
          <p role="status">{t('{count} of {max} photos added', { count: previews.length, max: maxImages })}</p>
        </div>
        <input
          ref={filePicker} id="ad-photos" type="file" multiple accept="image/jpeg,image/png,image/webp"
          onChange={addImages} disabled={isSubmitting || previews.length === maxImages} hidden
        />
        <div className="stitch-editor-upload">
          <span className="stitch-editor-camera" aria-hidden="true"><span className="stitch-icon">add_a_photo</span></span>
          <button
            type="button" className="stitch-editor-picker" onClick={() => filePicker.current.click()}
            disabled={isSubmitting || previews.length === maxImages} aria-describedby="photos-help"
          >
            {t(previews.length ? 'Add more photos' : 'Add photos')}
          </button>
          <p id="photos-help">{t('Select multiple JPG, PNG, or WebP files, up to 5 MB each.')}</p>
        </div>
        {imageError && <p role="alert" className="mt-3 text-sm text-red-700">{imageError}</p>}
        {previews.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {previews.map(({ key, url, remove }, index) => (
              <li key={key} className="relative overflow-hidden rounded-lg border border-slate-200">
                <img className="aspect-square w-full object-cover" src={url} alt={`Photo ${index + 1}`} />
                {index === 0 && <span className="absolute left-1 top-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-xs font-semibold text-white">{t('Cover photo')}</span>}
                <button className="w-full px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" type="button" onClick={remove} disabled={isSubmitting} aria-label={`Remove photo ${index + 1}`}>{t('Remove')}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="stitch-editor-actions">
        <Link className="stitch-editor-cancel" to={ad ? `/ads/${ad.id}` : '/ads'}>{t('Cancel')}</Link>
        <button className="button-primary" type="submit" disabled={isSubmitting}>{t(isSubmitting ? 'Submitting…' : (ad ? 'Save ad' : 'Publish ad'))}</button>
      </div>
    </form>
  );
}

function EditorPage({ ad, onLimit }) {
  const { t } = useLanguage();
  const categories = useMarketplaceQuery(marketplace.categories);
  return (
    <section className="stitch-editor">
      <header>
        <h1>{t(ad ? 'Edit ad' : 'Post an ad')}</h1>
        <p>{t(ad ? 'Update your listing details and photos.' : 'Add clear photos, an honest description, and your asking price to reach local buyers fast.')}</p>
      </header>
      {categories.loading && <p role="status" className="text-slate-600">Loading categories…</p>}
      {categories.error && <p className="text-slate-700">{categories.error}</p>}
      {categories.data && (categories.data.length ? <AdForm key={ad?.id ?? 'new'} categories={categories.data} ad={ad} onLimit={onLimit} /> : (
        <p className="panel text-slate-600">No categories are available yet.</p>
      ))}
    </section>
  );
}

export function NewAd() {
  return <ListingPackages renderEditor={(onLimit) => <EditorPage onLimit={onLimit} />} />;
}

export function EditAd() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: ad, loading, error } = useMarketplaceQuery(marketplace.get, id);
  if (loading) return <p role="status" className="text-slate-600">Loading ad…</p>;
  if (error || ad.seller.id !== user.id) {
    return <><h1 className="page-heading">{error || 'You can only edit your own ads.'}</h1><Link to="/ads" className="text-link mt-4 inline-block">Browse ads</Link></>;
  }
  return <EditorPage ad={ad} />;
}
