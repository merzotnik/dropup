// Turns the request body into a clean order. The client mirrors these rules in cabinet/checkout.js.
export class OrderError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_PRICE = 1_000_000;

const check = (condition, message = 'Перевірте заповнення полів') => {
  if (!condition) throw new OrderError(message);
};

const text = (value, max = 100) => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  check(trimmed.length <= max);
  return trimmed;
};

// Money travels through the server as whole kopecks
export const toKopecks = (value) => Math.round(value * 100);

function readPrice(value) {
  if (value === undefined || value === null || value === '') return null;
  check(typeof value === 'number' && value > 0 && value <= MAX_PRICE, 'Некоректна ціна продажу');
  check(Math.abs(value * 100 - toKopecks(value)) < 1e-6, 'У ціні може бути не більше двох знаків після коми');
  return toKopecks(value);
}

function readItems(items) {
  check(Array.isArray(items) && items.length >= 1 && items.length <= 50, 'У замовленні має бути від 1 до 50 товарів');
  const list = items.map((item) => {
    const { productId, quantity, salePrice } = item ?? {};
    check(Number.isInteger(productId) && productId > 0 && productId <= 2147483647);
    check(Number.isInteger(quantity) && quantity >= 1 && quantity <= 999, 'Кількість має бути від 1 до 999');
    return { productId, quantity, salePrice: readPrice(salePrice) };
  });
  check(new Set(list.map((item) => item.productId)).size === list.length, 'Товар повторюється');
  return list;
}

function readDelivery(delivery = {}) {
  const { type } = delivery ?? {};
  check(['branch', 'locker', 'address'].includes(type));
  const city = text(delivery.city);
  check(city, 'Оберіть місто');
  if (type !== 'address') {
    const branch = text(delivery.branch);
    check(branch, type === 'locker' ? 'Оберіть поштомат' : 'Оберіть відділення');
    return { type, city, branch };
  }
  const [street, house, flat] = [text(delivery.street), text(delivery.house, 20), text(delivery.flat, 20)];
  check(street && house, 'Вкажіть вулицю та будинок');
  return { type, city, street, house, flat };
}

export function readOrder(body) {
  const { requestKey, expectedCost, items, ttnBy, ttn, delivery, recipient, payment, comment } = body ?? {};
  check(typeof requestKey === 'string' && UUID.test(requestKey), 'Некоректний запит');
  check(ttnBy === 'shop' || ttnBy === 'own');
  const waybill = ttnBy === 'own' ? text(ttn, 40).replace(/\s/g, '') : '';
  check(ttnBy === 'shop' || /^\d{14}$/.test(waybill), 'ТТН Нової пошти складається з 14 цифр');
  const customer = text(recipient?.name);
  check(customer.split(/\s+/).length >= 2, 'Вкажіть прізвище та ім’я');
  const phone = text(recipient?.phone, 30);
  check(/^(\+?38)?0\d{9}$/.test(phone.replace(/[\s()-]/g, '')), 'Вкажіть номер у форматі +380XXXXXXXXX');
  check(payment === 'cod' || payment === 'balance');
  return {
    requestKey,
    expectedCost: toKopecks(Number(expectedCost)),
    items: readItems(items),
    ttn: waybill,
    delivery: readDelivery(delivery),
    customer,
    phone,
    payment,
    comment: text(comment, 500),
  };
}
