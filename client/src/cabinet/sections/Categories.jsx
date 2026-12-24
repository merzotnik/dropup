import { useState } from 'react';
import { useCabinet } from '../CabinetContext';
import { DataTable, Panel } from '../ui';
import CategoryIcon from '../../components/CategoryIcon';

export default function Categories() {
  const { categories, setCategories, products, setProducts } = useCabinet();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const countIn = (category) => products.filter((p) => p.category === category).length;

  const save = (event) => {
    event.preventDefault();
    const next = name.trim();
    const taken = categories.some(
      (c) => c.name !== editing && c.name.toLowerCase() === next.toLowerCase(),
    );
    if (!next || taken) return setError(next ? 'Така категорія вже є' : 'Вкажіть назву категорії');
    if (editing) {
      setCategories(categories.map((c) => (c.name === editing ? { ...c, name: next } : c)));
      setProducts(products.map((p) => (p.category === editing ? { ...p, category: next } : p)));
    } else {
      setCategories([...categories, { name: next }]);
    }
    setName('');
    setEditing(null);
    return setError('');
  };

  const columns = [
    { key: 'name', label: 'Категорія', render: (row) => (
      <span className="cab-product">
        <CategoryIcon category={row.name} />
        {row.name}
      </span>
    ) },
    { key: 'count', label: 'Товарів', render: (row) => countIn(row.name) },
    {
      key: 'actions',
      label: 'Дії',
      render: (row) => (
        <span className="cab-row">
          <button
            type="button"
            className="cab-button cab-button--ghost"
            onClick={() => {
              setEditing(row.name);
              setName(row.name);
              setError('');
            }}
          >
            Перейменувати
          </button>
          <button
            type="button"
            className="cab-button cab-button--danger"
            disabled={countIn(row.name) > 0}
            title={countIn(row.name) ? 'У категорії є товари' : undefined}
            onClick={() => setCategories(categories.filter((c) => c.name !== row.name))}
          >
            Видалити
          </button>
        </span>
      ),
    },
  ];

  return (
    <Panel title="Категорії" subtitle="Видалити можна лише порожню категорію">
      <form className="cab-filters" onSubmit={save}>
        <input
          className="cab-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Назва категорії"
          aria-label="Назва категорії"
        />
        <button type="submit" className="cab-button">{editing ? 'Зберегти' : 'Додати'}</button>
      </form>
      {error && <p className="cab-form__error" role="alert">{error}</p>}
      <DataTable columns={columns} rows={categories} sizes={[10, 25, 50]} />
    </Panel>
  );
}
