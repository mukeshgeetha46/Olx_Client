import { NavLink, Outlet, useMatch } from 'react-router-dom';
import { adminApi } from '../../api/admin.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import './admin.css';

const sections = [
  ['', 'Dashboard', 'Marketplace overview, listing moderation, user management, and category taxonomy.'],
  ['ads', 'Ads', 'Review submitted listings, filter by moderation status, and remove policy violations.'],
  ['users', 'Users', 'Search registered members, inspect account roles, and manage access.'],
  ['categories', 'Categories', 'Organize marketplace categories and parent-child hierarchies.'],
  ['reports', 'Reports', 'Review reported listings and resolve or dismiss reports.'],
];

const loadDashboard = (section, signal) => section ? Promise.resolve(null) : adminApi.dashboard(section, signal);

export default function AdminLayout() {
  const section = useMatch('/admin/:section')?.params.section.toLowerCase() ?? '';
  const dashboard = useMarketplaceQuery(loadDashboard, section);

  return (
    <div className="stitch-admin">
      <header className="admin-heading">
        <div>
          <h1>Administration</h1>
          <p>{sections.find(([route]) => route === section)?.[2]}</p>
        </div>
        {!section && dashboard.data && <span className="admin-badge is-active admin-health">API and database online</span>}
      </header>
      <nav className="admin-tabs" aria-label="Administration">
        {sections.map(([route, label]) => (
          <NavLink
            key={route} end={!route} to={route ? `/admin/${route}` : '/admin'}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet context={dashboard} />
    </div>
  );
}
