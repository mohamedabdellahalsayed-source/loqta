import { Link } from 'react-router-dom';
import './About.css';

const safetyTips = [
  'قابل البائع في مكان عام، واصطحب شخصًا معك عند الحاجة.',
  'عاين المنتج بنفسك وتأكد من حالته ومواصفاته قبل الدفع.',
  'لا ترسل مقدمًا أو تشارك بيانات البطاقة أو كلمات المرور.',
  'استخدم بيانات الإعلان للتواصل، وبلّغنا عن أي إعلان مريب.',
];

export function About() {
  return (
    <main className="about-page" dir="rtl">
      <section className="about-hero" id="about">
        <span><i className="fa-solid fa-circle-info" /> عن لقطة</span>
        <h1>كل حاجة ليها لقطة</h1>
        <p>لقطة منصة مصرية للإعلانات المبوبة، بتجمع البائعين والمشترين في مكان واحد وبتسهّل اكتشاف السيارات والعقارات والمنتجات والخدمات.</p>
        <Link to="/listings"><i className="fa-solid fa-magnifying-glass" /> تصفح الإعلانات</Link>
      </section>

      <div className="about-content">
        <section className="about-card" id="how-to-post">
          <span className="about-card__icon"><i className="fa-solid fa-bullhorn" /></span>
          <div><h2>كيفية نشر إعلان</h2><p>سجّل الدخول، اضغط «أضف إعلانك»، اختار القسم والتصنيف الفرعي، اكتب بيانات المنتج وارفع صوره، وبعدها أرسل الإعلان للمراجعة.</p><Link to="/post-ad">ابدأ إضافة إعلان <i className="fa-solid fa-arrow-left" /></Link></div>
        </section>

        <section className="about-card" id="safety">
          <span className="about-card__icon about-card__icon--orange"><i className="fa-solid fa-shield-halved" /></span>
          <div><h2>نصائح الأمان</h2><ul>{safetyTips.map((tip) => <li key={tip}>{tip}</li>)}</ul></div>
        </section>

        <section className="about-card" id="faq">
          <span className="about-card__icon"><i className="fa-regular fa-circle-question" /></span>
          <div><h2>الأسئلة الشائعة</h2><details><summary>إزاي أضيف إعلان؟</summary><p>من زر «أضف إعلانك» بعد تسجيل الدخول، اتبع خطوات القسم والتفاصيل والصور والنشر.</p></details><details><summary>ليه إعلاني مش ظاهر؟</summary><p>الإعلانات الجديدة بتدخل المراجعة، وبتظهر للمستخدمين بعد اعتمادها.</p></details><details><summary>إزاي أتواصل مع البائع؟</summary><p>افتح الإعلان واستخدم بيانات التواصل أو ملف المعلن المتاح فيه.</p></details></div>
        </section>

        <section className="about-card" id="privacy">
          <span className="about-card__icon"><i className="fa-solid fa-user-shield" /></span>
          <div><h2>سياسة الخصوصية</h2><p>نستخدم بيانات الحساب والإعلانات لتشغيل المنصة وإدارة الخدمات المرتبطة بها. لا تشارك كلمة المرور أو رموز التحقق مع أي شخص. للاستفسارات المتعلقة ببياناتك، <a href="mailto:support@laqta.com?subject=الخصوصية">تواصل مع الدعم</a>.</p></div>
        </section>

        <section className="about-card" id="terms">
          <span className="about-card__icon about-card__icon--orange"><i className="fa-solid fa-file-contract" /></span>
          <div><h2>الشروط والأحكام</h2><p>باستخدام لقطة، تأكد من دقة معلومات إعلانك، واحترام حقوق الآخرين، وعدم نشر محتوى مخالف للقوانين. قد تتم مراجعة الإعلان أو إيقافه عند مخالفة هذه الإرشادات.</p></div>
        </section>

        <section className="about-card" id="cookies">
          <span className="about-card__icon"><i className="fa-solid fa-cookie-bite" /></span>
          <div><h2>ملفات الارتباط والتخزين</h2><p>يستخدم الموقع تخزين المتصفح للاحتفاظ بجلسة تسجيل الدخول وبعض تفضيلات وتجهيزات العرض. يمكنك تسجيل الخروج أو مسح بيانات الموقع من إعدادات المتصفح.</p></div>
        </section>

        <section className="about-contact" id="contact">
          <div><h2>محتاج مساعدة؟</h2><p>فريق لقطة جاهز يستقبل استفساراتك عبر البريد الإلكتروني.</p></div>
          <a href="mailto:support@laqta.com"><i className="fa-regular fa-envelope" /> support@laqta.com</a>
        </section>
      </div>
    </main>
  );
}
