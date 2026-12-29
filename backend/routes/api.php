<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\MarketplaceController;
use App\Http\Controllers\Api\WalletController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/home', [MarketplaceController::class, 'home']);
    Route::get('/footer-settings', [MarketplaceController::class, 'footerSettings']);
    Route::get('/categories', [MarketplaceController::class, 'categories']);
    Route::get('/categories/{slug}', [MarketplaceController::class, 'showCategory']);
    Route::get('/locations', [LocationController::class, 'index']);
    Route::get('/listings', [MarketplaceController::class, 'index']);
    Route::get('/listings/{listing}', [MarketplaceController::class, 'show']);
    Route::get('/users/{userId}', [MarketplaceController::class, 'publicProfile']);
    Route::get('/companies', [MarketplaceController::class, 'companies']);
    Route::get('/companies/{userId}', [MarketplaceController::class, 'companyProfile']);

    Route::prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
        Route::post('/verify-phone', [AuthController::class, 'verify'])->middleware('throttle:10,1');
        Route::post('/resend-code', [AuthController::class, 'resend'])->middleware('throttle:3,1');
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
        Route::post('/admin-login', [AuthController::class, 'adminLogin'])->middleware('throttle:5,1');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
        Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
    });

    Route::middleware('api.token')->group(function (): void {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::put('/me/password', [AuthController::class, 'changePassword']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/me/avatar', [MarketplaceController::class, 'updateAvatar']);
        Route::patch('/me', [MarketplaceController::class, 'updateMe']);
        Route::get('/my-listings', [MarketplaceController::class, 'myListings']);
        Route::post('/listings/{listing}/offers', [MarketplaceController::class, 'offer'])->middleware('throttle:10,1');
        Route::get('/my-offers', [MarketplaceController::class, 'myOffers']);
        Route::get('/notifications', [MarketplaceController::class, 'notifications']);
        Route::patch('/notifications/read', [MarketplaceController::class, 'markNotificationsRead']);
        Route::get('/listings/{listing}/offers', [MarketplaceController::class, 'listingOffers']);
        Route::patch('/offers/{offerId}', [MarketplaceController::class, 'updateOffer']);
        Route::post('/listings', [MarketplaceController::class, 'store'])->middleware('throttle:10,1');
        Route::match(['put', 'patch'], '/listings/{listing}', [MarketplaceController::class, 'update']);
        Route::delete('/listings/{listing}', [MarketplaceController::class, 'destroy']);
        Route::get('/favorites', [MarketplaceController::class, 'favorites']);
        Route::put('/favorites/{listing}', [MarketplaceController::class, 'toggleFavorite']);
        Route::delete('/favorites/{listing}', [MarketplaceController::class, 'toggleFavorite']);

        Route::get('/invoices', fn (Request $request) => response()->json(DB::table('invoices')->where('user_id', $request->user()->id)->latest()->paginate(20)));
        Route::get('/invoices/{invoiceId}/download', function (Request $request, int $invoiceId) {
            $invoice = DB::table('invoices')->where('user_id', $request->user()->id)->where('id', $invoiceId)->first();
            abort_unless($invoice, 404);
            $number = e($invoice->number);
            $description = e($invoice->description);
            $amount = number_format((float) $invoice->amount, 2);
            $status = e($invoice->status);
            $currency = e($invoice->currency);
            $createdAt = e($invoice->created_at);
            $html = "<!doctype html><html lang=\"ar\" dir=\"rtl\"><meta charset=\"utf-8\"><title>فاتورة {$number}</title><body><h1>فاتورة {$number}</h1><p>{$description}</p><p>المبلغ: {$amount} {$currency}</p><p>الحالة: {$status}</p><small>تاريخ الإصدار: {$createdAt}</small></body></html>";
            return response()->streamDownload(fn () => print($html), $invoice->number.'.html', ['Content-Type' => 'text/html; charset=UTF-8']);
        });
        Route::get('/invoices/{invoiceId}', function (Request $request, int $invoiceId) {
            $invoice = DB::table('invoices')->where('user_id', $request->user()->id)->where('id', $invoiceId)->first();
            abort_unless($invoice, 404);
            return response()->json(['data' => $invoice]);
        });
        Route::get('/wallet', [WalletController::class, 'index']);
        Route::post('/wallet/deposits', [WalletController::class, 'deposit']);
        Route::post('/wallet/withdrawals', [WalletController::class, 'withdraw']);
        Route::get('/wallet/transactions/{transactionId}/receipt', [WalletController::class, 'receipt']);
        Route::get('/business-applications/me', fn (Request $request) => response()->json(['data' => DB::table('business_applications')->where('user_id', $request->user()->id)->latest()->first()]));
        Route::post('/business-applications', function (Request $request) {
            abort_if($request->user()->account_type === 'company', 409, 'الحساب مسجل بالفعل كحساب شركة.');
            $existing = DB::table('business_applications')->where('user_id', $request->user()->id)->where('status', 'pending')->latest()->first();
            if ($existing) return response()->json(['data' => $existing], 200);
            $data = $request->validate([
                'company_name' => ['required', 'string', 'max:180'],
                'business_type' => ['required', 'string', 'max:120'],
                'commercial_register' => ['nullable', 'string', 'max:100'],
                'email' => ['nullable', 'email', 'max:255'],
                'company_phone' => ['nullable', 'string', 'max:30'],
                'logo' => ['nullable', 'image', 'max:2048'],
                'address' => ['nullable', 'string', 'max:255'],
                'about' => ['nullable', 'string', 'max:3000'],
            ]);
            if ($request->hasFile('logo')) $data['logo_path'] = $request->file('logo')->store('companies', 'public');
            unset($data['logo']);
            $id = DB::table('business_applications')->insertGetId([...$data, 'user_id' => $request->user()->id, 'status' => 'pending', 'created_at' => now(), 'updated_at' => now()]);
            return response()->json(['data' => DB::table('business_applications')->find($id)], 201);
        });

        Route::middleware('admin')->prefix('admin')->group(function (): void {
            Route::get('/dashboard', [AdminController::class, 'dashboard']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::get('/categories', [AdminController::class, 'categories']);
            Route::post('/categories', [AdminController::class, 'storeCategory']);
            Route::patch('/categories/{category}', [AdminController::class, 'updateCategory']);
            Route::delete('/categories/{category}', [AdminController::class, 'destroyCategory']);
            Route::get('/banners', [AdminController::class, 'banners']);
            Route::get('/footer-settings', [AdminController::class, 'footerSettings']);
            Route::put('/footer-settings', [AdminController::class, 'updateFooterSettings']);
            Route::post('/banners', [AdminController::class, 'storeBanner']);
            Route::post('/banners/{banner}', [AdminController::class, 'updateBanner']);
            Route::delete('/banners/{banner}', [AdminController::class, 'destroyBanner']);
            Route::get('/listings/review', [MarketplaceController::class, 'reviewQueue']);
            Route::patch('/listings/{listing}/review', [MarketplaceController::class, 'reviewListing']);
            Route::get('/business-applications', [AdminController::class, 'businessApplications']);
            Route::patch('/business-applications/{applicationId}', [AdminController::class, 'reviewBusinessApplication']);
            Route::get('/wallet-transactions', [AdminController::class, 'walletTransactions']);
            Route::get('/wallet-transactions/{transactionId}/receipt', [WalletController::class, 'adminReceipt']);
            Route::patch('/wallet-transactions/{transactionId}', [AdminController::class, 'reviewWalletTransaction']);
            Route::get('/invoices', [AdminController::class, 'invoices']);
            Route::post('/invoices', [AdminController::class, 'createInvoice']);
            Route::patch('/invoices/{invoiceId}', [AdminController::class, 'updateInvoice']);
        });
    });
});
