import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import CabinetLayout from './CabinetLayout';
import { useCabinet } from './CabinetContext';
import { ROLE_LABELS, SECTIONS, can } from './access';
import Dashboard from './sections/Dashboard';
import Orders from './sections/Orders';
import Catalog from './sections/Catalog';
import Products from './sections/Products';
import Categories from './sections/Categories';
import Banners from './sections/Banners';
import Statistics from './sections/Statistics';
import Finance from './sections/Finance';
import Users from './sections/Users';
import Partners from './sections/Partners';
import './cabinet.scss';

const PAGES = {
  dashboard: Dashboard, orders: Orders, catalog: Catalog, products: Products,
  categories: Categories, banners: Banners, statistics: Statistics, finance: Finance,
  users: Users, partners: Partners,
};
const PREVIEW_KEY = 'dropup-preview-role';

export default function CabinetPage({ user, authChecked, ...props }) {
  const { pathname } = useLocation();
  const { users } = useCabinet();
  // Development only: look at the cabinet as another role without editing the database
  const [previewRole, setPreviewRole] = useState(() =>
    import.meta.env.DEV ? sessionStorage.getItem(PREVIEW_KEY) : null,
  );

  // Wait for the server's answer, otherwise a reload would throw a signed-in user out
  if (!authChecked) return <p className="cabinet-loading">Завантаження…</p>;
  if (!user) return <Navigate to="/" replace />;

  let viewer = previewRole ? { ...user, role: previewRole } : user;
  // The manager preview follows the rights set for the demo manager
  if (previewRole === 'manager') {
    const { permissions } = users.find((item) => item.role === 'manager');
    viewer = { ...viewer, permissions };
  }
  const key = pathname.split('/')[2] || 'dashboard';
  if (!can(viewer, key)) {
    return key === 'dashboard' ? <Navigate to="/" replace /> : <Navigate to="/cabinet" replace />;
  }

  const Page = PAGES[key];
  const changeRole = (event) => {
    sessionStorage.setItem(PREVIEW_KEY, event.target.value);
    setPreviewRole(event.target.value);
  };

  return (
    <CabinetLayout
      viewer={viewer}
      title={SECTIONS.find((section) => section.key === key).label}
      cartTotal={props.cartTotal}
      onCartOpen={props.onCartOpen}
      onAccountOpen={props.onAccountOpen}
      roleSwitcher={
        import.meta.env.DEV && (
          <label className="cabinet__preview">
            Перегляд ролі (розробка)
            <select className="cab-input" value={viewer.role} onChange={changeRole}>
              {Object.entries(ROLE_LABELS).map(([role, label]) => (
                <option key={role} value={role}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )
      }
    >
      <Page viewer={viewer} {...props} />
    </CabinetLayout>
  );
}
