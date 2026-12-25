import { useState } from 'react';
import { setAvailability } from '../../data/ordersApi';
import { isInStock } from '../../data/availability';

// Stock status and quantity of one product, saved on the server
export default function Availability({ product, onSaved }) {
  const [available, setAvailable] = useState(isInStock(product));
  const [stock, setStock] = useState(product.stock ?? '');
  const [state, setState] = useState({ pending: false, error: '' });
  const changed = available !== isInStock(product) || String(stock) !== String(product.stock ?? '');

  const save = async () => {
    const values = { available, stock: stock === '' ? null : Number(stock) };
    setState({ pending: true, error: '' });
    try {
      await setAvailability(product.id, values);
      setState({ pending: false, error: '' });
      onSaved(product.id, values);
    } catch (err) {
      setState({ pending: false, error: err.message });
    }
  };

  return (
    <div className="cab-availability">
      <select
        className={`cab-input cab-availability__status ${available ? '' : 'cab-availability__status--out'}`}
        value={available ? 'in' : 'out'}
        onChange={(event) => setAvailable(event.target.value === 'in')}
        aria-label={`Статус: ${product.name}`}
      >
        <option value="in">В наявності</option>
        <option value="out">Немає в наявності</option>
      </select>
      <input
        className="cab-input cab-availability__stock"
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        placeholder="К-сть"
        value={stock}
        onChange={(event) => setStock(event.target.value)}
        aria-label={`Кількість: ${product.name}`}
      />
      {changed && (
        <button type="button" className="cab-button" onClick={save} disabled={state.pending}>
          Зберегти
        </button>
      )}
      {state.error && <small className="cab-form__error" role="alert">{state.error}</small>}
    </div>
  );
}
