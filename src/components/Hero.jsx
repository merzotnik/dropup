import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

const AUTOPLAY_MS = 6000;

const slides = [
  {
    id: 'start',
    tone: 'blue',
    eyebrow: 'Прямий постачальник · Одеса',
    title: (
      <>
        Дропшипінг, що <em>піднімає ваші</em> продажі вгору
      </>
    ),
    text: 'Тисячі товарів у наявності на власному складі, відправка в день замовлення та готові підвантаження для вашого магазину чи Prom.',
    primary: { label: 'Стати дропшипером', href: '#how' },
    secondary: { label: 'Переглянути каталог', to: '/catalog' },
    stats: [
      { value: '12 000+', label: 'товарів у наявності' },
      { value: '3 500+', label: 'активних партнерів' },
      { value: '98%', label: 'відправок у той же день' },
    ],
    art: {
      top: '📦 ТТН створено',
      emoji: '🍟',
      name: 'Аерофритюрниця 6 л, 1800 Вт',
      price: '2 055 грн',
      note: 'Нова Пошта · сьогодні',
    },
    profit: '+744 грн',
  },
  {
    id: 'new',
    tone: 'cyan',
    eyebrow: 'Нові надходження',
    title: (
      <>
        Свіжі товари <em>щотижня</em> на складі
      </>
    ),
    text: 'Поповнюємо асортимент новинками — продавайте першими, поки конкуренти ще не помітили тренд.',
    primary: { label: 'Дивитись новинки', to: '/catalog' },
    art: {
      top: '🆕 Новинка',
      emoji: '🧹',
      name: 'Безпровідний пилосос ZP-2001',
      price: '1 374 грн',
      note: 'В наявності · 23 шт',
    },
    profit: '+525 грн',
  },
  {
    id: 'hits',
    tone: 'navy',
    eyebrow: 'Хіти продажів',
    title: (
      <>
        Товари, які <em>купують</em> найчастіше
      </>
    ),
    text: 'Добірка бестселерів від наших партнерів: перевірений попит і стабільна маржа.',
    primary: { label: 'До хітів продажів', href: '#hits' },
    secondary: { label: 'Усі категорії', to: '/catalog' },
    art: {
      top: '🔥 Хіт',
      emoji: '🔋',
      name: 'Повербанк 30000 mAh, 22.5W',
      price: '1 366 грн',
      note: 'Нова Пошта · сьогодні',
    },
    profit: '+433 грн',
  },
  {
    id: 'sale',
    tone: 'cyan',
    eyebrow: 'Вигідні пропозиції',
    title: (
      <>
        Знижені ціни — <em>більше</em> заробітку
      </>
    ),
    text: 'Акційні позиції з вищою маржею для вашого магазину. Кількість обмежена.',
    primary: { label: 'Перейти до акцій', to: '/catalog' },
    art: {
      top: '🏷️ -15%',
      emoji: '🔦',
      name: 'LED-ліхтар на сонячній батареї',
      price: '236 грн',
      note: 'Кількість обмежена',
    },
    profit: '+163 грн',
  },
];

function SlideLink({ item, className }) {
  const content = (
    <>
      {item.label} {className.includes('cyan') && <ArrowRight size={16} />}
    </>
  );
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

export default function Hero() {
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
                <h1>{slide.title}</h1>
                <p>{slide.text}</p>
                <div className="hero__buttons">
                  <SlideLink item={slide.primary} className="btn btn--cyan" />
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
                  <span className="shipping-card__top">{slide.art.top}</span>
                  <div className="shipping-card__emoji">{slide.art.emoji}</div>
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
