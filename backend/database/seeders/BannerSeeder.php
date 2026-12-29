<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        if (Banner::query()->exists()) return;

        foreach ([
            ['file' => 'banner.png', 'title' => 'البانر الرئيسي', 'alt' => 'لقطة - كل ما تحتاجه في مكان واحد'],
            ['file' => 'banner2.png', 'title' => 'بانر العروض', 'alt' => 'تسوق بسهولة على منصة لقطة'],
        ] as $position => $item) {
            $source = base_path('../public/images/'.$item['file']);
            if (! is_file($source)) continue;
            $path = 'banners/'.$item['file'];
            Storage::disk('public')->put($path, file_get_contents($source));
            Banner::create([
                'title' => $item['title'],
                'alt_text' => $item['alt'],
                'image_path' => $path,
                'position' => $position,
                'is_active' => true,
            ]);
        }
    }
}
