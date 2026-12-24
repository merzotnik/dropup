import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, LayoutGrid, Menu, X } from 'lucide-react';
import { useCatalog } from '../data/CatalogContext';
import CategoryIcon from './CategoryIcon';
import '../styles/MobileMenu.scss';

// Burger button with a categories drawer for phones and tablets
export default function MobileMenu() {
  const { categories } = useCatalog();
  const { key } = useLocation();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Any navigation closes the drawer
  useEffect(close, [key]);

  // Close on Escape and keep the page still while the drawer is open
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => event.key === 'Escape' && close();
    // Rotating a tablet may bring the desktop header back
    const wide = window.matchMedia('(min-width: 1025px)');
    const handleWide = () => wide.matches && close();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    wide.addEventListener('change', handleWide);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
      wide.removeEventListener('change', handleWide);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="mobile-menu"
        aria-label="Відкрити категорії"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu />
      </button>

      {open &&
        createPortal(
          <div className="drawer">
            <button type="button" className="drawer__backdrop" aria-label="Закрити меню" onClick={close} />
            <div className="drawer__panel" role="dialog" aria-modal="true" aria-label="Категорії">
              <div className="drawer__head">
                <b>Категорії</b>
                <button type="button" className="drawer__close" aria-label="Закрити меню" onClick={close}>
                  <X size={20} />
                </button>
              </div>
              <nav>
                <ul className="drawer__list">
                  <li>
                    <Link className="drawer__link" to="/catalog" onClick={close}>
                      <span className="drawer__icon">
                        <LayoutGrid size={18} aria-hidden="true" />
                      </span>
                      Усі товари
                      <ChevronRight className="drawer__arrow" size={16} aria-hidden="true" />
                    </Link>
                  </li>
                  {categories.map((category) => (
                    <li key={category.name}>
                      <Link
                        className="drawer__link"
                        to={`/catalog?category=${encodeURIComponent(category.name)}`}
                        onClick={close}
                      >
                        <span className="drawer__icon">
                          <CategoryIcon category={category.name} />
                        </span>
                        {category.name}
                        <ChevronRight className="drawer__arrow" size={16} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
