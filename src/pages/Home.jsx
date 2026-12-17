import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { marketplace } from '../api/marketplace.js';
import AdGrid from '../components/AdGrid.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useMarketplaceQuery } from '../hooks/useMarketplaceQuery.js';
import heroImage from '../assets/stitch-home-hero.jpg';
import './home.css';

const categoriesToShow = [
  { label: 'Mobile', icon: 'smartphone', names: /^(mobile phones?|mobiles?|phones?)$/i, search: 'phone' },
  { label: 'Cameras', icon: 'photo_camera', names: /^cameras?$/i, search: 'camera' },
  { label: 'Audio', icon: 'headphones', names: /^(audio|headphones)$/i, search: 'headphones' },
  { label: 'Furniture', icon: 'chair', names: /^furniture$/i, search: 'furniture' },
  { label: 'Accessories', icon: 'keyboard', names: /^accessories$/i, search: 'accessories' },
];
const trending = ['Galaxy S26', 'Mirrorless Camera', 'Teak Chair'];
const searchLink = (q) => `/ads?${new URLSearchParams({ q })}`;

export default function Home() {
  const { language, t } = useLanguage();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();
  const categories = useMarketplaceQuery(user ? marketplace.categories : null);
  const latest = useMarketplaceQuery(user ? marketplace.list : null);

  function search({ q }) {
    const query = q.trim();
    navigate(query ? searchLink(query) : '/ads');
  }

  return (
    <div className="home-layout">
      <section className="market-hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <div className="stitch-intro">
            <span className="stitch-badge">{t('Verified local marketplace · Chennai & beyond')}</span>
            <h1 id="hero-heading">{t('Find something worth keeping.')}</h1>
            <p>{t('Shop secondhand tech, cameras, and home pieces from real neighbors—or turn what you no longer need into cash in minutes.')}</p>
          </div>
          <form role="search" className="hero-search" onSubmit={handleSubmit(search)}>
            <div className="stitch-search-input">
              <span className="stitch-icon" aria-hidden="true">search</span>
              <input aria-label={t('Search ads')} type="search" placeholder={t("Try 'Galaxy S26', 'camera', or 'chair'")} maxLength={150} {...register('q')} />
            </div>
            <button type="submit" className="button-primary">{t('Search')}</button>
          </form>
          <div className="stitch-trending">
            <span>{t('Trending')}:</span>
            {trending.map((term) => <Link className="stitch-chip" key={term} to={searchLink(term)}>{t(term)}</Link>)}
            <Link className="stitch-link" to="/ads">{t('Browse all ads')} <span className="stitch-icon" aria-hidden="true">arrow_outward</span></Link>
          </div>
        </div>
        <div className="hero-art"><img src={heroImage} alt="Secondhand camera, headphones, wooden chair, and books" fetchPriority="high" /></div>
      </section>

      <section aria-labelledby="categories-heading">
        <div className="section-heading">
          <h2 id="categories-heading">{t('Shop by category')}</h2>
          <Link className="stitch-link" to="/ads">{t('All categories')} <span className="stitch-icon" aria-hidden="true">arrow_outward</span></Link>
        </div>
        <nav aria-label={t('Categories')} className="category-grid">
          {categoriesToShow.map(({ label, icon, names, search }) => {
            const category = categories.data?.find(({ name }) => names.test(name));
            return <Link key={label} to={category ? `/ads?categoryId=${category.id}` : searchLink(search)} className="stitch-chip"><span className="stitch-icon" aria-hidden="true">{icon}</span>{t(label)}</Link>;
          })}
        </nav>
      </section>

      <section aria-labelledby="latest-heading">
        <div className="section-heading">
          <div className="stitch-listing-heading"><h2 id="latest-heading">{t('Latest ads')}</h2>{latest.data && <span>{language === 'en' && latest.data.total === 1 ? '1 active listing' : t('{count} active listings', { count: latest.data.total })}</span>}</div>
          <Link className="stitch-link" to="/ads">{t('View all')} <span className="stitch-icon" aria-hidden="true">arrow_outward</span></Link>
        </div>
        {user || loading ? (
          <AdGrid result={latest} emptyMessage={t('There are no active ads yet.')} stitch />
        ) : (
          <Link className="button-primary" to="/ads">{t('Sign in to browse ads')}</Link>
        )}
      </section>
    </div>
  );
}
