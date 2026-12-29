// Mock Data Layer
// This file contains realistic mock data for development
// Replace with actual API calls in production

import type { Category, Governorate, Listing } from '../types/listing';

export const categories: Category[] = [
  { id: '1',  name: 'السيارات والمركبات', slug: 'cars',                 icon: 'fa-car' },
  { id: '2',  name: 'العقارات',           slug: 'real-estate',          icon: 'fa-building' },
  { id: '3',  name: 'الموبايلات',         slug: 'mobiles',              icon: 'fa-mobile-screen-button' },
  { id: '4',  name: 'الإلكترونيات',       slug: 'electronics',          icon: 'fa-laptop' },
  { id: '5',  name: 'الأثاث والمنزل',     slug: 'furniture',            icon: 'fa-couch' },
  { id: '6',  name: 'الملابس والأزياء',   slug: 'fashion',              icon: 'fa-shirt' },
  { id: '7',  name: 'الوظائف',            slug: 'jobs',                 icon: 'fa-briefcase' },
  { id: '8',  name: 'الخدمات',            slug: 'services',             icon: 'fa-screwdriver-wrench' },
  { id: '9',  name: 'معدات المطاعم',      slug: 'restaurant-equipment', icon: 'fa-utensils' },
  { id: '10', name: 'المعدات الصناعية',   slug: 'industrial',           icon: 'fa-industry' },
  { id: '11', name: 'مستلزمات الأطفال',   slug: 'kids',                 icon: 'fa-baby-carriage' },
  { id: '12', name: 'الرياضة والهوايات',  slug: 'sports',               icon: 'fa-futbol' },
];

export const governorates: Governorate[] = [
  { id: 'all', name: 'كل مصر',      slug: 'all' },
  { id: '1',   name: 'القاهرة',     slug: 'cairo' },
  { id: '2',   name: 'الجيزة',      slug: 'giza' },
  { id: '3',   name: 'الإسكندرية',  slug: 'alexandria' },
  { id: '4',   name: 'الشرقية',     slug: 'sharqia' },
  { id: '5',   name: 'الدقهلية',    slug: 'dakahlia' },
  { id: '6',   name: 'القليوبية',   slug: 'qalyubia' },
];

