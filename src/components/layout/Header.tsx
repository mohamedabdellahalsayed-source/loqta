import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BRAND } from '../../config/brand';
import { accountApi, authApi, clearAuthSession, getAuthToken, getAuthUser, notificationsApi, saveAuthUser, type AccountNotification, type AuthUser } from '../../services/auth';
import { Sidebar } from './Sidebar';

export function Header() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lang, setLang] = useState<'EN' | 'AR'>('EN');
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(() => getAuthUser());
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AccountNotification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrolled]);

  useEffect(() => {
    const syncUser = () => {
      const cachedUser = getAuthUser();
      setUser(cachedUser);
      setProfileOpen(false);
      setNotificationsOpen(false);
      if (!cachedUser && getAuthToken()) {
        void authApi.me().then(saveAuthUser).catch(() => clearAuthSession());
      }
    };
    window.addEventListener('laqd:auth-changed', syncUser);
    window.addEventListener('storage', syncUser);
    syncUser();
    return () => {
      window.removeEventListener('laqd:auth-changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    let active = true;
    setNotificationsLoading(true);
    void notificationsApi.list().then((items) => {
      if (active) setNotifications(items);
    }).catch(() => {
      if (active) setNotifications([]);
    }).finally(() => {
      if (active) setNotificationsLoading(false);
    });
    return () => { active = false; };
  }, [user?.id]);

  function openNotifications() {
    setNotificationsOpen(true);
  }

  const unreadNotifications = notifications.filter((item) => !item.read_at).length;

  async function logout() {
    try {
      await accountApi.logout();
    } catch {
      // Clear the local session even when the API is temporarily unavailable.
    }
    clearAuthSession();
    navigate('/');
  }

  return (
    <>
      <header className={`header ${scrolled ? 'header--scrolled' : ''}`} dir="rtl">
        <div className="header__container">
          <Link to="/" className="header__logo" aria-label={BRAND.name.english}>
            <img 
              src="/images/logo.png" 
              alt={BRAND.name.english}
              className="header__logo-img"
            />
          </Link>

          <div className="header__actions">
            {user ? (
              <div className="header__account">
                <button className="header__account-button" type="button" onClick={() => setProfileOpen(open => !open)} aria-expanded={profileOpen} aria-label="بيانات الحساب">
                  <span className="header__account-avatar" aria-hidden="true">{user.avatar_url ? <img src={user.avatar_url} alt="" /> : user.name.trim().slice(0, 1) || <i className="fa-solid fa-user" />}</span>
                  <span className="header__account-name">{user.name}<small>{user.account_type === 'company' ? 'حساب شركة' : 'حساب فردي'}</small></span>
                  <i className={`fa-solid fa-chevron-down header__account-chevron${profileOpen ? ' is-open' : ''}`} aria-hidden="true" />
                </button>
                {profileOpen && (
                  <div className="header__profile-menu" dir="rtl">
                    <div className="header__profile-summary">
                      <div className="header__profile-identity">
                        <span className="header__profile-avatar" aria-hidden="true">
                          {user.avatar_url ? <img src={user.avatar_url} alt="" /> : user.name.trim().slice(0, 1)}
                        </span>
                        <span className="header__profile-title">
                          <strong>{user.name}</strong>
                          <small>{user.account_type === 'company' ? 'حساب شركة' : 'حساب فردي'}</small>
                        </span>
                      </div>
                      <div className="header__profile-details">
                        <span><i className="fa-regular fa-envelope" aria-hidden="true" />{user.email}</span>
                        {user.phone && <span dir="ltr"><i className="fa-solid fa-phone" aria-hidden="true" />{user.phone}</span>}
                        {user.location && <span><i className="fa-solid fa-location-dot" aria-hidden="true" />{user.location}</span>}
                      </div>
                    </div>
                    <Link to={`/profile/${user.id}`} onClick={() => setProfileOpen(false)}>
                      <i className="fa-regular fa-id-card" aria-hidden="true" /> <span>ملفي الشخصي</span><i className="fa-solid fa-chevron-left header__profile-arrow" aria-hidden="true" />
                    </Link>
                    <button type="button" onClick={() => void logout()}>
                      <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" /> <span>تسجيل الخروج</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="header__login">
                <i className="fa-solid fa-user" aria-hidden="true"></i>
                <span>إنشاء حساب / تسجيل الدخول</span>
              </Link>
            )}

            {user && (
              <div className="header__notification-wrap" onMouseEnter={openNotifications} onMouseLeave={() => setNotificationsOpen(false)}>
                <button className="header__notifications" type="button" aria-label="الإشعارات" aria-expanded={notificationsOpen} aria-controls="header-notification-panel" title="الإشعارات" onClick={() => notificationsOpen ? setNotificationsOpen(false) : openNotifications()} onFocus={openNotifications}>
                  <i className="fa-regular fa-bell" aria-hidden="true" />
                  {unreadNotifications > 0 && <span className="header__notification-count">{unreadNotifications > 9 ? "9+" : unreadNotifications}</span>}
                </button>
                {notificationsOpen && <div className="header__notification-panel" id="header-notification-panel" role="region" aria-label="الإشعارات الأخيرة">
                  <header><strong>الإشعارات</strong><span>{notifications.length} إشعار</span></header>
                  {notificationsLoading ? <p className="header__notification-empty">جارٍ تحميل الإشعارات…</p> : notifications.length === 0 ? <p className="header__notification-empty">مفيش إشعارات جديدة حاليًا.</p> : <div className="header__notification-list">{notifications.slice(0, 8).map((item) => <Link to={item.link} key={item.id} onClick={() => { setNotificationsOpen(false); if (!item.read_at) { void notificationsApi.markRead([item.id]).then(() => setNotifications((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: new Date().toISOString() } : entry))).catch(() => undefined); } }}>
                    <span className="header__notification-icon"><i className={`fa-solid ${item.id.startsWith("incoming-offer-") ? "fa-tag" : item.id.startsWith("wallet-") ? "fa-wallet" : "fa-comments"}`} /></span>
                    <span className="header__notification-copy"><strong>{item.title}</strong><small>{item.message}</small><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString("ar-EG")}</time></span>
                  </Link>)}</div>}
                  <Link className="header__notification-footer" to="/notifications" onClick={() => setNotificationsOpen(false)}>عرض كل الإشعارات <i className="fa-solid fa-arrow-left" /></Link>
                </div>}
              </div>
            )}

            <Link to="/post-ad" className="header__btn-add">
              <i className="fa-solid fa-plus" aria-hidden="true"></i>
              <span>أضف إعلانك</span>
            </Link>

            <button
              className="header__lang"
              onClick={() => setLang(lang === 'EN' ? 'AR' : 'EN')}
              aria-label="تغيير اللغة"
            >
              {lang}
            </button>

            <button
              className="header__burger"
              onClick={() => setSidebarOpen(true)}
              aria-label="القائمة"
              aria-expanded={sidebarOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </>
  );
}
