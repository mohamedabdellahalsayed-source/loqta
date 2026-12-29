// Listing data types

export interface Listing {
  id: string;
  title: string;
  description?: string | null;
  price: number;
  currency: string;
  image: string;
  images?: string[];
  category: string;
  categorySlug: string;
  subcategory?: string;
  condition?: string | null;
  offerType?: string | null;
  attributes?: Record<string, string | number | null> | null;
  governorate: string;
  area?: string;
  publishedAt: Date;
  isFeatured: boolean;
  isVerified: boolean;
  isFavorite?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  count?: number;
}

export interface Governorate {
  id: string;
  name: string;
  slug: string;
}
