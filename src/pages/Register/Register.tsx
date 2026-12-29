import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthField } from '../../components/auth/AuthField';
import { AuthPanel } from '../../components/auth/AuthPanel';
import { BUSINESS_TYPES } from '../../components/register/BusinessTypes';
import { LOCATIONS } from '../../components/register/Locations';
import { BusinessTypeModal } from '../../components/register/BusinessTypeModal';
import { LocationModal } from '../../components/register/LocationModal';
import { OtpInput } from '../../components/register/OtpInput';
import { PhoneField } from '../../components/register/PhoneField';
import { SelectField } from '../../components/register/SelectField';
import { Stepper } from '../../components/register/Stepper';
import type { LocationValue } from '../../components/register/Locations';
import { authApi, getApiValidationErrors, saveAuthSession } from '../../services/auth';

/* ═════════════════════════ ثوابت ═════════════════════════ */

type AccountType = 'individual' | 'company';
type StepId = 'type' | 'login' | 'contact' | 'company' | 'otp';

const INDIVIDUAL_FLOW: StepId[] = ['type', 'login', 'contact', 'otp'];
const COMPANY_FLOW: StepId[]    = ['type', 'login', 'contact', 'company', 'otp'];

const OTP_LENGTH = 4;
const RESEND_SECONDS = 60;
const MAX_LOGO_MB = 2;

const EG_MOBILE = /^01[0125]\d{8}$/;
const PHONE_ANY = /^0\d{8,10}$/;
const EMAIL     = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stepTitle(step: StepId, type: AccountType) {
  switch (step) {
    case 'type':    return 'إنشاء حساب جديد';
    case 'login':   return 'بيانات الدخول';
    case 'contact': return type === 'company' ? 'بيانات مسؤول التواصل' : 'بياناتك الشخصية';
    case 'company': return 'بيانات الشركة';
    case 'otp':     return 'تأكيد رقم الهاتف';
  }
}

function getStrength(pass: string): 0 | 1 | 2 | 3 | 4 {
  if (!pass) return 0;
  let score = 0;
  if (pass.length >= 8)          score++;
  if (/[A-Z]/.test(pass))        score++;
  if (/[0-9]/.test(pass))        score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  return score as 0 | 1 | 2 | 3 | 4;
}
const STRENGTH_LABEL = ['', 'ضعيفة', 'مقبولة', 'جيدة', 'قوية'];
const STRENGTH_LEVEL = ['', 'weak', 'fair', 'good', 'strong'];

