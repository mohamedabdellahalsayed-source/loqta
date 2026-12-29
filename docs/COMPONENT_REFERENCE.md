# LAQTA Component Reference

Quick reference guide for all components in the LAQTA homepage.

---

## 📦 Component Hierarchy

```
HomePage
├── AnnouncementBar
├── Header
├── HeroSection
├── CategoriesSection
│   └── CategoryCard (×12)
├── FeaturedListingsSection
│   └── ListingCard (×6)
├── LatestListingsSection
│   └── ListingCard (×8)
├── TrustSection
├── HowItWorksSection
├── SellCTASection
├── AppPromotionSection
└── Footer
```

---

## 🧩 Component Details

### AnnouncementBar
**File:** `src/components/AnnouncementBar.tsx`

**Purpose:** Dismissible announcement banner

**Props:** None

**State:**
- `isVisible: boolean` - Controls banner visibility

**Interactions:**
- Close button dismisses banner

**CSS Classes:**
- `.announcement-bar`
- `.announcement-bar__content`
- `.announcement-bar__close`

---

### Header
**File:** `src/components/Header.tsx`

**Purpose:** Main site navigation header

**Props:** None

**State:**
- `mobileMenuOpen: boolean` - Mobile menu toggle state

**Features:**
- Logo with camera emoji
- Brand name (Arabic + English)
- 6 navigation links
- Favorite button
- Login/Register buttons
- "Add Listing" CTA button
- Mobile menu toggle

**CSS Classes:**
- `.header`
- `.header__container`
- `.header__logo`
- `.header__nav`
- `.header__actions`
- `.header__btn`

**Responsive:**
- Desktop: Full navigation visible
- < 1024px: Navigation hidden, mobile toggle shown

---

### HeroSection
**File:** `src/components/HeroSection.tsx`

**Purpose:** Hero section with search interface

**Props:** None

**State:**
- `searchQuery: string` - Search input value
- `selectedCategory: string` - Selected category slug
- `selectedGovernorate: string` - Selected governorate slug

**Features:**
- Gradient background
- Main headline and description
- Search form with 4 fields:
  1. Search input
  2. Category dropdown
  3. Location dropdown
  4. Search button
- 6 quick search suggestions

**Interactions:**
- Form submission (console.log)
- Suggestion click populates search
- Dropdown changes update state

**CSS Classes:**
- `.hero`
- `.search-bar`
- `.search-bar__form`
- `.search-suggestions`

---

### CategoryCard
**File:** `src/components/CategoryCard.tsx`

**Purpose:** Reusable category display card

**Props:**
```typescript
interface CategoryCardProps {
  category: Category;
}
```

**Features:**
- Category icon (emoji)
- Category name
- Optional listing count
- Clickable
- Hover effects

**CSS Classes:**
- `.category-card`
- `.category-card__icon`
- `.category-card__name`
- `.category-card__count`

---

### ListingCard
**File:** `src/components/ListingCard.tsx`

**Purpose:** Reusable listing display card

**Props:**
```typescript
interface ListingCardProps {
  listing: Listing;
}
```

**State:**
- `isFavorite: boolean` - Favorite toggle state

**Features:**
- Listing image with lazy loading
- Featured badge (conditional)
- Favorite button (interactive)
- Title
- Price (formatted)
- Category
- Location (governorate + area)
- Publish date (relative)
- Verified badge (conditional)

**Interactions:**
- Card click (console.log listing ID)
- Favorite toggle (console.log action)

**CSS Classes:**
- `.listing-card`
- `.listing-card__image-wrapper`
- `.listing-card__badge`
- `.listing-card__favorite`
- `.listing-card__content`
- `.listing-card__title`
- `.listing-card__price`
- `.listing-card__meta`
- `.listing-card__verified`

---

### CategoriesSection
**File:** `src/components/CategoriesSection.tsx`

**Purpose:** Display all categories in a grid

**Props:** None

**Data Source:** `mockData.categories`

**Features:**
- Section header with title/subtitle
- Grid of 12 CategoryCard components
- Responsive grid layout

