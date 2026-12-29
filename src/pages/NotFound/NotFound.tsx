import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section dir="rtl" style={{ padding: '72px 20px', minHeight: '60vh', textAlign: 'center', fontFamily: 'Cairo, sans-serif' }}>
      <h1 style={{ fontSize: 96, color: '#082B68', margin: 0 }}>404</h1>
      <p style={{ fontSize: 22, color: '#667085', margin: '16px 0 30px' }}>الصفحة اللي بتدور عليها مش موجودة.</p>
      <Link to="/" style={{ display: 'inline-block', padding: '12px 28px', background: '#082B68', color: '#fff', borderRadius: 8, textDecoration: 'none', fontSize: 17 }}>العودة للرئيسية</Link>
    </section>
  );
}
