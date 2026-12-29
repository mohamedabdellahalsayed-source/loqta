# قسم العقارات المميزة - Featured Listings Section

## نظرة عامة
تم إنشاء قسم جديد لعرض العقارات المميزة بتصميم جذاب وعصري يتماشى مع تصميم الموقع.

## الملفات المضافة والمعدلة

### 1. Component جديد
**الملف:** `src/components/FeaturedListings.tsx`

#### المميزات:
- عرض grid متجاوب مع كارد كبير وأربعة كروت صغيرة
- زر المفضلة (favorite) لكل عقار
- تنسيق الأسعار باللغة العربية
- Hover effects جذابة
- تصميم responsive لجميع الشاشات

### 2. البيانات
**الملف:** `src/data/mockData.ts`

تم إضافة:
```typescript
export const featuredRealEstate: Listing[]
```
يحتوي على 5 عقارات مميزة:
1. فيلا طريق سهل السلماني - 90,000,000 ج.م
2. شقة 143 متر كمبوند اورا 1 - 6,000,000 ج.م
3. شقة ممتاز للبيع في الإبراهيمية - 9,000,000 ج.م
4. شقة كمبوند ولاية الشيخ زايد - 11,470,000 ج.م
5. شقة أول سكن - 8,200,000 ج.م

### 3. التصميم (CSS)
**الملف:** `src/App.css`

تم إضافة:
- `.featured-listings` - Container الرئيسي
- `.featured-card` - تصميم الكروت
- `.featured-card--large` - الكارد الكبير
- `.featured-card--small` - الكروت الصغيرة
- Responsive breakpoints للموبايل والتابلت

#### المميزات البصرية:
- تدرج لوني على الصور (Gradient overlay)
- أيقونة القلب للمفضلة
- Badge للعقارات المؤكدة (verified)
- Hover animations ناعمة
- ظلال ديناميكية (box-shadow)

### 4. التطبيق الرئيسي
**الملف:** `src/App.tsx`

تم إضافة:
```tsx
import { FeaturedListings } from './components/FeaturedListings';
import { featuredRealEstate } from './data/mockData';

<FeaturedListings listings={featuredRealEstate} title="مميز" />
```

## التخصيص

### تغيير العنوان
```tsx
<FeaturedListings 
  listings={featuredRealEstate} 
  title="عقارات مميزة" 
/>
```

### تغيير البيانات
عدّل محتوى `featuredRealEstate` في `src/data/mockData.ts`

### تخصيص الألوان
في `src/App.css`:
```css
.featured-listings {
  --navy: #082B68;    /* اللون الأزرق الداكن */
  --blue: #159CEB;    /* اللون الأزرق الفاتح */
  --orange: #FF9800;  /* اللون البرتقالي للأسعار */
}
```

## Responsive Breakpoints

### Desktop (أكثر من 1024px)
- Grid من عمودين: كارد كبير + 4 كروت صغيرة (2×2)

### Tablet (768px - 1024px)
- عمود واحد: الكارد الكبير في الأعلى
- 4 كروت صغيرة (2×2) في الأسفل

### Mobile (أقل من 768px)
- عمود واحد: جميع الكروت بنفس العرض
- الكارد الكبير بارتفاع 300px
- الكروت الصغيرة بارتفاع 200px

## الاستخدام

### البناء
```bash
npm run build
```

### التطوير
```bash
npm run dev
```

## الملاحظات
- جميع الصور تستخدم lazy loading لتحسين الأداء
- الأنيميشن يتم تعطيلها للمستخدمين الذين يفضلون تقليل الحركة (prefers-reduced-motion)
- التصميم متوافق مع RTL (Right to Left)
- الكود يتبع معايير accessibility الأساسية

## المستقبل
يمكن تطوير القسم بإضافة:
- سلايدر للعقارات المميزة
- فلترة حسب السعر أو المنطقة
- ربط مع API حقيقي
- صفحة تفاصيل العقار
- نظام التقييمات والمراجعات
