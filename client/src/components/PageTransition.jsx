import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Elements that fade in when they scroll into view
const REVEAL_SELECTOR = [
  '.section-heading',
  '.benefit',
  '.category-tile',
  '.product-card',
  '.info-grid > article',
  '.manager-card',
  '.schedule-card',
  '.promo-mini',
  '.telegram-block',
  '.review-block',
  '.footer__main',
  '.catalog-sidebar',
  '.catalog-page__content > h1',
  '.product-gallery',
  '.product-buy-card',
  '.product-information__content',
  '.product-mini-card',
  '.product-related > h2',
  '.product-related-card',
].join(',');

const MAX_STEP = 5; // stagger siblings up to 5 * 70ms

function useScrollReveal(pathname) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    // Tracked per effect run: StrictMode runs effects twice, so DOM flags can't be trusted
    const observed = new WeakSet();

    const register = (root) => {
      root.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
        if (observed.has(element)) return;
        observed.add(element);
        const siblings = [...element.parentElement.children].filter((child) =>
          child.matches(REVEAL_SELECTOR),
        );
        element.dataset.revealStep = String(Math.min(siblings.indexOf(element), MAX_STEP));
        // Already revealed in a previous run: leave it visible
        if (element.classList.contains('is-visible')) return;
        element.classList.add('reveal');
        observer.observe(element);
      });
    };

    register(document);
    // Pick up elements added later, e.g. by "show more" or a filter change
    const mutations = new MutationObserver(() => register(document));
    mutations.observe(document.getElementById('root'), { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);
}

export default function PageTransition({ children }) {
  const { pathname } = useLocation();

  // Every new page starts from the top (instant, ignoring the smooth-scroll setting)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  useScrollReveal(pathname);

  // Cabinet tabs share one key, so the sidebar is not rebuilt on every click
  return (
    <div className="page-transition" key={pathname.startsWith('/cabinet') ? '/cabinet' : pathname}>
      {children}
    </div>
  );
}
