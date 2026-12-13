export default function AdminList({ result, empty, render }) {
  if (result.loading) return <p role="status" className="text-sm text-slate-600">Loading…</p>;
  if (result.error) return <p role="alert" className="admin-notice">{result.error}</p>;
  if (!result.data.length) return <p className="admin-card admin-notice">{empty}</p>;

  return (
    <ul className="admin-card admin-list">
      {result.data.map((item) => <li key={item.id}>{render(item)}</li>)}
    </ul>
  );
}
