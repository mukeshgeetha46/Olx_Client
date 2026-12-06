import { adminApi } from '../../api/admin.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';

export default function AdminDashboard() {
  const { data, error, loading } = useMarketplaceQuery(adminApi.dashboard);

  if (loading) return <p role="status" className="text-slate-600">Loading dashboard…</p>;
  if (error) return <p className="text-slate-700">{error}</p>;

  const metrics = [['Total users', data.totalUsers], ['Total ads', data.totalAds], ['Pending reports', data.pendingReports]];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">Dashboard</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map(([label, count]) => (
          <div className="panel space-y-1" key={label}>
            <dt className="text-sm font-medium text-slate-600">{label}</dt>
            <dd className="break-words text-3xl font-bold text-emerald-900">{count.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <section className="panel space-y-3" aria-labelledby="ad-status-heading">
        <h3 id="ad-status-heading" className="text-lg font-bold">Ads by status</h3>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Object.entries(data.adsByStatus).map(([status, count]) => (
            <div key={status}>
              <dt className="text-sm capitalize text-slate-600">{status}</dt>
              <dd className="break-words text-2xl font-semibold">{count.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
