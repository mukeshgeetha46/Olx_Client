import { Fragment } from 'react';

export default function CategoryOptions({ categories = [] }) {
  return categories.filter((category) => category.parentId === null).map((parent) => (
    <Fragment key={parent.id}>
      <option value={parent.id}>{parent.name}</option>
      {categories.filter((category) => category.parentId === parent.id).map((category) => (
        <option key={category.id} value={category.id}>{`\u2013 ${category.name}`}</option>
      ))}
    </Fragment>
  ));
}
