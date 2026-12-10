import { Box, Truck, DollarSign, Download } from 'lucide-react';

const benefits = [
  { icon: Box, title: 'Власний склад', text: 'Реальний залишок, оновлення кожні 15 хв' },
  {
    icon: Truck,
    title: 'Відправка в день замовлення',
    text: 'НП, Укрпошта, Meest по всій Україні',
  },
  { icon: DollarSign, title: 'Без вкладень і мінімалок', text: 'Платите лише за продані товари' },
  { icon: Download, title: 'Вивантаження XML / YML', text: 'Готові фіди для Prom, Rozetka' },
];

export default function Benefits() {
  return (
    <section className="benefits">
      {benefits.map(({ icon: Icon, title, text }) => (
        <article className="benefit" key={title}>
          <span className="benefit__icon">
            <Icon size={21} />
          </span>
          <div>
            <b>{title}</b>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
