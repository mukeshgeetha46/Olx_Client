import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';

function categoryIcon(name) {
  if (/vehicle|cars|bikes/i.test(name)) return 'vehicle';
  if (/electronic|phone|tech/i.test(name)) return 'device';
  if (/home|furniture/i.test(name)) return 'home';
  if (/sports|hobb/i.test(name)) return 'sport';
  return 'grid';
}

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
    <div className="home-layout">
      <section className="market-hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <h1 id="hero-heading">Find something <em>worth keeping.</em></h1>
          <p>Shop secondhand and sell what you no longer need.</p>
          <form role="search" className="hero-search" onSubmit={handleSubmit(search)}>
            <span className="search-icon" aria-hidden="true" />
            <input aria-label="Search ads" type="search" placeholder="Try ‘camera’ or ‘chair’" maxLength={150} {...register('q')} />
            <button type="submit" className="button-primary">Search</button>
          </form>
          <Link className="hero-browse" to="/ads">Browse all ads <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-art" aria-hidden="true" />
      </section>

      <section aria-labelledby="categories-heading">
        <div className="section-heading">
          <h2 id="categories-heading">Shop by category</h2>
          <Link className="text-link" to="/ads">All categories <span aria-hidden="true">↗</span></Link>
        </div>
        {categories.loading && <p role="status" className="text-sm text-slate-600">Loading categories…</p>}
        {categories.data?.length > 0 && (
          <nav aria-label="Categories" className="category-grid">
            {categories.data.filter(({ parentId }) => parentId === null).map(({ id, name }) => (
              <Link key={id} to={`/ads?categoryId=${id}`} className="category-card">
                <span className={`category-icon category-icon-${categoryIcon(name)}`} aria-hidden="true"><i /></span>
                <span>{name}</span>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
        )}
      </section>

      <section aria-labelledby="latest-heading">
        <div className="section-heading">
          <h2 id="latest-heading">Latest ads</h2>
          <Link className="text-link" to="/ads">View all <span aria-hidden="true">↗</span></Link>
        </div>
        <AdGrid result={latest} emptyMessage="There are no active ads yet." />
      </section>
    </div>
  );
}
