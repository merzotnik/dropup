export function paginate(list, page, size) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  const items = list.slice(start, start + size);
  return {
    items,
    page: current,
    pages,
    from: items.length ? start + 1 : 0,
    to: start + items.length,
    total: list.length,
  };
}

const IN_WORK = ['new', 'accepted', 'sent'];

export function orderStats(orders) {
  const count = (statuses) => orders.filter((order) => statuses.includes(order.status)).length;
  const done = orders.filter((order) => order.status === 'done');
  const sum = (field) => done.reduce((total, order) => total + order[field], 0);
  const rate = (value) => (orders.length ? Math.round((value / orders.length) * 100) : 0);
  const cancelled = count(['cancelled']);
  const returned = count(['returned']);

  return {
    created: orders.length,
    inWork: count(IN_WORK),
    done: done.length,
    cancelled,
    returned,
    doneRate: rate(done.length),
    cancelledRate: rate(cancelled),
    returnedRate: rate(returned),
    profit: sum('profit'),
    average: done.length ? Math.round(sum('total') / done.length) : 0,
  };
}

// Points for an SVG polyline; the scale never divides by zero
export function chartPoints(values, width, height) {
  if (!values.length) return '';
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values
    .map((value, i) => `${Math.round(i * step)},${Math.round(height - (value / max) * height)}`)
    .join(' ');
}

export const money = (value) => `${value.toLocaleString('uk-UA')} ₴`;

export const formatDate = (iso) => iso.split('-').reverse().join('.');

export function financeSummary(transactions, orders) {
  const sum = (list, field) => list.reduce((total, item) => total + item[field], 0);
  const byType = (type) => sum(transactions.filter((item) => item.type === type), 'amount');
  const paid = byType('payout');
  const writtenOff = byType('writeoff');
  return {
    balance: byType('earning') + byType('topup') - byType('payment') - paid - writtenOff,
    paid,
    writtenOff,
    inTransit: sum(orders.filter((order) => IN_WORK.includes(order.status)), 'profit'),
  };
}

// Demo records carry an owner: a dropshipper gets only theirs, staff get all
export function visibleTo(user, list, ownName) {
  if (!user) return [];
  return user.role === 'dropshipper' ? list.filter((item) => item.owner === ownName) : list;
}
