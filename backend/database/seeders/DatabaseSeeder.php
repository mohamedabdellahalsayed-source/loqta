<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $categories = [
            ['السيارات والمركبات', 'cars', 'fa-car'],
            ['العقارات', 'real-estate', 'fa-building'],
            ['الموبايلات', 'mobiles', 'fa-mobile-screen-button'],
            ['الإلكترونيات', 'electronics', 'fa-laptop'],
            ['الأثاث والمنزل', 'furniture', 'fa-couch'],
            ['الملابس والأزياء', 'fashion', 'fa-shirt'],
            ['الوظائف', 'jobs', 'fa-briefcase'],
            ['الخدمات', 'services', 'fa-screwdriver-wrench'],
            ['معدات المطاعم', 'restaurant-equipment', 'fa-utensils'],
            ['المعدات الصناعية', 'industrial', 'fa-industry'],
            ['مستلزمات الأطفال', 'kids', 'fa-baby-carriage'],
            ['الرياضة والهوايات', 'sports', 'fa-futbol'],
        ];

        foreach ($categories as [$name, $slug, $icon]) {
            Category::firstOrCreate(['slug' => $slug], ['name' => $name, 'icon' => $icon, 'is_active' => true]);
        }

        $this->call(BannerSeeder::class);

        if (env('ADMIN_EMAIL') && env('ADMIN_PASSWORD')) {
            User::firstOrCreate(
                ['email' => env('ADMIN_EMAIL')],
                ['name' => env('ADMIN_NAME', 'Laqd Admin'), 'password' => env('ADMIN_PASSWORD'), 'role' => 'admin', 'phone_verified_at' => now()],
            );
        }
    }
}
