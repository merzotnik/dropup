import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCabinet } from '../CabinetContext';
import { money } from '../helpers';
import { DataTable, Panel } from '../ui';
import Availability from './Availability';

const emptyForm = { id: null, name: '', sku: '', category: '', price: '', image: '', description: '' };

export default function Products() {
  const { products, categories, setProducts, saveAvailability } = useCabinet();
  const [params] = useSearchParams();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const query = (params.get('q') ?? '').toLowerCase();
  const rows = products.filter((p) => !query || `${p.name} ${p.sku}`.toLowerCase().includes(query));

  const open = (values) => {
    setForm(values);
    setError('');
  };

  const save = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const price = Number(form.price);
    if (!name || !form.category || !(price > 0)) {
      return setError('Вкажіть назву, категорію та ціну більше нуля');
    }
    const id = form.id ?? Math.max(0, ...products.map((p) => p.id)) + 1;
    const previous = products.find((p) => p.id === id);
    // A new product exists only in the cabinet, so it has no public page yet
    const added = { slug: `demo-${id}`, tone: 'blue', demo: true };
    const sku = form.sku?.trim() || undefined;
    const product = { ...(previous ?? added), ...form, id, name, price, sku };
    setProducts(previous ? products.map((p) => (p.id === id ? product : p)) : [product, ...products]);
    return setForm(null);
  };

  const field = (key, label, props = {}) => (
    <label className="cab-field">
      {label}
      <input
        className="cab-input"
        value={form[key] ?? ''}
        onChange={(event) => setForm({ ...form, [key]: event.target.value })}
        {...props}
      />
    </label>
  );

  const columns = [
    {
      key: 'name',
      label: 'Назва',
      render: (row) => (
        <span className="cab-product">
          {row.image ? <img src={row.image} alt={row.name} loading="lazy" /> : null}
          {row.name}
        </span>
      ),
    },
    { key: 'sku', label: 'Артикул' },
    { key: 'category', label: 'Категорія' },
    { key: 'price', label: 'Ціна дропу', render: (row) => money(row.price) },
    {
      key: 'availability',
      label: 'Наявність',
      render: (row) =>
        row.demo ? '—' : <Availability key={row.id} product={row} onSaved={saveAvailability} />,
    },
    {
      key: 'edit',
      label: 'Дії',
      render: (row) => (
        <button type="button" className="cab-button cab-button--ghost" onClick={() => open(row)}>
          Редагувати
        </button>
      ),
    },
  ];

  return (
    <>
      {form && (
        <Panel title={form.id ? 'Редагування товару' : 'Новий товар'}>
          <form className="cab-form" onSubmit={save} noValidate>
            {field('name', 'Назва')}
            {field('sku', 'Артикул')}
            <label className="cab-field">
              Категорія
              <select
                className="cab-input"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                <option value="">Оберіть</option>
                {categories.map((item) => (
                  <option key={item.name}>{item.name}</option>
                ))}
              </select>
            </label>
            {field('price', 'Ціна дропу, ₴', { type: 'number', min: 0, step: '0.01' })}
            {field('image', 'Посилання на фото', { type: 'url' })}
            {field('description', 'Опис')}
            {error && <p className="cab-form__error" role="alert">{error}</p>}
            <div className="cab-form__buttons">
              <button type="submit" className="cab-button">Зберегти</button>
              <button type="button" className="cab-button cab-button--ghost" onClick={() => setForm(null)}>
                Скасувати
              </button>
            </div>
          </form>
        </Panel>
      )}
      <Panel
        title="Товари"
        action={<button type="button" className="cab-button" onClick={() => open(emptyForm)}>Додати товар</button>}
      >
        <DataTable columns={columns} rows={rows} sizes={[10, 25, 50]} />
      </Panel>
    </>
  );
}
