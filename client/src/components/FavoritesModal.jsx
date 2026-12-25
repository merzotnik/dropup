import { isInStock } from '../data/availability';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2 } from 'lucide-react';
import '../styles/CartModal.scss';
import CategoryIcon from './CategoryIcon';

export default function FavoritesModal({ isOpen, items, onClose, onRemove, onAddToCart }) {
  // Close on Escape and lock page scroll while the modal is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="cart-modal" onClick={onClose}>
      <div
        className="cart-modal__window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="favorites-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="cart-modal__close" type="button" onClick={onClose} aria-label="Закрити">
          <X size={18} />
        </button>
        <h2 className="cart-modal__title" id="favorites-modal-title">
          Обране
        </h2>

        {items.length === 0 ? (
          <p className="cart-modal__empty">Ви ще не додали жодного товару в обране</p>
        ) : (
          <ul className="cart-modal__list">
            {items.map((product) => (
              <li className="cart-modal__item cart-modal__item--favorite" key={product.id}>
                <span className="cart-modal__icon">
                    <CategoryIcon category={product.category} size={28} />
                  </span>
                <div className="cart-modal__info">
                  <Link to={`/product/${product.slug ?? product.id}`} onClick={onClose}>
                    <strong>{product.name}</strong>
                  </Link>
                  <span>{product.price.toLocaleString('uk-UA')} грн</span>
                </div>
                <button
                  className="cart-modal__add"
                  type="button"
                  onClick={() => onAddToCart(product, 1)}
                  disabled={!isInStock(product)}
                >
                  {isInStock(product) ? 'До замовлення' : 'Немає'}
                </button>
                <button
                  className="cart-modal__remove"
                  type="button"
                  onClick={() => onRemove(product.id)}
                  aria-label="Видалити з обраного"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="cart-modal__footer">
          <button className="cart-modal__back" type="button" onClick={onClose}>
            Повернутись до покупок
          </button>
        </div>
      </div>
    </div>
  );
}
