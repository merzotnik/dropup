import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Check,
  CircleCheck,
  FileText,
  House,
  Info,
  Package,
  Pencil,
  ShieldCheck,
  Store,
  Truck,
  Wallet,
} from 'lucide-react';
import CategoryIcon from '../../components/CategoryIcon';
import { useCabinet } from '../CabinetContext';
import {
  checkoutTotals,
  emptyCheckout,
  newRequestKey,
  orderPayload,
  validateCheckout,
} from '../checkout';
import { createOrder } from '../../data/ordersApi';
import { BRANCHES, CITIES, LOCKERS } from '../deliveryData';
import { financeSummary, money } from '../helpers';
import { Panel } from '../ui';
import './Checkout.scss';

const TTN_OPTIONS = [
  {
    key: 'shop',
    title: 'ТТН створює DropUp',
    text: 'Ми створимо ТТН та відправимо замовлення вашому клієнту.',
    icon: ShieldCheck,
    badge: 'Рекомендовано',
  },
  {
    key: 'own',
    title: 'Я вкажу свою ТТН',
    text: 'Ви самостійно вказуєте свою ТТН. Замовлення фіксується в системі.',
    icon: FileText,
  },
];
const DELIVERY_OPTIONS = [
  { key: 'branch', title: 'Відділення', icon: Store },
  { key: 'locker', title: 'Поштомат', icon: Package },
  { key: 'address', title: 'Адресна доставка', icon: House },
];
const PAYMENT_OPTIONS = [
  {
    key: 'cod',
    title: 'Накладений платіж',
    text: 'Отримувач сплачує при отриманні замовлення. Кошти зараховуються на ваш баланс.',
    icon: Banknote,
  },
  {
    key: 'balance',
    title: 'Платіж з балансу',
    text: 'Сума замовлення буде списана з вашого балансу.',
    icon: Wallet,
  },
];

function Options({ name, options, value, onChange }) {
  return (
    <div className="checkout__options">
      {options.map(({ key, title, text, badge, icon: Icon }) => (
        <label
          key={key}
          className={`checkout__option ${value === key ? 'checkout__option--active' : ''}`}
        >
          <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
          <Icon size={22} aria-hidden="true" />
          <span>
            <b>
              {title}
              {badge && <em>{badge}</em>}
            </b>
            {text && <small>{text}</small>}
          </span>
          <i aria-hidden="true">{value === key && <Check size={13} />}</i>
        </label>
      ))}
    </div>
  );
}

function Step({ number, title, note, children }) {
  return (
    <section className="checkout__step">
      <h2 className="checkout__heading">
        <span>{number}</span>
        {title}
        {note && <small>{note}</small>}
      </h2>
      {children}
    </section>
  );
}

