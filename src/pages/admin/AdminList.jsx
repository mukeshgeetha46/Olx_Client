export default function AdminList({ result, empty, render }) {
  if (result.loading) return <p role="status" className="text-sm text-slate-600">Loading…</p>;
  if (result.error) return <p className="text-slate-700">{result.error}</p>;
  if (!result.data.length) return <p className="panel text-slate-600">{empty}</p>;

  return (
    <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {result.data.map((item) => <li key={item.id} className="min-w-0 p-4 sm:p-5">{render(item)}</li>)}
    </ul>
  );
}
