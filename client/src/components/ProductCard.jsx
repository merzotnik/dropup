// import { Heart, ShoppingCart } from 'lucide-react';

// export default function ProductCard({ product, favorite, onToggleFavorite, onAddToCart }) {
//   return (
//     <article className="product-card">
//       <div className={`product-card__visual visual--${product.tone}`}>
//         {product.tag && (
//           <span className={`product-tag ${product.tag.includes('%') ? 'product-tag--sale' : ''}`}>
//             {product.tag}
//           </span>
//         )}
//         <button
//           className={`favorite-button ${favorite ? 'is-favorite' : ''}`}
//           onClick={() => onToggleFavorite(product.id)}
//           aria-label="Додати в обране"
//         >
//           <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
//         </button>
//         <span className="product-emoji">{product.icon}</span>
//       </div>
//       <div className="product-card__body">
//         <div className={`stock ${product.preorder ? 'stock--preorder' : ''}`}>
//           <i />
//           {product.preorder ? 'Закінчується' : 'В наявності'} · {product.stock} шт
//         </div>
//         <h3>{product.name}</h3>
//         <small className="sku">Арт. DP-{String(product.id).padStart(4, '0')}</small>
//         <div className="product-prices">
//           <div>
//             <small>Дроп ціна</small>
//             <b>
//               {product.price.toLocaleString('uk-UA')} <small>грн</small>
//             </b>
//           </div>
//           {/* <del>{product.oldPrice.toLocaleString('uk-UA')} грн</del> */}
//         </div>
//         {/* <div className="profit">
//           <span>Ваш заробіток</span>
//           <b>+{product.margin} грн</b>
//           <button onClick={onAddToCart} aria-label="Додати до кошика">
//             <ShoppingCart size={17} />
//           </button>
//         </div> */}
//       </div>
//     </article>
//   );
// }

import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import '../styles/product-photo.scss';
import CategoryIcon from './CategoryIcon';

export default function ProductCard({ product, favorite, onToggleFavorite }) {
  const productUrl = `/product/${product.slug ?? product.id}`;

  // "In stock · 12 pcs"; the count is omitted when it is unknown
  const stockText =
    product.stockLabel ??
    (product.stock === 0
      ? 'Немає в наявності'
      : `${product.preorder ? 'Закінчується' : 'В наявності'}${
          product.stock != null ? ` · ${product.stock} шт` : ''
        }`);

  return (
    <article className="product-card">
      <div className={`product-card__visual visual--${product.tone}`}>
        {product.tag && (
          <span className={`product-tag ${product.tag.includes('%') ? 'product-tag--sale' : ''}`}>
            {product.tag}
          </span>
        )}

        {/* Кнопка ПОЗА Link, щоб клік по серденку не відкривав сторінку товару */}
        <button
          className={`favorite-button ${favorite ? 'is-favorite' : ''}`}
          onClick={() => onToggleFavorite(product.id)}
          aria-label="Додати в обране"
        >
          <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
        </button>

        <Link to={productUrl} className="product-card__link" aria-label={product.name}>
          {/* Real photo if there is one, otherwise the category emoji */}
          {product.image ? (
            <img
              className="product-card__photo"
              src={product.image}
              alt={product.name}
              loading="lazy"
            />
          ) : (
            <span className="product-emoji">
              <CategoryIcon category={product.category} size={64} />
            </span>
          )}
        </Link>
      </div>

      <div className="product-card__body">
        <div className={`stock ${product.preorder ? 'stock--preorder' : ''}`}>
          <i />
          {stockText}
        </div>

        <Link to={productUrl} className="product-card__title">
          <h3>{product.name}</h3>
        </Link>

        <small className="sku">
          Арт. {product.sku ?? `DP-${String(product.id).padStart(4, '0')}`}
        </small>
        <div className="product-prices">
          <div>
            <small>Дроп ціна</small>
            <b>
              {product.price.toLocaleString('uk-UA')} <small>грн</small>
            </b>
          </div>
        </div>
      </div>
    </article>
  );
}
