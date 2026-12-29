import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthField } from '../../components/auth/AuthField';
import { AuthPanel } from '../../components/auth/AuthPanel';
import { authApi, getApiValidationErrors, saveAuthSession } from '../../services/auth';

export function Login({ adminOnly = false }: { adminOnly?: boolean }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!form.email.trim()) {
      e.email = 'البريد الإلكتروني أو رقم الهاتف مطلوب';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) && !/^01[0125]\d{8}$/.test(form.email)) {
      e.email = 'أدخل بريداً إلكترونياً أو رقم هاتف مصري صحيحاً';
    }
    if (!form.password) {
      e.password = 'كلمة المرور مطلوبة';
    } else if (form.password.length < 8) {
      e.password = 'كلمة المرور 8 أحرف على الأقل';
    }
    return e;
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate();
    if (Object.keys(found).length) { setErrors(found); return; }

    setLoading(true);
    try {
      const result = adminOnly
        ? await authApi.adminLogin(form.email.trim(), form.password)
        : await authApi.login(form.email.trim(), form.password);
      saveAuthSession(result.token, remember, result.user);
      const destination = (location.state as { from?: string } | null)?.from ?? '/';
      navigate(adminOnly ? '/admin' : destination);
    } catch (error) {
      setErrors(getApiValidationErrors(error, { email: 'email', password: 'password' }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth__shell">

        {/* ── Form ── */}
        <main className="auth__form-side">
          <header className="auth__header">
            <h1 className="auth__title">{adminOnly ? 'دخول الإدارة' : 'تسجيل الدخول'}</h1>
            <p className="auth__subtitle">{adminOnly ? 'صفحة دخول مخصصة للمشرفين' : 'أهلاً بعودتك، سجّل دخولك للمتابعة'}</p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <AuthField
              id="login-email"
              name="email"
              type="text"
              label={adminOnly ? 'بريد المشرف الإلكتروني' : 'البريد الإلكتروني أو رقم الهاتف'}
              icon="fa-envelope"
              inputMode={adminOnly || form.email.includes('@') ? 'email' : 'numeric'}
              autoComplete="email"
              placeholder={adminOnly ? 'admin@example.com' : 'example@mail.com أو 01xxxxxxxxx'}
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            <AuthField
              id="login-password"
              name="password"
              type="password"
              label="كلمة المرور"
              icon="fa-lock"
              autoComplete="current-password"
              placeholder="أدخل كلمة المرور"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
            />

            <div className="auth-form__extras">
              <label className="check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                />
                تذكّرني
              </label>
              <a href="#forgot" className="link">نسيت كلمة المرور؟</a>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  جاري تسجيل الدخول…
                </>
              ) : (
                adminOnly ? 'دخول لوحة الإدارة' : 'تسجيل الدخول'
              )}
            </button>

            {errors.form && <p className="field__error" role="alert">{errors.form}</p>}
          </form>

          {adminOnly ? (
            <p className="auth__switch"><Link to="/login">العودة لدخول المستخدمين</Link></p>
          ) : (
            <p className="auth__switch">ليس لديك حساب؟<Link to="/register">إنشاء حساب جديد</Link></p>
          )}
        </main>

        {/* ── Side panel ── */}
        <AuthPanel />
      </div>
    </div>
  );
}
