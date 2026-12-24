import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalog } from '../data/CatalogContext';
import { searchProducts } from '../data/searchProducts';
import CategoryIcon from './CategoryIcon';
import '../styles/SearchBox.scss';

const RESULTS_SHOWN = 6;
const resultsUrl = (text) => (text ? `/catalog?q=${encodeURIComponent(text)}` : '/catalog');

// Header search: matches appear under the field while typing, Enter opens the catalog
export default function SearchBox({ search, onSearchChange }) {
  const { products, loading } = useCatalog();
  const navigate = useNavigate();
  const { key } = useLocation();
  const [query, setQuery] = useState(search ?? '');
  const [open, setOpen] = useState(false);
  const text = query.trim();
  const results = searchProducts(products, text);

  // Follow the page when it changes the search itself (e.g. "reset filters")
  useEffect(() => setQuery(search ?? ''), [search]);
  // Any navigation closes the list
  useEffect(() => setOpen(false), [key]);

  const submit = (event) => {
    event.preventDefault();
    setOpen(false);
    navigate(resultsUrl(text));
  };

  return (
    <div
      className="search-box"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <form className="searchbar" role="search" onSubmit={submit}>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            onSearchChange?.(event.target.value);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Пошук серед 12 000+ товарів..."
          aria-label="Пошук товарів"
          autoComplete="off"
        />
        <button type="submit" className="searchbar__submit" aria-label="Знайти">
          <Search size={17} /> Знайти
        </button>
      </form>

      {open && text && !loading && (
        <div className="search-box__results">
          {results.length ? (
            <>
              <ul className="search-box__list">
                {results.slice(0, RESULTS_SHOWN).map((product) => (
                  // Safari does not focus links on click; keeping focus in the field
                  // stops the list from closing before the click lands
                  <li key={product.id} onMouseDown={(event) => event.preventDefault()}>
                    <Link className="search-box__item" to={`/product/${product.slug}`}>
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <CategoryIcon category={product.category} size={28} />
                      )}
                      <span className="search-box__name">{product.name}</span>
                      <b>{product.price.toLocaleString('uk-UA')} грн</b>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                className="search-box__all"
                to={resultsUrl(text)}
                onMouseDown={(event) => event.preventDefault()}
              >
                Усі результати ({results.length})
              </Link>
            </>
          ) : (
            <p className="search-box__empty">За запитом «{text}» нічого не знайдено</p>
          )}
        </div>
      )}
    </div>
  );
}
