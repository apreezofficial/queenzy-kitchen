<?php

namespace Tests\Feature;

use App\Models\Business;

class AuthTest extends ApiTestCase
{
    public function test_registration_is_closed_because_this_is_one_kitchen(): void
    {
        $this->postJson('/api/auth/register', ['name' => 'X', 'email' => 'x@example.com', 'password' => 'secret-pass-1', 'business_name' => 'Other'])->assertNotFound();
        $this->assertSame(1, Business::count());
    }

    public function test_login_and_me(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
        $this->getJson('/api/auth/me', $this->owner())->assertOk()->assertJsonPath('business.slug', 'queenzy-kitchen');
        $this->postJson('/api/auth/login', ['email' => 'owner@queenzy.test', 'password' => 'wrong'])->assertUnprocessable();
    }
}
