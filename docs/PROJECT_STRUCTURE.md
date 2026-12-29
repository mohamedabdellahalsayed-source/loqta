# Project structure

```text
src/
├── components/
│   ├── auth/                   # One file per sign-in component
│   ├── common/                 # Shared UI components
│   ├── layout/                 # Header, footer, and navigation
│   ├── register/               # One file per registration component
│   └── sections/               # Reusable page sections
├── pages/
│   ├── About/About.tsx
│   ├── Category/Category.tsx
│   ├── Home/Home.tsx
│   ├── ListingDetails/ListingDetails.tsx
│   ├── Listings/Listings.tsx
│   ├── Login/Login.tsx
│   ├── NotFound/NotFound.tsx
│   ├── PostAd/PostAd.tsx
│   ├── Register/Register.tsx
│   ├── Search/Search.tsx
│   └── index.ts
├── router/index.tsx
├── styles/
├── data/
├── config/
├── types/
└── utils/
```

Each route page lives in its own same-named folder. Public images are served from `public/images` using paths such as `/images/banner.png`.
