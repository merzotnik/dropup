import { ArrowRight } from 'lucide-react';

export default function Categories({ categories, activeCategory, onSelect }) {
  return (
    <section className="section" id="categories">
      <div className="section-heading">
        <div>
          <h2>Популярні категорії</h2>
          <p>Обирай нішу — ми вже підготували товари, фото та описи</p>
        </div>
        <a href="#new">
          Усі категорії <ArrowRight size={14} />
        </a>
      </div>
      <div className="categories-grid">
        {categories.map((category) => (
          <button
            className={`category-tile ${activeCategory === category.name ? 'is-active' : ''}`}
            key={category.name}
            onClick={() => onSelect(category.name)}
          >
            <span>{category.icon}</span>
            <b>{category.name}</b>
            <small>{category.count}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