function mmss(total: number) {
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

/* ═════════════════════════ الصفحة ═════════════════════════ */

export function Register() {
  const navigate = useNavigate();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const [accountType, setAccountType] = useState<AccountType>('individual');
  const [accepted, setAccepted] = useState(false);

  const [form, setForm] = useState({
    phone: '',
    password: '',
    confirm: '',
    firstName: '',
    lastName: '',
    email: '',
    companyName: '',
    companyPhone: '',
    about: '',
  });
  const [businessType, setBusinessType] = useState('');
  const [location, setLocation] = useState<LocationValue>({ cityId: '', areaId: '' });
  const [logo, setLogo] = useState<{ file: File; url: string } | null>(null);
  const [logoError, setLogoError] = useState('');

  const [picker, setPicker] = useState<null | 'business' | 'location'>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stepIndex, setStepIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const [code, setCode] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const [otpKey, setOtpKey] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const isCompany = accountType === 'company';
  const flow = isCompany ? COMPANY_FLOW : INDIVIDUAL_FLOW;
  const step = flow[stepIndex];
  const strength = getStrength(form.password);

  const businessLabel = BUSINESS_TYPES.find(t => t.id === businessType)?.label ?? '';
  const city = LOCATIONS.find(c => c.id === location.cityId);
  const area = city?.areas.find(a => a.id === location.areaId);
  const locationLabel = city && area ? `${city.name} - ${area.name}` : '';

  /* عدّاد إعادة الإرسال */
  useEffect(() => {
    if (step !== 'otp') return;
    const t = window.setInterval(() => setSeconds(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, [step]);

  /* تنظيف رابط معاينة اللوجو */
  useEffect(() => {
    return () => { if (logo) URL.revokeObjectURL(logo.url); };
  }, [logo]);

  /* ───────── مساعدات ───────── */

  function clearError(name: string) {
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name } = e.target;
    const value = name === 'phone' || name === 'companyPhone'
      ? e.target.value.replace(/\D/g, '')
      : e.target.value;
    setForm(prev => ({ ...prev, [name]: value }));
    clearError(name);
  }

  function handleLogo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setLogoError('اختر ملف صورة'); return; }
    if (file.size > MAX_LOGO_MB * 1024 * 1024) {
      setLogoError(`حجم الصورة أكبر من ${MAX_LOGO_MB} ميجا`);
      return;
    }
    setLogoError('');
    setLogo({ file, url: URL.createObjectURL(file) });
  }

  function goTo(index: number) {
    setStepIndex(index);
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
    if (flow[index] !== 'otp') {
      requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }));
    }
  }

  function goBack() {
    setErrors({});
    goTo(stepIndex - 1);
  }

  /* ───────── التحقق ───────── */

  function validateStep(): Record<string, string> {
    const e: Record<string, string> = {};

    if (step === 'login') {
      if (!form.phone) e.phone = 'رقم الهاتف مطلوب';
      else if (!EG_MOBILE.test(form.phone)) e.phone = 'أدخل رقم مصري صحيح (01xxxxxxxxx)';

      if (!form.password) e.password = 'كلمة المرور مطلوبة';
      else if (form.password.length < 8) e.password = 'كلمة المرور 8 أحرف على الأقل';

      if (!form.confirm) e.confirm = 'إعادة كتابة كلمة المرور مطلوبة';
      else if (form.confirm !== form.password) e.confirm = 'كلمتا المرور غير متطابقتين';
    }

    if (step === 'contact') {
      if (!form.firstName.trim()) e.firstName = 'الاسم الأول مطلوب';
      if (!form.lastName.trim())  e.lastName  = 'الاسم الأخير مطلوب';
      if (!form.email.trim()) e.email = 'البريد الإلكتروني مطلوب';
      else if (!EMAIL.test(form.email)) e.email = 'صيغة البريد غير صحيحة';
    }

    if (step === 'company') {
      if (!form.companyName.trim()) e.companyName = 'اسم الشركة مطلوب';
      if (!businessType) e.businessType = 'اختر مجال الشركة';
      if (!locationLabel) e.location = 'اختر الموقع';
      if (form.companyPhone && !PHONE_ANY.test(form.companyPhone)) {
        e.companyPhone = 'أدخل رقم هاتف صحيح';
      }
    }

    if (step === 'otp' && code.length < OTP_LENGTH) {
      e.code = `أدخل الكود المكوّن من ${OTP_LENGTH} أرقام`;
    }
    return e;
  }

  /* ───────── الإرسال ───────── */

  async function handleNext(ev: FormEvent) {
    ev.preventDefault();
    if (loading) return;

    if (step === 'type') {
      if (!accepted) return;
      goTo(stepIndex + 1);
      return;
    }

    const found = validateStep();
    setErrors(found);
    if (Object.keys(found).length) return;

    if (step === 'otp') {
      setLoading(true);
      try {
        const result = await authApi.verifyPhone(form.phone, code);
        saveAuthSession(result.token, true, result.user);
        navigate('/');
      } catch (error) {
        setErrors(getApiValidationErrors(error, { phone: 'phone', code: 'code' }));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (flow[stepIndex + 1] === 'otp') {
      setLoading(true);
      setErrors({});
      setOtpNotice('');
      try {
        const payload = new FormData();
        payload.append('first_name', form.firstName.trim());
        payload.append('last_name', form.lastName.trim());
        payload.append('phone', form.phone);
        payload.append('email', form.email.trim());
        payload.append('password', form.password);
        payload.append('account_type', accountType);
        if (locationLabel) payload.append('location', locationLabel);
        if (isCompany) {
          payload.append('company_name', form.companyName.trim());
          payload.append('business_type', businessLabel);
          if (form.companyPhone) payload.append('company_phone', form.companyPhone);
          if (form.about.trim()) payload.append('about', form.about.trim());
          if (logo) payload.append('company_logo', logo.file);
        }

        const result = await authApi.register(payload);
        setOtpNotice(result.dev_code ? `رمز الاختبار المحلي: ${result.dev_code}` : 'تم إرسال رمز التحقق إلى هاتفك.');
        setCode('');
        setOtpKey(k => k + 1);
        setSeconds(RESEND_SECONDS);
        goTo(stepIndex + 1);
      } catch (error) {
        setErrors(getApiValidationErrors(error, {
          first_name: 'firstName',
          last_name: 'lastName',
          phone: 'phone',
          email: 'email',
          password: 'password',
          company_name: 'companyName',
          business_type: 'businessType',
          company_phone: 'companyPhone',
          company_logo: 'logo',
          location: 'location',
          about: 'about',
        }));
      } finally {
        setLoading(false);
      }
      return;
    }
    goTo(stepIndex + 1);
  }

  async function resend() {
    setErrors({});
    setLoading(true);
    try {
      const result = await authApi.resendCode(form.phone);
      setOtpNotice(result.dev_code ? `رمز الاختبار المحلي: ${result.dev_code}` : 'تم إرسال رمز تحقق جديد.');
      setSeconds(RESEND_SECONDS);
      setCode('');
      setOtpKey(k => k + 1);
    } catch (error) {
      setErrors(getApiValidationErrors(error, { phone: 'phone' }));
    } finally {
      setLoading(false);
    }
  }

  /* ───────── جاهزية الزر ───────── */

  const ready =
    step === 'type' ? accepted :
    step === 'otp'  ? code.length === OTP_LENGTH :
    true;

  const submitLabel = step === 'otp' ? 'تفعيل الحساب' : 'التالي';
  const loadingLabel = step === 'otp' ? 'جاري التفعيل…' : 'جاري الإرسال…';

  /* ═════════════════════════ الواجهة ═════════════════════════ */

  return (
    <div className="auth">
      <div className="auth__shell">

        <main className="auth__form-side">
          <header className="auth__header">
            {stepIndex === 0 ? (
              <Link to="/login" className="step-back">
                <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                رجوع إلى تسجيل الدخول
              </Link>
            ) : (
              <button type="button" className="step-back" onClick={goBack}>
                <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                رجوع إلى {stepTitle(flow[stepIndex - 1], accountType)}
              </button>
            )}

            <h1 className="auth__title" tabIndex={-1} ref={titleRef}>
              {stepTitle(step, accountType)}
            </h1>

            <Stepper total={flow.length} current={stepIndex + 1} />
          </header>

          <form className="auth-form" onSubmit={handleNext} noValidate>

            {/* ── 1) نوع الحساب ── */}
            {step === 'type' && (
              <>
                <fieldset className="type-grid">
                  <legend className="type-grid__legend">اختر نوع الحساب</legend>
                  {([
                    { id: 'individual', label: 'فرد',   icon: 'fa-user' },
                    { id: 'company',    label: 'شركة', icon: 'fa-building' },
                  ] as const).map(t => (
                    <label
                      key={t.id}
                      className={`type-card${accountType === t.id ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="accountType"
                        className="sr-only"
                        checked={accountType === t.id}
                        onChange={() => setAccountType(t.id)}
                      />
                      <span className="type-card__check" aria-hidden="true">
                        <i className="fa-solid fa-check" />
                      </span>
                      <i className={`fa-solid ${t.icon} type-card__icon`} aria-hidden="true" />
                      <span className="type-card__label">{t.label}</span>
                    </label>
                  ))}
                </fieldset>

                <label className="switch">
                  <input
                    type="checkbox"
                    role="switch"
                    className="sr-only"
                    checked={accepted}
                    onChange={e => setAccepted(e.target.checked)}
                  />
                  <span className="switch__track" aria-hidden="true">
                    <span className="switch__thumb" />
                  </span>
                  <span className="switch__text">
                    أنا أوافق على <a href="#terms">الشروط والأحكام</a>
                  </span>
                </label>
              </>
            )}

            {/* ── 2) بيانات الدخول ── */}
            {step === 'login' && (
              <>
                <PhoneField
                  id="reg-phone"
                  name="phone"
                  label="رقم الهاتف"
                  required
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                />

                <AuthField
                  id="reg-password"
                  name="password"
                  type="password"
                  label="كلمة المرور"
                  icon="fa-lock"
                  autoComplete="new-password"
                  placeholder="8 أحرف على الأقل"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                >
                  {form.password && (
                    <div className="strength">
                      <div className="strength__bar" aria-hidden="true">
                        {[1, 2, 3, 4].map(i => (
                          <span
                            key={i}
                            className={`strength__seg${i <= strength ? ` is-${STRENGTH_LEVEL[strength]}` : ''}`}
                          />
                        ))}
                      </div>
                      <span className={`strength__label is-${STRENGTH_LEVEL[strength]}`}>
                        قوة كلمة المرور: {STRENGTH_LABEL[strength]}
                      </span>
                    </div>
                  )}
                </AuthField>

                <AuthField
                  id="reg-confirm"
                  name="confirm"
                  type="password"
                  label="إعادة كتابة كلمة المرور"
                  icon="fa-shield-halved"
                  autoComplete="new-password"
                  placeholder="أعد كتابة كلمة المرور"
                  value={form.confirm}
                  onChange={handleChange}
                  error={errors.confirm}
                />
              </>
            )}

            {/* ── 3) مسؤول التواصل / البيانات الشخصية ── */}
            {step === 'contact' && (
              <>
                <AuthField
                  id="reg-first"
                  name="firstName"
                  label="الاسم الأول"
                  icon="fa-user"
                  autoComplete="given-name"
                  placeholder="اكتب اسمك الأول هنا"
                  value={form.firstName}
                  onChange={handleChange}
                  error={errors.firstName}
                />
                <AuthField
                  id="reg-last"
                  name="lastName"
                  label="الاسم الأخير"
                  icon="fa-user"
                  autoComplete="family-name"
                  placeholder="اكتب اسمك الأخير هنا"
                  value={form.lastName}
                  onChange={handleChange}
                  error={errors.lastName}
                />
                <AuthField
                  id="reg-email"
                  name="email"
                  type="email"
                  label="البريد الإلكتروني"
                  icon="fa-envelope"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                />
              </>
            )}

            {/* ── 4) بيانات الشركة ── */}
            {step === 'company' && (
              <>
                <div className="field">
                  <span className="field__label" id="logo-label">لوجو الشركة</span>
                  <label className="logo-drop" aria-labelledby="logo-label">
                    {logo ? (
                      <img src={logo.url} alt="معاينة لوجو الشركة" className="logo-drop__img" />
                    ) : (
                      <span className="logo-drop__cam" aria-hidden="true">
                        <i className="fa-solid fa-camera" />
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleLogo}
                    />
                  </label>
                  {logo && (
                    <button
                      type="button"
                      className="link link--btn link--start"
                      onClick={() => setLogo(null)}
                    >
                      إزالة الصورة
                    </button>
                  )}
                  {logoError && (
                    <span className="field__error" role="alert">
                      <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                      {logoError}
                    </span>
                  )}
                </div>

                <AuthField
                  id="reg-company"
                  name="companyName"
                  label="اسم الشركة"
                  icon="fa-building"
                  placeholder="اكتب اسم الشركة هنا"
                  value={form.companyName}
                  onChange={handleChange}
                  error={errors.companyName}
                />

                <SelectField
                  id="reg-business"
                  label="مجال الشركة"
                  required
                  value={businessLabel}
                  error={errors.businessType}
                  onClick={() => setPicker('business')}
                />

                <SelectField
                  id="reg-location"
                  label="الموقع"
                  required
                  value={locationLabel}
                  error={errors.location}
                  onClick={() => setPicker('location')}
                />

                <PhoneField
                  id="reg-company-phone"
                  name="companyPhone"
                  label="رقم هاتف الشركة"
                  value={form.companyPhone}
                  onChange={handleChange}
                  error={errors.companyPhone}
                />

                <div className="field">
                  <label htmlFor="reg-about" className="field__label">عن الشركة</label>
                  <textarea
                    id="reg-about"
                    name="about"
                    rows={4}
                    maxLength={1000}
                    placeholder="اكتب نبذة قصيرة عن الشركة"
                    className="field__input field__textarea"
                    value={form.about}
                    onChange={e => setForm(prev => ({ ...prev, about: e.target.value }))}
                  />
                  <span className="field__count">{form.about.length}/1000</span>
                </div>
              </>
            )}

            {/* ── 5) كود التفعيل ── */}
            {step === 'otp' && (
              <>
                {otpNotice && <p className="otp-intro__text" role="status">{otpNotice}</p>}
                <div className="otp-intro">
                  <p className="otp-intro__text">
                    برجاء إدخال كود التفعيل الذي تم إرساله على {isCompany ? 'رقم مسؤول التواصل' : 'رقمك'}
                  </p>
                  <div className="otp-intro__phone">
                    <bdi dir="ltr" className="otp-intro__number">{form.phone}</bdi>
                  </div>
                </div>

                <OtpInput
                  key={otpKey}
                  length={OTP_LENGTH}
                  error={!!errors.code}
                  onChange={v => { setCode(v); clearError('code'); }}
                />
                {errors.code && (
                  <span className="field__error field__error--center" role="alert">
                    <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
                    {errors.code}
                  </span>
                )}

                <div className="otp-resend">
                  <span>
                    {seconds > 0 ? (
                      <>يمكنك إعادة الإرسال بعد <bdi dir="ltr">{mmss(seconds)}</bdi></>
                    ) : (
                      'لم يصلك الكود؟'
                    )}
                  </span>
                  <button
                    type="button"
                    className="link link--btn"
                    disabled={seconds > 0 || loading}
                    onClick={resend}
                  >
                    <i className="fa-solid fa-rotate" aria-hidden="true" /> إعادة إرسال الرمز
                  </button>
                </div>
              </>
            )}

            <button
              type="submit"
              className={`btn-primary${!ready && !loading ? ' is-inactive' : ''}`}
              disabled={!ready || loading}
            >
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  {loadingLabel}
                </>
              ) : (
                submitLabel
              )}
            </button>
            {errors.form && <p className="field__error" role="alert">{errors.form}</p>}
          </form>

          <p className="auth__switch">
            لديك حساب؟
            <Link to="/login">تسجيل الدخول</Link>
          </p>
        </main>

        <AuthPanel />
      </div>

      {/* ── النوافذ ── */}
      {picker === 'business' && (
        <BusinessTypeModal
          value={businessType}
          onClose={() => setPicker(null)}
          onConfirm={id => { setBusinessType(id); clearError('businessType'); setPicker(null); }}
        />
      )}
      {picker === 'location' && (
        <LocationModal
          value={location}
          onClose={() => setPicker(null)}
          onConfirm={v => { setLocation(v); clearError('location'); setPicker(null); }}
        />
      )}
    </div>
  );
}
