import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiErrorMessage, mediaUrl } from '../api/http.js';
import { marketplace } from '../api/marketplace.js';
import CategoryOptions from '../components/CategoryOptions.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { useToast } from '../hooks/useToast.js';
import { validatePrice } from '../utils/price.js';

const maxImages = 5;
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const requiredText = (message) => (value) => Boolean(value.trim()) || message;

function AdForm({ categories, ad }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [retained, setRetained] = useState(ad?.images ?? []);
  const [added, setAdded] = useState([]);
  const [imageError, setImageError] = useState('');
  const localUrls = useRef(new Set());
  const filePicker = useRef(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title: ad?.title ?? '', description: ad?.description ?? '', price: ad?.price ?? '',
      categoryId: ad ? String(ad.categoryId) : '', location: ad?.location ?? '',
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

  async function submit(fields) {
    const body = new FormData();
    for (const [field, value] of Object.entries(fields)) body.set(field, value.trim());
    if (ad) body.set('keepImageIds', JSON.stringify(retained.map(({ id }) => id)));
    for (const { file } of added) body.append('images', file);

    try {
      const saved = ad ? await marketplace.update(ad.id, body) : await marketplace.create(body);
      showToast({ kind: 'success', message: saved.status === 'pending' ? 'Ad submitted for review.' : 'Ad updated.' });
      navigate(`/ads/${saved.id}`, { replace: true });
    } catch (error) {
      showToast({ kind: 'error', message: apiErrorMessage(error) });
    }
  }

  const previews = [
    ...retained.map(({ id, url }) => ({ key: id, url: mediaUrl(url), remove: () => removeRetained(id) })),
    ...added.map(({ url }) => ({ key: url, url, remove: () => removeAdded(url) })),
  ];

  return (
    <form className="panel space-y-5" onSubmit={handleSubmit(submit)} noValidate>
      <Field id="ad-title" label="Title" maxLength={150} error={errors.title?.message} registration={register('title', { validate: requiredText('Enter a title.') })} />
      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-slate-700" htmlFor="ad-description">Description</label>
        <textarea
          id="ad-description" className="field min-h-28 resize-y" maxLength={12000}
          aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? 'description-error' : undefined}
          {...register('description', { validate: requiredText('Enter a description.') })}
        />
        {errors.description && <p id="description-error" className="text-sm text-red-700">{errors.description.message}</p>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ad-price" label="Price" inputMode="decimal" error={errors.price?.message} registration={register('price', { validate: validatePrice })} />
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700" htmlFor="ad-category">Category</label>
          <select id="ad-category" className="field" aria-invalid={Boolean(errors.categoryId)} aria-describedby={errors.categoryId ? 'category-error' : undefined} {...register('categoryId', { required: 'Choose a category.' })}>
            <option value="">Choose a category</option>
            <CategoryOptions categories={categories} />
          </select>
          {errors.categoryId && <p id="category-error" className="text-sm text-red-700">{errors.categoryId.message}</p>}
        </div>
      </div>
      <Field id="ad-location" label="Location" maxLength={150} error={errors.location?.message} registration={register('location', { validate: requiredText('Enter a location.') })} />
      <fieldset className="min-w-0 space-y-3 rounded-xl border border-slate-200 p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-slate-700">Photos</legend>
        <input
          ref={filePicker} id="ad-photos" type="file" multiple accept="image/jpeg,image/png,image/webp"
          onChange={addImages} disabled={isSubmitting || previews.length === maxImages} hidden
        />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <button
            type="button" className="button-secondary" onClick={() => filePicker.current.click()}
            disabled={isSubmitting || previews.length === maxImages} aria-describedby="photos-help"
          >
            {previews.length ? 'Add more photos' : 'Add photos'}
          </button>
          <p role="status" className="text-sm text-slate-600">{previews.length} of {maxImages} photos added</p>
        </div>
        <p id="photos-help" className="text-sm text-slate-600">Select multiple JPG, PNG, or WebP files, up to 5 MB each.</p>
        {imageError && <p id="photos-error" role="alert" className="text-sm text-red-700">{imageError}</p>}
        {previews.length > 0 && (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {previews.map(({ key, url, remove }, index) => (
              <li key={key} className="relative overflow-hidden rounded-lg border border-slate-200">
                <img className="aspect-square w-full object-cover" src={url} alt={`Photo ${index + 1}`} />
                {index === 0 && <span className="absolute left-1 top-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-xs font-semibold text-white">Cover photo</span>}
                <button className="w-full px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" type="button" onClick={remove} disabled={isSubmitting} aria-label={`Remove photo ${index + 1}`}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
      <div className="flex flex-wrap items-center gap-4">
        <button className="button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : (ad ? 'Save ad' : 'Post ad')}</button>
        <Link className="text-link text-sm" to={ad ? `/ads/${ad.id}` : '/ads'}>Cancel</Link>
      </div>
    </form>
  );
}

function EditorPage({ ad }) {
  const categories = useMarketplaceQuery(marketplace.categories);
  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <h1 className="page-heading">{ad ? 'Edit ad' : 'Post an ad'}</h1>
      {categories.loading && <p role="status" className="text-slate-600">Loading categories…</p>}
      {categories.error && <p className="text-slate-700">{categories.error}</p>}
      {categories.data && (categories.data.length ? <AdForm key={ad?.id ?? 'new'} categories={categories.data} ad={ad} /> : (
        <p className="panel text-slate-600">No categories are available yet.</p>
      ))}
    </section>
  );
}

export function NewAd() {
  return <EditorPage />;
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
