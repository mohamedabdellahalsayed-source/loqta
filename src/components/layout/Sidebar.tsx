interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { accountApi, clearAuthSession, getAuthUser, type AuthUser } from '../../services/auth';

// ضع صورتك هنا (مثلاً داخل مجلد public/images)

const BANNER_SRC = "/images/laqta-banner.png";

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [user, setUser] = useState<AuthUser | null>(() => getAuthUser());
  useEffect(() => {
    const syncUser = () => setUser(getAuthUser());
    window.addEventListener('laqd:auth-changed', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('laqd:auth-changed', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, []);

  async function logout() {
    try {
      await accountApi.logout();
    } catch {
      // Clear the browser session even if the API is unavailable.
    }
    clearAuthSession();
    onClose();
  }

  if (!isOpen) return null;

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />

      <div className="modal" dir="rtl" role="dialog" aria-modal="true">
        {/* زر الإغلاق (أعلى اليمين) */}
        <button className="modal__close" onClick={onClose} aria-label="إغلاق">
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>

        <div className="modal__wrapper">
          {/* المحتوى الرئيسي (يمين) — أول عنصر في RTL */}
          <div className="modal__main">
            {/* Profile */}
            <div className="modal__profile">
              <div className="modal__avatar-row">
                <span className="modal__line" />
                <div className="modal__avatar">
                  {user?.avatar_url ? <img src={user.avatar_url} alt="" /> : <i className="fa-solid fa-user" aria-hidden="true"></i>}
                </div>
                <span className="modal__line" />
              </div>

              <p className="modal__welcome">{user ? `مرحبًا ${user.name}` : 'مرحبًا بك سجل الدخول أو أنشئ حساب جديد'}</p>

              <div className="modal__auth-buttons">
                {user ? (
                  <>
                    <Link to={`/profile/${user.id}`} className="modal__btn modal__btn--primary" onClick={onClose}>
                      <i className="fa-solid fa-user" aria-hidden="true"></i>
                      <span>ملفي الشخصي</span>
                    </Link>
                    <button type="button" className="modal__btn modal__btn--secondary" onClick={() => void logout()}>
                      <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
                      <span>تسجيل الخروج</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="modal__btn modal__btn--primary" onClick={onClose}>
                      <i className="fa-solid fa-user" aria-hidden="true"></i>
                      <span>تسجيل الدخول</span>
                    </Link>
                    <Link to="/register" className="modal__btn modal__btn--secondary" onClick={onClose}>
                      <i className="fa-solid fa-plus" aria-hidden="true"></i>
                      <span>إنشاء حساب جديد</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Grid: الترتيب مطابق للصورة في RTL */}
            <div className="modal__menu-grid">
              <Link to="/browse" className="modal__menu-card" onClick={onClose}>
                <i className="fa-solid fa-magnifying-glass modal__menu-icon" aria-hidden="true"></i>
                <span className="modal__menu-title">التصفح</span>
                <span className="modal__menu-subtitle">ابحث عن ما تحتاجه</span>
              </Link>

              <Link to="/wallet" className="modal__menu-card" onClick={onClose}>
                <i className="fa-solid fa-wallet modal__menu-icon modal__menu-icon--navy" aria-hidden="true"></i>
                <span className="modal__menu-title">المحفظة</span>
                <span className="modal__menu-subtitle">إدارة رصيدك ومعاملاتك</span>
              </Link>

              <Link to="/favorites" className="modal__menu-card" onClick={onClose}>
                <i className="fa-solid fa-heart modal__menu-icon" aria-hidden="true"></i>
                <span className="modal__menu-title">المفضلة</span>
                <span className="modal__menu-subtitle">احفظ ما تحبه</span>
              </Link>

              <Link to="/my-ads" className="modal__menu-card" onClick={onClose}>
                <i className="fa-solid fa-bullhorn modal__menu-icon" aria-hidden="true"></i>
                <span className="modal__menu-title">إعلاناتي</span>
                <span className="modal__menu-subtitle">أعلن عن منتجاتك</span>
              </Link>
            </div>

            {/* Footer links */}
            <nav className="modal__footer-links">
              <a href="#contact" className="modal__footer-link">
                <i className="fa-solid fa-phone modal__footer-icon" aria-hidden="true"></i>
                <span>تواصل معنا</span>
              </a>

              <span className="modal__footer-divider" />

              <a href="#help" className="modal__footer-link modal__footer-link--help">
                <i className="fa-solid fa-circle-question modal__footer-icon" aria-hidden="true"></i>
                <span>المساعدة والشروط القانونية</span>
                <i className="fa-solid fa-chevron-left modal__footer-arrow" aria-hidden="true"></i>
              </a>
            </nav>
          </div>

          {/* البانر (يسار) — الصورة بتاعتك */}
          <div className="modal__banner">
            <img src={BANNER_SRC} alt="لقطة - كل ما تحتاجه في مكان واحد" />
          </div>
        </div>
      </div>
    </>
  );
}
