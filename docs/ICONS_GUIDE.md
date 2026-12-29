# دليل الأيقونات - Font Awesome

## 📦 المكتبة المستخدمة

**Font Awesome Free 6.x**
- مكتبة أيقونات احترافية
- أكثر من 2000 أيقونة مجانية
- دعم كامل للعربية و RTL
- خفيفة وسريعة

---

## 🎨 الأيقونات المستخدمة في المشروع

### 🏠 الأقسام الرئيسية (Categories)

| القسم | الأيقونة | الكود |
|------|---------|------|
| السيارات والمركبات | <i class="fa-solid fa-car"></i> | `fa-car` |
| العقارات | <i class="fa-solid fa-building"></i> | `fa-building` |
| الموبايلات | <i class="fa-solid fa-mobile-screen-button"></i> | `fa-mobile-screen-button` |
| الإلكترونيات | <i class="fa-solid fa-laptop"></i> | `fa-laptop` |
| الأثاث والمنزل | <i class="fa-solid fa-couch"></i> | `fa-couch` |
| الملابس والأزياء | <i class="fa-solid fa-shirt"></i> | `fa-shirt` |
| الوظائف | <i class="fa-solid fa-briefcase"></i> | `fa-briefcase` |
| الخدمات | <i class="fa-solid fa-screwdriver-wrench"></i> | `fa-screwdriver-wrench` |
| معدات المطاعم | <i class="fa-solid fa-utensils"></i> | `fa-utensils` |
| المعدات الصناعية | <i class="fa-solid fa-industry"></i> | `fa-industry` |
| مستلزمات الأطفال | <i class="fa-solid fa-baby-carriage"></i> | `fa-baby-carriage` |
| الرياضة والهوايات | <i class="fa-solid fa-futbol"></i> | `fa-futbol` |

---

### 🔍 أيقونات البحث والتنقل

| الاستخدام | الأيقونة | الكود |
|----------|---------|------|
| البحث | <i class="fa-solid fa-magnifying-glass"></i> | `fa-magnifying-glass` |
| الأقسام | <i class="fa-solid fa-layer-group"></i> | `fa-layer-group` |
| الموقع | <i class="fa-solid fa-location-dot"></i> | `fa-location-dot` |
| السهم (بحث) | <i class="fa-solid fa-arrow-left"></i> | `fa-arrow-left` |
| القائمة (موبايل) | <i class="fa-solid fa-bars"></i> | `fa-bars` |
| الكاميرا (شعار) | <i class="fa-solid fa-camera"></i> | `fa-camera` |

---

### ❤️ أيقونات التفاعل

| الاستخدام | الأيقونة | الكود |
|----------|---------|------|
| مفضلة (فارغة) | <i class="fa-regular fa-heart"></i> | `fa-regular fa-heart` |
| مفضلة (ممتلئة) | <i class="fa-solid fa-heart"></i> | `fa-solid fa-heart` |
| إضافة | <i class="fa-solid fa-plus"></i> | `fa-plus` |
| إغلاق | <i class="fa-solid fa-xmark"></i> | `fa-xmark` |

---

### 📱 أيقونات بيانات الإعلان

| الاستخدام | الأيقونة | الكود |
|----------|---------|------|
| القسم | <i class="fa-solid fa-layer-group"></i> | `fa-layer-group` |
| الموقع | <i class="fa-solid fa-location-dot"></i> | `fa-location-dot` |
| الوقت | <i class="fa-regular fa-clock"></i> | `fa-regular fa-clock` |
| موثق | <i class="fa-solid fa-circle-check"></i> | `fa-circle-check` |

---

### 🛡️ أيقونات قسم الثقة

| الميزة | الأيقونة | الكود |
|-------|---------|------|
| بائعون موثقون | <i class="fa-solid fa-circle-check"></i> | `fa-circle-check` |
| تجربة سهلة | <i class="fa-solid fa-bolt"></i> | `fa-bolt` |
| بحث ذكي | <i class="fa-solid fa-magnifying-glass"></i> | `fa-magnifying-glass` |
| أمان | <i class="fa-solid fa-shield-halved"></i> | `fa-shield-halved` |

