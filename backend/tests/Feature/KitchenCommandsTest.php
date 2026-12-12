<?php

namespace Tests\Feature;

use App\Models\Business;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

/** There is one kitchen and no public sign-up: the owner and staff are created from the command line. */
class KitchenCommandsTest extends ApiTestCase
{
    public function test_install_creates_the_kitchen_owner_pin_storefront_and_prizes_once(): void
    {
        Business::query()->delete();
        User::query()->delete();

        $this->artisan('kitchen:install', ['--owner-email' => 'queen@example.com', '--owner-password' => 'secret-pass-1', '--owner-pin' => '4321'])->assertSuccessful();
        $this->artisan('kitchen:install', ['--owner-email' => 'queen@example.com'])->assertSuccessful(); // safe to repeat

        $this->assertSame(1, Business::count());
        $b = Business::firstOrFail();
        $this->assertSame('queenzy-kitchen', $b->slug);
        $this->assertSame(4, $b->spinPrizes()->count());
        $this->assertNotNull($b->storefront);
        $owner = User::where('email', 'queen@example.com')->firstOrFail();
        $this->assertSame('owner', $owner->role);
        $this->assertTrue(Hash::check('secret-pass-1', $owner->password), 'repeat run must not reset the password');
        $this->assertTrue(Hash::check('4321', $owner->pin_hash));

        $h = $this->login('queen@example.com', 'secret-pass-1');
        $this->postJson('/api/dashboard/approvals', ['pin' => '4321'], $h)->assertOk();
    }

    public function test_install_refuses_a_weak_password_or_a_bad_pin(): void
    {
        Business::query()->delete();
        User::query()->delete();
        $this->artisan('kitchen:install', ['--owner-email' => 'q@example.com', '--owner-password' => 'short'])->assertFailed();
        $this->artisan('kitchen:install', ['--owner-email' => 'q@example.com', '--owner-password' => 'secret-pass-1', '--owner-pin' => '12'])->assertFailed();
        $this->assertSame(0, User::count());
    }

    public function test_staff_are_added_with_a_role_and_can_sign_in(): void
    {
        $this->artisan('kitchen:user', ['name' => 'Efua', 'email' => 'efua@example.com', 'role' => 'cashier', '--password' => 'secret-pass-1'])->assertSuccessful();
        $this->assertSame('cashier', User::where('email', 'efua@example.com')->value('role'));
        $this->getJson('/api/auth/me', $this->login('efua@example.com', 'secret-pass-1'))->assertOk()->assertJsonPath('user.role', 'cashier');

        $this->artisan('kitchen:user', ['name' => 'X', 'email' => 'x@example.com', 'role' => 'boss', '--password' => 'secret-pass-1'])->assertFailed();
        $this->artisan('kitchen:user', ['name' => 'X', 'email' => 'x@example.com', 'role' => 'cashier', '--password' => 'short'])->assertFailed();
    }
}
