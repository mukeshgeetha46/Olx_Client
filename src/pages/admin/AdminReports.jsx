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
    <section className="admin-stack" aria-labelledby="admin-reports-title">
      <div className="admin-list-title"><h2 id="admin-reports-title">Reports</h2></div>
      <AdminList result={result} empty="No ads have been reported." render={(report) => (
        <div className="admin-row">
          <div className="admin-row-copy">
            <div className="admin-row-title">
              {report.adId ? <Link className="admin-item-name" to={`/ads/${report.adId}`}>{report.adTitle}</Link> : (
                <span className="admin-item-name">{report.adTitle} <span className="text-sm font-normal">· Ad removed</span></span>
              )}
              <span className={`admin-badge capitalize is-${report.status}`}>{report.status}</span>
            </div>
            <p>Reported by {report.reporter.name}</p>
            <p className="whitespace-pre-wrap">{report.reason}</p>
          </div>
          <div className="admin-actions">
            {report.status === 'pending' && (
              <>
                <button type="button" className="admin-action is-primary" disabled={pending} onClick={() => run(() => adminApi.closeReport(report.id, 'resolved'), 'Report resolved.')}>Resolve</button>
                <button type="button" className="admin-action" disabled={pending} onClick={() => run(() => adminApi.closeReport(report.id, 'dismissed'), 'Report dismissed.')}>Dismiss</button>
              </>
            )}
            {report.adId && <button className="admin-action is-text is-danger" type="button" disabled={pending} onClick={() => remove(report)}>Remove ad</button>}
          </div>
        </div>
      )} />
    </section>
  );
}
