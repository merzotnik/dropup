import { useState } from 'react';
import { CircleX, Clock, PackageCheck, Plus, Undo2 } from 'lucide-react';
import { useCabinet } from '../CabinetContext';
import { chartPoints, money, orderStats, productTotals, todayIso, visibleTo } from '../helpers';
import { Chips, EmptyState, Panel, StatCard } from '../ui';

const PERIODS = [
  { key: '1', label: 'Сьогодні' },
  { key: '3', label: '3 дні' },
  { key: '30', label: 'Місяць' },
  { key: 'all', label: 'Весь час' },
];
const UNITS = [
  { key: 'count', label: 'Кількість' },
  { key: 'sum', label: 'Суми' },
];
const SERIES = [
  { key: 'created', label: 'Створено', match: () => true },
  { key: 'done', label: 'Викуплено', match: (order) => order.status === 'done' },
  { key: 'cancelled', label: 'Відмови', match: (order) => order.status === 'cancelled' },
  { key: 'returned', label: 'Повернення', match: (order) => order.status === 'returned' },
];
const SERIES_OPTIONS = [{ key: 'all', label: 'Усі' }, ...SERIES];
const DAY_MS = 24 * 60 * 60 * 1000;
const toIso = (time) => new Date(time).toISOString().slice(0, 10);

// Every day of the period, oldest first
function periodDays(period, orders) {
  const today = Date.parse(todayIso());
  const oldest = Math.min(today, ...orders.map((order) => Date.parse(order.date)));
  const length = period === 'all' ? (today - oldest) / DAY_MS + 1 : Number(period);
  return Array.from({ length }, (_, i) => toIso(today - (length - 1 - i) * DAY_MS));
}

function ProductTotals({ rows }) {
  if (!rows.length) return <EmptyState text="Немає даних за вибраний період" />;
  return (
    <ol className="cab-totals">
      {rows.slice(0, 5).map((row) => (
        <li key={row.productId}>
          <span>{row.name}</span>
          <b>{row.quantity} шт</b>
        </li>
      ))}
    </ol>
  );
}

export default function Statistics({ viewer }) {
  const orders = visibleTo(viewer, useCabinet().records.orders);
  const [period, setPeriod] = useState('30');
  const [unit, setUnit] = useState('count');
  const [shown, setShown] = useState('all');

  const days = periodDays(period, orders);
  const inPeriod = orders.filter((order) => days.includes(order.date));
  const stats = orderStats(inPeriod);

  const lines = SERIES.map((series) => ({
    ...series,
    values: days.map((day) =>
      inPeriod
        .filter((order) => order.date === day && series.match(order))
        .reduce((total, order) => total + (unit === 'sum' ? order.total : 1), 0),
    ),
  }));
  // One shared scale, so the lines can be compared
  const max = Math.max(1, ...lines.flatMap((line) => line.values));
  const visible = lines.filter((line) => shown === 'all' || line.key === shown);

  const indicators = [
    { label: 'Викуп', rate: stats.doneRate, tone: 'cyan' },
    { label: 'Відмови', rate: stats.cancelledRate, tone: 'danger' },
    { label: 'Повернення', rate: stats.returnedRate, tone: 'warning' },
  ];

  return (
    <>
      <p className="cab-lead">Відстежуйте ефективність продажів, викупів, відмов та повернень</p>
      <div className="cab-toolbar">
        <Chips label="Період" options={PERIODS} value={period} onChange={setPeriod} />
        <Chips label="Одиниці графіка" options={UNITS} value={unit} onChange={setUnit} />
      </div>
      <div className="cab-stats">
        <StatCard icon={Plus} label="Створено" value={stats.created} />
        <StatCard icon={Clock} label="В роботі" value={stats.inWork} tone="cyan" />
        <StatCard icon={PackageCheck} label="Викуплено" value={stats.done} hint={`${stats.doneRate}%`} tone="cyan" />
        <StatCard icon={CircleX} label="Відмови" value={stats.cancelled} hint={`${stats.cancelledRate}%`} tone="danger" />
        <StatCard icon={Undo2} label="Повернення" value={stats.returned} hint={`${stats.returnedRate}%`} tone="warning" />
      </div>
      <div className="cab-columns">
        <Panel title="Динаміка замовлень" subtitle="Показники за вибраний період">
          <svg className="cab-chart" viewBox="-4 -4 608 208" preserveAspectRatio="none" role="img" aria-label="Графік замовлень">
            {visible.map((line) => {
              const scaled = line.values.map((value) => value / max);
              // A single day is drawn as a flat line
              const points = chartPoints(scaled.length === 1 ? [...scaled, ...scaled] : scaled, 600, 200);
              return <polyline key={line.key} className={`cab-chart__line cab-chart__line--${line.key}`} points={points} />;
            })}
          </svg>
          <div className="cab-chart__axis">
            <span>{days[0].slice(5).split('-').reverse().join('.')}</span>
            <span>Максимум: {unit === 'sum' ? money(max) : max}</span>
            <span>{days.at(-1).slice(5).split('-').reverse().join('.')}</span>
          </div>
          <Chips label="Лінії графіка" options={SERIES_OPTIONS} value={shown} onChange={setShown} />
        </Panel>
        <Panel title="Ключові показники" subtitle="Коротка оцінка продажів за вибраний період">
          {indicators.map((item) => (
            <label key={item.label} className={`cab-meter cab-meter--${item.tone}`}>
              <span>
                {item.label} <b>{item.rate}%</b>
              </span>
              <progress max="100" value={item.rate} />
            </label>
          ))}
          <div className="cab-pair">
            <StatCard label="Середній чек" value={money(stats.average)} />
            <StatCard label="Прибуток" value={money(stats.profit)} />
          </div>
        </Panel>
      </div>
      <Panel title="Топ товари" subtitle="Викуплені за вибраний період">
        <ProductTotals rows={productTotals(inPeriod, ['done'])} />
      </Panel>
      <Panel title="Проблемні товари" subtitle="Відмови та повернення за вибраний період">
        <ProductTotals rows={productTotals(inPeriod, ['cancelled', 'returned'])} />
      </Panel>
    </>
  );
}
