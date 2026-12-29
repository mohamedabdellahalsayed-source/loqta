# LAQTA Development Guide

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## Project Architecture

### Component Structure

All components follow these principles:
- **Single Responsibility:** Each component has one clear purpose
- **Type Safety:** Full TypeScript coverage
- **Reusability:** Components accept props for customization
- **Accessibility:** ARIA labels and semantic HTML

### Data Flow

```
mockData.ts → Components → UI
     ↓
(Future: API → State Management → Components → UI)
```

### Styling Approach

- **CSS Variables:** Design tokens in `index.css`
- **Component Styles:** Located in `App.css`
- **BEM Naming:** Block__Element--Modifier pattern
- **RTL Support:** All layouts use logical properties

## Component Guide

### AnnouncementBar
- Dismissible top banner
- Stores dismiss state in component
- TODO: Persist dismiss state in localStorage

### Header
- Sticky navigation
- Mobile menu toggle (UI only, needs implementation)
- Action buttons (Login, Register, Add Listing)

### HeroSection
- Main search interface
- Category and location filtering
- Quick search suggestions
- Form submission handler (console.log currently)

### CategoryCard
- Displays category with icon
- Click handler (placeholder)
- Optional listing count

### ListingCard
- Reusable listing display
- Favorite toggle with local state
- Price formatting with Intl API
- Verified badge support
- Responsive image loading

### CategoriesSection
- Grid of all categories
- Responsive layout

### FeaturedListingsSection
- Displays featured listings only
- Uses ListingCard component

### LatestListingsSection
- Category filtering
- Empty state handling
- Responsive grid

### TrustSection
- Trust features display
- Icon grid layout

### HowItWorksSection
- 3-step process
- Numbered steps with arrows

### SellCTASection
- Conversion-focused CTA
- Large button with hover effects

### AppPromotionSection
- Future mobile app promotion
- Disabled store buttons (not yet available)

### Footer
- Comprehensive site links
- Social media (placeholder URLs)
- Responsive grid layout

## Mock Data

Located in `src/data/mockData.ts`:

### Categories
12 main categories with icons and slugs

### Governorates
Major Egyptian governorates

### Listings
8 sample listings with:
- Realistic titles (Arabic)
- Actual image URLs (Unsplash)
- Category associations
- Location data
- Verification status
- Featured flags

**Note:** All mock data is clearly labeled. Replace with API calls in production.

## Type Definitions

### Listing
```typescript
interface Listing {
  id: string;
  title: string;
  price: number;
  currency: string;
  image: string;
  category: string;
  categorySlug: string;
  governorate: string;
  area?: string;
  publishedAt: Date;
  isFeatured: boolean;
  isVerified: boolean;
  isFavorite?: boolean;
}
```

### Category
```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  count?: number;
}
```

## Utility Functions

### formatPrice
Formats numbers as Egyptian Pound currency using `Intl.NumberFormat`

### formatDate
Converts dates to relative Arabic time (e.g., "منذ ساعة")

### truncateText
Truncates text to specified length with ellipsis

## Brand Configuration

**Location:** `src/config/brand.ts`

Centralized configuration for:
- Brand names (Arabic/English)
- Slogans
- Description
- Currency settings
- Country and language

**To rebrand:** Modify this single file.

## Responsive Breakpoints

```css
/* Mobile First Approach */
@media (max-width: 768px) { }   /* Tablet and below */
@media (max-width: 1024px) { }  /* Laptop and below */
```

Grid layouts use `auto-fill` and `minmax` for fluid responsiveness.

## Arabic RTL Support

### Best Practices
- Use logical properties: `margin-inline-start` vs `margin-left`
- Direction-aware icons and arrows
- Right-aligned text for Arabic content
- Test with real Arabic content (not Lorem Ipsum)

### Font Loading
Fonts loaded from Google Fonts:
- Cairo: 400, 500, 600, 700, 800
- IBM Plex Sans Arabic: 400, 500, 600, 700

## Future Implementation Tasks

### High Priority
1. **API Integration**
   - Replace mockData with API calls
   - Add loading states
   - Error handling
   - Data caching

2. **Routing**
   - Install React Router
   - Create routes for:
     - Listing detail pages
     - Category pages
     - User profile
     - Add/Edit listing
     - Search results

3. **Authentication**
   - Login/Register forms
   - Session management
   - Protected routes

### Medium Priority
4. **Search Functionality**
   - Implement actual search
   - Query parameter management
   - Search results page

5. **Favorites**
   - Backend integration
   - Persist favorite state
   - Favorites page

6. **Mobile Menu**
   - Implement slide-out menu
   - Touch gestures

### Low Priority
7. **Advanced Features**
   - Listing creation flow
   - Image upload
   - User messaging
   - Notifications

8. **Performance**
   - Image optimization
   - Code splitting
   - Lazy loading

## Testing Checklist

### Visual Testing
- [ ] Desktop (1440px)
- [ ] Laptop (1024px)
- [ ] Tablet (768px)
- [ ] Mobile (390px)
- [ ] Small mobile (320px)

### Functionality Testing
- [ ] Search form submission
- [ ] Category filtering
- [ ] Favorite toggle
- [ ] Announcement dismiss
- [ ] Mobile menu toggle
- [ ] All navigation links

### Accessibility Testing
- [ ] Keyboard navigation
- [ ] Focus indicators
- [ ] ARIA labels
- [ ] Screen reader compatibility
- [ ] Color contrast

### Browser Testing
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

## Common Issues & Solutions

### Arabic Text Not Displaying
- Verify fonts are loaded (check Network tab)
- Ensure `lang="ar"` and `dir="rtl"` in HTML
- Check font-family in CSS

### Images Not Loading
- Check image URLs in mockData.ts
- Verify network connection
- Use fallback images

### Layout Breaking on Mobile
- Check responsive CSS
- Test with browser DevTools
- Verify no fixed widths

### TypeScript Errors
- Run `npm run build` to check
- Check import paths
- Verify type definitions

## Code Style Guidelines

### TypeScript
- Use explicit types for props
- Avoid `any` type
- Export interfaces from types folder

### React
- Functional components with hooks
- Descriptive component names
- Extract reusable logic to custom hooks

### CSS
- BEM naming convention
- Mobile-first approach
- Use CSS variables for theming

### Naming Conventions
- Components: PascalCase (`CategoryCard`)
- Files: Match component name (`CategoryCard.tsx`)
- CSS classes: kebab-case with BEM (`category-card__title`)
- Functions: camelCase (`formatPrice`)
- Constants: UPPER_SNAKE_CASE (`BRAND`)

## Performance Optimization

### Images
- Use `loading="lazy"` attribute
- Optimize image sizes
- Use modern formats (WebP)
- Consider CDN

### Code
- Remove unused imports
- Code split by route
- Lazy load components
- Minimize re-renders

### CSS
- Remove unused styles
- Minimize animations
- Use CSS containment

## Deployment

### Build Optimization
```bash
npm run build
```

### Environment Variables
Create `.env` files:
```
VITE_API_URL=https://api.laqta.com
VITE_APP_ENV=production
```

### Hosting Options
- Vercel (Recommended)
- Netlify
- AWS Amplify
- Traditional hosting

---

**Happy Coding! 🚀**

كل حاجة ليها لقطة!
