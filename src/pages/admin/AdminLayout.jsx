import { NavLink, Outlet } from 'react-router-dom';

const sections = [['', 'Dashboard'], ['ads', 'Ads'], ['users', 'Users'], ['categories', 'Categories'], ['reports', 'Reports']];

export default function AdminLayout() {
  return (
    <div className="space-y-6">
      <h1 className="page-heading">Administration</h1>
      <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-4" aria-label="Administration">
        {sections.map(([route, label]) => (
          <NavLink
            key={route} end={!route} to={route ? `/admin/${route}` : '/admin'}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 aria-[current=page]:bg-emerald-100 aria-[current=page]:text-emerald-950"
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
