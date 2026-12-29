# مرجع سريع - Quick Reference 🚀

## 📁 مكان كل شيء

### CSS
```
أين أجد تنسيقات...؟

Header          → styles/layout/Header.css
Hero/Banner     → styles/components/HeroSection.css
Modal           → styles/components/Modal.css
Featured Cards  → styles/components/FeaturedListings.css
Fonts           → styles/base/fonts.css
Variables       → styles/base/variables.css
Master File     → styles/main.css
```

### Components
```
أين أجد المكونات...؟

Header          → components/layout/Header.tsx
Footer          → components/layout/Footer.tsx
Sidebar         → components/layout/Sidebar.tsx
Hero            → components/sections/HeroSection.tsx
Featured        → components/sections/FeaturedListings.tsx
Export Hub      → components/index.ts
```

### Data & Config
```
البيانات والإعدادات...؟

Mock Data       → data/mockData.ts
Brand Info      → config/brand.ts
Types           → types/listing.ts
Helpers         → utils/helpers.ts
```

## 🔧 الأوامر المفيدة

```bash
# التطوير
npm run dev              # تشغيل السيرفر المحلي (http://localhost:5173)

# البناء
npm run build            # بناء للإنتاج
npm run preview          # معاينة البناء

# الفحص
npm run lint             # فحص الكود
```

## 📝 إضافة مكون جديد

### 1. إنشاء الملف
```bash
# مكون Layout
src/components/layout/Navigation.tsx

# مكون Section
src/components/sections/AboutSection.tsx

# مكون Common
src/components/common/Button.tsx
```

### 2. إنشاء CSS
```bash
src/styles/components/Navigation.css
```

### 3. التصدير
```ts
// في components/[folder]/index.ts
export { Navigation } from './Navigation';
```

### 4. الاستيراد في CSS
```css
/* في styles/main.css */
@import './components/Navigation.css';
```

### 5. الاستخدام
```tsx
import { Navigation } from './components';
```

## 🎨 الألوان السريعة

```css
--navy: #082B68           /* الأزرق الداكن */
--blue: #159CEB           /* الأزرق الفاتح */
--orange: #FF9800         /* البرتقالي */
--border: #DCE6F5         /* الحدود */
```

## 📱 Breakpoints

```css
/* Mobile */
@media (max-width: 768px) { }

/* Tablet */
@media (max-width: 1200px) { }

/* Desktop */
@media (min-width: 1200px) { }
```

## 🧩 استيراد Components

```tsx
// طريقة واحدة - الكل من مكان واحد
import { 
  Header, 
  Footer, 
  HeroSection, 
  FeaturedListings 
} from './components';

// أو من المجموعة المحددة
import { Header } from './components/layout';
import { HeroSection } from './components/sections';
```

## 📚 التوثيق السريع

| المشكلة | الحل |
|---------|------|
| فهم الهيكل | `docs/PROJECT_STRUCTURE.md` |
| قبل وبعد | `docs/BEFORE_AFTER.md` |
| Featured Section | `docs/FEATURED_SECTION.md` |
| التحسينات | `docs/FEATURED_IMPROVEMENTS.md` |
| البدء السريع | `docs/QUICK_START.md` |

## 🐛 حل المشاكل الشائعة

### خطأ في الـ Import
```tsx
// ❌ خطأ
import { Header } from './components/Header';

// ✅ صح
import { Header } from './components';
```

### CSS لا يعمل
```tsx
// ❌ خطأ
import './App.css';

// ✅ صح
import './styles/main.css';
```

### TypeScript Error
```bash
# تأكد من المسارات النسبية
// في components/layout/
'../../data/mockData'    // ✅
'../data/mockData'       // ❌
```

## 🔍 البحث السريع

### البحث في الكود
```bash
# Windows
findstr /s /i "search_term" *.tsx

# معين
findstr /s /i "Button" src\components\*.tsx
```

### البحث في CSS
```bash
findstr /s /i ".header" src\styles\*.css
```

## ✅ Checklist قبل Commit

- [ ] الكود يعمل (`npm run dev`)
- [ ] البناء ينجح (`npm run build`)
- [ ] لا أخطاء TypeScript
- [ ] CSS محدّث في `main.css`
- [ ] Exports محدّثة في `index.ts`
- [ ] التوثيق محدّث (إن لزم)

## 🎯 الملفات الأساسية

| الملف | الغرض |
|------|-------|
| `src/App.tsx` | المكون الرئيسي |
| `src/main.tsx` | نقطة الدخول |
| `src/styles/main.css` | CSS الرئيسي |
| `src/components/index.ts` | Hub التصدير |
| `README.md` | التوثيق الشامل |

## 💡 نصائح سريعة

1. **دائماً استخدم index.ts** للتصدير
2. **لا تكتب CSS مباشرة في Component** - استخدم ملف منفصل
3. **اتبع BEM** في تسمية Classes
4. **تأكد من المسارات** بعد نقل الملفات
5. **اختبر على كل الشاشات** (Mobile, Tablet, Desktop)

## 🚨 ممنوع!

❌ تعديل `node_modules/`
❌ كتابة CSS inline في JSX
❌ استيراد مباشر بدون index.ts
❌ نسيان تحديث main.css
❌ ترك console.log في الكود النهائي

## ✅ مستحسن!

✓ استخدام TypeScript Types
✓ كتابة Comments للأكواد المعقدة
✓ اختبار البناء قبل Push
✓ تحديث التوثيق
✓ اتباع معايير المشروع

---

**احفظ هذا الملف كمرجع سريع! 📌**
