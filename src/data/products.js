// Тестові дані каталогу. Надалі їх можна отримувати через fetch() з backend API.
export const categories = [
  { name: 'Техніка для кухні', icon: '🍳', count: '1 240 товарів' },
  { name: 'Товари для дому', icon: '🏠', count: '2 850 товарів' },
  { name: 'Ліхтарі та павербанки', icon: '🔦', count: '540 товарів' },
  { name: 'Електроніка', icon: '🎧', count: '1 170 товарів' },
  { name: 'Дитячі товари', icon: '🧸', count: '890 товарів' },
  { name: 'Краса і здоров’я', icon: '💄', count: '760 товарів' },
  { name: 'Автотовари', icon: '🚗', count: '430 товарів' },
  { name: 'Туризм і відпочинок', icon: '⛺', count: '610 товарів' },
]

const baseProducts = [
  { id: 1, name: 'Кухонний тістоміс Zeppline ZP-110 1500 Вт, 5 л, 6 швидкостей', category: 'Техніка для кухні', price: 1174, oldPrice: 1599, margin: 425, stock: 48, icon: '🍳', tone: 'peach', tag: 'Новинка' },
  { id: 2, name: 'Безпровідний вертикальний пилосос Zeppline ZP-2001, 120 Вт', category: 'Товари для дому', price: 1374, oldPrice: 1899, margin: 525, stock: 23, icon: '🧹', tone: 'blue', tag: 'Новинка' },
  { id: 3, name: 'Електрочайник скляний з підсвіткою 1.8 л, 2200 Вт', category: 'Техніка для кухні', price: 379, oldPrice: 549, margin: 170, stock: 112, icon: '🫖', tone: 'mint' },
  { id: 4, name: 'Акумуляторний LED-ліхтар на сонячній батареї 30 Вт', category: 'Ліхтарі та павербанки', price: 236, oldPrice: 399, margin: 163, stock: 64, icon: '🔦', tone: 'lavender', tag: '-15%' },
  { id: 5, name: 'Повербанк 30000 mAh з LED-ліхтарем та швидкою зарядкою 22.5W', category: 'Ліхтарі та павербанки', price: 1366, oldPrice: 1799, margin: 433, stock: 17, icon: '🔋', tone: 'lime', preorder: true, tag: 'Хіт' },
  { id: 6, name: 'Мультиварка Zepline ZP-613 5 л, 12 програм', category: 'Техніка для кухні', price: 1174, oldPrice: 1590, margin: 416, stock: 36, icon: '🍲', tone: 'cream' },
  { id: 7, name: 'Інтерактивна іграшка «Танцюючий кактус» з записом голосу', category: 'Дитячі товари', price: 157, oldPrice: 299, margin: 142, stock: 210, icon: '🧸', tone: 'mint', tag: 'Хіт' },
  { id: 8, name: 'Набір інструментів для ремонту телефону 115 в 1', category: 'Електроніка', price: 177, oldPrice: 320, margin: 143, stock: 84, icon: '🛠️', tone: 'blue' },
  { id: 9, name: 'Кавоварка-турка електрична 300 мл, 480 Вт', category: 'Техніка для кухні', price: 614, oldPrice: 899, margin: 285, stock: 9, icon: '☕', tone: 'cream', preorder: true, tag: 'Закінчується' },
  { id: 10, name: 'Портативний випарювач для одягу 1500 Вт, 250 мл', category: 'Товари для дому', price: 822, oldPrice: 1190, margin: 368, stock: 44, icon: '🧴', tone: 'mint' },
  { id: 11, name: 'Настільна LED-лампа з бездротовою зарядкою, 3 режими', category: 'Електроніка', price: 388, oldPrice: 599, margin: 211, stock: 71, icon: '💡', tone: 'yellow', tag: '-10%' },
  { id: 12, name: 'Бездротові навушники TWS з шумозаглушенням, кейс-повербанк', category: 'Електроніка', price: 296, oldPrice: 549, margin: 253, stock: 130, icon: '🎧', tone: 'lavender' },
  { id: 13, name: 'Аерофритюрниця Zepline ZP-3420, 6 л, 1800 Вт', category: 'Техніка для кухні', price: 2055, oldPrice: 2799, margin: 744, stock: 27, icon: '🍟', tone: 'peach', tag: 'Хіт', hit: true },
  { id: 14, name: 'Міні-турбо вентилятор акумуляторний 5000 mAh, USB-C', category: 'Електроніка', price: 341, oldPrice: 599, margin: 258, stock: 58, icon: '🌀', tone: 'blue', hit: true },
  { id: 15, name: 'Масажер для шиї та плечей з підігрівом, 8 режимів', category: 'Краса і здоров’я', price: 536, oldPrice: 899, margin: 363, stock: 40, icon: '💆', tone: 'peach', hit: true },
  { id: 16, name: 'Блендер портативний 600 мл, USB, 6 ножів', category: 'Техніка для кухні', price: 246, oldPrice: 449, margin: 203, stock: 156, icon: '🥤', tone: 'mint', hit: true },
  { id: 17, name: 'Органайзер для валізи, набір 7 шт., водонепроникний', category: 'Туризм і відпочинок', price: 168, oldPrice: 329, margin: 161, stock: 88, icon: '🧳', tone: 'blue', hit: true },
  { id: 18, name: 'Автомобільний пилосос бездротовий 120 Вт', category: 'Автотовари', price: 516, oldPrice: 849, margin: 333, stock: 33, icon: '🚗', tone: 'lavender', tag: '-12%', hit: true },
]

export const products = baseProducts.map((p) => ({
  ...p,
  slug: p.slug ?? String(p.id),
  sku: p.sku ?? `DP-${String(p.id).padStart(4, '0')}`,
}))