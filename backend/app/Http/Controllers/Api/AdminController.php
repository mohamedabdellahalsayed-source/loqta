<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Listing;
use App\Models\User;
use App\Models\WalletAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Str;

class AdminController extends Controller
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

    public function updateFooterSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['nullable', 'email', 'max:255'], 'phone' => ['nullable', 'string', 'max:40'],
            'location' => ['nullable', 'string', 'max:180'],
            'facebook' => ['nullable', 'url', 'max:2048'], 'x' => ['nullable', 'url', 'max:2048'],
            'whatsapp' => ['nullable', 'url', 'max:2048'], 'instagram' => ['nullable', 'url', 'max:2048'],
            'youtube' => ['nullable', 'url', 'max:2048'], 'tiktok' => ['nullable', 'url', 'max:2048'],
        ]);
        $settings = [
            'email' => trim((string) ($data['email'] ?? '')), 'phone' => trim((string) ($data['phone'] ?? '')),
            'location' => trim((string) ($data['location'] ?? '')),
            'facebook' => trim((string) ($data['facebook'] ?? '')), 'x' => trim((string) ($data['x'] ?? '')),
            'whatsapp' => trim((string) ($data['whatsapp'] ?? '')), 'instagram' => trim((string) ($data['instagram'] ?? '')),
            'youtube' => trim((string) ($data['youtube'] ?? '')), 'tiktok' => trim((string) ($data['tiktok'] ?? '')),
        ];
        DB::table('site_settings')->updateOrInsert(
            ['key' => 'footer'],
            ['value' => json_encode($settings, JSON_UNESCAPED_UNICODE), 'updated_at' => now(), 'created_at' => now()],
        );

        return response()->json(['data' => $settings]);
    }

    public function dashboard(): JsonResponse
    {
        return response()->json(['data' => [
            'users' => User::count(),
            'listings_pending' => Listing::where('status', 'pending')->count(),
            'listings_active' => Listing::where('status', 'active')->count(),
            'business_applications_pending' => DB::table('business_applications')->where('status', 'pending')->count(),
            'wallet_transactions_pending' => DB::table('wallet_transactions')->where('status', 'pending')->count(),
            'invoices_pending' => DB::table('invoices')->where('status', 'pending')->count(),
        ]]);
    }

    public function users(Request $request): JsonResponse
    {
        $data = $request->validate(['q' => ['nullable', 'string', 'max:160']]);
        $query = User::query()->select(['id', 'name', 'email', 'phone', 'account_type', 'role', 'phone_verified_at', 'created_at'])->latest();
        if (! empty($data['q'])) {
            $query->where(fn ($q) => $q->where('name', 'like', '%'.$data['q'].'%')->orWhere('email', 'like', '%'.$data['q'].'%')->orWhere('phone', 'like', '%'.$data['q'].'%'));
        }
        return response()->json($query->paginate(30));
    }

    public function categories(): JsonResponse
    {
        return response()->json(['data' => Category::query()->withCount('listings')->orderBy('name')->get()]);
    }

    public function banners(): JsonResponse
    {
        return response()->json(['data' => Banner::query()->orderBy('position')->orderBy('id')->get()->map(fn (Banner $banner) => $this->bannerData($banner))]);
    }

    public function storeBanner(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'alt_text' => ['nullable', 'string', 'max:200'],
            'link_url' => ['nullable', 'string', 'max:2048', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'position' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:10240'],
        ]);
        $data['image_path'] = $request->file('image')->store('banners', 'public');
        unset($data['image']);
        $data['position'] ??= (int) Banner::max('position') + 1;
        $banner = Banner::create($data);
        return response()->json(['data' => $this->bannerData($banner)], 201);
    }

    public function updateBanner(Request $request, Banner $banner): JsonResponse
    {
        $data = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:160'],
            'alt_text' => ['sometimes', 'nullable', 'string', 'max:200'],
            'link_url' => ['sometimes', 'nullable', 'string', 'max:2048', 'regex:/^(\/(?!\/)|https?:\/\/)/i'],
            'position' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['sometimes', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:10240'],
        ]);
        if ($request->hasFile('image')) {
            Storage::disk('public')->delete($banner->image_path);
            $data['image_path'] = $request->file('image')->store('banners', 'public');
        }
        unset($data['image']);
        $banner->update($data);
        return response()->json(['data' => $this->bannerData($banner->refresh())]);
    }

    public function destroyBanner(Banner $banner): JsonResponse
    {
        Storage::disk('public')->delete($banner->image_path);
        $banner->delete();
        return response()->json(['message' => 'تم حذف البانر.']);
    }

    private function bannerData(Banner $banner): array
    {
        return [
            'id' => $banner->id,
            'title' => $banner->title,
            'alt_text' => $banner->alt_text,
            'image' => Storage::disk('public')->url($banner->image_path),
            'link_url' => $banner->link_url,
            'position' => $banner->position,
            'is_active' => $banner->is_active,
        ];
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['required', 'alpha_dash', 'max:120', 'unique:categories,slug'],
            'icon' => ['nullable', 'string', 'max:100'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
        return response()->json(['data' => Category::create($data)], 201);
    }

    public function updateCategory(Request $request, Category $category): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'slug' => ['sometimes', 'alpha_dash', 'max:120', 'unique:categories,slug,'.$category->id],
            'icon' => ['nullable', 'string', 'max:100'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
        $category->update($data);
        return response()->json(['data' => $category->loadCount('listings')]);
    }

    public function destroyCategory(Category $category): JsonResponse
    {
        abort_if($category->listings()->exists(), 409, 'لا يمكن حذف تصنيف مرتبط بإعلانات. عطّله بدلاً من ذلك.');
        $category->delete();
        return response()->json(['message' => 'تم حذف التصنيف.']);
    }

    public function businessApplications(): JsonResponse
    {
        return response()->json(DB::table('business_applications')->latest()->paginate(30));
    }

    public function reviewBusinessApplication(Request $request, int $applicationId): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:approved,rejected']]);
        $application = DB::table('business_applications')->where('id', $applicationId)->first();
        abort_unless($application, 404);
        abort_unless($application->status === 'pending', 409, 'تمت مراجعة الطلب مسبقاً.');

        DB::transaction(function () use ($application, $data): void {
            DB::table('business_applications')->where('id', $application->id)->update(['status' => $data['status'], 'updated_at' => now()]);
            User::whereKey($application->user_id)->update(['account_type' => $data['status'] === 'approved' ? 'company' : 'individual']);
        });
        return response()->json(['data' => DB::table('business_applications')->find($applicationId)]);
    }

    public function walletTransactions(Request $request): JsonResponse
    {
        $status = $request->validate(['status' => ['nullable', 'in:pending,completed,rejected']])['status'] ?? null;
        $query = DB::table('wallet_transactions')
            ->join('users', 'users.id', '=', 'wallet_transactions.user_id')
            ->select([
                'wallet_transactions.*',
                'users.name as user_name',
                'users.email as user_email',
                'users.phone as user_phone',
            ])
            ->latest('wallet_transactions.created_at');
        if ($status) $query->where('status', $status);
        $page = $query->paginate(30);
        $page->getCollection()->transform(function (object $transaction): object {
            if ($transaction->payout_details) {
                try {
                    $transaction->payout_details = Crypt::decryptString($transaction->payout_details);
                } catch (\Throwable) {
                    $transaction->payout_details = null;
                }
            }
            return $transaction;
        });
        return response()->json($page);
    }

    public function reviewWalletTransaction(Request $request, int $transactionId): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:completed,rejected']]);
        $transaction = DB::transaction(function () use ($transactionId, $data): object {
            $transaction = DB::table('wallet_transactions')->where('id', $transactionId)->lockForUpdate()->first();
            abort_unless($transaction, 404);
            abort_unless($transaction->status === 'pending', 409, 'تمت معالجة العملية مسبقاً.');
            if ($transaction->type === 'deposit' && $data['status'] === 'completed') {
                $account = WalletAccount::firstOrCreate(['user_id' => $transaction->user_id], ['balance' => 0, 'currency' => $transaction->currency]);
                WalletAccount::whereKey($account->id)->lockForUpdate()->firstOrFail()->increment('balance', $transaction->amount);
            }
            if ($transaction->type === 'withdrawal' && $data['status'] === 'rejected') {
                $account = WalletAccount::firstOrCreate(['user_id' => $transaction->user_id], ['balance' => 0, 'currency' => $transaction->currency]);
                WalletAccount::whereKey($account->id)->lockForUpdate()->firstOrFail()->increment('balance', $transaction->amount);
            }
            DB::table('wallet_transactions')->where('id', $transaction->id)->update(['status' => $data['status'], 'updated_at' => now()]);
            return DB::table('wallet_transactions')->find($transactionId);
        });
        return response()->json(['data' => $transaction]);
    }

    public function invoices(): JsonResponse
    {
        return response()->json(DB::table('invoices')->latest()->paginate(30));
    }

    public function createInvoice(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'listing_id' => ['nullable', 'exists:listings,id'],
            'description' => ['required', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'min:0.01'],
        ]);
        $id = DB::table('invoices')->insertGetId([
            ...$data,
            'number' => 'INV-'.Str::upper(Str::random(10)),
            'currency' => 'EGP',
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['data' => DB::table('invoices')->find($id)], 201);
    }

    public function updateInvoice(Request $request, int $invoiceId): JsonResponse
    {
        $data = $request->validate(['status' => ['required', 'in:paid,void']]);
        $invoice = DB::transaction(function () use ($invoiceId, $data): object {
            $invoice = DB::table('invoices')->where('id', $invoiceId)->lockForUpdate()->first();
            abort_unless($invoice && $invoice->status === 'pending', 404, 'الفاتورة غير موجودة أو تمت معالجتها.');
            DB::table('invoices')->where('id', $invoiceId)->update(['status' => $data['status'], 'updated_at' => now()]);
            if ($invoice->listing_id) {
                $listing = Listing::find($invoice->listing_id);
                if ($listing && $listing->package_type === 'featured') {
                    $listing->status = $data['status'] === 'paid' ? 'pending' : 'rejected';
                    if ($data['status'] === 'paid') $listing->is_featured = true;
                    $listing->save();
                }
            }
            return DB::table('invoices')->find($invoiceId);
        });
        return response()->json(['data' => $invoice]);
    }
}
