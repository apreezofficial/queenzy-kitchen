<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

/** Staff management: who can do what, and that nobody can lock the kitchen out or sneak in an account. */
class StaffTest extends ApiTestCase
{
    private function manager(string $email = 'mgr@queenzy.test', ?string $pin = '5678'): User
    {
        return User::create(['name' => 'Mabel Manager', 'email' => $email, 'password' => 'password', 'business_id' => Business::firstOrFail()->id, 'role' => 'manager', 'pin_hash' => $pin ? Hash::make($pin) : null]);
    }

    private function body(array $o = []): array
    {
        return array_merge(['name' => 'Efua Mensah', 'email' => 'Efua@Example.com', 'phone' => '0244000111', 'role' => 'cashier', 'password' => 'secret-pass-1'], $o);
    }

    public function test_owner_sees_the_team_and_no_secrets_ever_leave_the_server(): void
    {
        $res = $this->getJson('/api/dashboard/staff', $this->owner())->assertOk();
        $emails = collect($res->json('data'))->pluck('email')->all();
        $this->assertContains('owner@queenzy.test', $emails);
        $this->assertContains('cashier@queenzy.test', $emails);
        $this->assertSame('owner', $res->json('data.0.role'), 'owners are listed first');
        $this->assertSame(['owner', 'manager', 'cashier', 'waiter', 'kitchen'], $res->json('roles'));
        $raw = $res->getContent();
        foreach (['password', 'pin_hash', 'remember_token'] as $secret) $this->assertStringNotContainsString($secret, $raw);
        $this->assertTrue((bool) collect($res->json('data'))->firstWhere('email', 'owner@queenzy.test')['has_pin']);
    }

    public function test_owner_adds_a_cashier_who_can_then_sign_in_and_the_email_is_normalised(): void
    {
        $res = $this->postJson('/api/dashboard/staff', $this->body(), $this->owner())->assertCreated();
        $this->assertSame('efua@example.com', $res->json('data.email'));
        $this->assertStringNotContainsString('secret-pass-1', $res->getContent());
        $this->assertDatabaseHas('audit_logs', ['action' => 'staff.created']);

        $this->assertNull(User::where('email', 'efua@example.com')->value('last_login_at'));
        $this->getJson('/api/auth/me', $this->login('efua@example.com', 'secret-pass-1'))->assertOk()->assertJsonPath('user.role', 'cashier');
        $this->assertNotNull(User::where('email', 'efua@example.com')->value('last_login_at'), 'last sign in is recorded');
    }

    public function test_input_is_validated(): void
    {
        $h = $this->owner();
        $this->postJson('/api/dashboard/staff', $this->body(['email' => 'owner@queenzy.test']), $h)->assertUnprocessable();
        $this->postJson('/api/dashboard/staff', $this->body(['password' => 'short']), $h)->assertUnprocessable();
        $this->postJson('/api/dashboard/staff', $this->body(['role' => 'boss']), $h)->assertUnprocessable();
        $this->postJson('/api/dashboard/staff', $this->body(['email' => 'not-an-email']), $h)->assertUnprocessable();
        $this->postJson('/api/dashboard/staff', $this->body(['pin' => '12']), $h)->assertUnprocessable();
        $this->postJson('/api/dashboard/staff', $this->body(['pin' => '4321']), $h)->assertUnprocessable()->assertJsonPath('message', 'Only an owner or manager can have a manager PIN.');
    }

    public function test_cashiers_and_kitchen_staff_cannot_manage_staff_even_with_a_managers_approval_token(): void
    {
        foreach (['cashier@queenzy.test', 'kitchen@queenzy.test'] as $email) {
            $h = $this->login($email);
            $this->getJson('/api/dashboard/staff', $h)->assertForbidden();
            $this->postJson('/api/dashboard/staff', $this->body(['email' => 'x'.$email]), $h)->assertForbidden();
        }

        // The cashier borrows a manager's PIN approval, which unlocks refunds and discounts but must NOT unlock staff management.
        $h = $this->login('cashier@queenzy.test');
        $token = $this->postJson('/api/dashboard/approvals', ['pin' => '1234'], $h)->assertOk()->json('token');
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/dashboard/staff', $this->body(['role' => 'owner', 'email' => 'sneaky@example.com']), $h + ['X-Approval-Token' => $token])->assertForbidden();
        $this->assertDatabaseMissing('users', ['email' => 'sneaky@example.com']);
    }

