<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateApiToken
{
    public function handle(Request $request, Closure $next): Response
    {
        $plainTextToken = $request->bearerToken();
        if (! $plainTextToken) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $token = hash('sha256', $plainTextToken);
        $record = \DB::table('api_tokens')->where('token_hash', $token)->first();
        if (! $record || ($record->expires_at && now()->greaterThan($record->expires_at))) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $user = User::find($record->user_id);
        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        $request->setUserResolver(fn () => $user);
        return $next($request);
    }
}
