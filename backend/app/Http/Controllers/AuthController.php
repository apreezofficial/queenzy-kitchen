<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $r): JsonResponse
    {
        $d = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        $user = User::where('email', $d['email'])->first();
        if (! $user || ! Hash::check($d['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'These credentials do not match our records.']);
        }
        if (! $user->is_active) {
            throw ValidationException::withMessages(['email' => 'This account has been deactivated. Ask the owner to turn it back on.']);
        }
        $user->forceFill(['last_login_at' => now()])->save();
        return response()->json([
            'token' => $user->createToken('web')->plainTextToken,
            'user' => $user,
            'business' => $user->business?->load('storefront'),
        ]);
    }

    public function logout(Request $r): JsonResponse
    {
        $r->user()->currentAccessToken()->delete();
        return response()->json(['ok' => true]);
    }

    public function me(Request $r): JsonResponse
    {
        return response()->json(['user' => $r->user(), 'business' => $r->user()->business?->load('storefront')]);
    }
}
