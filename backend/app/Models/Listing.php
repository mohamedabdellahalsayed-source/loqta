<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Listing extends Model
{
    protected $fillable = [
        'user_id', 'category_id', 'subcategory', 'title', 'description', 'price',
        'currency', 'offer_type', 'governorate', 'city', 'district', 'condition', 'attributes', 'images',
        'status', 'is_featured', 'is_verified', 'package_type', 'payment_method', 'whatsapp',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'attributes' => 'array',
            'images' => 'array',
            'is_featured' => 'boolean',
            'is_verified' => 'boolean',
            'whatsapp' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