---

### 📲 أيقونات التطبيق

| الاستخدام | الأيقونة | الكود |
|----------|---------|------|
| موبايل | <i class="fa-solid fa-mobile-screen-button"></i> | `fa-mobile-screen-button` |
| App Store | <i class="fa-brands fa-apple"></i> | `fa-apple` |
| Google Play | <i class="fa-brands fa-google-play"></i> | `fa-google-play` |

---

### 🌐 أيقونات التواصل الاجتماعي

| المنصة | الأيقونة | الكود |
|-------|---------|------|
| فيسبوك | <i class="fa-brands fa-facebook-f"></i> | `fa-facebook-f` |
| إنستجرام | <i class="fa-brands fa-instagram"></i> | `fa-instagram` |
| تويتر/X | <i class="fa-brands fa-x-twitter"></i> | `fa-x-twitter` |
| يوتيوب | <i class="fa-brands fa-youtube"></i> | `fa-youtube` |

---

### 📂 أيقونات الحالات

| الحالة | الأيقونة | الكود |
|-------|---------|------|
| لا توجد نتائج | <i class="fa-regular fa-folder-open"></i> | `fa-regular fa-folder-open` |

---

## 🎯 كيفية الاستخدام

### في React Components

```tsx
// أيقونة solid (ممتلئة)
<i className="fa-solid fa-car"></i>

// أيقونة regular (فارغة)
<i className="fa-regular fa-heart"></i>

// أيقونة brands (علامات تجارية)
<i className="fa-brands fa-facebook-f"></i>
```

### في CSS

```css
/* يمكنك تخصيص الأيقونة */
.my-icon {
  font-size: 2rem;
  color: var(--primary-green);
}
```

---

## 🔄 تغيير الأيقونات

### 1. اختيار أيقونة جديدة
زور موقع Font Awesome:
https://fontawesome.com/icons

### 2. البحث عن الأيقونة
- ابحث بالإنجليزية (مثال: "car", "home", "phone")
- اختر من الأيقونات المجانية (Free)

### 3. نسخ اسم الأيقونة
مثال: `fa-car`

### 4. استبدالها في الكود

**في mockData.ts:**
```typescript
{ id: '1', name: 'السيارات', slug: 'cars', icon: 'fa-car' }
```

**في Components:**
```tsx
<i className={`fa-solid ${category.icon}`}></i>
```

---

## 🎨 أنواع الأيقونات

### Solid (ممتلئة) - الأكثر استخداماً
```tsx
<i className="fa-solid fa-heart"></i>
```
استخدمها للأيقونات الرئيسية والمهمة

### Regular (فارغة/خط رفيع)
```tsx
<i className="fa-regular fa-heart"></i>
```
استخدمها للأيقونات الثانوية أو الحالة الافتراضية

### Brands (علامات تجارية)
```tsx
<i className="fa-brands fa-facebook"></i>
```
فقط للعلامات التجارية (فيسبوك، تويتر، إلخ)

---

## 📐 تخصيص الحجم

### الأحجام الافتراضية في المشروع

```css
/* أيقونات الأقسام */
.category-card__icon {
  font-size: 3rem;      /* 48px */
}

/* أيقونات البحث */
.search-bar__icon {
  font-size: 1.125rem;  /* 18px */
}

/* أيقونات الثقة */
.trust-item__icon {
  font-size: 1.75rem;   /* 28px */
}

/* أيقونات الحالة الفارغة */
.empty-state__icon {
  font-size: 4rem;      /* 64px */
}
```

### تخصيص الحجم مباشرة

```tsx
<i className="fa-solid fa-car" style={{ fontSize: '2rem' }}></i>
```

أو استخدم كلاسات Font Awesome المدمجة:
```tsx
<i className="fa-solid fa-car fa-2x"></i>  {/* ضعف الحجم */}
<i className="fa-solid fa-car fa-3x"></i>  {/* ثلاثة أضعاف */}
<i className="fa-solid fa-car fa-lg"></i>  {/* كبير */}
<i className="fa-solid fa-car fa-sm"></i>  {/* صغير */}
```

