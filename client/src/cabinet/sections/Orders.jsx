import { useState } from 'react';
import { canManageOrders } from '../access';
import { useCabinet } from '../CabinetContext';
import { ORDER_STATUSES } from '../demoData';
import { setOrderStatus } from '../../data/ordersApi';
import { formatDate, money, visibleTo } from '../helpers';
import { Chips, DataTable, Panel } from '../ui';

const STATUS_OPTIONS = [
  { key: 'all', label: 'Всі' },
  ...Object.entries(ORDER_STATUSES).map(([key, label]) => ({ key, label })),
];
const emptyFilters = { search: '', date: '', phone: '', ttn: '', customer: '' };
const includes = (value, query) => String(value).toLowerCase().includes(query.trim().toLowerCase());

export default function Orders({ viewer, user }) {
  const { records, loadRecords } = useCabinet();
  const [error, setError] = useState('');
  const [status, setStatus] = useState('all');
  const [filters, setFilters] = useState(emptyFilters);
  const editable = canManageOrders(viewer);

  const rows = visibleTo(viewer, records.orders).filter(
    (order) =>
      (status === 'all' || order.status === status) &&
      (!filters.date || order.date === filters.date) &&
      includes(order.phone, filters.phone) &&
      includes(order.ttn, filters.ttn) &&
      includes(order.customer, filters.customer) &&
      includes(`${order.id} ${order.customer} ${order.phone}`, filters.search),
  );

  const changeStatus = async (id, next) => {
    setError('');
    try {
      await setOrderStatus(id, next);
    } catch (err) {
      setError(err.message);
    }
    await loadRecords(user);
  };

  const input = (field, label, type = 'text') => (
    <input
      className="cab-input"
      type={type}
      placeholder={label}
      aria-label={label}
      value={filters[field]}
      onChange={(event) => setFilters({ ...filters, [field]: event.target.value })}
    />
  );

  const columns = [
    { key: 'id', label: '№', render: (row) => <span className="cab-nowrap">{row.id}</span> },
    { key: 'date', label: 'Дата', render: (row) => <span className="cab-nowrap">{formatDate(row.date)}</span> },
    { key: 'customer', label: 'ПІБ / телефон', render: (row) => `${row.customer}, ${row.phone}` },
    ...(editable ? [{ key: 'owner', label: 'Дропшипер' }] : []),
    {
      key: 'items',
      label: 'Товари',
      render: (row) => (
        <ul className="cab-order-items">
          {row.items.map((item) => (
            <li key={item.productId}>
              {item.name}
              <small>Артикул: {item.sku ?? '—'} · {item.quantity} шт</small>
            </li>
          ))}
          {row.comment && <li><small>Коментар: {row.comment}</small></li>}
        </ul>
      ),
    },
    {
      key: 'total',
      label: 'Сума / оплата',
      render: (row) => (
        <span className="cab-nowrap">
          {money(row.total)}
          <small className="cab-order-payment">{row.payment === 'cod' ? 'Накладений' : 'З балансу'}</small>
        </span>
      ),
    },
    { key: 'profit', label: 'Заробіток', render: (row) => money(row.profit) },
    { key: 'delivery', label: 'Доставка', render: (row) => `${row.delivery} ${row.ttn}` },
    {
      key: 'status',
      label: 'Статус',
      render: (row) =>
        editable ? (
          <select
            className="cab-input"
            value={row.status}
            disabled={row.status === 'cancelled'}
            aria-label={`Статус замовлення ${row.id}`}
            onChange={(event) => changeStatus(row.id, event.target.value)}
          >
            {Object.entries(ORDER_STATUSES).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        ) : (
          <span className={`cab-badge cab-badge--${row.status}`}>{ORDER_STATUSES[row.status]}</span>
        ),
    },
  ];

  return (
    <Panel>
      <Chips label="Статус" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
      <div className="cab-filters">
        {input('search', '№, ім’я або телефон')}
        {input('date', 'Дата', 'date')}
        {input('phone', 'Номер телефону')}
        {input('ttn', 'ТТН')}
        {input('customer', 'ПІБ')}
      </div>
      {error && <p className="cab-form__error" role="alert">{error}</p>}
      <DataTable columns={columns} rows={rows} sizes={[25, 50, 100]} />
    </Panel>
  );
}
