import { useState } from 'react';
import { GRANTABLE, ROLE_LABELS, ROLE_PERMISSIONS, SECTIONS } from '../access';
import { useCabinet } from '../CabinetContext';
import { DataTable, Panel } from '../ui';

const labelOf = (key) => SECTIONS.find((section) => section.key === key).label;
const newManager = () => ({
  id: null,
  name: '',
  email: '',
  permissions: ROLE_PERMISSIONS.manager.filter((key) => GRANTABLE.includes(key)),
});

export default function Users() {
  const { users, setUsers } = useCabinet();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const open = (values) => {
    setForm(values);
    setError('');
  };
  const toggle = (key) =>
    setForm({
      ...form,
      permissions: form.permissions.includes(key)
        ? form.permissions.filter((item) => item !== key)
        : [...form.permissions, key],
    });

  const save = (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return setError('Вкажіть ім’я та коректну пошту');
    if (users.some((u) => u.id !== form.id && u.email === email)) {
      return setError('Користувач з такою поштою вже є');
    }
    const values = { name, email, permissions: form.permissions };
    setUsers(
      form.id
        ? users.map((u) => (u.id === form.id ? { ...u, ...values } : u))
        : [...users, { ...values, id: Math.max(0, ...users.map((u) => u.id)) + 1, role: 'manager', active: true }],
    );
    return setForm(null);
  };

  const columns = [
    { key: 'name', label: 'Ім’я' },
    { key: 'email', label: 'Пошта' },
    { key: 'role', label: 'Роль', render: (row) => ROLE_LABELS[row.role] },
    {
      key: 'permissions',
      label: 'Доступ',
      render: (row) => (row.role === 'manager' ? row.permissions.map(labelOf).join(', ') || 'лише Головна' : '—'),
    },
    { key: 'active', label: 'Стан', render: (row) => (row.active ? 'Активний' : 'Вимкнений') },
    {
      key: 'actions',
      label: 'Дії',
      render: (row) =>
        row.role === 'admin' ? (
          '—'
        ) : (
          <span className="cab-row">
            {row.role === 'manager' && (
              <button type="button" className="cab-button cab-button--ghost" onClick={() => open(row)}>
                Права
              </button>
            )}
            <button
              type="button"
              className="cab-button cab-button--ghost"
              onClick={() => setUsers(users.map((u) => (u.id === row.id ? { ...u, active: !u.active } : u)))}
            >
              {row.active ? 'Вимкнути' : 'Увімкнути'}
            </button>
          </span>
        ),
    },
  ];

  return (
    <>
      {form && (
        <Panel title={form.id ? 'Права менеджера' : 'Новий менеджер'}>
          <form className="cab-form" onSubmit={save} noValidate>
            <label className="cab-field">
              Ім’я
              <input className="cab-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="cab-field">
              Пошта
              <input className="cab-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <fieldset className="cab-checks">
              <legend>Доступні розділи</legend>
              {GRANTABLE.map((key) => (
                <label key={key}>
                  <input type="checkbox" checked={form.permissions.includes(key)} onChange={() => toggle(key)} />
                  {labelOf(key)}
                </label>
              ))}
            </fieldset>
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
        title="Користувачі"
        subtitle="Демо: справжні акаунти тут ще не створюються"
        action={<button type="button" className="cab-button" onClick={() => open(newManager())}>Додати менеджера</button>}
      >
        <DataTable columns={columns} rows={users} />
      </Panel>
    </>
  );
}
