<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

/**
 * Staff accounts. Owners manage everyone; managers manage cashiers, waiters and kitchen staff only. People are deactivated,
 * never deleted. This deliberately does NOT use allow(): a manager's one-time approval token must never be enough to create
 * or promote an account.
 */
class StaffController extends DashboardController
{
    public const ROLES = ['owner', 'manager', 'cashier', 'waiter', 'kitchen'];
    /** Roles that may hold a manager PIN and approve discounts, refunds and shift closing. */
    public const APPROVERS = ['owner', 'manager'];

    public function index(Request $r): JsonResponse
    {
        $this->strict($r);
        $rows = User::where('business_id', $this->business($r)->id)->orderByRaw("CASE role WHEN 'owner' THEN 0 WHEN 'manager' THEN 1 ELSE 2 END")->orderBy('name')->get();

        return response()->json(['data' => $rows->map(fn (User $u) => $this->present($u, $r->user()))->values(), 'roles' => $this->assignable($r->user())]);
    }

    public function store(Request $r): JsonResponse
    {
        $this->strict($r);
        $b = $this->business($r);
        $d = $r->validate([
            'name' => 'required|string|max:120',
            'email' => ['required', 'email:rfc', 'max:160', Rule::unique('users', 'email')],
            'phone' => 'nullable|string|max:30',
            'role' => ['required', Rule::in(self::ROLES)],
            'password' => 'required|string|min:8|max:100',
            'pin' => 'nullable|string|digits_between:4,8',
        ]);
        $this->mayAssign($r->user(), $d['role']);
        $this->checkPin($b->id, $d['role'], $d['pin'] ?? null, null);

        $u = User::create([
            'name' => trim($d['name']), 'email' => strtolower(trim($d['email'])), 'phone' => $d['phone'] ?? null, 'role' => $d['role'],
            'password' => $d['password'], 'business_id' => $b->id, 'is_active' => true,
            'pin_hash' => ! empty($d['pin']) ? Hash::make($d['pin']) : null,
        ]);
        $this->audit($r, 'staff.created', $u, ['role' => $u->role]);

        return response()->json(['data' => $this->present($u, $r->user())], 201);
    }

