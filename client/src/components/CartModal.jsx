import { useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import '../styles/CartModal.scss';
import CategoryIcon from './CategoryIcon';

export default function CartModal({ isOpen, items, onClose, onChangeQuantity, onRemove, onCheckout }) {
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

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="cart-modal" onClick={onClose}>
      <div
        className="cart-modal__window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="cart-modal__close" type="button" onClick={onClose} aria-label="Закрити">
          <X size={18} />
        </button>
        <h2 className="cart-modal__title" id="cart-modal-title">
          Кошик
        </h2>

        {items.length === 0 ? (
          <p className="cart-modal__empty">Кошик порожній</p>
        ) : (
          <ul className="cart-modal__list">
            {items.map(({ product, quantity }) => (
              <li className="cart-modal__item" key={product.id}>
                <span className="cart-modal__icon">
                    <CategoryIcon category={product.category} size={28} />
                  </span>
                <div className="cart-modal__info">
                  <strong>{product.name}</strong>
                  <span>{(product.price * quantity).toLocaleString('uk-UA')} грн</span>
                </div>
                <div className="cart-modal__qty">
                  <button type="button" onClick={() => onChangeQuantity(product.id, quantity - 1)}>
                    −
                  </button>
                  <span>{quantity}</span>
                  <button type="button" onClick={() => onChangeQuantity(product.id, quantity + 1)}>
                    +
                  </button>
                </div>
                <button
                  className="cart-modal__remove"
                  type="button"
                  onClick={() => onRemove(product.id)}
                  aria-label="Видалити товар"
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
          <div className="cart-modal__total">
            Всього: <b>{total.toLocaleString('uk-UA')} грн</b>
          </div>
          {items.length > 0 && (
            <button className="cart-modal__checkout" type="button" onClick={onCheckout}>
              Оформити замовлення
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
