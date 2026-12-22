// Single source of truth for who may see what in the cabinet.
// Interface-only for now: the server must repeat these checks when the data moves there.
export const SECTIONS = [
  { key: 'dashboard', label: 'Головна', path: '/cabinet' },
  { key: 'orders', label: 'Замовлення', path: '/cabinet/orders' },
  { key: 'catalog', label: 'Каталог', path: '/cabinet/catalog' },
  { key: 'products', label: 'Товари', path: '/cabinet/products' },
  { key: 'categories', label: 'Категорії', path: '/cabinet/categories' },
  { key: 'banners', label: 'Банери', path: '/cabinet/banners' },
  { key: 'statistics', label: 'Статистика', path: '/cabinet/statistics' },
  { key: 'finance', label: 'Фінанси', path: '/cabinet/finance' },
  { key: 'users', label: 'Користувачі', path: '/cabinet/users' },
  { key: 'partners', label: 'Партнери', path: '/cabinet/partners' },
];

export const ROLE_LABELS = { dropshipper: 'Дропшипер', manager: 'Менеджер', admin: 'Адміністратор' };

export const ROLE_PERMISSIONS = {
  dropshipper: ['dashboard', 'orders', 'catalog', 'statistics', 'finance', 'partners'],
  manager: ['dashboard', 'orders', 'products', 'categories', 'banners'],
  admin: SECTIONS.map((section) => section.key),
};

// Rights the admin can switch on or off for a particular manager
export const GRANTABLE = ['orders', 'products', 'categories', 'banners', 'statistics', 'finance'];

function permissionsOf(user) {
  if (user?.role === 'manager' && user.permissions) {
    return ['dashboard', ...user.permissions.filter((key) => GRANTABLE.includes(key))];
  }
  return ROLE_PERMISSIONS[user?.role] ?? [];
}

export const can = (user, key) => permissionsOf(user).includes(key);

export const sectionsFor = (user) => SECTIONS.filter((section) => can(user, section.key));

// Staff see all orders and may change their status
export const canManageOrders = (user) => ['manager', 'admin'].includes(user?.role);
