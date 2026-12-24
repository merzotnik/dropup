import { useState } from 'react';
import { Banknote, CircleMinus, Truck, Wallet } from 'lucide-react';
import { useCabinet } from '../CabinetContext';
import { FINANCE_TABS } from '../demoData';
import { financeSummary, formatDate, money, visibleTo } from '../helpers';
import { Chips, DataTable, Panel, StatCard } from '../ui';

const TABS = [...FINANCE_TABS, { key: 'history', label: 'Історія балансу' }];
const typeLabel = (type) => FINANCE_TABS.find((tab) => tab.key === type).label;

export default function Finance({ viewer }) {
  const { records } = useCabinet();
  const transactions = visibleTo(viewer, records.transactions).map((item) => ({
    ...item,
    note: item.orderId ? `Замовлення №${item.orderId}` : 'Поповнення балансу',
    status: item.type === 'payment' ? 'Списано' : 'Зараховано',
  }));
  const orders = visibleTo(viewer, records.orders);
  const own = viewer.role === 'dropshipper';
  const [tab, setTab] = useState('history');
  const [search, setSearch] = useState('');
  const summary = financeSummary(transactions, orders);

  const rows = transactions.filter(
    (item) =>
      (tab === 'history' || item.type === tab) &&
      item.note.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const columns = [
    { key: 'date', label: 'Дата', render: (row) => formatDate(row.date) },
    { key: 'type', label: 'Тип', render: (row) => typeLabel(row.type) },
    { key: 'amount', label: 'Сума', render: (row) => money(row.amount) },
    ...(own ? [] : [{ key: 'owner', label: 'Дропшипер' }]),
    { key: 'status', label: 'Статус' },
    { key: 'note', label: 'Опис' },
  ];

  return (
    <>
      <div className="cab-stats">
        <StatCard icon={Wallet} label={own ? 'Мій баланс' : 'Баланс дропшиперів'} value={money(summary.balance)} hint="Поточний баланс" />
        <StatCard icon={Banknote} label="Виплачено" value={money(summary.paid)} hint="Всього виплачено" tone="cyan" />
        <StatCard icon={CircleMinus} label="Списано" value={money(summary.writtenOff)} hint="Всього списано" tone="danger" />
        <StatCard icon={Truck} label="В дорозі" value={money(summary.inTransit)} hint="В обробці" tone="warning" />
      </div>
      <Chips label="Розділ фінансів" options={TABS} value={tab} onChange={setTab} />
      <Panel>
        <div className="cab-filters">
          <input
            className="cab-input"
            placeholder="Пошук"
            aria-label="Пошук операцій"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <DataTable columns={columns} rows={rows} />
      </Panel>
    </>
  );
}
