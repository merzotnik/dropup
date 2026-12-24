import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { banners as slides } from '../data/banners';

const AUTOPLAY_MS = 6000;

function SlideLink({ item, className, onRegister }) {
  const content = (
    <>
      {item.label} {className.includes('cyan') && <ArrowRight size={16} />}
    </>
  );
  if (item.register) {
    return (
      <button type="button" className={className} onClick={onRegister}>
        {content}
      </button>
    );
  }
  return item.to ? (
    <Link className={className} to={item.to}>
      {content}
    </Link>
  ) : (
    <a className={className} href={item.href}>
      {content}
    </a>
  );
}

export default function Hero({ onRegister }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((index) => setActive((index + slides.length) % slides.length), []);

  // Autoplay: advance every few seconds unless the user hovers or focuses the carousel
  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(
      () => setActive((current) => (current + 1) % slides.length),
      AUTOPLAY_MS,
    );
    return () => clearInterval(timer);
  }, [paused, active]);

  return (
    <section
      className="hero-grid"
      aria-roledescription="carousel"
      aria-label="Банери"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-carousel">
        <div
          className="hero-carousel__track"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div
              className={`hero hero--${slide.tone}`}
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} з ${slides.length}`}
              aria-hidden={index !== active}
              inert={index !== active ? '' : undefined}
            >
              <div className="hero__copy">
                <div className="eyebrow">
                  <span /> {slide.eyebrow}
                </div>
                <h1>
                  {slide.title.before} <em>{slide.title.accent}</em> {slide.title.after}
                </h1>
                <p>{slide.text}</p>
                <div className="hero__buttons">
                  <SlideLink item={slide.primary} className="btn btn--cyan" onRegister={onRegister} />
                  {slide.secondary && (
                    <SlideLink item={slide.secondary} className="btn btn--glass" />
                  )}
                </div>
                {slide.stats && (
                  <div className="hero__stats">
                    {slide.stats.map((stat) => (
                      <div key={stat.label}>
                        <b>{stat.value}</b>
                        <span>{stat.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="hero-art__glow" />
                <div className="shipping-card">
                  <span className="shipping-card__top">
                    <slide.art.topIcon size={13} aria-hidden="true" /> {slide.art.top}
                  </span>
                  <div className="shipping-card__emoji">
                    <slide.art.icon size={56} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <b>{slide.art.name}</b>
                  <strong>{slide.art.price}</strong>
                  <small>{slide.art.note}</small>
                </div>
                <div className="profit-card">
                  <CheckCircle2 size={17} />
                  <span>
                    Ваш заробіток
                    <br />
                    <b>{slide.profit}</b>
                  </span>
                </div>
                <div className="hero-art__dots">•••</div>
              </div>
            </div>
          ))}
        </div>

        <button
          className="hero-carousel__arrow hero-carousel__arrow--prev"
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Попередній банер"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          className="hero-carousel__arrow hero-carousel__arrow--next"
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Наступний банер"
        >
          <ChevronRight size={20} />
        </button>

        <div className="hero-carousel__dots">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={`hero-carousel__dot ${index === active ? 'is-active' : ''}`}
              onClick={() => go(index)}
              aria-label={`Банер ${index + 1}`}
              aria-current={index === active}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
