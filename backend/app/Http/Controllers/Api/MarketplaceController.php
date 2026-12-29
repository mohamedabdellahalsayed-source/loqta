<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Listing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MarketplaceController extends Controller
{
    public function footerSettings(): JsonResponse
    {
        $value = DB::table('site_settings')->where('key', 'footer')->value('value');
        $settings = is_array($value) ? $value : (json_decode((string) $value, true) ?: []);

        return response()->json(['data' => array_merge([
            'email' => 'support@laqta.com', 'phone' => '', 'location' => 'القاهرة، مصر',
            'facebook' => '', 'x' => '', 'whatsapp' => '', 'instagram' => '', 'youtube' => '', 'tiktok' => '',
        ], $settings)]);
    }

    public function home(): JsonResponse
    {
        $featured = Listing::with('category')->where('status', 'active')->where('is_featured', true)->latest()->limit(8)->get();
        $latest = Listing::with('category')->where('status', 'active')->latest()->limit(12)->get();
        return response()->json(['data' => [
            'categories' => $this->categories(),
            'banners' => Banner::query()->where('is_active', true)->orderBy('position')->orderBy('id')->get()->map(fn (Banner $banner) => [
                'id' => (string) $banner->id,
                'title' => $banner->title,
                'alt' => $banner->alt_text ?: $banner->title,
                'image' => Storage::disk('public')->url($banner->image_path),
                'href' => $banner->link_url,
            ])->all(),
            'featured' => $featured->map(fn (Listing $item) => $this->listingData($item)),
            'latest' => $latest->map(fn (Listing $item) => $this->listingData($item)),
            'companies' => $this->companiesData(),
        ]]);
    }

    public function categories(): array
    {
        return Category::query()->where('is_active', true)->withCount(['listings' => fn ($q) => $q->where('status', 'active')])
            ->orderBy('name')->get()->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'icon' => $category->icon,
                'count' => $category->listings_count,
            ])->all();
    }

    public function showCategory(string $slug): JsonResponse
    {
        $category = Category::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $subcategories = Listing::where('category_id', $category->id)->where('status', 'active')
            ->whereNotNull('subcategory')->distinct()->orderBy('subcategory')->pluck('subcategory');
        return response()->json(['data' => [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
            'icon' => $category->icon,
            'count' => $category->listings()->where('status', 'active')->count(),
            'subcategories' => $subcategories,
        ]]);
    }

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:160'],
            'category' => ['nullable', 'string', 'max:100'],
            'subcategory' => ['nullable', 'string', 'max:120'],
            'governorate' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:120'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'offer_type' => ['nullable', 'string', 'max:80'],
            'brand' => ['nullable', 'string', 'max:120'],
            'condition' => ['nullable', 'string', 'max:120'],
            'year_from' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'year_to' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'sort' => ['nullable', 'in:latest,price_asc,price_desc'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:60'],
        ]);
        $query = Listing::with('category')->where('status', 'active');
        if (! empty($data['q'])) {
            $term = '%'.$data['q'].'%';
            $query->where(function ($q) use ($term): void {
                $q->where('title', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhere('subcategory', 'like', $term)
                    ->orWhere('governorate', 'like', $term)
                    ->orWhere('city', 'like', $term)
                    ->orWhere('district', 'like', $term)
                    ->orWhereHas('category', fn ($category) => $category->where('name', 'like', $term)->orWhere('slug', 'like', $term));
            });
        }
        if (! empty($data['category'])) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $data['category'])->where('is_active', true));
        }
        if (! empty($data['governorate']) && $data['governorate'] !== 'all') {
            $query->where('governorate', $data['governorate']);
        }
        if (! empty($data['city'])) $query->where('city', $data['city']);
        if (! empty($data['subcategory'])) $query->where('subcategory', $data['subcategory']);
        if (! empty($data['offer_type'])) $query->where('offer_type', $data['offer_type']);
        if (! empty($data['brand'])) $query->where('attributes->brand', 'like', '%'.$data['brand'].'%');
        if (! empty($data['condition'])) $query->where('condition', $data['condition']);
        $yearExpression = match (DB::getDriverName()) {
            'pgsql' => "(attributes->>'year')::integer",
            'mysql' => "CAST(JSON_UNQUOTE(JSON_EXTRACT(attributes, '$.year')) AS UNSIGNED)",
            default => "CAST(json_extract(attributes, '$.year') AS INTEGER)",
        };
        if (isset($data['year_from'])) $query->whereRaw($yearExpression.' >= ?', [$data['year_from']]);
        if (isset($data['year_to'])) $query->whereRaw($yearExpression.' <= ?', [$data['year_to']]);
        if (isset($data['min_price'])) $query->where('price', '>=', $data['min_price']);
        if (isset($data['max_price'])) $query->where('price', '<=', $data['max_price']);
        match ($data['sort'] ?? 'latest') {
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            default => $query->latest(),
        };
        $page = $query->paginate($data['per_page'] ?? 20);
        $page->getCollection()->transform(fn (Listing $item) => $this->listingData($item));
        return response()->json($page);
    }

    public function show(Listing $listing): JsonResponse
    {
        abort_unless($listing->status === 'active', 404);
        return response()->json(['data' => $this->listingData($listing->load('category', 'seller'), false, true)]);
    }

    public function publicProfile(int $userId): JsonResponse
    {
        $user = \App\Models\User::findOrFail($userId);
        $listings = Listing::with('category')->where('user_id', $user->id)->where('status', 'active')->latest()->paginate(20);
        $listings->getCollection()->transform(fn (Listing $item) => $this->listingData($item));
        return response()->json(['data' => [
            'id' => $user->id,
            'name' => $user->name,
            'location' => $user->location,
            'about' => $user->about,
            'member_since' => $user->created_at?->toISOString(),
            'verified' => (bool) $user->phone_verified_at,
            'listings' => $listings,
        ]]);
    }

    public function companies(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category' => ['nullable', 'string', 'max:120'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:60'],
        ]);
        $query = DB::table('business_applications as applications')
            ->join('users', 'users.id', '=', 'applications.user_id')
            ->where('applications.status', 'approved')
            ->where('users.account_type', 'company')
            ->select('users.id', 'applications.company_name as name', 'applications.business_type as category', 'applications.logo_path', 'applications.address as location', 'users.phone_verified_at')
            ->latest('applications.updated_at');
        if (! empty($data['category'])) $query->where('applications.business_type', $data['category']);
        return response()->json($query->paginate($data['per_page'] ?? 20));
    }

    public function companyProfile(int $userId): JsonResponse
    {
        $company = DB::table('business_applications as applications')
            ->join('users', 'users.id', '=', 'applications.user_id')
            ->where('applications.user_id', $userId)
            ->where('applications.status', 'approved')
            ->where('users.account_type', 'company')
            ->select('users.id', 'applications.company_name as name', 'applications.business_type as category', 'applications.logo_path', 'applications.address as location', 'applications.about', 'applications.email', 'applications.company_phone', 'users.phone_verified_at')
            ->first();
        abort_unless($company, 404);
        $company->logo = $company->logo_path ? Storage::disk('public')->url($company->logo_path) : null;
        unset($company->logo_path);
        $company->verified = (bool) $company->phone_verified_at;
        return response()->json(['data' => $company]);
    }

    private function companiesData(): array
    {
        return DB::table('business_applications as applications')
            ->join('users', 'users.id', '=', 'applications.user_id')
            ->where('applications.status', 'approved')
            ->where('users.account_type', 'company')
            ->select('users.id', 'applications.company_name as name', 'applications.business_type as category', 'applications.logo_path', 'users.phone_verified_at')
            ->latest('applications.updated_at')->limit(12)->get()
            ->map(fn (object $company) => [
                'id' => (string) $company->id,
                'name' => $company->name,
                'category' => $company->category,
                'logo' => $company->logo_path ? Storage::disk('public')->url($company->logo_path) : null,
                'verified' => (bool) $company->phone_verified_at,
            ])->all();
    }

    public function updateMe(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:160'],
            'location' => ['nullable', 'string', 'max:160'],
            'about' => ['nullable', 'string', 'max:2000'],
        ]);
        $request->user()->fill($data)->save();
        return response()->json(['data' => [
            'id' => $request->user()->id,
            'name' => $request->user()->name,
            'email' => $request->user()->email,
            'phone' => $request->user()->phone,
            'account_type' => $request->user()->account_type,
            'location' => $request->user()->location,
            'about' => $request->user()->about,
            'avatar_url' => $request->user()->avatar_path ? Storage::disk('public')->url($request->user()->avatar_path) : null,
        ]]);
    }

    public function updateAvatar(Request $request): JsonResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $user = $request->user();
        $previousAvatar = $user->avatar_path;
        $path = $request->file('avatar')->store('avatars', 'public');
        $user->forceFill(['avatar_path' => $path])->save();

        if ($previousAvatar) {
            Storage::disk('public')->delete($previousAvatar);
        }

        return response()->json(['data' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'account_type' => $user->account_type,
            'location' => $user->location,
            'avatar_url' => Storage::disk('public')->url($path),
        ]]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required_without:category_slug', 'nullable', 'exists:categories,id'],
            'category_slug' => ['required_without:category_id', 'nullable', 'string', 'max:100'],
            'subcategory' => ['nullable', 'string', 'max:120'],
            'title' => ['required', 'string', 'max:180'],
            'description' => ['required', 'string', 'max:10000'],
            'price' => ['required_unless:offer_type,exchange,للبدل', 'nullable', 'numeric', 'min:0'],
            'offer_type' => ['required', 'in:sale,rent,exchange,service,كاش,للبدل,نقدًا وللبدل'],
            'package_type' => ['sometimes', 'in:standard,featured'],
            'payment_method' => ['required_if:package_type,featured', 'nullable', 'in:package,points'],
            'governorate' => ['required', 'string', 'max:100'],
            'city' => ['required', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'condition' => ['nullable', 'string', 'max:120'],
            'whatsapp' => ['sometimes', 'boolean'],
            'attributes' => ['nullable', 'array'],
            'images' => ['required', 'array', 'min:1', 'max:10'],
            'images.*' => ['image', 'max:5120'],
        ]);
        if (! isset($data['category_id'])) {
            $aliases = ['vehicles' => 'cars', 'properties' => 'real-estate'];
            $slug = $aliases[$data['category_slug']] ?? $data['category_slug'];
            $data['category_id'] = Category::where('slug', $slug)->value('id');
            if (! $data['category_id']) {
                return response()->json(['message' => 'التصنيف غير موجود.', 'errors' => ['category_slug' => ['اختر تصنيفاً صحيحاً.']]], 422);
            }
        }
        unset($data['category_slug']);
        $paths = collect($request->file('images', []))->map(fn ($image) => Storage::disk('public')->url($image->store('listings', 'public')))->all();
        $packageType = $data['package_type'] ?? 'standard';
        $fee = (float) config('marketplace.featured_listing_fee');
        $listing = DB::transaction(function () use ($data, $paths, $packageType, $fee, $request): Listing {
            $listing = Listing::create([
                ...$data,
                'user_id' => $request->user()->id,
                'images' => $paths,
                'status' => $packageType === 'featured' && ($data['payment_method'] ?? '') === 'package' ? 'awaiting_payment' : 'pending',
                'package_type' => $packageType,
                'payment_method' => $data['payment_method'] ?? null,
                'currency' => config('marketplace.currency'),
            ]);

            if ($packageType === 'featured') {
                $invoiceStatus = 'pending';
                if (($data['payment_method'] ?? '') === 'points') {
                    $account = \App\Models\WalletAccount::firstOrCreate(['user_id' => $request->user()->id], ['balance' => 0, 'currency' => config('marketplace.currency')]);
                    $account = \App\Models\WalletAccount::whereKey($account->id)->lockForUpdate()->firstOrFail();
                    abort_if((float) $account->balance < $fee, 422, 'رصيد المحفظة لا يكفي لتمييز الإعلان.');
                    $account->decrement('balance', $fee);
                    $invoiceStatus = 'paid';
                    DB::table('wallet_transactions')->insert([
                        'user_id' => $request->user()->id,
                        'type' => 'withdrawal',
                        'amount' => $fee,
                        'currency' => config('marketplace.currency'),
                        'description' => 'تمييز الإعلان رقم '.$listing->id,
                        'status' => 'completed',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                    $listing->forceFill(['is_featured' => true])->save();
                }
                DB::table('invoices')->insert([
                    'user_id' => $request->user()->id,
                    'listing_id' => $listing->id,
                    'number' => 'INV-'.Str::upper(Str::random(10)),
                    'description' => 'تمييز الإعلان: '.$listing->title,
                    'amount' => $fee,
                    'currency' => config('marketplace.currency'),
                    'status' => $invoiceStatus,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $listing;
        });
        return response()->json(['data' => $this->listingData($listing->load('category')), 'message' => 'تم إرسال الإعلان للمراجعة.'], 201);
    }

    public function update(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->user_id === $request->user()->id, 403);
        $data = $request->validate([
            'category_id' => ['required_without:category_slug', 'sometimes', 'nullable', 'exists:categories,id'],
            'category_slug' => ['required_without:category_id', 'sometimes', 'nullable', 'string', 'max:100'],
            'subcategory' => ['nullable', 'string', 'max:120'],
            'title' => ['sometimes', 'string', 'max:180'],
            'description' => ['sometimes', 'string', 'max:10000'],
            'price' => ['nullable', 'numeric', 'min:0'],
            'offer_type' => ['sometimes', 'in:sale,rent,exchange,service,كاش,للبدل,نقدًا وللبدل'],
            'governorate' => ['sometimes', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:120'],
            'district' => ['nullable', 'string', 'max:120'],
            'condition' => ['nullable', 'string', 'max:120'],
            'whatsapp' => ['sometimes', 'boolean'],
            'attributes' => ['nullable', 'array'],
            'images' => ['sometimes', 'array', 'max:10'],
            'images.*' => ['image', 'max:5120'],
        ]);
        if (! empty($data['category_slug'])) {
            $aliases = ['vehicles' => 'cars', 'properties' => 'real-estate'];
            $slug = $aliases[$data['category_slug']] ?? $data['category_slug'];
            $data['category_id'] = Category::where('slug', $slug)->value('id');
            if (! $data['category_id']) {
                return response()->json(['message' => 'التصنيف غير موجود.', 'errors' => ['category_slug' => ['اختر تصنيفاً صحيحاً.']]], 422);
            }
            unset($data['category_slug']);
        }
        if ($request->hasFile('images')) {
            abort_if(count($listing->images ?? []) + count($request->file('images')) > (int) config('marketplace.listing_images_max'), 422, 'تجاوزت الحد الأقصى لصور الإعلان.');
            $newImages = collect($request->file('images'))->map(fn ($image) => Storage::disk('public')->url($image->store('listings', 'public')))->all();
            $data['images'] = [...($listing->images ?? []), ...$newImages];
        }
        if ($listing->status === 'awaiting_payment') {
            DB::table('invoices')->where('listing_id', $listing->id)->where('status', 'pending')->update(['status' => 'void', 'updated_at' => now()]);
            $data['package_type'] = 'standard';
            $data['payment_method'] = null;
        }
        $listing->fill($data);
        $listing->status = 'pending';
        $listing->is_featured = false;
        $listing->save();
        return response()->json(['data' => $this->listingData($listing->load('category'))]);
    }

    public function destroy(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->user_id === $request->user()->id, 403);
        DB::transaction(function () use ($listing): void {
            DB::table('invoices')->where('listing_id', $listing->id)->where('status', 'pending')->update(['status' => 'void', 'updated_at' => now()]);
            $listing->delete();
        });
        $this->deleteStoredImages($listing->images ?? []);
        return response()->json(['message' => 'تم حذف الإعلان.']);
    }

    public function myListings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'status' => ['nullable', 'in:all,pending,awaiting_payment,active,rejected'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:60'],
        ]);
        $query = Listing::with('category')->where('user_id', $request->user()->id);
        if (! empty($data['status']) && $data['status'] !== 'all') $query->where('status', $data['status']);
        $page = $query->latest()->paginate($data['per_page'] ?? 20);
        $page->getCollection()->transform(fn (Listing $item) => $this->listingData($item));
        return response()->json($page);
    }

    public function offer(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->status === 'active', 404);
        abort_if($listing->user_id === $request->user()->id, 422, 'لا يمكنك تقديم عرض على إعلانك.');
        $data = $request->validate(['amount' => ['required', 'numeric', 'gt:0']]);
        $id = DB::table('listing_offers')->insertGetId([
            'listing_id' => $listing->id,
            'user_id' => $request->user()->id,
            'amount' => $data['amount'],
            'currency' => $listing->currency,
            'status' => 'sent',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['data' => DB::table('listing_offers')->find($id)], 201);
    }

    public function myOffers(Request $request): JsonResponse
    {
        $offers = DB::table('listing_offers as offers')
            ->join('listings', 'listings.id', '=', 'offers.listing_id')
            ->where('offers.user_id', $request->user()->id)
            ->select('offers.*', 'listings.title as listing_title', 'listings.status as listing_status')
            ->latest('offers.created_at')->paginate(20);
        return response()->json($offers);
    }

    public function notifications(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $items = collect();

        $incomingOffers = DB::table('listing_offers as offers')
            ->join('listings', 'listings.id', '=', 'offers.listing_id')
            ->join('users as buyers', 'buyers.id', '=', 'offers.user_id')
            ->where('listings.user_id', $userId)
            ->where('offers.status', 'sent')
            ->select('offers.id', 'offers.amount', 'offers.currency', 'offers.created_at', 'listings.id as listing_id', 'listings.title as listing_title', 'buyers.name as buyer_name')
            ->latest('offers.created_at')->limit(20)->get();
        foreach ($incomingOffers as $offer) {
            $items->push([
                'id' => 'incoming-offer-'.$offer->id,
                'title' => 'عرض جديد على إعلانك',
                'message' => $offer->buyer_name.' قدم عرضًا بقيمة '.number_format((float) $offer->amount, 0).' '.$offer->currency.' على «'.$offer->listing_title.'».',
                'link' => '/my-ads',
                'created_at' => $offer->created_at,
            ]);
        }

        $answeredOffers = DB::table('listing_offers as offers')
            ->join('listings', 'listings.id', '=', 'offers.listing_id')
            ->where('offers.user_id', $userId)
            ->whereIn('offers.status', ['accepted', 'declined'])
            ->select('offers.id', 'offers.status', 'offers.updated_at', 'offers.amount', 'offers.currency', 'listings.id as listing_id', 'listings.title as listing_title')
            ->latest('offers.updated_at')->limit(20)->get();
        foreach ($answeredOffers as $offer) {
            $accepted = $offer->status === 'accepted';
            $items->push([
                'id' => 'offer-response-'.$offer->id,
                'title' => $accepted ? 'تم قبول عرضك' : 'تم رفض عرضك',
                'message' => 'عرضك بقيمة '.number_format((float) $offer->amount, 0).' '.$offer->currency.' على «'.$offer->listing_title.'».',
                'link' => '/my-ads',
                'created_at' => $offer->updated_at,
            ]);
        }

        $walletTransactions = DB::table('wallet_transactions')
            ->where('user_id', $userId)
            ->whereIn('status', ['completed', 'rejected'])
            ->select('id', 'type', 'status', 'amount', 'currency', 'updated_at')
            ->latest('updated_at')->limit(20)->get();
        foreach ($walletTransactions as $transaction) {
            $items->push([
                'id' => 'wallet-'.$transaction->id,
                'title' => $transaction->status === 'completed' ? 'تم تحديث معاملة المحفظة' : 'تم رفض معاملة المحفظة',
                'message' => ($transaction->type === 'deposit' ? 'طلب إيداع' : 'طلب سحب').' بقيمة '.number_format((float) $transaction->amount, 0).' '.$transaction->currency.'.',
                'link' => '/wallet',
                'created_at' => $transaction->updated_at,
            ]);
        }

        $items = $items->sortByDesc('created_at')->take(20)->values();
        $readAt = DB::table('notification_reads')->where('user_id', $userId)->whereIn('notification_id', $items->pluck('id'))->pluck('read_at', 'notification_id');
        $items = $items->map(fn (array $item) => [...$item, 'read_at' => $readAt[$item['id']] ?? null]);
        return response()->json(['data' => $items]);
    }

    public function markNotificationsRead(Request $request): JsonResponse
    {
        $data = $request->validate([
            'all' => ['sometimes', 'boolean'],
            'ids' => ['sometimes', 'array', 'max:50'],
            'ids.*' => ['required', 'string', 'max:100'],
        ]);
        $ids = array_values(array_unique($data['ids'] ?? []));
        if (! empty($data['all'])) {
            $current = $this->notifications($request)->getData(true);
            $ids = collect($current['data'] ?? [])->pluck('id')->all();
        }
        if ($ids) {
            $current = $this->notifications($request)->getData(true);
            $availableIds = collect($current['data'] ?? [])->pluck('id')->all();
            $ids = array_values(array_intersect($ids, $availableIds));
        }
        if ($ids) {
            $now = now();
            $rows = array_map(fn (string $id) => [
                'user_id' => $request->user()->id,
                'notification_id' => $id,
                'read_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ], $ids);
            DB::table('notification_reads')->upsert($rows, ['user_id', 'notification_id'], ['read_at', 'updated_at']);
        }
        return response()->json(['message' => 'Notifications marked as read.']);
    }

    public function listingOffers(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->user_id === $request->user()->id, 403);
        return response()->json(DB::table('listing_offers as offers')
            ->join('users', 'users.id', '=', 'offers.user_id')
            ->where('offers.listing_id', $listing->id)
            ->select('offers.id', 'offers.amount', 'offers.currency', 'offers.status', 'offers.created_at', 'users.name as buyer_name')
            ->latest('offers.created_at')->paginate(20));
    }

    public function updateOffer(Request $request, int $offerId): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:accepted,declined']]);
        $offer = DB::table('listing_offers as offers')
            ->join('listings', 'listings.id', '=', 'offers.listing_id')
            ->where('offers.id', $offerId)
            ->where('listings.user_id', $request->user()->id)
            ->select('offers.id', 'offers.status')
            ->first();
        abort_unless($offer, 404);
        abort_unless($offer->status === 'sent', 409, 'تم الرد على هذا العرض مسبقاً.');
        DB::table('listing_offers')->where('id', $offerId)->update(['status' => $data['status'], 'updated_at' => now()]);
        return response()->json(['data' => DB::table('listing_offers')->find($offerId)]);
    }

    public function reviewQueue(): JsonResponse
    {
        $page = Listing::with(['category', 'seller'])->where('status', 'pending')->oldest()->paginate(30);
        $page->getCollection()->transform(fn (Listing $item) => $this->listingData($item));
        return response()->json($page);
    }

    public function reviewListing(Request $request, Listing $listing): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:active,rejected'],
            'is_featured' => ['sometimes', 'boolean'],
            'is_verified' => ['sometimes', 'boolean'],
        ]);
        abort_unless($listing->status === 'pending', 409, 'الإعلان ليس في قائمة المراجعة.');
        if ($data['status'] === 'active' && ! empty($data['is_featured'])) {
            abort_unless($listing->package_type === 'featured' && DB::table('invoices')->where('listing_id', $listing->id)->where('status', 'paid')->exists(), 422, 'لا يمكن تمييز إعلان قبل تسديد فاتورته.');
        }
        $listing->status = $data['status'];
        $listing->is_featured = $data['status'] === 'active' && (bool) ($data['is_featured'] ?? $listing->is_featured);
        if (array_key_exists('is_verified', $data)) $listing->is_verified = $data['is_verified'];
        $listing->save();
        return response()->json(['data' => $this->listingData($listing->load('category'))]);
    }

    public function favorites(Request $request): JsonResponse
    {
        $data = $request->validate(['listing_id' => ['nullable', 'integer', 'exists:listings,id']]);
        $query = Listing::with('category')->where('status', 'active')
            ->whereIn('id', DB::table('favorites')->select('listing_id')->where('user_id', $request->user()->id));
        if (! empty($data['listing_id'])) $query->whereKey($data['listing_id']);
        $page = $query->latest()->paginate(20);
        $page->getCollection()->transform(fn (Listing $item) => $this->listingData($item, true));
        return response()->json($page);
    }

    public function toggleFavorite(Request $request, Listing $listing): JsonResponse
    {
        abort_unless($listing->status === 'active', 404);
        if ($request->isMethod('delete')) {
            DB::table('favorites')->where('user_id', $request->user()->id)->where('listing_id', $listing->id)->delete();
            return response()->json(['data' => ['is_favorite' => false]]);
        }
        $deleted = DB::table('favorites')->where('user_id', $request->user()->id)->where('listing_id', $listing->id)->delete();
        if (! $deleted) {
            DB::table('favorites')->insertOrIgnore(['user_id' => $request->user()->id, 'listing_id' => $listing->id, 'created_at' => now(), 'updated_at' => now()]);
        }
        return response()->json(['data' => ['is_favorite' => ! $deleted]]);
    }

    private function listingData(Listing $item, bool $favorite = false, bool $includeContact = false): array
    {
        $seller = $item->relationLoaded('seller') ? $item->seller : null;
        $sellerImagePath = $seller?->avatar_path;
        if (! $sellerImagePath && $seller?->account_type === 'company') {
            $sellerImagePath = DB::table('business_applications')
                ->where('user_id', $seller->id)
                ->where('status', 'approved')
                ->whereNotNull('logo_path')
                ->latest('updated_at')
                ->value('logo_path');
        }
        $sellerPhone = null;
        if ($includeContact && $item->whatsapp && $seller) {
            $sellerPhone = $seller->phone;
            if ($seller->account_type === 'company') {
                $companyPhone = DB::table('business_applications')
                    ->where('user_id', $seller->id)
                    ->where('status', 'approved')
                    ->latest('updated_at')
                    ->value('company_phone');
                $sellerPhone = $companyPhone ?: $sellerPhone;
            }
        }

        return [
            'id' => (string) $item->id,
            'title' => $item->title,
            'description' => $item->description,
            'price' => (float) ($item->price ?? 0),
            'currency' => $item->currency,
            'image' => $item->images[0] ?? null,
            'images' => $item->images ?? [],
            'category' => $item->category?->name,
            'categorySlug' => $item->category?->slug,
            'subcategory' => $item->subcategory,
            'offerType' => $item->offer_type,
            'governorate' => $item->governorate,
            'area' => $item->district ?: $item->city,
            'publishedAt' => $item->created_at?->toISOString(),
            'isFeatured' => $item->is_featured,
            'isVerified' => $item->is_verified,
            'condition' => $item->condition,
            'whatsapp' => $item->whatsapp,
            'packageType' => $item->package_type,
            'isFavorite' => $favorite,
            'status' => $item->status,
            'attributes' => $item->attributes ?? [],
            'seller' => $seller ? [
                'id' => $seller->id,
                'name' => $seller->name,
                'avatar_url' => $sellerImagePath ? Storage::disk('public')->url($sellerImagePath) : null,
                'phone' => $sellerPhone,
            ] : null,
        ];
    }

    private function deleteStoredImages(array $urls): void
    {
        foreach ($urls as $url) {
            $path = parse_url((string) $url, PHP_URL_PATH);
            if (! is_string($path)) continue;
            $path = ltrim($path, '/');
            $basePath = trim((string) parse_url((string) config('filesystems.disks.public.url'), PHP_URL_PATH), '/');
            if ($basePath !== '' && str_starts_with($path, $basePath.'/')) $path = substr($path, strlen($basePath) + 1);
            if ($path !== '') Storage::disk('public')->delete($path);
        }
    }
}
