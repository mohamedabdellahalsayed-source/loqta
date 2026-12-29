import type { Category, Listing } from '../types/listing';
import { apiAssetUrl } from './auth';
import type { AdminCategory, MarketplaceCategory, MarketplaceHome, MarketplaceListing } from './auth';

export function syncHomeCategory(category: AdminCategory): void {
  try {
    const raw = localStorage.getItem('laqd_home_cache_v1');
    if (!raw) return;
    const cached = JSON.parse(raw) as Partial<MarketplaceHome>;
    if (!Array.isArray(cached.categories)) return;
    const nextCategory: MarketplaceCategory = {
      id: category.id,
      name: category.name,
      slug: category.slug,
      icon: category.icon,
      count: Number(category.listings_count) || 0,
    };
    const categories = cached.categories.filter((item) => item.id !== category.id && item.slug !== category.slug);
    if (category.is_active) categories.push(nextCategory);
    localStorage.setItem('laqd_home_cache_v1', JSON.stringify({ ...cached, categories }));
  } catch {
    // The home page will refresh from the API if local cache cannot be updated.
  }
}

export function toListing(item: MarketplaceListing): Listing {
  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    price: Number(item.price) || 0,
    currency: item.currency || 'EGP',
    image: apiAssetUrl(item.image) || '/images/banner2.png',
    images: (item.images ?? []).map((image) => apiAssetUrl(image)).filter((image): image is string => Boolean(image)),
    category: item.category || 'إعلان',
    categorySlug: item.categorySlug || '',
    subcategory: item.subcategory || undefined,
    condition: item.condition,
    offerType: item.offerType,
    attributes: item.attributes,
    governorate: item.governorate || '',
    area: item.area || undefined,
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : new Date(),
    isFeatured: Boolean(item.isFeatured),
    isVerified: Boolean(item.isVerified),
    isFavorite: Boolean(item.isFavorite),
  };
}

export function toCategory(item: MarketplaceCategory): Category {
  return {
    id: String(item.id),
    name: item.name,
    slug: item.slug,
    icon: item.icon || 'fa-tag',
    count: item.count,
  };
}