    public function update(Request $r, User $user): JsonResponse
    {
        $this->strict($r);
        $b = $this->business($r);
        $this->owned($r, $user);
        $me = $r->user();
        $self = $me->id === $user->id;
        // A manager cannot touch an owner or another manager.
        abort_if($me->role !== 'owner' && ! $self && in_array($user->role, self::APPROVERS, true), 403, 'Only the owner can change an owner or a manager.');

        $d = $r->validate([
            'name' => 'sometimes|string|max:120',
            'phone' => 'sometimes|nullable|string|max:30',
            'role' => ['sometimes', Rule::in(self::ROLES)],
            'is_active' => 'sometimes|boolean',
            'password' => 'sometimes|string|min:8|max:100',
            'pin' => 'sometimes|nullable|string|digits_between:4,8',
        ]);

        if ($self && (isset($d['role']) && $d['role'] !== $user->role)) abort(422, 'You cannot change your own role.');
        if ($self && isset($d['is_active']) && ! $d['is_active']) abort(422, 'You cannot deactivate your own account.');
        if (isset($d['role'])) $this->mayAssign($me, $d['role']);

        $result = DB::transaction(function () use ($d, $user, $b, $r) {
            $user = User::whereKey($user->id)->lockForUpdate()->first();
            $role = $d['role'] ?? $user->role;
            $active = $d['is_active'] ?? $user->is_active;

            // The kitchen must always have an active owner.
            $losesOwner = $user->role === 'owner' && $user->is_active && ($role !== 'owner' || ! $active);
            if ($losesOwner && User::where('business_id', $b->id)->where('role', 'owner')->where('is_active', true)->where('id', '!=', $user->id)->doesntExist()) {
                return 'There must always be at least one active owner.';
            }

            $fields = [];
            $changed = [];
            foreach (['name', 'phone', 'role'] as $k) if (array_key_exists($k, $d) && $d[$k] !== $user->{$k}) { $fields[$k] = $k === 'name' ? trim($d[$k]) : $d[$k]; $changed[] = $k; }
            if (array_key_exists('is_active', $d) && (bool) $d['is_active'] !== (bool) $user->is_active) { $fields['is_active'] = (bool) $d['is_active']; $changed[] = $fields['is_active'] ? 'reactivated' : 'deactivated'; }
            if (! empty($d['password'])) { $fields['password'] = $d['password']; $changed[] = 'password'; }

            if (array_key_exists('pin', $d)) {
                $pinError = $this->pinError($b->id, $role, $d['pin'] ?: null, $user->id);
                if ($pinError) return $pinError;
                $fields['pin_hash'] = $d['pin'] ? Hash::make($d['pin']) : null;
                $changed[] = 'pin';
            }
            // Moving someone out of an approver role takes their PIN away.
            if (! in_array($role, self::APPROVERS, true) && $user->pin_hash && ! array_key_exists('pin_hash', $fields)) { $fields['pin_hash'] = null; $changed[] = 'pin'; }

            if ($fields) $user->update($fields);
            // A changed password or role, or a deactivation, signs the person out everywhere.
            if (isset($fields['password']) || isset($fields['role']) || (isset($fields['is_active']) && ! $fields['is_active'])) $user->tokens()->delete();
            if ($changed) $this->audit($r, str_contains(implode(',', $changed), 'deactivated') ? 'staff.deactivated' : 'staff.updated', $user, ['changed' => array_values(array_unique($changed))]);

            return $user;
        });

        if (is_string($result)) return response()->json(['message' => $result], 422);

        return response()->json(['data' => $this->present($result->fresh(), $me)]);
    }

    /** Owners and managers only, ignoring any approval token. */
    private function strict(Request $r): void
    {
        abort_unless(in_array($r->user()->role, self::APPROVERS, true), 403, 'Only an owner or manager can manage staff.');
    }

    /** @return list<string> */
    private function assignable(User $actor): array
    {
        return $actor->role === 'owner' ? self::ROLES : ['cashier', 'waiter', 'kitchen'];
    }

    private function mayAssign(User $actor, string $role): void
    {
        abort_unless(in_array($role, $this->assignable($actor), true), 403, 'Only the owner can give the owner or manager role.');
    }

    private function checkPin(int $businessId, string $role, ?string $pin, ?int $ignoreId): void
    {
        $e = $this->pinError($businessId, $role, $pin, $ignoreId);
        if ($e) abort(422, $e);
    }

    /** A PIN only makes sense for approvers, and two approvers must not share one (a PIN identifies who approved). */
    private function pinError(int $businessId, string $role, ?string $pin, ?int $ignoreId): ?string
    {
        if (! $pin) return null;
        if (! in_array($role, self::APPROVERS, true)) return 'Only an owner or manager can have a manager PIN.';
        $clash = User::where('business_id', $businessId)->whereIn('role', self::APPROVERS)->whereNotNull('pin_hash')
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->get()->first(fn (User $u) => Hash::check($pin, $u->pin_hash));

        return $clash ? 'That PIN is already used by another manager. Choose a different one.' : null;
    }

    private function present(User $u, User $actor): array
    {
        $self = $u->id === $actor->id;
        $mayEdit = $actor->role === 'owner' || ($self || ! in_array($u->role, self::APPROVERS, true));

        return [
            'id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'phone' => $u->phone, 'role' => $u->role,
            'is_active' => (bool) $u->is_active, 'has_pin' => (bool) $u->pin_hash, 'last_login_at' => $u->last_login_at?->toIso8601String(),
            'created_at' => $u->created_at?->toIso8601String(), 'is_you' => $self, 'can_edit' => $mayEdit,
        ];
    }
}
