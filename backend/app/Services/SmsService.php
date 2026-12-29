<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class SmsService
{
    public function configured(): bool
    {
        return (bool) config('services.sms.url');
    }

    public function sendVerificationCode(string $phone, string $code): bool
    {
        $url = config('services.sms.url');
        if (! $url) return false;

        $request = Http::acceptJson()->asJson()->timeout(10);
        if ($token = config('services.sms.token')) $request = $request->withToken($token);

        try {
            return $request->post($url, [
                'to' => '+20'.ltrim($phone, '0'),
                'from' => config('services.sms.from'),
                'message' => 'رمز التحقق الخاص بحسابك في لقطة: '.$code,
            ])->successful();
        } catch (\Throwable) {
            return false;
        }
    }
}