export const mockListings: Listing[] = [
  {
    id: '1', title: 'تويوتا كورولا 2020 فابريكة بالكامل', price: 450000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات', categorySlug: 'cars', governorate: 'القاهرة', area: 'مدينة نصر',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: '2', title: 'شقة للبيع 150 متر في الشيخ زايد', price: 2800000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: '3', title: 'آيفون 15 برو ماكس 256 جيجا', price: 52000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'القاهرة', area: 'مصر الجديدة',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: '4', title: 'لابتوب ديل XPS 15 جديد بالكرتونة', price: 45000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'الإسكندرية', area: 'سموحة',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: '5', title: 'طقم صالون مودرن حالة ممتازة', price: 15000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث', categorySlug: 'furniture', governorate: 'الجيزة', area: '6 أكتوبر',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: '6', title: 'هوندا سيفيك 2019 توب لاين', price: 420000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات', categorySlug: 'cars', governorate: 'القاهرة', area: 'المعادي',
    publishedAt: new Date('2024-01-10'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: '7', title: 'سامسونج جالاكسي S24 الترا', price: 42000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'القاهرة', area: 'التجمع الخامس',
    publishedAt: new Date('2024-01-09'), isFeatured: false, isVerified: false, isFavorite: false,
  },
  {
    id: '8', title: 'غرفة نوم كاملة خشب زان', price: 28000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث', categorySlug: 'furniture', governorate: 'القاهرة', area: 'مدينة نصر',
    publishedAt: new Date('2024-01-08'), isFeatured: false, isVerified: true, isFavorite: false,
  },
];

export const searchSuggestions = [
  'سيارات مستعملة', 'شقق للبيع', 'آيفون', 'لابتوب', 'أثاث منزلي', 'معدات مطاعم',
];

// ─── Featured listings per category ───────────────────────────────────────────

export const featuredRealEstate: Listing[] = [
  {
    id: 'fe-1', title: 'فيلا طريق سهل السلماني', price: 90000000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'الجيزة', area: 'سموحة',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fe-2', title: 'شقة 143 متر كمبوند اورا 1', price: 6000000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'القاهرة', area: 'مدينة المستقبل',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fe-3', title: 'شقة ممتاز للبيع في الإبراهيمية بمدينة بدر - الواحة', price: 9000000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'القاهرة', area: 'مدينة بدر',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fe-4', title: 'شقة كمبوند ولاية الشيخ زايد', price: 11470000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fe-5', title: 'شقة ممتاز للبيع في الإبراهيمية بمدينة أول سكن', price: 8200000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'العقارات', categorySlug: 'real-estate', governorate: 'القاهرة', area: 'المعادي',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredCars: Listing[] = [
  {
    id: 'car-1', title: 'تويوتا كورولا 2022 فابريكة بالكامل', price: 520000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات والمركبات', categorySlug: 'cars', governorate: 'القاهرة', area: 'مدينة نصر',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'car-2', title: 'هوندا سيفيك 2021 توب لاين', price: 480000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات والمركبات', categorySlug: 'cars', governorate: 'القاهرة', area: 'المعادي',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'car-3', title: 'مرسيدس C200 2020 فل أوبشن', price: 1200000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات والمركبات', categorySlug: 'cars', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'car-4', title: 'كيا سيراتو 2023 جديدة', price: 390000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات والمركبات', categorySlug: 'cars', governorate: 'الإسكندرية', area: 'سموحة',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'car-5', title: 'هيونداي إيلانترا 2022', price: 430000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'السيارات والمركبات', categorySlug: 'cars', governorate: 'القاهرة', area: 'التجمع الخامس',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredMobiles: Listing[] = [
  {
    id: 'mob-1', title: 'آيفون 15 برو ماكس 256 جيجا أسود', price: 55000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'القاهرة', area: 'مصر الجديدة',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'mob-2', title: 'سامسونج جالاكسي S24 الترا 512 جيجا', price: 48000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'القاهرة', area: 'التجمع الخامس',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'mob-3', title: 'جوجل بيكسل 8 برو جديد', price: 38000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'الجيزة', area: '6 أكتوبر',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'mob-4', title: 'شاومي 14 Ultra جديد', price: 32000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'الإسكندرية', area: 'المنتزه',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'mob-5', title: 'وان بلس 12 جيجا 256', price: 28000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الموبايلات', categorySlug: 'mobiles', governorate: 'القاهرة', area: 'المهندسين',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredElectronics: Listing[] = [
  {
    id: 'elec-1', title: 'لابتوب ماك بوك برو M3 جديد', price: 85000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'القاهرة', area: 'الزمالك',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'elec-2', title: 'لابتوب ديل XPS 15 جديد بالكرتونة', price: 45000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'الإسكندرية', area: 'سموحة',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'elec-3', title: 'تلفزيون سامسونج QLED 65 بوصة', price: 35000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'الجيزة', area: 'الدقي',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'elec-4', title: 'بلايستيشن 5 مع 3 ألعاب', price: 22000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'القاهرة', area: 'مدينة نصر',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'elec-5', title: 'كاميرا سوني A7 IV جديدة', price: 68000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الإلكترونيات', categorySlug: 'electronics', governorate: 'القاهرة', area: 'المهندسين',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredFurniture: Listing[] = [
  {
    id: 'fur-1', title: 'غرفة نوم كاملة خشب زان مودرن', price: 35000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث والمنزل', categorySlug: 'furniture', governorate: 'القاهرة', area: 'مدينة نصر',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fur-2', title: 'طقم صالون مودرن حالة ممتازة', price: 15000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث والمنزل', categorySlug: 'furniture', governorate: 'الجيزة', area: '6 أكتوبر',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'fur-3', title: 'مطبخ خشب كامل تصميم إيطالي', price: 55000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث والمنزل', categorySlug: 'furniture', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fur-4', title: 'ترابيزة سفرة 8 كراسي خشب', price: 12000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث والمنزل', categorySlug: 'furniture', governorate: 'الإسكندرية', area: 'سيدي جابر',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'fur-5', title: 'أنتريه كلاسيك حالة ممتازة', price: 18000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الأثاث والمنزل', categorySlug: 'furniture', governorate: 'القاهرة', area: 'المعادي',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredFashion: Listing[] = [
  {
    id: 'fash-1', title: 'بدلة رجالي ماركة Hugo Boss جديدة', price: 8500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الملابس والأزياء', categorySlug: 'fashion', governorate: 'القاهرة', area: 'الزمالك',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'fash-2', title: 'شنطة لويس فيتون أصلية', price: 25000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الملابس والأزياء', categorySlug: 'fashion', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'fash-3', title: 'جاكيت جلد طبيعي رجالي', price: 4500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الملابس والأزياء', categorySlug: 'fashion', governorate: 'الإسكندرية', area: 'الرمل',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'fash-4', title: 'فستان سهرة ماركة Zara جديد', price: 3200, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الملابس والأزياء', categorySlug: 'fashion', governorate: 'القاهرة', area: 'مصر الجديدة',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'fash-5', title: 'حذاء Nike Air Max 2024 جديد', price: 2800, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الملابس والأزياء', categorySlug: 'fashion', governorate: 'القاهرة', area: 'التجمع الخامس',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredSports: Listing[] = [
  {
    id: 'sp-1', title: 'دراجة رياضية كانونديل كربون', price: 45000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الرياضة والهوايات', categorySlug: 'sports', governorate: 'القاهرة', area: 'المعادي',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'sp-2', title: 'جهاز تريدميل NordicTrack جديد', price: 18000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الرياضة والهوايات', categorySlug: 'sports', governorate: 'الجيزة', area: '6 أكتوبر',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'sp-3', title: 'مجموعة أثقال كاملة 100 كيلو', price: 7500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الرياضة والهوايات', categorySlug: 'sports', governorate: 'الإسكندرية', area: 'سموحة',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'sp-4', title: 'طاقم كايت سيرفينج كامل جديد', price: 22000, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الرياضة والهوايات', categorySlug: 'sports', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'sp-5', title: 'مضرب تنس Wilson Pro Staff', price: 3500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'الرياضة والهوايات', categorySlug: 'sports', governorate: 'القاهرة', area: 'الزمالك',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: true, isFavorite: false,
  },
];

export const featuredKids: Listing[] = [
  {
    id: 'kid-1', title: 'عربية أطفال Chicco حالة ممتازة', price: 4500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'مستلزمات الأطفال', categorySlug: 'kids', governorate: 'القاهرة', area: 'مصر الجديدة',
    publishedAt: new Date('2024-01-15'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'kid-2', title: 'سرير أطفال خشب مع مرتبة', price: 6800, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'مستلزمات الأطفال', categorySlug: 'kids', governorate: 'الجيزة', area: 'الشيخ زايد',
    publishedAt: new Date('2024-01-14'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'kid-3', title: 'ألعاب LEGO مجموعة كاملة', price: 2200, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'مستلزمات الأطفال', categorySlug: 'kids', governorate: 'القاهرة', area: 'المهندسين',
    publishedAt: new Date('2024-01-13'), isFeatured: true, isVerified: false, isFavorite: false,
  },
  {
    id: 'kid-4', title: 'كرسي سيارة أطفال Maxi Cosi', price: 3800, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'مستلزمات الأطفال', categorySlug: 'kids', governorate: 'الإسكندرية', area: 'المنتزه',
    publishedAt: new Date('2024-01-12'), isFeatured: true, isVerified: true, isFavorite: false,
  },
  {
    id: 'kid-5', title: 'دراجة أطفال 3 عجلات', price: 1500, currency: 'EGP',
    image: '/images/banner2.png',
    category: 'مستلزمات الأطفال', categorySlug: 'kids', governorate: 'القاهرة', area: 'التجمع الخامس',
    publishedAt: new Date('2024-01-11'), isFeatured: true, isVerified: false, isFavorite: false,
  },
];