---

## 🎨 تخصيص اللون

### من خلال CSS

```css
.my-green-icon {
  color: var(--primary-green);
}
```

### مباشرة في الكود

```tsx
<i className="fa-solid fa-heart" style={{ color: '#1E8B69' }}></i>
```

---

## ✨ تأثيرات خاصة

### دوران
```tsx
<i className="fa-solid fa-spinner fa-spin"></i>
```

### نبض
```tsx
<i className="fa-solid fa-heart fa-beat"></i>
```

### قلب (للRTL)
```tsx
<i className="fa-solid fa-arrow-left fa-flip-horizontal"></i>
```

---

## 📱 أيقونات إضافية مقترحة

### للأقسام الجديدة

| القسم المقترح | الأيقونة | الكود |
|--------------|---------|------|
| الحيوانات الأليفة | <i class="fa-solid fa-paw"></i> | `fa-paw` |
| الكتب | <i class="fa-solid fa-book"></i> | `fa-book` |
| الألعاب | <i class="fa-solid fa-gamepad"></i> | `fa-gamepad` |
| الموسيقى | <i class="fa-solid fa-music"></i> | `fa-music` |
| الطعام | <i class="fa-solid fa-utensils"></i> | `fa-utensils` |
| النقل | <i class="fa-solid fa-truck"></i> | `fa-truck` |
| الحدائق | <i class="fa-solid fa-seedling"></i> | `fa-seedling` |

---

## 🔧 استكشاف الأخطاء

### الأيقونة لا تظهر

**السبب:** Font Awesome غير محمّل
**الحل:**
```typescript
// تأكد من وجود هذا السطر في src/main.tsx
import '@fortawesome/fontawesome-free/css/all.min.css'
```

### الأيقونة تظهر كصندوق فارغ

**السبب:** اسم الأيقونة خاطئ أو النوع خاطئ
**الحل:**
- تأكد من الاسم الصحيح من موقع Font Awesome
- تأكد من استخدام النوع الصحيح (solid, regular, brands)

### الأيقونة صغيرة جداً

**الحل:**
```css
i {
  font-size: 1.5rem; /* أو أي حجم تريده */
}
```

---

## 📚 مراجع مفيدة

### مواقع رسمية
- **Font Awesome:** https://fontawesome.com
- **Gallery:** https://fontawesome.com/icons
- **Documentation:** https://fontawesome.com/docs

### بحث عن أيقونات
- ابحث بالإنجليزية في الموقع
- استخدم الفلاتر: Free, Solid, Regular, Brands
- انسخ اسم الكلاس مباشرة

---

## 🎉 مميزات Font Awesome في المشروع

✅ **أيقونات احترافية** - تصميم متسق وجميل  
✅ **قابلة للتخصيص** - حجم، لون، تأثيرات  
✅ **خفيفة الوزن** - تحميل سريع  
✅ **دعم RTL** - مثالية للعربية  
✅ **SVG داخلي** - جودة عالية على أي شاشة  
✅ **مجانية** - أكثر من 2000 أيقونة  
✅ **تحديثات منتظمة** - أيقونات جديدة باستمرار  
✅ **متصفحات حديثة** - دعم ممتاز  

---

## 💡 نصائح للاستخدام الأمثل

1. **استخدم Solid للأهمية** - الأيقونات الممتلئة تجذب الانتباه
2. **Regular للحالات الافتراضية** - مثل القلب قبل الإضافة للمفضلة
3. **حافظ على التناسق** - استخدم نفس النمط في كل المشروع
4. **اللون مهم** - استخدم ألوان البراند للأيقونات الرئيسية
5. **الحجم المناسب** - لا تجعل الأيقونات كبيرة جداً أو صغيرة جداً
6. **aria-label للوصولية** - أضف وصف نصي للأيقونات المهمة

---

**تم التحديث:** يناير 2025  
**المشروع:** لقطة (LAQTA)  
**المكتبة:** Font Awesome Free 6.x  
**الحالة:** ✅ مفعّل في المشروع

---

**كل حاجة ليها لقطة!** 🎨
