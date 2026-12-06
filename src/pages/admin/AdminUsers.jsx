import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/admin.js';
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
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Users</h2>
      <form className="panel flex flex-col items-stretch gap-3 sm:flex-row sm:items-end" onSubmit={handleSubmit(({ q }) => setQuery(q.trim()))}>
        <div className="min-w-0 flex-1">
          <Field id="admin-user-search" label="Search by name or email" type="search" maxLength={320} registration={register('q')} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="button-primary" type="submit">Search</button>
          {query && <button className="button-secondary" type="button" onClick={() => { reset(); setQuery(''); }}>Clear</button>}
        </div>
      </form>
      <AdminList result={result} empty="No users match this search." render={(account) => (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="break-words font-semibold">{account.name}</p>
            <p className="break-all text-sm text-slate-600">{account.email}</p>
            <p className="text-sm text-slate-600">{account.role === 'admin' ? 'Admin' : 'User'} · {account.isBlocked ? 'Blocked' : 'Active'}</p>
          </div>
          {account.id !== user.id ? (
            <button
              type="button" className="button-secondary" disabled={pending}
              onClick={() => run(() => adminApi.blockUser(account.id, !account.isBlocked), account.isBlocked ? 'User unblocked.' : 'User blocked.')}
            >
              {account.isBlocked ? 'Unblock' : 'Block'}
            </button>
          ) : <p className="text-sm text-slate-600">Your account</p>}
        </div>
      )} />
    </section>
  );
}
