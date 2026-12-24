import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import CategoryIcon from './CategoryIcon';

export default function Categories({ categories, activeCategory, onSelect }) {
  return (
    <section className="section" id="categories">
      <div className="section-heading">
        <div>
          <h2>Популярні категорії</h2>
          <p>Обирай нішу — ми вже підготували товари, фото та описи</p>
        </div>
        <Link to="/catalog">
          Усі категорії <ArrowRight size={14} />
        </Link>
      </div>
      <div className="categories-grid">
        {categories.map((category) => (
          <button
            className={`category-tile ${activeCategory === category.name ? 'is-active' : ''}`}
            key={category.name}
            onClick={() => onSelect(category.name)}
          >
            <span>
              <CategoryIcon category={category.name} size={28} />
            </span>
            <b>{category.name}</b>
            <small>{category.count}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
