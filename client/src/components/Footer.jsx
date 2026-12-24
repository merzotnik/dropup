import { Send, Instagram, Facebook, Youtube } from 'lucide-react';
import logo from '../assets/logo.PNG';
import { MapPin } from 'lucide-react';

const columns = [
  [
    'Каталог',
    'Техніка для кухні',
    'Товари для дому',
    'Електроніка',
    'Ліхтарі та павербанки',
    'Дитячі товари',
    'Краса і здоров’я',
  ],
  [
    'Партнерам',
    'Як працювати з дропом',
    'Вивантаження XML / YML',
    'Умови співпраці',
    'Оптові клієнти',
    'Відгуки',
  ],
  [
    'Інформація',
    'Доставка і оплата',
    'Повернення та обмін',
    'Гарантія',
    'Політика конфіденційності',
    'Контакти',
  ],
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__main">
        <div className="footer__brand">
          <a className="brand" href="#">
            <img src={logo} className="brand__mark" alt="logo" />
          </a>
          <p>
            Дропшипінг та гурт від прямого постачальника. Доставка по всій Україні: Київ, Львів,
            Одеса, Дніпро та інші міста.
          </p>
          <div className="socials">
            <a href="#tg">
              <Send />
            </a>
            <a href="#vb">Vb</a>
            <a href="#ig">
              <Instagram />
            </a>
            <a href="#yt">
              <Youtube />
            </a>
          </div>
        </div>
        {columns.map(([title, ...links]) => (
          <div className="footer__column" key={title}>
            <h4>{title}</h4>
            {links.map((link) => (
              <a href="#top" key={link}>
                {link}
              </a>
            ))}
          </div>
        ))}
        <div className="footer__contacts">
          <h4>Контакти</h4>
          <b>+38 (0XX) XXX-XX-XX</b>
          <a href="mailto:info@dropup.com.ua">info@dropup.com.ua</a>
          <p>
            <MapPin size={14} aria-hidden="true" /> Одеса, Одеська область
            <br />
            Пн–Пт 09:00–18:00, Сб–Нд 09:00–16:00
          </p>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© 2026 DropUp. Усі права захищено.</span>
        <div>
          <b>VISA</b>
          <b>Mastercard</b>
          <b>Apple Pay</b>
          <b>Google Pay</b>
        </div>
      </div>
    </footer>
  );
}
