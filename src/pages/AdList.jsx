import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import CategoryOptions from '../components/CategoryOptions.jsx';
import Field from '../components/Field.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import { validatePrice } from '../utils/price.js';

const filterFields = ['q', 'categoryId', 'minPrice', 'maxPrice', 'location', 'sort'];

function Filters({ query, categories, setQuery }) {
  const defaultValues = Object.fromEntries(filterFields.map((field) => [field, query.get(field) ?? '']));
  if (defaultValues.sort === 'newest') defaultValues.sort = '';
  const { register, handleSubmit, setError, formState: { errors } } = useForm({ defaultValues });
  const priceRule = (value) => !value.trim() || validatePrice(value);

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
    <form className="panel grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={handleSubmit(apply)} noValidate>
      <Field id="keyword" label="Keyword" type="search" maxLength={150} registration={register('q')} />
      <div className="space-y-1.5">
        <label htmlFor="category-filter" className="block text-sm font-semibold text-slate-700">Category</label>
        <select id="category-filter" className="field" {...register('categoryId')}>
          <option value="">All categories</option>
          {defaultValues.categoryId && !categories.some(({ id }) => String(id) === defaultValues.categoryId) && (
            <option value={defaultValues.categoryId}>Selected category</option>
          )}
          <CategoryOptions categories={categories} />
        </select>
      </div>
      <Field id="location-filter" label="Location" maxLength={150} registration={register('location')} />
      <Field id="min-price" label="Minimum price" inputMode="decimal" error={errors.minPrice?.message} registration={register('minPrice', { validate: priceRule })} />
      <Field id="max-price" label="Maximum price" inputMode="decimal" error={errors.maxPrice?.message} registration={register('maxPrice', { validate: priceRule })} />
      <div className="space-y-1.5">
        <label htmlFor="sort" className="block text-sm font-semibold text-slate-700">Sort by</label>
        <select id="sort" className="field" {...register('sort')}>
          <option value="">Newest</option>
          <option value="price-asc">Price low to high</option>
          <option value="price-desc">Price high to low</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
        <button className="button-primary" type="submit">Apply filters</button>
        {query.size > 0 && <Link className="text-link text-sm" to="/ads">Clear filters</Link>}
      </div>
    </form>
  );
}

export default function AdList() {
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
    <div className="space-y-6">
      <h1 className="page-heading">Browse ads</h1>
      {categories.loading ? <p role="status" className="text-slate-600">Loading filters…</p> : (
        <Filters key={serial} query={query} setQuery={setQuery} categories={categories.data ?? []} />
      )}
      <section className="space-y-4" aria-labelledby="results-heading">
        <h2 className="text-xl font-semibold" id="results-heading">{ads.data ? `${ads.data.total} ${ads.data.total === 1 ? 'ad' : 'ads'}` : 'Results'}</h2>
        <AdGrid result={ads} emptyMessage={ads.data?.total ? 'There are no ads on this page.' : 'No active ads match your search.'} />
      </section>
      {ads.data?.totalPages > 0 && (ads.data.totalPages > 1 || ads.data.page > 1) && (
        <nav aria-label="Ad pages" className="flex flex-wrap items-center gap-3 text-sm">
          {ads.data.page > 1 && <Link className="button-secondary" to={pageLink(Math.min(ads.data.page - 1, ads.data.totalPages))}>Previous</Link>}
          <span>Page {ads.data.page} of {ads.data.totalPages}</span>
          {ads.data.page < ads.data.totalPages && <Link className="button-secondary" to={pageLink(ads.data.page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
