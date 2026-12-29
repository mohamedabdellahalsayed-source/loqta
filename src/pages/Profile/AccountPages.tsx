import { Link } from "react-router-dom";
import { getAuthUser } from "../../services/auth";
import "./AccountPages.css";

const invoices = [
  {
    id: "INV-1048",
    date: "12 ديسمبر 2025",
    description: "إعلان مميز · تويوتا كورولا 2020",
    amount: "250 ج.م",
    status: "مدفوعة",
  },
  {
    id: "INV-1032",
    date: "28 نوفمبر 2025",
    description: "تجديد إعلان · هوندا سيفيك 2021",
    amount: "150 ج.م",
    status: "مدفوعة",
  },
  {
    id: "INV-1017",
    date: "04 نوفمبر 2025",
    description: "إعلان مميز · مرسيدس C200",
    amount: "250 ج.م",
    status: "قيد الانتظار",
  },
];

function AccountPageFrame({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const currentUser = getAuthUser();
  const profileHref = currentUser ? `/profile/${currentUser.id}` : "/login";
  return (
    <main className="account-page" dir="rtl">
      <nav className="account-crumbs">
        <Link to={profileHref}>الملف الشخصي</Link>
        <i className="fa-solid fa-chevron-left" />
        <span>{title}</span>
      </nav>
      <header className="account-page__header">
        <Link className="account-page__back" to={profileHref}>
          <i className="fa-solid fa-arrow-right" /> رجوع للبروفايل
        </Link>
        <div>
          <span>إعدادات الحساب</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      {children}
    </main>
  );
}

export function InvoiceHistory() {
  return (
    <AccountPageFrame
      title="سجل الفواتير والمدفوعات"
      description="راجع تفاصيل فواتيرك وحالة كل عملية دفع."
    >
      <section className="invoice-summary">
        <article>
          <span className="invoice-summary__icon">
            <i className="fa-solid fa-receipt" />
          </span>
          <div>
            <small>إجمالي الفواتير</small>
            <strong>3 فواتير</strong>
          </div>
        </article>
        <article>
          <span className="invoice-summary__icon invoice-summary__icon--green">
            <i className="fa-solid fa-circle-check" />
          </span>
          <div>
            <small>عمليات مكتملة</small>
            <strong>2 مدفوعة</strong>
          </div>
        </article>
        <article>
          <span className="invoice-summary__icon invoice-summary__icon--orange">
            <i className="fa-regular fa-clock" />
          </span>
          <div>
            <small>تحتاج متابعة</small>
            <strong>عملية واحدة</strong>
          </div>
        </article>
      </section>
      <section className="account-panel invoice-panel">
        <header className="account-panel__heading">
          <div>
            <h2>كل الفواتير</h2>
            <p>آخر عمليات الحساب</p>
          </div>
          <label>
            الحالة{" "}
            <select defaultValue="all">
              <option value="all">كل الحالات</option>
              <option>مدفوعة</option>
              <option>قيد الانتظار</option>
            </select>
          </label>
        </header>
        <div className="invoice-table-wrap">
          <table className="invoice-table">
            <thead>
              <tr>
                <th>رقم الفاتورة</th>
                <th>التاريخ</th>
                <th>التفاصيل</th>
                <th>المبلغ</th>
                <th>الحالة</th>
                <th>الفاتورة</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>
                    <strong>{invoice.id}</strong>
                  </td>
                  <td>{invoice.date}</td>
                  <td>{invoice.description}</td>
                  <td className="invoice-table__amount">{invoice.amount}</td>
                  <td>
                    <span
                      className={`invoice-status ${invoice.status === "مدفوعة" ? "is-paid" : "is-pending"}`}
                    >
                      <i
                        className={`fa-solid ${invoice.status === "مدفوعة" ? "fa-circle-check" : "fa-clock"}`}
                      />{" "}
                      {invoice.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="invoice-download"
                      type="button"
                      aria-label={`تحميل فاتورة ${invoice.id}`}
                    >
                      <i className="fa-solid fa-download" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AccountPageFrame>
  );
}

export function BusinessConversion() {
  return (
    <AccountPageFrame
      title="التحويل إلى حساب شركة"
      description="أضف بيانات شركتك لعرض نشاطك التجاري على لقطة."
    >
      <div className="business-layout">
        <section className="account-panel business-form-panel">
          <header className="account-panel__heading">
            <div>
              <h2>بيانات الشركة</h2>
              <p>أدخل المعلومات الأساسية لملف الشركة</p>
            </div>
            <span className="business-step">الخطوة 1 من 2</span>
          </header>
          <form className="business-form">
            <label>
              اسم الشركة <em>*</em>
              <input required placeholder="اكتب الاسم التجاري" />
            </label>
            <label>
              نوع النشاط <em>*</em>
              <select required defaultValue="">
                <option value="" disabled>
                  اختار نوع النشاط
                </option>
                <option>تجارة السيارات</option>
                <option>العقارات</option>
                <option>الإلكترونيات</option>
                <option>خدمات أخرى</option>
              </select>
            </label>
            <label>
              رقم السجل التجاري
              <input placeholder="اختياري" />
            </label>
            <label>
              البريد الإلكتروني للشركة
              <input type="email" placeholder="name@company.com" />
            </label>
            <label className="business-form__wide">
              عنوان الشركة
              <input placeholder="المحافظة، المدينة، الشارع" />
            </label>
            <label className="business-form__wide">
              نبذة عن النشاط
              <textarea
                rows={4}
                placeholder="اكتب نبذة مختصرة عن شركتك وخدماتها"
              />
            </label>
            <div className="business-form__actions">
              <Link to={getAuthUser() ? `/profile/${getAuthUser()?.id}` : "/login"}>رجوع</Link>
              <button type="button">
                متابعة <i className="fa-solid fa-arrow-left" />
              </button>
            </div>
          </form>
        </section>
        <aside className="business-benefits">
          <span className="business-benefits__icon">
            <i className="fa-regular fa-building" />
          </span>
          <h2>حساب شركة على لقطة</h2>
          <p>
            اعرض نشاطك التجاري بشكل احترافي وسهّل على العملاء الوصول إلى
            منتجاتك.
          </p>
          <ul>
            <li>
              <i className="fa-solid fa-check" /> صفحة مخصصة لنشاطك
            </li>
            <li>
              <i className="fa-solid fa-check" /> إدارة إعلانات الشركة
            </li>
            <li>
              <i className="fa-solid fa-check" /> إبراز بيانات التواصل
            </li>
          </ul>
        </aside>
      </div>
    </AccountPageFrame>
  );
}
