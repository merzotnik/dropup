import { ArrowRight, PackageCheck, Truck, CheckCircle2 } from 'lucide-react';

export default function Hero() {
  return (
    <section className="hero-grid">
      <div className="hero">
        <div className="hero__copy">
          <div className="eyebrow">
            <span /> Прямий постачальник · Одеса
          </div>
          <h1>
            Дропшипінг, що <em>піднімає ваші</em> продажі вгору
          </h1>
          <p>
            Тисячі товарів у наявності на власному складі, відправка в день замовлення та готові
            підвантаження для вашого магазину чи Prom.
          </p>
          <div className="hero__buttons">
            <a className="btn btn--cyan" href="#how">
              Стати дропшипером <ArrowRight size={16} />
            </a>
            <a className="btn btn--glass" href="#new">
              Переглянути каталог
            </a>
          </div>
          <div className="hero__stats">
            <div>
              <b>12 000+</b>
              <span>товарів у наявності</span>
            </div>
            <div>
              <b>3 500+</b>
              <span>активних партнерів</span>
            </div>
            <div>
              <b>98%</b>
              <span>відправок у той же день</span>
            </div>
          </div>
        </div>
        <div className="hero-art" aria-label="Ілюстрація відправлення товару">
          <div className="hero-art__glow" />
          <div className="shipping-card">
            <span className="shipping-card__top">📦 ТТН створено</span>
            <div className="shipping-card__emoji">🍟</div>
            <b>Аерофритюрниця 6 л, 1800 Вт</b>
            <strong>2 055 грн</strong>
            <small>Нова Пошта · сьогодні</small>
          </div>
          <div className="profit-card">
            <CheckCircle2 size={17} />
            <span>
              Ваш заробіток
              <br />
              <b>+744 грн</b>
            </span>
          </div>
          <div className="hero-art__dots">•••</div>
        </div>
      </div>
    </section>
  );
}
