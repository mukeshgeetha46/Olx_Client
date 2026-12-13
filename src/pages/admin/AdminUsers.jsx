import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/admin.js';
import { mediaUrl } from '../../api/http.js';
import Field from '../../components/Field.jsx';
import { useAdminMutation } from '../../hooks/useAdminMutation.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import AdminList from './AdminList.jsx';

export default function AdminUsers() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const { register, handleSubmit, reset } = useForm({ defaultValues: { q: '' } });
  const { pending, revision, run } = useAdminMutation();
  const result = useMarketplaceQuery(adminApi.users, query, revision);

  return (
    <section className="admin-stack" aria-label="Users">
      <form className="admin-card admin-form admin-user-search" onSubmit={handleSubmit(({ q }) => setQuery(q.trim()))}>
        <div className="admin-search-field">
          <Field id="admin-user-search" label="Search by name or email" type="search" placeholder="e.g. Karthi or karthi@example.com" maxLength={320} registration={register('q')} />
          <span className="stitch-icon" aria-hidden="true">search</span>
        </div>
        <div className="admin-actions">
          <button className="button-primary" type="submit">Search</button>
          {query && <button className="admin-action admin-user-action" type="button" onClick={() => { reset(); setQuery(''); }}>Clear</button>}
        </div>
      </form>
      <AdminList result={result} empty="No users match this search." render={(account) => (
        <div className="admin-row">
          <div className="admin-user">
            <span className="admin-avatar" aria-hidden="true">
              {account.avatarUrl ? <img src={mediaUrl(account.avatarUrl)} alt="" /> : Array.from(account.name).slice(0, 2).join('').toUpperCase()}
            </span>
            <div className="admin-row-copy">
              <div className="admin-row-title">
                <span className="admin-item-name">{account.name}</span>
                {account.role === 'admin' && <span className="admin-badge is-admin">Admin</span>}
                {(account.role !== 'admin' || account.isBlocked) && (
                  <span className={`admin-badge ${account.isBlocked ? 'is-rejected' : 'is-active'}`}>{account.isBlocked ? 'Blocked' : 'Active'}</span>
                )}
              </div>
              <p>{account.email} · {account.role === 'admin' ? (account.isBlocked ? 'Blocked' : 'Active') : 'User'}</p>
            </div>
          </div>
          {account.id !== user.id ? (
            <button
              type="button" className={`admin-action admin-user-action${account.isBlocked ? '' : ' is-danger'}`} disabled={pending}
              onClick={() => run(() => adminApi.blockUser(account.id, !account.isBlocked), account.isBlocked ? 'User unblocked.' : 'User blocked.')}
            >
              {account.isBlocked ? 'Unblock' : 'Block'}
            </button>
          ) : <p className="admin-account-note">Your account</p>}
        </div>
      )} />
    </section>
  );
}
