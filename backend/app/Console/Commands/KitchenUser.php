<?php

namespace App\Console\Commands;

use App\Models\Business;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

/** Adds or updates a staff account for the kitchen. Staff sign in at /login; there is no public sign-up. */
class KitchenUser extends Command
{
    protected $signature = 'kitchen:user {name} {email} {role : owner, manager, cashier, waiter or kitchen} {--password=} {--pin=}';
    protected $description = 'Create or update a staff account';

    public function handle(): int
    {
        $role = $this->argument('role');
        if (! in_array($role, ['owner', 'manager', 'cashier', 'waiter', 'kitchen'], true)) {
            $this->error('Role must be owner, manager, cashier, waiter or kitchen.');
            return self::FAILURE;
        }
        if (! filter_var($this->argument('email'), FILTER_VALIDATE_EMAIL)) {
            $this->error('That is not a valid email address.');
            return self::FAILURE;
        }
        $b = Business::where('slug', config('kitchen.business.slug'))->first();
        if (! $b) {
            $this->error('Run `php artisan kitchen:install` first.');
            return self::FAILURE;
        }
        $user = User::where('email', $this->argument('email'))->first();
        $password = $this->option('password');
        if (! $user && ! $password) $password = $this->secret('Password (min 8 characters)');
        if (! $user && strlen((string) $password) < 8) {
            $this->error('The password must be at least 8 characters.');
            return self::FAILURE;
        }
        $pin = $this->option('pin');
        if ($pin !== null && ! preg_match('/^\d{4,8}$/', (string) $pin)) {
            $this->error('The manager PIN must be 4 to 8 digits.');
            return self::FAILURE;
        }
        $fields = ['name' => $this->argument('name'), 'role' => $role, 'business_id' => $b->id];
        if ($password) $fields['password'] = $password;
        if ($pin) $fields['pin_hash'] = Hash::make((string) $pin);
        User::updateOrCreate(['email' => $this->argument('email')], $fields);
        $this->info(($user ? 'Updated ' : 'Created ')."{$role} {$this->argument('email')}.");
        return self::SUCCESS;
    }
}
