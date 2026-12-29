<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WalletAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Storage;

class WalletController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $account = WalletAccount::firstOrCreate(['user_id' => $request->user()->id], ['balance' => 0, 'currency' => 'EGP']);
        $baseQuery = DB::table('wallet_transactions')->where('user_id', $request->user()->id);
        $depositsTotal = (clone $baseQuery)->where('type', 'deposit')->where('status', 'completed')->sum('amount');
        $withdrawalsTotal = (clone $baseQuery)->where('type', 'withdrawal')->where('status', 'completed')->sum('amount');
        $transactions = DB::table('wallet_transactions')->where('user_id', $request->user()->id)
            ->select(['id', 'type', 'amount', 'currency', 'description', 'status', 'created_at'])
            ->latest()->paginate(20);
        return response()->json(['data' => [
            'balance' => (float) $account->balance,
            'currency' => $account->currency,
            'deposits_total' => (float) $depositsTotal,
            'withdrawals_total' => (float) $withdrawalsTotal,
            'transactions' => $transactions,
        ]]);
    }

    public function deposit(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'payment_reference' => ['required', 'string', 'max:160', 'unique:wallet_transactions,payment_reference'],
            'receipt' => ['required', 'image', 'max:5120'],
        ]);
        $receipt = $request->file('receipt')->store('wallet-receipts', 'local');
        $id = DB::table('wallet_transactions')->insertGetId([
            'user_id' => $request->user()->id,
            'type' => 'deposit',
            'amount' => $data['amount'],
            'currency' => 'EGP',
            'description' => 'طلب إيداع رصيد',
            'payment_reference' => $data['payment_reference'],
            'receipt_path' => $receipt,
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return response()->json(['data' => DB::table('wallet_transactions')->find($id)], 201);
    }

    public function withdraw(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:1', 'max:1000000'],
            'payout_method' => ['required', 'in:bank,instapay,wallet'],
            'payout_account' => ['required', 'string', 'max:180'],
        ]);
        $transaction = DB::transaction(function () use ($request, $data): array {
            $account = WalletAccount::firstOrCreate(['user_id' => $request->user()->id], ['balance' => 0, 'currency' => 'EGP']);
            $account = WalletAccount::whereKey($account->id)->lockForUpdate()->firstOrFail();
            if ((float) $account->balance < (float) $data['amount']) {
                abort(422, 'الرصيد غير كافٍ لإتمام طلب السحب.');
            }
            $account->decrement('balance', $data['amount']);
            $id = DB::table('wallet_transactions')->insertGetId([
                'user_id' => $request->user()->id,
                'type' => 'withdrawal',
                'amount' => $data['amount'],
                'currency' => 'EGP',
                'description' => 'طلب سحب رصيد',
                'payout_method' => $data['payout_method'],
                'payout_details' => Crypt::encryptString($data['payout_account']),
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            return (array) DB::table('wallet_transactions')->find($id);
        });
        return response()->json(['data' => $transaction], 201);
    }

    public function receipt(Request $request, int $transactionId)
    {
        $transaction = DB::table('wallet_transactions')->where('id', $transactionId)->where('user_id', $request->user()->id)->first();
        abort_unless($transaction && $transaction->receipt_path, 404);
        return Storage::disk('local')->download($transaction->receipt_path);
    }

    public function adminReceipt(int $transactionId)
    {
        $transaction = DB::table('wallet_transactions')->where('id', $transactionId)->first();
        abort_unless($transaction && $transaction->receipt_path, 404);
        return Storage::disk('local')->download($transaction->receipt_path);
    }
}