**CSS Classes:**
- `.section`
- `.section--gray`
- `.categories-grid`

---

### FeaturedListingsSection
**File:** `src/components/FeaturedListingsSection.tsx`

**Purpose:** Display featured listings

**Props:** None

**Data Source:** `mockData.mockListings` (filtered by `isFeatured: true`)

**Features:**
- Section header
- Grid of featured ListingCard components
- Conditional rendering (hides if no featured listings)

**CSS Classes:**
- `.section`
- `.listings-grid`

---

### LatestListingsSection
**File:** `src/components/LatestListingsSection.tsx`

**Purpose:** Display latest listings with filtering

**Props:** None

**State:**
- `activeFilter: string` - Current filter (default: 'all')

**Data Source:** `mockData.mockListings`

**Features:**
- Section header
- 7 filter buttons
- Filtered listings grid
- Empty state component
- Dynamic filtering with useMemo

**Interactions:**
- Filter button click updates active filter
- Listings filtered by category slug

**CSS Classes:**
- `.section`
- `.listing-filters`
- `.listing-filters__btn`
- `.listing-filters__btn--active`
- `.empty-state`

---

### TrustSection
**File:** `src/components/TrustSection.tsx`

**Purpose:** Display trust and safety features

**Props:** None

**Features:**
- Section header
- 4 trust items in grid
- Each item has icon, title, description

**Trust Items:**
1. ✓ بائعون موثقون
2. ⚡ تجربة سهلة
3. 🔍 بحث ذكي
4. 🛡️ تجربة أكثر أماناً

**CSS Classes:**
- `.section`
- `.trust-grid`
- `.trust-item`
- `.trust-item__icon`
- `.trust-item__title`
- `.trust-item__description`

---

### HowItWorksSection
**File:** `src/components/HowItWorksSection.tsx`

**Purpose:** Explain how the platform works

**Props:** None

**Features:**
- Section header
- 3 numbered steps
- Arrows between steps (RTL-aware)

**Steps:**
1. اختار اللي بتدور عليه
2. تواصل مع صاحب الإعلان
3. اتفق وأكمل معاملتك

**CSS Classes:**
- `.section`
- `.how-it-works`
- `.how-it-works__step`
- `.how-it-works__number`
- `.how-it-works__title`
- `.how-it-works__description`

---

### SellCTASection
**File:** `src/components/SellCTASection.tsx`

**Purpose:** Conversion-focused call-to-action

**Props:** None

**Features:**
- Gradient background
- Large headline
- Description
- Prominent button
- Supporting text

**Interactions:**
- Button click (console.log)

**CSS Classes:**
- `.section`
- `.cta-section`
- `.cta-section__title`
- `.cta-section__description`
- `.cta-section__btn`
- `.cta-section__note`

---

### AppPromotionSection
**File:** `src/components/AppPromotionSection.tsx`

**Purpose:** Promote future mobile applications

**Props:** None

**Features:**
- Two-column layout
- Content with title and description
- App Store button (disabled)
- Google Play button (disabled)
- Phone mockup placeholder

**CSS Classes:**
- `.section`
- `.app-promo`
- `.app-promo__content`
- `.app-promo__stores`
- `.app-promo__store-btn`
- `.app-promo__mockup`
- `.app-promo__placeholder`

---

### Footer
**File:** `src/components/Footer.tsx`

**Purpose:** Comprehensive site footer

**Props:** None

**Features:**
- Brand section with logo and social links
- 5 link sections:
  1. الشركة (Company)
  2. الأقسام (Categories)
  3. المساعدة (Help)
  4. قانوني (Legal)
- Copyright notice

**Data Source:** `BRAND` from config

**CSS Classes:**
- `.footer`
- `.footer__container`
- `.footer__main`
- `.footer__brand`
- `.footer__logo`
- `.footer__social`
- `.footer__section-title`
- `.footer__links`
- `.footer__link`
- `.footer__bottom`

---

## 📄 Page Components

