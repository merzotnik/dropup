import { useEffect, useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import logo from '../assets/logo.PNG';
import { login, logout, register } from '../data/authApi';
import '../styles/AuthModal.scss';

const emptyForm = { firstName: '', lastName: '', email: '', password: '', agree: false };

export default function AuthModal({ isOpen, user, onClose, onAuthorize, onLogout, initialMode = 'login' }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  // Close on Escape and lock page scroll while the modal is open
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  // The button that opened the window decides which tab is shown
  useEffect(() => {
    if (isOpen) setMode(initialMode);
  }, [isOpen, initialMode]);

  // Start from a clean form every time the modal opens
  useEffect(() => {
    if (isOpen) {
      setForm(emptyForm);
      setError('');
      setShowPassword(false);
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const isRegister = mode === 'register';
  const update = (field) => (event) =>
    setForm((current) => ({
      ...current,
      [field]: event.target.type === 'checkbox' ? event.target.checked : event.target.value,
    }));

  // Runs a server request: blocks repeated clicks and shows the server's message
  const send = async (request, onSuccess) => {
    setError('');
    setPending(true);
    try {
      onSuccess(await request());
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (pending) return undefined;
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Введіть коректну електронну пошту');
    if (!form.password) return setError('Введіть пароль');
    if (isRegister && form.password.length < 8) {
      return setError('Пароль має містити щонайменше 8 символів');
    }
    if (isRegister && (!form.firstName.trim() || !form.lastName.trim())) {
      return setError("Вкажіть ім'я та прізвище");
    }
    if (isRegister && !form.agree) return setError('Потрібна згода з умовами користування');

    const { firstName, lastName, email, password } = form;
    return send(
      () =>
        isRegister
          ? register({ firstName, lastName, email, password })
          : login({ email, password }),
      onAuthorize,
    );
  };

  return (
    <div className="cart-modal auth-modal" onClick={onClose}>
      <div
        className="auth-modal__window"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="auth-modal__logo">
          <img src={logo} alt="DropUp" />
        </div>
        <button className="cart-modal__close" type="button" onClick={onClose} aria-label="Закрити">
          <X size={18} />
        </button>

        {user ? (
          <div className="auth-modal__profile">
            <h2 id="auth-modal-title">Вітаємо, {user.name}!</h2>
            <p>{user.email}</p>
            {error && (
              <p className="auth-modal__error" role="alert">
                {error}
              </p>
            )}
            <button
              className="auth-modal__submit"
              type="button"
              disabled={pending}
              onClick={() => send(logout, onLogout)}
            >
              Вийти
            </button>
          </div>
        ) : (
          <>
            <h2 className="auth-modal__title" id="auth-modal-title">
              {isRegister ? 'Створіть акаунт у DropUp' : 'Вітаємо в DropUp'}
            </h2>
            <p className="auth-modal__subtitle">
              {isRegister
                ? 'Зареєструйтесь, щоб працювати з дропшипінгом: каталог, замовлення та вивантаження.'
                : 'Увійдіть, щоб бачити свої замовлення та дропшип-ціни.'}
            </p>

            <div className="auth-modal__tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                className={!isRegister ? 'is-active' : ''}
                onClick={() => setMode('login')}
              >
                Вхід
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={isRegister ? 'is-active' : ''}
                onClick={() => setMode('register')}
              >
                Реєстрація
              </button>
            </div>

            <form className="auth-modal__form" onSubmit={handleSubmit} noValidate>
              {isRegister && (
                <div className="auth-modal__row">
                  <input
                    placeholder="Ім'я"
                    aria-label="Ім'я"
                    value={form.firstName}
                    onChange={update('firstName')}
                    autoComplete="given-name"
                  />
                  <input
                    placeholder="Прізвище"
                    aria-label="Прізвище"
                    value={form.lastName}
                    onChange={update('lastName')}
                    autoComplete="family-name"
                  />
                </div>
              )}
              <input
                type="email"
                placeholder="Електронна пошта"
                aria-label="Електронна пошта"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
              />
              <div className="auth-modal__password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Пароль"
                  aria-label="Пароль"
                  value={form.password}
                  onChange={update('password')}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Сховати пароль' : 'Показати пароль'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {isRegister && (
                <label className="auth-modal__agree">
                  <input type="checkbox" checked={form.agree} onChange={update('agree')} />
                  <span>
                    Я погоджуюсь з умовами користування та політикою конфіденційності DropUp
                  </span>
                </label>
              )}

              {error && (
                <p className="auth-modal__error" role="alert">
                  {error}
                </p>
              )}

              <button className="auth-modal__submit" type="submit" disabled={pending}>
                {isRegister ? 'Зареєструватися' : 'Увійти'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
