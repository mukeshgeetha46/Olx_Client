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
    <form className="admin-card admin-form" onSubmit={handleSubmit(submit)} noValidate>
      <h2>{category ? 'Edit category' : 'Create category'}</h2>
      <div className="admin-category-fields">
        <Field id="admin-category-name" label="Name" placeholder="e.g. Smartwatches" maxLength={100} autoFocus={Boolean(category)} error={errors.name?.message} registration={register('name', {
          validate: (value) => Boolean(value.trim()) || 'Enter a category name.',
        })} />
        <div className="admin-select">
          <label htmlFor="admin-category-parent">Parent category</label>
          <select id="admin-category-parent" className="field" {...register('parentId')}>
            <option value="">Top-level category</option>
            {roots.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </div>
        <div className="admin-actions admin-category-actions">
          <button className="button-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : (category ? 'Save changes' : 'Create category')}</button>
          {category && <button className="admin-action admin-user-action" type="button" onClick={cancel} disabled={pending}>Cancel</button>}
        </div>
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
    <section className="admin-stack" aria-label="Categories">
      {result.data && <CategoryForm key={editing?.id ?? 'new'} category={editing} categories={categories} pending={pending} cancel={() => setEditing(null)} save={save} />}
      <AdminList result={result} empty="No categories yet." render={(category) => (
        <div className="admin-row">
          <div className="admin-row-copy admin-category-copy">
            <span className="admin-item-name">{category.name}</span>
            {category.parentId ? <p>Parent: {names.get(category.parentId)}</p> : <p className="admin-category-root">Top-level category</p>}
          </div>
          <div className="admin-actions">
            <button type="button" className="admin-action" disabled={pending} onClick={() => setEditing(category)}>Edit</button>
            <button type="button" className="admin-action is-text is-danger" disabled={pending} onClick={() => remove(category)}>Delete</button>
          </div>
        </div>
      )} />
    </section>
  );
}
