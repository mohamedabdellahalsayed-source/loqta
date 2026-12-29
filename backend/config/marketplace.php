<?php

return [
    'currency' => 'EGP',
    'featured_listing_fee' => (float) env('FEATURED_LISTING_FEE', 250),
    'listing_images_max' => (int) env('LISTING_IMAGES_MAX', 10),
    'listing_image_max_kb' => (int) env('LISTING_IMAGE_MAX_KB', 5120),
];
