// Order form rules, for instant feedback. The server repeats them in server/orders/read.js.
export const emptyCheckout = {
  ttnBy: 'shop', ttn: '', delivery: 'branch', city: '', branch: '', street: '', house: '',
  flat: '', customer: '', phone: '', payment: 'cod', comment: '', prices: {},
};

export function checkoutTotals(items, prices, payment) {
  const sum = (priceOf) => items.reduce((total, { product, quantity }) => total + priceOf(product) * quantity, 0);
  const cost = sum((product) => product.price);
  const priced = items.every(({ product }) => Number(prices[product.id]) > 0);
  const clientTotal = sum((product) => Number(prices[product.id]) || 0);
  return {
    cost,
    clientTotal,
    cashOnDelivery: payment === 'cod' ? clientTotal : 0,
    earning: priced ? clientTotal - cost : 0,
  };
}

export function validateCheckout(form, items, balance) {
  const errors = {};
  const filled = (field) => form[field].trim().length > 0;

  if (form.ttnBy === 'own' && !/^\d{14}$/.test(form.ttn.replace(/\s/g, ''))) {
    errors.ttn = 'ТТН Нової пошти складається з 14 цифр';
  }
  if (!filled('city')) errors.city = 'Оберіть місто';
  if (form.delivery === 'address') {
    if (!filled('street')) errors.street = 'Вкажіть вулицю';
    if (!filled('house')) errors.house = 'Вкажіть будинок';
  } else if (!filled('branch')) {
    errors.branch = form.delivery === 'locker' ? 'Оберіть поштомат' : 'Оберіть відділення';
  }
  if (form.customer.trim().split(/\s+/).length < 2) errors.customer = 'Вкажіть прізвище та ім’я';
  if (!/^(\+?38)?0\d{9}$/.test(form.phone.replace(/[\s()-]/g, ''))) {
    errors.phone = 'Вкажіть номер у форматі +380XXXXXXXXX';
  }
  if (form.payment === 'cod') {
    const low = items.some(({ product }) => !(Number(form.prices[product.id]) >= product.price));
    if (low) errors.prices = 'Вкажіть вашу ціну не нижчу за ціну дропу';
  } else if (balance < checkoutTotals(items, form.prices, form.payment).cost) {
    errors.payment = 'На балансі недостатньо коштів';
  }
  return errors;
}

// What the server needs: it takes drop prices from its own catalog
export function orderPayload(form, items) {
  const { ttnBy, ttn, payment, comment, prices } = form;
  return {
    expectedCost: checkoutTotals(items, prices, payment).cost,
    items: items.map(({ product, quantity }) => ({
      productId: product.id,
      quantity,
      salePrice: prices[product.id] ? Number(prices[product.id]) : null,
    })),
    ttnBy,
    ttn,
    delivery: {
      type: form.delivery, city: form.city, branch: form.branch,
      street: form.street, house: form.house, flat: form.flat,
    },
    recipient: { name: form.customer, phone: form.phone },
    payment,
    comment,
  };
}

// UUID v4. crypto.randomUUID is missing over plain HTTP, e.g. a phone on the local network
export function newRequestKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}
