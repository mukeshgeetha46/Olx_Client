import { Link, useOutletContext } from 'react-router-dom';

const statuses = [
  ['active', 'Active', '#0037b0'],
  ['sold', 'Sold', '#157a36'],
  ['pending', 'Pending', '#aa4d00'],
  ['rejected', 'Rejected', '#ba1a1a'],
];

const barColors = ['#0037b0', '#1e4bd3', '#4c588d', '#1e4bd3', '#772800'];
const formatCount = (count) => count.toLocaleString();
const plural = (count, one, many) => count === 1 ? one : many;

function StatusChart({ total, counts }) {
  let offset = 0;
  const segments = statuses.map(([status, , color]) => {
    const start = offset;
    offset += total ? (counts[status] / total) * 100 : 0;
    return `${color} ${start}% ${offset}%`;
  });
  const background = total ? `conic-gradient(${segments.join(', ')})` : 'var(--inset)';

  return (
    <section className="admin-card admin-chart" aria-labelledby="ad-status-heading">
      <header className="admin-chart-heading">
        <div>
          <h2 id="ad-status-heading">Ads by status</h2>
          <p>Distribution across {formatCount(total)} total {plural(total, 'ad', 'ads')}</p>
        </div>
        <Link className="admin-link" to="/admin/ads?status=pending">Moderate</Link>
      </header>
      <div className="admin-status-chart">
        <div className="admin-donut" style={{ background }} aria-hidden="true">
          <div><strong>{formatCount(total)}</strong><small>Total ads</small></div>
        </div>
        <dl className="admin-legend">
          {statuses.map(([status, title, color]) => (
            <div key={status}>
              <dt><span style={{ backgroundColor: color }} />{title}</dt>
              <dd>{formatCount(counts[status])} ({total ? Math.round(counts[status] / total * 100) : 0}%)</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function CategoryChart({ categories }) {
  const largest = categories?.[0]?.count ?? 0;
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, largest / 3)));
  const step = Math.max(1, Math.ceil(largest / (3 * magnitude)) * magnitude);
  const max = step * 3;

  return (
    <section className="admin-card admin-chart" aria-labelledby="admin-category-chart-heading">
      <header className="admin-chart-heading">
        <div>
          <h2 id="admin-category-chart-heading">Listings by category</h2>
          <p>Active inventory volume across top categories</p>
        </div>
        <Link className="admin-link" to="/admin/categories">Manage categories</Link>
      </header>
      {categories?.length ? (
        <div className="admin-category-chart">
          <div className="admin-axis" aria-hidden="true">
            {[max, step * 2, step, 0].map((tick) => <div key={tick}><span>{formatCount(tick)}</span></div>)}
          </div>
          <ul className="admin-bars" aria-label="Active listings by category">
            {categories.map(({ id, name, count }, index) => (
              <li key={id}>
                <div className="admin-bar-column">
                  <div className="admin-bar" style={{ '--bar-height': `${count / max * 100}%`, '--bar-color': barColors[index] }}>
                    <strong>{formatCount(count)}</strong>
                  </div>
                </div>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="admin-chart-empty">{categories ? 'No active listings yet.' : 'Category totals are unavailable.'}</p>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const { data, error, loading } = useOutletContext();

  if (loading) return <p role="status" className="admin-notice">Loading dashboard…</p>;
  if (error || !data) return <p role="alert" className="admin-notice">{error || 'Dashboard data is unavailable.'}</p>;

  const active = data.adsByStatus.active;
  const weeklySignups = data.newUsers == null ? 'Weekly signups unavailable' : `${formatCount(data.newUsers)} joined in the last 7 days`;
  const metrics = [
    ['Total users', data.totalUsers, 'group', weeklySignups],
    ['Total ads', data.totalAds, 'storefront', `${formatCount(active)} active ${plural(active, 'listing', 'listings')}`],
    ['Pending reports', data.pendingReports, 'flag', data.pendingReports ? 'Awaiting review' : 'Queue clear'],
  ];

  return (
    <div className="admin-stack">
      <dl className="admin-metrics">
        {metrics.map(([label, count, icon, detail]) => (
          <div className="admin-card admin-metric" key={label}>
            <dt>{label}</dt>
            <dd><strong>{formatCount(count)}</strong><small>{detail}</small></dd>
            <span className="admin-metric-icon" aria-hidden="true"><span className="stitch-icon">{icon}</span></span>
          </div>
        ))}
      </dl>
      <div className="admin-charts">
        <StatusChart total={data.totalAds} counts={data.adsByStatus} />
        <CategoryChart categories={data.activeAdsByCategory} />
      </div>
    </div>
  );
}
