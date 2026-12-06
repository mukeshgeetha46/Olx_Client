import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';

export default function Home() {
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();
  const categories = useMarketplaceQuery(marketplace.categories);
  const latest = useMarketplaceQuery(marketplace.list);

  function search({ q }) {
    const query = q.trim();
    navigate(query ? `/ads?${new URLSearchParams({ q: query })}` : '/ads');
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-emerald-950 px-5 py-8 text-white sm:px-10 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Find items for sale</h1>
        <form role="search" className="mt-5 flex max-w-2xl flex-col gap-2 sm:flex-row" onSubmit={handleSubmit(search)}>
          <input className="field min-w-0 flex-1 text-slate-900" aria-label="Search ads" type="search" placeholder="Search by keyword" maxLength={150} {...register('q')} />
          <button type="submit" className="rounded-lg bg-emerald-300 px-5 py-2.5 font-semibold text-emerald-950 hover:bg-emerald-200">Search</button>
        </form>
      </section>

      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        <Link to="/ads" className="rounded-lg bg-emerald-800 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-900">All categories</Link>
        {categories.loading && <span role="status" className="self-center text-sm text-slate-600">Loading categories…</span>}
        {categories.data?.filter(({ parentId }) => parentId === null).map(({ id, name }) => (
          <Link key={id} to={`/ads?categoryId=${id}`} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-700">{name}</Link>
        ))}
      </nav>

      <section className="space-y-4" aria-labelledby="latest-heading">
        <h2 className="text-xl font-bold sm:text-2xl" id="latest-heading">Latest ads</h2>
        <AdGrid result={latest} emptyMessage="There are no active ads yet." />
      </section>
    </div>
  );
}
