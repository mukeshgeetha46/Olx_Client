import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import { useAdminMutation } from '../../hooks/useAdminMutation.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import AdminList from './AdminList.jsx';

export default function AdminReports() {
  const { pending, revision, run } = useAdminMutation();
  const result = useMarketplaceQuery(adminApi.reports, '', revision);

  function remove(report) {
    if (!window.confirm(`Remove the reported ad “${report.adTitle}”?`)) return;
    void run(() => adminApi.removeReportedAd(report.id), 'Reported ad removed.');
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Reports</h2>
      <AdminList result={result} empty="No ads have been reported." render={(report) => (
        <div className="space-y-3">
          <div className="space-y-1">
            {report.adId ? <Link className="text-link break-words" to={`/ads/${report.adId}`}>{report.adTitle}</Link> : (
              <p className="break-words font-semibold">{report.adTitle} <span className="text-sm font-normal text-slate-600">· Ad removed</span></p>
            )}
            <p className="break-words text-sm text-slate-600">Reported by {report.reporter.name} · <span className="capitalize">{report.status}</span></p>
            <p className="whitespace-pre-wrap break-words text-sm">{report.reason}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {report.status === 'pending' && (
              <>
                <button type="button" className="button-primary" disabled={pending} onClick={() => run(() => adminApi.closeReport(report.id, 'resolved'), 'Report resolved.')}>Resolve</button>
                <button type="button" className="button-secondary" disabled={pending} onClick={() => run(() => adminApi.closeReport(report.id, 'dismissed'), 'Report dismissed.')}>Dismiss</button>
              </>
            )}
            {report.adId && <button className="px-2 py-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-60" type="button" disabled={pending} onClick={() => remove(report)}>Remove ad</button>}
          </div>
        </div>
      )} />
    </section>
  );
}