    public function test_a_manager_runs_the_floor_staff_but_cannot_create_or_edit_owners_and_managers(): void
    {
        $this->manager();
        $mgr = $this->login('mgr@queenzy.test');
        $this->getJson('/api/dashboard/staff', $mgr)->assertOk()->assertJsonPath('roles', ['cashier', 'waiter', 'kitchen']);
        $this->postJson('/api/dashboard/staff', $this->body(), $mgr)->assertCreated();
        $this->postJson('/api/dashboard/staff', $this->body(['email' => 'a@example.com', 'role' => 'manager']), $mgr)->assertForbidden();
        $this->postJson('/api/dashboard/staff', $this->body(['email' => 'b@example.com', 'role' => 'owner']), $mgr)->assertForbidden();

        $owner = User::where('email', 'owner@queenzy.test')->firstOrFail();
        $this->putJson("/api/dashboard/staff/{$owner->id}", ['name' => 'Hacked'], $mgr)->assertForbidden();
        $cashier = User::where('email', 'cashier@queenzy.test')->firstOrFail();
        $this->putJson("/api/dashboard/staff/{$cashier->id}", ['role' => 'manager'], $mgr)->assertForbidden();
        $this->putJson("/api/dashboard/staff/{$cashier->id}", ['role' => 'waiter'], $mgr)->assertOk()->assertJsonPath('data.role', 'waiter');
        $this->assertSame('Owner', User::whereKey($owner->id)->value('name') === 'Hacked' ? 'Hacked' : 'Owner');
    }

    public function test_nobody_can_demote_or_deactivate_themselves(): void
    {
        $h = $this->owner();
        $me = User::where('email', 'owner@queenzy.test')->firstOrFail();
        $this->putJson("/api/dashboard/staff/{$me->id}", ['role' => 'cashier'], $h)->assertUnprocessable()->assertJsonPath('message', 'You cannot change your own role.');
        $this->putJson("/api/dashboard/staff/{$me->id}", ['is_active' => false], $h)->assertUnprocessable();
        $this->putJson("/api/dashboard/staff/{$me->id}", ['name' => 'Queen Owner'], $h)->assertOk()->assertJsonPath('data.name', 'Queen Owner');
    }

    public function test_deactivating_signs_the_person_out_and_blocks_login_until_reactivated(): void
    {
        $h = $this->owner();
        $c = User::where('email', 'cashier@queenzy.test')->firstOrFail();
        $cash = $this->login('cashier@queenzy.test');
        $this->getJson('/api/auth/me', $cash)->assertOk();

        $this->app['auth']->forgetGuards();
        $this->putJson("/api/dashboard/staff/{$c->id}", ['is_active' => false], $h)->assertOk()->assertJsonPath('data.is_active', false);
        $this->assertDatabaseHas('audit_logs', ['action' => 'staff.deactivated']);
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/auth/me', $cash)->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => 'cashier@queenzy.test', 'password' => 'password'])->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'This account has been deactivated. Ask the owner to turn it back on.');

        $this->app['auth']->forgetGuards();
        $this->putJson("/api/dashboard/staff/{$c->id}", ['is_active' => true], $this->owner())->assertOk();
        $this->getJson('/api/auth/me', $this->login('cashier@queenzy.test'))->assertOk();
    }

    public function test_a_password_reset_signs_the_person_out_and_the_new_password_works(): void
    {
        $c = User::where('email', 'cashier@queenzy.test')->firstOrFail();
        $old = $this->login('cashier@queenzy.test');
        $this->putJson("/api/dashboard/staff/{$c->id}", ['password' => 'brand-new-pass-9'], $this->owner())->assertOk();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/auth/me', $old)->assertUnauthorized();
        $this->postJson('/api/auth/login', ['email' => 'cashier@queenzy.test', 'password' => 'password'])->assertUnprocessable();
        $this->getJson('/api/auth/me', $this->login('cashier@queenzy.test', 'brand-new-pass-9'))->assertOk();
        $this->putJson("/api/dashboard/staff/{$c->id}", ['password' => 'short'], $this->owner())->assertUnprocessable();
    }

    public function test_manager_pins_drive_approvals_are_unique_and_vanish_when_someone_is_demoted(): void
    {
        $m = $this->manager(pin: null);
        $h = $this->owner();

        $this->putJson("/api/dashboard/staff/{$m->id}", ['pin' => '1234'], $h)->assertUnprocessable()->assertJsonPath('message', 'That PIN is already used by another manager. Choose a different one.');
        $this->putJson("/api/dashboard/staff/{$m->id}", ['pin' => '5678'], $h)->assertOk()->assertJsonPath('data.has_pin', true);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/dashboard/approvals', ['pin' => '5678'], $this->login('cashier@queenzy.test'))->assertOk()->assertJsonPath('approver.name', 'Mabel Manager');

        $this->app['auth']->forgetGuards();
        $this->putJson("/api/dashboard/staff/{$m->id}", ['role' => 'waiter'], $this->owner())->assertOk()->assertJsonPath('data.has_pin', false);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/dashboard/approvals', ['pin' => '5678'], $this->login('cashier@queenzy.test'))->assertForbidden();

        $c = User::where('email', 'cashier@queenzy.test')->firstOrFail();
        $this->app['auth']->forgetGuards();
        $this->putJson("/api/dashboard/staff/{$c->id}", ['pin' => '9999'], $this->owner())->assertUnprocessable();
    }
}
