import { ArrowRight } from 'lucide-react';

const steps = [
  ['1', 'Реєстрація', 'Створюєш кабінет за 2 хвилини — без договорів і передоплат.'],
  ['2', 'Обираєш товари', 'Вивантажуєш фото, описи та ціни у свій магазин одним файлом.'],
  ['3', 'Отримуєш замовлення', 'Передаєш нам дані покупця — ми пакуємо та відправляємо посилку.'],
  [
    '4',
    'Заробляєш різницю',
    'Ваша націнка залишається на картку після отримання посилки клієнтом.',
  ],
];

export default function GettingStarted({ onRegister }) {
  return (
    <section className="getting-started" id="how">
      <div className="getting-started__top">
        <div>
          <h2>Як почати заробляти з DropUp</h2>
          <p>4 кроки — і ваші перші продажі уже сьогодні</p>
        </div>
        <button type="button" className="btn btn--cyan" onClick={onRegister}>
          Зареєструватися безкоштовно <ArrowRight size={15} />
        </button>
      </div>
      <div className="steps">
        {steps.map(([number, title, text]) => (
          <article className="step" key={number}>
            <span>{number}</span>
            <b>{title}</b>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
