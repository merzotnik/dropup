import { Send, Clock3, Star } from 'lucide-react';

export default function InfoBlocks() {
  return (
    <section className="info-grid" id="contacts">
      <article className="telegram-block">
        <div className="telegram-block__label">
          <Send size={13} /> Telegram-канал
        </div>
        <h3>Новинки та акції — першими</h3>
        <p>
          Щоденні поповнення складу, готові креативи для реклами та важливі зміни для успішних
          продажів.
        </p>
        <div>
          <a href="#telegram">Підписатися в Telegram</a>
          <a href="#viber">Viber-спільнота</a>
        </div>
      </article>
      <article className="hours-block">
        <h3>
          <Clock3 size={17} /> Графік роботи
        </h3>
        {[
          ['Понеділок – П’ятниця', '09:00 – 18:00'],
          ['Субота', '09:00 – 16:00'],
          ['Неділя', '09:00 – 16:00'],
          ['Склад', 'Одеса, Одеська обл.'],
        ].map(([day, time]) => (
          <div key={day}>
            <span>{day}</span>
            <b>{time}</b>
          </div>
        ))}
      </article>
    </section>
  );
}
