# LAQTA Quick Start Guide

## ⚡ 3-Minute Setup

### Prerequisites
- Node.js 18+ installed
- npm or yarn
- Modern web browser

### Installation & Run

```bash
# 1. Navigate to project directory
cd d:\front_end\laqd

# 2. Install dependencies (if not already done)
npm install

# 3. Start development server
npm run dev
```

The app will open at: `http://localhost:5173`

---

## 📂 What You'll See

### Homepage Structure (Top to Bottom)

1. **Announcement Bar** - Dismissible banner
2. **Header** - Navigation with logo and CTAs
3. **Hero** - Search interface with gradient background
4. **Categories** - 12 category cards
5. **Featured Listings** - 6 premium listings
6. **Latest Listings** - 8 listings with filters
7. **Trust Section** - 4 trust features
8. **How It Works** - 3 steps
9. **Sell CTA** - Conversion section
10. **App Promo** - Mobile app preview
11. **Footer** - Comprehensive links

---

## 🎨 Try These Interactions

### Search
- Type in search box
- Select category dropdown
- Select location dropdown
- Click "ابحث الآن" button
- Click any suggestion pill

### Filters
- Scroll to "أحدث الإعلانات"
- Click filter buttons (سيارات, عقارات, etc.)
- Watch listings update

### Listings
- Click ❤️ on any listing card
- Watch it fill/unfill
- Click listing card itself

### Navigation
- Resize browser window
- Watch responsive changes
- Click mobile menu icon (< 1024px)

---

## 🔧 Quick Edits

### Change Brand Name
Edit `src/config/brand.ts`:
```typescript
export const BRAND = {
  name: {
    arabic: 'لقطة',  // ← Change here
    english: 'LAQTA', // ← Change here
  },
  // ...
}
```

### Change Colors
Edit `src/index.css`:
```css
:root {
  --primary-dark: #142E2A;   /* ← Change colors */
  --primary-green: #1E8B69;
  --accent-gold: #F2B84B;
  /* ... */
}
```

### Add More Listings
Edit `src/data/mockData.ts`:
```typescript
export const mockListings: Listing[] = [
  // Add new listing object here
  {
    id: '9',
    title: 'Your new listing',
    // ...
  }
];
```

---

## 📱 Test Responsive

### Browser DevTools
1. Open DevTools (F12)
2. Click device toolbar icon
3. Try these sizes:
   - iPhone SE (375px)
   - iPad (768px)
   - Laptop (1024px)
   - Desktop (1440px)

---

## 🐛 Troubleshooting

### "Cannot find module..."
```bash
npm install
```

### Fonts not loading
Check internet connection (fonts load from Google Fonts)

### Port 5173 in use
```bash
npm run dev -- --port 3000
```

### TypeScript errors
```bash
npm run build
```
Check output for specific errors

---

## 📚 More Information

- **Full documentation:** See `README.md`
- **Development guide:** See `DEVELOPMENT.md`
- **Implementation details:** See `IMPLEMENTATION_REPORT.md`

---

## 🚀 Next Steps

1. ✅ Verify everything runs
2. Install React Router
3. Create additional pages
4. Connect to backend API
5. Add authentication
6. Deploy!

---

**Need help?** Check the documentation or console logs.

**كل حاجة ليها لقطة!** 🎉
