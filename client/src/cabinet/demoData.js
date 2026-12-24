// Placeholder data for what has no backend yet. All names are invented.
export const ORDER_STATUSES = {
  new: 'Новий',
  accepted: 'Прийнятий',
  sent: 'Відправлений',
  done: 'Завершений',
  returned: 'Повернутий',
  cancelled: 'Скасований',
};

export const FINANCE_TABS = [
  { key: 'payment', label: 'Оплати' },
  { key: 'topup', label: 'Поповнення' },
  { key: 'earning', label: 'Зароблено' },
  { key: 'payout', label: 'Виплати' },
  { key: 'writeoff', label: 'Списано' },
  { key: 'refund', label: 'Повернення' },
];

export const users = [
  { id: 1, name: 'Тестовий Адміністратор', email: 'admin@example.com', role: 'admin', active: true },
  {
    id: 2, name: 'Демо Менеджер', email: 'manager@example.com', role: 'manager', active: true,
    permissions: ['orders', 'products', 'categories', 'banners'],
  },
  { id: 3, name: 'Демо Дропшипер', email: 'drop@example.com', role: 'dropshipper', active: true },
];