### HomePage
**File:** `src/pages/HomePage.tsx`

**Purpose:** Assemble all homepage sections

**Props:** None

**Structure:**
```tsx
<>
  <AnnouncementBar />
  <Header />
  <main>
    <HeroSection />
    <CategoriesSection />
    <FeaturedListingsSection />
    <LatestListingsSection />
    <TrustSection />
    <HowItWorksSection />
    <SellCTASection />
    <AppPromotionSection />
  </main>
  <Footer />
</>
```

---

## 🎨 Shared Styles

### Section Base
Common section structure:
```tsx
<section className="section">
  <div className="section__container">
    <div className="section__header">
      <h2 className="section__title">Title</h2>
      <p className="section__subtitle">Subtitle</p>
    </div>
    {/* Section content */}
  </div>
</section>
```

**Modifiers:**
- `.section--gray` - White background (alternates with main-bg)

---

## 🔧 Utility Components (Future)

### Not Yet Implemented
These are common patterns you may want to extract:

1. **Button Component**
   - Primary, secondary, ghost variants
   - Sizes: sm, md, lg
   - Loading state

2. **Input Component**
   - Text, select, textarea
   - Error states
   - Label support

3. **Modal Component**
   - Overlay
   - Close button
   - Scroll lock

4. **Card Component**
   - Generic card wrapper
   - Different layouts

5. **Badge Component**
   - Status badges
   - Color variants

---

## 📊 Data Flow

### Current (Mock Data)
```
mockData.ts → Component → UI
```

### Future (API)
```
API → Service Layer → Context/Redux → Component → UI
```

---

## 🎯 Component Patterns

### Pattern: Container/Presentational

**Container:** Handles logic and state
```tsx
// CategoriesSection (Container)
- Fetches data
- Passes to presentational
```

**Presentational:** Renders UI
```tsx
// CategoryCard (Presentational)
- Receives props
- Displays UI
- No business logic
```

### Pattern: Compound Components

**Future recommendation for complex components:**
```tsx
<Listing>
  <Listing.Image />
  <Listing.Title />
  <Listing.Price />
  <Listing.Meta />
</Listing>
```

---

## 🔍 Finding Components

### By Feature
- **Search:** HeroSection
- **Browse:** CategoriesSection
- **View Listings:** FeaturedListingsSection, LatestListingsSection
- **Trust:** TrustSection
- **Learn:** HowItWorksSection
- **Convert:** SellCTASection
- **Navigate:** Header, Footer

### By Type
- **Layout:** HomePage, Header, Footer
- **Display:** CategoryCard, ListingCard
- **Interactive:** HeroSection (form), LatestListingsSection (filters)
- **Informational:** TrustSection, HowItWorksSection
- **Promotional:** SellCTASection, AppPromotionSection

---

## 📐 CSS Architecture

### File Structure
- `index.css` - Global styles, design system
- `App.css` - Component-specific styles

### Naming Convention
**BEM (Block Element Modifier)**
```css
.block { }
.block__element { }
.block__element--modifier { }
```

**Examples:**
```css
.listing-card { }                    /* Block */
.listing-card__title { }             /* Element */
.listing-card__favorite--active { }  /* Modifier */
```

---

## 🚀 Usage Examples

### Import and Use
```tsx
// In your page
import { CategoryCard } from '../components/CategoryCard';
import { categories } from '../data/mockData';

function MyPage() {
  return (
    <div>
      {categories.map(cat => (
        <CategoryCard key={cat.id} category={cat} />
      ))}
    </div>
  );
}
```

### Customize Props
```tsx
<ListingCard listing={{
  id: '1',
  title: 'Custom Listing',
  price: 10000,
  // ... other props
}} />
```

---

## 📚 Additional Resources

- **Type Definitions:** `src/types/listing.ts`
- **Mock Data:** `src/data/mockData.ts`
- **Brand Config:** `src/config/brand.ts`
- **Utilities:** `src/utils/helpers.ts`

---

**Component Reference Complete** ✅

Need details on a specific component? Check its source file in `src/components/`
