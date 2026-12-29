<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\SmsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request, SmsService $sms): JsonResponse
    {
        if (! app()->environment('local') && ! $sms->configured()) {
            return response()->json(['message' => 'خدمة إرسال رسائل التحقق غير مهيأة.'], 503);
        }
        $data = $request->validate([
            'first_name' => ['required', 'string', 'max:80'],
            'last_name' => ['required', 'string', 'max:80'],
            'phone' => ['required', 'regex:/^01[0125][0-9]{8}$/', 'unique:users,phone'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'account_type' => ['required', 'in:individual,company'],
            'location' => ['nullable', 'string', 'max:160'],
            'company_name' => ['required_if:account_type,company', 'nullable', 'string', 'max:180'],
            'business_type' => ['required_if:account_type,company', 'nullable', 'string', 'max:120'],
            'company_phone' => ['nullable', 'string', 'max:30'],
            'company_logo' => ['nullable', 'image', 'max:2048'],
            'about' => ['nullable', 'string', 'max:2000'],
        ]);

        $user = User::create([
            'name' => trim($data['first_name'].' '.$data['last_name']),
            'email' => $data['email'],
            'phone' => $data['phone'],
            'password' => $data['password'],
            'account_type' => $data['account_type'],
            'location' => $data['location'] ?? null,
            'about' => $data['about'] ?? null,
        ]);

        if ($data['account_type'] === 'company') {
            DB::table('business_applications')->insert([
                'user_id' => $user->id,
                'company_name' => $data['company_name'],
                'business_type' => $data['business_type'],
                'email' => $data['email'],
                'company_phone' => $data['company_phone'] ?? null,
                'logo_path' => $request->file('company_logo')?->store('companies', 'public'),
                'address' => $data['location'] ?? null,
                'about' => $data['about'] ?? null,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $this->issueVerification($user, $sms, true);
    }

    public function resend(Request $request, SmsService $sms): JsonResponse
    {
        $data = $request->validate(['phone' => ['required', 'string']]);
        $user = User::where('phone', $data['phone'])->first();
        if (! $user || $user->phone_verified_at) {
            return response()->json(['message' => 'لا يمكن إرسال رمز لهذا الرقم.'], 422);
        }
        return $this->issueVerification($user, $sms);
    }

    public function verify(Request $request): JsonResponse
    {
        $data = $request->validate([
            'phone' => ['required', 'string'],
            'code' => ['required', 'digits:4'],
        ]);
        $verification = DB::table('phone_verifications')
            ->where('phone', $data['phone'])
            ->whereNull('verified_at')
            ->latest('id')
            ->first();

        if (! $verification || now()->greaterThan($verification->expires_at)
            || ! hash_equals($verification->code_hash, hash('sha256', $data['code']))) {
            return response()->json(['message' => 'رمز التحقق غير صحيح أو منتهي الصلاحية.'], 422);
        }

        $user = User::findOrFail($verification->user_id);
        $user->forceFill(['phone_verified_at' => now()])->save();
        DB::table('phone_verifications')->where('id', $verification->id)->update(['verified_at' => now()]);

        return response()->json(['data' => ['user' => $this->userData($user), 'token' => $this->createToken($user)]]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);
        $user = User::where('email', $data['email'])->orWhere('phone', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'بيانات الدخول غير صحيحة.'], 422);
        }
        if (! $user->phone_verified_at) {
            return response()->json(['message' => 'تحقق من رقم الهاتف أولاً.', 'code' => 'PHONE_NOT_VERIFIED'], 403);
        }
        return response()->json(['data' => ['user' => $this->userData($user), 'token' => $this->createToken($user)]]);
    }

    public function adminLogin(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);
        $user = User::where('email', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'بيانات دخول المشرف غير صحيحة.'], 422);
        }
        if ($user->role !== 'admin') {
            return response()->json(['message' => 'هذا الحساب لا يملك صلاحية الإدارة.'], 403);
        }
        if (! $user->phone_verified_at) {
            return response()->json(['message' => 'حساب المشرف غير مفعّل.'], 403);
        }

        return response()->json(['data' => ['user' => $this->userData($user), 'token' => $this->createToken($user)]]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']]);
        Password::sendResetLink($data);
        return response()->json(['message' => 'إذا كان البريد مسجلاً، ستصلك رسالة إعادة تعيين كلمة المرور.']);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);
        $status = Password::reset($data, function (User $user, string $password): void {
            $user->forceFill(['password' => $password])->save();
            DB::table('api_tokens')->where('user_id', $user->id)->delete();
        });
        $ok = $status === Password::PASSWORD_RESET;
        return response()->json(['message' => __($status)], $ok ? 200 : 422);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->userData($request->user())]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->bearerToken();
        DB::table('api_tokens')->where('token_hash', hash('sha256', $token))->delete();
        return response()->json(['message' => 'تم تسجيل الخروج.']);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);
        if (! Hash::check($data['current_password'], $request->user()->password)) {
            return response()->json(['message' => 'كلمة المرور الحالية غير صحيحة.', 'errors' => ['current_password' => ['كلمة المرور الحالية غير صحيحة.']]], 422);
        }
        $request->user()->forceFill(['password' => $data['password']])->save();
        DB::table('api_tokens')->where('user_id', $request->user()->id)
            ->where('token_hash', '<>', hash('sha256', (string) $request->bearerToken()))->delete();
        return response()->json(['message' => 'تم تحديث كلمة المرور.']);
    }

    private function issueVerification(User $user, SmsService $sms, bool $newRegistration = false): JsonResponse
    {
        $code = (string) random_int(1000, 9999);
        $delivered = $sms->configured() && $sms->sendVerificationCode($user->phone, $code);
        if (! app()->environment('local') && ! $delivered) {
            if ($newRegistration) {
                $logo = DB::table('business_applications')->where('user_id', $user->id)->value('logo_path');
                $user->delete();
                if ($logo) Storage::disk('public')->delete($logo);
            }
            return response()->json(['message' => 'تعذر إرسال رمز التحقق. حاول مرة أخرى.'], 503);
        }
        DB::table('phone_verifications')->insert([
            'user_id' => $user->id,
            'phone' => $user->phone,
            'code_hash' => hash('sha256', $code),
            'expires_at' => now()->addMinutes(10),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $response = ['message' => 'تم تجهيز رمز التحقق.'];
        if (app()->environment('local') && ! $delivered) $response['dev_code'] = $code;
        return response()->json(['data' => $response], 201);
    }

    private function createToken(User $user): string
    {
        $plainTextToken = Str::random(64);
        DB::table('api_tokens')->insert([
            'user_id' => $user->id,
            'name' => 'react',
            'token_hash' => hash('sha256', $plainTextToken),
            'expires_at' => now()->addDays(30),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        return $plainTextToken;
    }

    private function userData(User $user): array
    {
        $avatarPath = $user->avatar_path;
        if (! $avatarPath && $user->account_type === 'company') {
            $avatarPath = DB::table('business_applications')
                ->where('user_id', $user->id)
                ->latest('id')
                ->value('logo_path');
        }

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'account_type' => $user->account_type,
            'location' => $user->location,
            'avatar_url' => $avatarPath ? Storage::disk('public')->url($avatarPath) : null,
        ];
    }
}
