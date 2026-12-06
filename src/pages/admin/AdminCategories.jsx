import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { adminApi } from '../../api/admin.js';
import Field from '../../components/Field.jsx';
import { useAdminMutation } from '../../hooks/useAdminMutation.js';
import { useMarketplaceQuery } from '../../hooks/useMarketplaceQuery.js';
import AdminList from './AdminList.jsx';

function CategoryForm({ category, categories, pending, cancel, save }) {
  const { register, reset, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: category?.name ?? '', parentId: category?.parentId ? String(category.parentId) : '' },
  });
  const roots = categories.filter(({ id, parentId }) => parentId === null && id !== category?.id);

  async function submit({ name, parentId }) {
    if (await save({ name: name.trim(), parentId: parentId ? Number(parentId) : null })) reset();
  }

  return (
    <form className="panel space-y-4" onSubmit={handleSubmit(submit)} noValidate>
      <h3 className="font-semibold">{category ? 'Edit category' : 'Create category'}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="admin-category-name" label="Name" maxLength={100} error={errors.name?.message} registration={register('name', {
          validate: (value) => Boolean(value.trim()) || 'Enter a category name.',
        })} />
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-category-parent">Parent category</label>
          <select id="admin-category-parent" className="field" {...register('parentId')}>
            <option value="">Top-level category</option>
            {roots.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="button-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : (category ? 'Save changes' : 'Create category')}</button>
        {category && <button className="button-secondary" type="button" onClick={cancel} disabled={pending}>Cancel</button>}
      </div>
    </form>
  );
}

export default function AdminCategories() {
  const [editing, setEditing] = useState(null);
  const { pending, revision, run } = useAdminMutation();
  const result = useMarketplaceQuery(adminApi.categories, '', revision);

  async function save(fields) {
    const saved = await run(
      () => editing ? adminApi.updateCategory(editing.id, fields) : adminApi.createCategory(fields),
      editing ? 'Category updated.' : 'Category created.',
    );
    if (saved) setEditing(null);
    return saved;
  }

  async function remove(category) {
    if (!window.confirm(`Delete “${category.name}”?`)) return;
    const removed = await run(() => adminApi.deleteCategory(category.id), 'Category deleted.');
    if (removed && editing?.id === category.id) setEditing(null);
  }

  const categories = result.data ?? [];
  const names = new Map(categories.map(({ id, name }) => [id, name]));

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Categories</h2>
      {result.data && <CategoryForm key={editing?.id ?? 'new'} category={editing} categories={categories} pending={pending} cancel={() => setEditing(null)} save={save} />}
      <AdminList result={result} empty="No categories yet." render={(category) => (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="break-words font-semibold">{category.name}</p>
            <p className="break-words text-sm text-slate-600">{category.parentId ? names.get(category.parentId) : 'Top-level category'}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="button-secondary" disabled={pending} onClick={() => setEditing(category)}>Edit</button>
            <button type="button" className="px-2 py-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-60" disabled={pending} onClick={() => remove(category)}>Delete</button>
          </div>
        </div>
      )} />
    </section>
  );
}
