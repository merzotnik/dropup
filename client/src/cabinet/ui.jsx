import { useState } from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { paginate } from './helpers';

export function Panel({ title, subtitle, action, children }) {
  return (
    <section className="cab-panel">
      {(title || action) && (
        <div className="cab-panel__head">
          <div>
            {title && <h2 className="cab-panel__title">{title}</h2>}
            {subtitle && <p className="cab-panel__subtitle">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ icon: Icon, label, value, hint, tone = 'blue' }) {
  return (
    <article className={`cab-stat cab-stat--${tone}`}>
      <span className="cab-stat__label">{label}</span>
      {Icon && <Icon className="cab-stat__icon" size={28} aria-hidden="true" />}
      <b className="cab-stat__value">{value}</b>
      {hint && <span className="cab-stat__hint">{hint}</span>}
    </article>
  );
}

export function Chips({ options, value, onChange, label }) {
  return (
    <div className="cab-chips" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          className={`cab-chips__item ${value === option.key ? 'cab-chips__item--active' : ''}`}
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ text = 'Немає даних для відображення' }) {
  return (
    <div className="cab-empty">
      <Inbox size={36} aria-hidden="true" />
      <p>{text}</p>
    </div>
  );
}

export function usePagination(list, initialSize) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initialSize);
  return {
    ...paginate(list, page, size),
    size,
    setPage,
    setSize: (next) => {
      setSize(next);
      setPage(1);
    },
  };
}

export function Pager({ pager, sizes }) {
  return (
    <div className="cab-pager">
      <label className="cab-pager__size">
        На сторінці:
        <select
          className="cab-input"
          value={pager.size}
          onChange={(event) => pager.setSize(Number(event.target.value))}
        >
          {sizes.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </select>
      </label>
      <span>
        {pager.from}–{pager.to} з {pager.total}
      </span>
      <button
        type="button"
        className="cab-icon-button"
        aria-label="Попередня сторінка"
        disabled={pager.page === 1}
        onClick={() => pager.setPage(pager.page - 1)}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        className="cab-icon-button"
        aria-label="Наступна сторінка"
        disabled={pager.page === pager.pages}
        onClick={() => pager.setPage(pager.page + 1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

// A table on wide screens, a stack of cards on phones
export function DataTable({ columns, rows, sizes = [10, 25, 50] }) {
  const pager = usePagination(rows, sizes[0]);
  return (
    <>
      {pager.items.length ? (
        <div className="cab-table-wrap">
          <table className="cab-table">
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pager.items.map((row) => (
                <tr key={row.id ?? row.name}>
                  {columns.map((column) => (
                    <td key={column.key} data-label={column.label}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState />
      )}
      <Pager pager={pager} sizes={sizes} />
    </>
  );
}
