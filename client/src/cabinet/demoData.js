// Placeholder data until the backend for orders, finance and users exists. All names are invented.
export const ORDER_STATUSES = {
  new: 'Новий',
  accepted: 'Прийнятий',
  sent: 'Відправлений',
  done: 'Завершений',
  returned: 'Повернутий',
  cancelled: 'Скасований',
};

// The dropshipper cabinet shows the records of OWN, staff see every owner
export const OWN = 'Демо Дропшипер';
const OTHER = 'Інший дропшипер';

const order = (id, date, customer, phone, total, profit, city, ttn, status, owner) => ({
  id, date, customer, phone, total, profit, delivery: `Нова Пошта, ${city}`, ttn, status, owner,
});

export const orders = [
  order(1001, '2026-12-03', 'Олена Приклад', '+380000000001', 2055, 744, 'Київ', '20400000000001', 'done', OWN),
  order(1002, '2026-12-06', 'Ігор Зразок', '+380000000002', 1374, 525, 'Львів', '20400000000002', 'done', OWN),
  order(1003, '2026-12-09', 'Марія Тестова', '+380000000003', 236, 163, 'Одеса', '20400000000003', 'returned', OTHER),
  order(1004, '2026-12-12', 'Петро Демо', '+380000000004', 1366, 433, 'Дніпро', '20400000000004', 'done', OWN),
  order(1005, '2026-12-15', 'Ніна Приклад', '+380000000005', 980, 240, 'Харків', '20400000000005', 'sent', OTHER),
  order(1006, '2026-12-18', 'Андрій Зразок', '+380000000006', 1520, 380, 'Вінниця', '', 'accepted', OWN),
  order(1007, '2026-12-20', 'Юлія Тестова', '+380000000007', 640, 150, 'Полтава', '', 'new', OWN),
  order(1008, '2026-12-21', 'Сергій Демо', '+380000000008', 410, 120, 'Суми', '', 'cancelled', OTHER),
];

export const FINANCE_TABS = [
  { key: 'payment', label: 'Оплати' },
  { key: 'topup', label: 'Поповнення' },
  { key: 'earning', label: 'Зароблено' },
  { key: 'payout', label: 'Виплати' },
  { key: 'writeoff', label: 'Списано' },
];

export const transactions = [
  { id: 1, type: 'earning', date: '2026-12-04', amount: 744, note: 'Замовлення №1001', status: 'Зараховано', owner: OWN },
  { id: 2, type: 'earning', date: '2026-12-07', amount: 525, note: 'Замовлення №1002', status: 'Зараховано', owner: OWN },
  { id: 3, type: 'writeoff', date: '2026-12-10', amount: 90, note: 'Повернення №1003', status: 'Списано', owner: OTHER },
  { id: 4, type: 'payout', date: '2026-12-11', amount: 1000, note: 'Виплата на картку', status: 'Виконано', owner: OWN },
  { id: 5, type: 'earning', date: '2026-12-13', amount: 433, note: 'Замовлення №1004', status: 'Зараховано', owner: OWN },
  { id: 6, type: 'writeoff', date: '2026-12-16', amount: 40, note: 'Доставка повернення', status: 'Списано', owner: OWN },
  { id: 7, type: 'earning', date: '2026-12-17', amount: 300, note: 'Замовлення №1005', status: 'Зараховано', owner: OTHER },
];

export const users = [
  { id: 1, name: 'Тестовий Адміністратор', email: 'admin@example.com', role: 'admin', active: true },
  {
    id: 2, name: 'Демо Менеджер', email: 'manager@example.com', role: 'manager', active: true,
    permissions: ['orders', 'products', 'categories', 'banners'],
  },
  { id: 3, name: 'Демо Дропшипер', email: 'drop@example.com', role: 'dropshipper', active: true },
];