export default function Checkout({ viewer, user, cartItems, onCartOpen, onClearCart }) {
  const { records, loadRecords } = useCabinet();
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState('');
  const attempt = useRef(null);
  const [form, setForm] = useState(emptyCheckout);
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(null);

  // Always the user's own money, also for an admin
  const balance = financeSummary(
    records.transactions.filter((item) => item.ownerId === viewer.id),
    [],
  ).balance;
  const totals = checkoutTotals(cartItems, form.prices, form.payment);

  const set = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const setPrice = (id, value) => {
    setForm((current) => ({ ...current, prices: { ...current.prices, [id]: value } }));
    setErrors((current) => ({ ...current, prices: undefined }));
  };
  // A new delivery type has its own list, so the chosen point is cleared
  const setDelivery = (delivery) => {
    setForm((current) => ({ ...current, delivery, branch: '' }));
    setErrors({});
  };

  const place = async (keepCart) => {
    const found = validateCheckout(form, cartItems, balance);
    setErrors(found);
    setCreated(null);
    setFailure('');
    if (Object.keys(found).length) return;

    // Retrying the same order reuses the key, so the server never creates it twice
    const body = orderPayload(form, cartItems);
    const fingerprint = JSON.stringify(body);
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { fingerprint, key: newRequestKey() };

    setPending(true);
    try {
      const { id } = await createOrder({ ...body, requestKey: attempt.current.key });
      attempt.current = null;
      setCreated(id);
      if (!keepCart) onClearCart();
      else setForm((current) => ({ ...emptyCheckout, prices: current.prices }));
      await loadRecords(user);
    } catch (err) {
      setFailure(err.message);
    } finally {
      setPending(false);
    }
  };

  const success = created && (
    <p className="checkout__success" role="status">
      <CircleCheck size={20} aria-hidden="true" />
      Замовлення №{created} створено. <Link to="/cabinet/orders">Переглянути замовлення</Link>
    </p>
  );

  if (!cartItems.length) {
    return (
      <Panel>
        {success}
        <div className="cab-empty">
          <p>Кошик порожній. Додайте товари, щоб оформити замовлення.</p>
          <Link className="cab-button checkout__to-catalog" to="/cabinet/catalog">
            До каталогу
          </Link>
        </div>
      </Panel>
    );
  }

  const error = (field) =>
    errors[field] && (
      <span className="checkout__error" role="alert">
        {errors[field]}
      </span>
    );
  const input = (field, label, props = {}) => (
    <label className="cab-field">
      {label}
      <input
        className="cab-input"
        value={form[field]}
        onChange={(event) => set(field)(event.target.value)}
        aria-invalid={!!errors[field]}
        {...props}
      />
      {error(field)}
    </label>
  );
  const select = (field, label, options) => (
    <label className="cab-field">
      {label}
      <select
        className="cab-input"
        value={form[field]}
        onChange={(event) => set(field)(event.target.value)}
        aria-invalid={!!errors[field]}
      >
        <option value="">Оберіть</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      {error(field)}
    </label>
  );

  return (
    <div className="checkout">
      <Link className="checkout__back" to="/cabinet/catalog">
        <ArrowLeft size={16} aria-hidden="true" /> Назад
      </Link>
      {success}
      <form
        className="checkout__form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          place(false);
        }}
      >
        <Panel>
          <Step number={1} title="Тип замовлення">
            <div className="checkout__option checkout__option--active">
              <Truck size={22} aria-hidden="true" />
              <span>
                <b>Замовлення на клієнта по дропшипінгу</b>
                <small>Товар їде вашому клієнту</small>
              </span>
              <i aria-hidden="true">
                <Check size={13} />
              </i>
            </div>
            <p className="checkout__label">Хто створює ТТН?</p>
            <Options
              name="ttnBy"
              options={TTN_OPTIONS}
              value={form.ttnBy}
              onChange={set('ttnBy')}
            />
            {form.ttnBy === 'own' && input('ttn', 'Номер ТТН', { inputMode: 'numeric' })}
          </Step>

          <Step number={2} title="Спосіб доставки">
            <div className="checkout__option checkout__option--active">
              <Truck size={22} aria-hidden="true" />
              <span>
                <b>Нова пошта</b>
              </span>
              <i aria-hidden="true">
                <Check size={13} />
              </i>
            </div>
            <p className="checkout__label">Тип доставки</p>
            <Options
              name="delivery"
              options={DELIVERY_OPTIONS}
              value={form.delivery}
              onChange={setDelivery}
            />
            <div className="checkout__fields">
              {select('city', 'Місто', CITIES)}
              {form.delivery === 'branch' && select('branch', 'Відділення', BRANCHES)}
              {form.delivery === 'locker' && select('branch', 'Поштомат', LOCKERS)}
              {form.delivery === 'address' && (
                <>
                  {input('street', 'Вулиця')}
                  {input('house', 'Будинок')}
                  {input('flat', 'Квартира')}
                </>
              )}
            </div>
          </Step>

          <Step number={3} title="Дані отримувача">
            <div className="checkout__fields">
              {input('customer', 'ПІБ отримувача', { autoComplete: 'off' })}
              {input('phone', 'Номер телефону', {
                type: 'tel',
                placeholder: '+380',
                autoComplete: 'off',
              })}
            </div>
          </Step>

          <Step number={4} title="Оплата">
            <Options
              name="payment"
              options={PAYMENT_OPTIONS}
              value={form.payment}
              onChange={set('payment')}
            />
            {form.payment === 'balance' && (
              <p className="checkout__label">На балансі: {money(balance)}</p>
            )}
            {error('payment')}
          </Step>

          <Step number={5} title="Коментар до замовлення" note="(необов’язково)">
            <textarea
              className="cab-input checkout__comment"
              rows={3}
              maxLength={500}
              value={form.comment}
              aria-label="Коментар до замовлення"
              placeholder="Введіть текст повідомлення"
              onChange={(event) => set('comment')(event.target.value)}
            />
          </Step>
        </Panel>

        <Panel
          title="Ваше замовлення"
          subtitle={`Товарів: ${cartItems.reduce((n, item) => n + item.quantity, 0)}`}
          action={
            <button
              type="button"
              className="cab-button cab-button--ghost checkout__edit"
              onClick={onCartOpen}
            >
              <Pencil size={14} aria-hidden="true" /> Редагувати
            </button>
          }
        >
          <ul className="checkout__items">
            {cartItems.map(({ product, quantity }) => (
              <li key={product.id} className="checkout__item">
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <CategoryIcon category={product.category} size={40} />
                )}
                <div>
                  <b>{product.name}</b>
                  <small>Артикул: {product.sku ?? '—'}</small>
                  <small>
                    {quantity} шт × {money(product.price)}
                  </small>
                </div>
                <label className="cab-field">
                  Ваша ціна, ₴
                  <input
                    className="cab-input"
                    type="number"
                    min="0"
                    inputMode="decimal"
                    value={form.prices[product.id] ?? ''}
                    onChange={(event) => setPrice(product.id, event.target.value)}
                    aria-invalid={!!errors.prices}
                  />
                </label>
                <strong>{money(product.price * quantity)}</strong>
              </li>
            ))}
          </ul>
          {error('prices')}
          <dl className="checkout__totals">
            <div>
              <dt>Сума товарів (за закупівлею)</dt>
              <dd>{money(totals.cost)}</dd>
            </div>
            <div>
              <dt>Сума накладеного платежу</dt>
              <dd>{money(totals.cashOnDelivery)}</dd>
            </div>
            <div>
              <dt>Вартість доставки</dt>
              <dd>За тарифом перевізника</dd>
            </div>
            <div className="checkout__pay">
              <dt>До сплати</dt>
              <dd>{money(totals.cost)}</dd>
            </div>
          </dl>
          <p className="checkout__earning">
            Ваш можливий заробіток <b>{money(totals.earning)}</b>
          </p>
          <div className="checkout__secure">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>
              <b>Ваші дані під захистом</b>
              <small>Ми не передаємо інформацію третім особам</small>
            </span>
          </div>
          {Object.values(errors).some(Boolean) && (
            <p className="checkout__error" role="alert">
              Перевірте виділені поля
            </p>
          )}
          {failure && (
            <p className="checkout__error" role="alert">
              {failure}
            </p>
          )}
          <button type="submit" className="checkout__submit" disabled={pending}>
            {pending ? 'Оформлюємо…' : 'Оформити замовлення'}
          </button>
          <button
            type="button"
            className="checkout__again"
            disabled={pending}
            onClick={() => place(true)}
          >
            Оформити ще одне замовлення
            <small>З такими ж товарами</small>
          </button>
          <p className="checkout__note">
            <Info size={14} aria-hidden="true" />
            Після створення замовлення ви зможете відслідковувати його статус у розділі
            «Замовлення».
          </p>
          <p className="checkout__note">
            Оформлюючи замовлення, я приймаю умови користувацької угоди та політики захисту
            персональних даних.
          </p>
        </Panel>
      </form>
    </div>
  );
}
