import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function AdminRoute() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <Outlet />;

  return (
    <section className="space-y-4">
      <h1 className="page-heading">Admin access required</h1>
      <Link className="text-link" to="/">Back to QuickSell</Link>
    </section>
  );
}
