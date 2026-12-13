import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import CategoryOptions from '../components/CategoryOptions.jsx';
import Field from '../components/Field.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { formatRupees, validatePrice } from '../utils/price.js';
import './browse.css';

const filterFields = ['q', 'categoryId', 'minPrice', 'maxPrice', 'location', 'sort'];
const blankFilters = Object.fromEntries(filterFields.map((field) => [field, '']));
const sortLabels = { 'price-asc': 'Price: Low to high', 'price-desc': 'Price: High to low' };

function Filters({ query, categories, setQuery }) {
  const { t } = useLanguage();
  const defaultValues = Object.fromEntries(filterFields.map((field) => [field, query.get(field) ?? '']));
  if (defaultValues.sort === 'newest') defaultValues.sort = '';
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm({ defaultValues });
  const priceRule = (value) => !value.trim() || validatePrice(value);
  const selectedCategory = categories.find(({ id }) => String(id) === defaultValues.categoryId);
  const chips = [
    ['q', defaultValues.q],
    ['categoryId', defaultValues.categoryId && (selectedCategory?.name ?? t('Selected category'))],
    ['location', defaultValues.location],
    ['minPrice', defaultValues.minPrice && `Min ${formatRupees(defaultValues.minPrice)}`],
    ['maxPrice', defaultValues.maxPrice && `Max ${formatRupees(defaultValues.maxPrice)}`],
    ['sort', sortLabels[defaultValues.sort] && t(sortLabels[defaultValues.sort])],
  ].filter(([, label]) => label);

  function removeFilter(field) {
    const next = new URLSearchParams(query);
    next.delete(field);
    next.delete('page');
    setQuery(next);
  }

  function resetFilters() {
    reset(blankFilters);
    if (query.size > 0) setQuery({});
  }

  function apply(values) {
    if (values.minPrice.trim() && values.maxPrice.trim() && Number(values.minPrice) > Number(values.maxPrice)) {
      setError('maxPrice', { message: 'Maximum price must be at least the minimum price.' }, { shouldFocus: true });
      return;
    }
    const filters = new URLSearchParams();
    for (const [field, value] of Object.entries(values)) {
      if (value.trim()) filters.set(field, value.trim());
    }
    setQuery(filters);
  }

  return (
    <form className="stitch-filter-panel" aria-label="Filter listings" onSubmit={handleSubmit(apply)} noValidate>
      <div className="stitch-filter-fields">
        <div className="stitch-keyword">
          <Field id="keyword" label={t('Keyword')} type="search" placeholder={t('Search title or brand')} maxLength={150} registration={register('q')} />
          <span className="stitch-icon" aria-hidden="true">search</span>
        </div>
        <div>
          <label htmlFor="category-filter">{t('Category')}</label>
          <select id="category-filter" className="field" {...register('categoryId')}>
            <option value="">{t('All categories')}</option>
            {defaultValues.categoryId && !selectedCategory && <option value={defaultValues.categoryId}>{t('Selected category')}</option>}
            <CategoryOptions categories={categories} />
          </select>
        </div>
        <Field id="location-filter" label={t('Location')} placeholder={t('Any city')} maxLength={150} registration={register('location')} />
        <div className="stitch-price-fields">
          <Field id="min-price" label={t('Min price')} placeholder="₹0" inputMode="decimal" error={errors.minPrice?.message} registration={register('minPrice', { validate: priceRule })} />
          <Field id="max-price" label={t('Max price')} placeholder="₹60,000" inputMode="decimal" error={errors.maxPrice?.message} registration={register('maxPrice', { validate: priceRule })} />
        </div>
        <div>
          <label htmlFor="sort">{t('Sort by')}</label>
          <select id="sort" className="field" {...register('sort')}>
            <option value="">{t('Newest')}</option>
            {Object.entries(sortLabels).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </div>
      </div>
      <div className="stitch-filter-bar">
        <div className="stitch-active-filters" aria-label={t('Active filters')}>
          <span>{t('Active filters')}:</span>
          {chips.length === 0 && <span>{t('None')}</span>}
          {chips.map(([field, label]) => (
            <button key={field} className="stitch-filter-chip" aria-label={`Remove ${label} filter`} type="button" onClick={() => removeFilter(field)}>
              <span>{label}</span><span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
        <div className="stitch-filter-actions">
          <button className="button-secondary" type="button" onClick={resetFilters}>{t('Reset filters')}</button>
          <button className="button-primary" type="submit">{t('Apply filters')}</button>
        </div>
      </div>
    </form>
  );
}

export default function AdList() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useSearchParams();
  const serial = query.toString();
  const ads = useMarketplaceQuery(marketplace.list, serial);
  const categories = useMarketplaceQuery(marketplace.categories);

  function pageLink(page) {
    const next = new URLSearchParams(query);
    if (page === 1) next.delete('page');
    else next.set('page', page);
    return { pathname: '/ads', search: next.toString() };
  }

  return (
    <div className="stitch-browse">
      <section className="stitch-browse-heading" aria-labelledby="browse-title">
        <div>
          <h1 id="browse-title">{t('Browse ads')}</h1>
          <p>{t('Filter verified local listings by keyword, category, city, and price range.')}</p>
        </div>
        <span className="stitch-result-count" aria-live="polite">{ads.data && (language === 'en' && ads.data.total === 1 ? '1 ad found' : t('{count} ads found', { count: ads.data.total }))}</span>
      </section>
      {categories.loading ? <p role="status" className="text-slate-600">{t('Loading filters…')}</p> : (
        <Filters key={serial} query={query} setQuery={setQuery} categories={categories.data ?? []} />
      )}
      <section aria-label="Results">
        <AdGrid result={ads} emptyMessage={t(ads.data?.total ? 'There are no ads on this page.' : 'No active ads match your search.')} stitch />
      </section>
      {ads.data?.totalPages > 0 && (ads.data.totalPages > 1 || ads.data.page > 1) && (
        <nav aria-label="Ad pages" className="flex flex-wrap items-center gap-3 text-sm">
          {ads.data.page > 1 && <Link className="button-secondary" to={pageLink(Math.min(ads.data.page - 1, ads.data.totalPages))}>{t('Previous')}</Link>}
          <span>{t('Page {page} of {total}', { page: ads.data.page, total: ads.data.totalPages })}</span>
          {ads.data.page < ads.data.totalPages && <Link className="button-secondary" to={pageLink(ads.data.page + 1)}>{t('Next')}</Link>}
        </nav>
      )}
    </div>
  );
}
