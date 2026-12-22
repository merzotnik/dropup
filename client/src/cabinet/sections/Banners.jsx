import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react';
import { useCabinet } from '../CabinetContext';
import { Panel } from '../ui';

const FIELDS = [
  ['eyebrow', 'Надзаголовок'],
  ['before', 'Початок заголовка'],
  ['accent', 'Виділені слова'],
  ['after', 'Кінець заголовка'],
  ['text', 'Текст'],
];
const toForm = ({ id, eyebrow, title, text }) => ({ id, eyebrow, text, ...title });
const emptyForm = { id: null, eyebrow: '', before: '', accent: '', after: '', text: '' };

export default function Banners() {
  const { banners, setBanners } = useCabinet();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const move = (index, shift) => {
    const next = [...banners];
    [next[index], next[index + shift]] = [next[index + shift], next[index]];
    setBanners(next);
  };

  const open = (values) => {
    setForm(values);
    setError('');
  };

  const save = (event) => {
    event.preventDefault();
    const { id, eyebrow, text, before, accent, after } = form;
    if (!`${before}${accent}${after}`.trim() || !text.trim()) {
      return setError('Заповніть заголовок і текст');
    }
    const values = { eyebrow, text, title: { before, accent, after } };
    setBanners(
      id
        ? banners.map((item) => (item.id === id ? { ...item, ...values } : item))
        : [...banners, { id: `banner-${Date.now()}`, tone: 'blue', ...values }],
    );
    return setForm(null);
  };

  return (
    <>
      {form && (
        <Panel title={form.id ? 'Редагування банера' : 'Новий банер'}>
          <form className="cab-form" onSubmit={save} noValidate>
            {FIELDS.map(([key, label]) => (
              <label className="cab-field" key={key}>
                {label}
                <input
                  className="cab-input"
                  value={form[key]}
                  onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                />
              </label>
            ))}
            {error && <p className="cab-form__error" role="alert">{error}</p>}
            <div className="cab-form__buttons">
              <button type="submit" className="cab-button">Зберегти</button>
              <button type="button" className="cab-button cab-button--ghost" onClick={() => setForm(null)}>
                Скасувати
              </button>
            </div>
          </form>
        </Panel>
      )}
      <Panel
        title="Банери головної сторінки"
        subtitle="Демо: зміни не потрапляють на сайт"
        action={<button type="button" className="cab-button" onClick={() => open(emptyForm)}>Додати банер</button>}
      >
        <ul className="cab-banners">
          {banners.map((banner, index) => (
            <li key={banner.id} className="cab-banners__item">
              <div className="cab-banners__preview">
                <small>{banner.eyebrow}</small>
                <b>
                  {banner.title.before} <em>{banner.title.accent}</em> {banner.title.after}
                </b>
                <span>{banner.text}</span>
              </div>
              <div className="cab-row">
                <button type="button" className="cab-icon-button" aria-label="Вище" disabled={index === 0} onClick={() => move(index, -1)}>
                  <ArrowUp size={16} />
                </button>
                <button type="button" className="cab-icon-button" aria-label="Нижче" disabled={index === banners.length - 1} onClick={() => move(index, 1)}>
                  <ArrowDown size={16} />
                </button>
                <button type="button" className="cab-icon-button" aria-label="Редагувати" onClick={() => open(toForm(banner))}>
                  <Pencil size={16} />
                </button>
                <button type="button" className="cab-icon-button" aria-label="Видалити" disabled={banners.length === 1} onClick={() => setBanners(banners.filter((item) => item.id !== banner.id))}>
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
