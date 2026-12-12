<?php

namespace App\Console\Commands;

use App\Models\Business;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/** Creates the kitchen and its owner. Safe to run again: it never creates a second kitchen or overwrites an existing password. */
class KitchenInstall extends Command
{
    protected $signature = 'kitchen:install {--owner-name=} {--owner-email=} {--owner-password=} {--owner-pin=}';
    protected $description = "Create the kitchen (business, storefront, Spin-It prizes) and its owner account";

    public function handle(): int
    {
        $cfg = config('kitchen.business');
        $name = $this->option('owner-name') ?: env('KITCHEN_OWNER_NAME', 'Owner');
        $email = $this->option('owner-email') ?: env('KITCHEN_OWNER_EMAIL') ?: $this->ask('Owner email');
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('A valid owner email is required.');
            return self::FAILURE;
        }

        $existing = User::where('email', $email)->first();
        $password = $this->option('owner-password') ?: env('KITCHEN_OWNER_PASSWORD');
        if (! $existing && ! $password) $password = $this->secret('Owner password (min 8 characters)');
        if (! $existing && strlen((string) $password) < 8) {
            $this->error('The password must be at least 8 characters.');
            return self::FAILURE;
        }
        $pin = $this->option('owner-pin') ?: env('KITCHEN_OWNER_PIN');
        if ($pin !== null && $pin !== '' && ! preg_match('/^\d{4,8}$/', (string) $pin)) {
            $this->error('The manager PIN must be 4 to 8 digits.');
            return self::FAILURE;
        }

        DB::transaction(function () use ($cfg, $name, $email, $password, $pin, $existing) {
            $b = Business::updateOrCreate(['slug' => $cfg['slug']], ['name' => $cfg['name'], 'type' => 'restaurant', 'phone' => $cfg['phone'], 'city' => $cfg['city'], 'plan' => 'owned']);
            $b->storefront()->firstOrCreate([], ['primary_color' => $cfg['primary_color']]);
            if ($b->spinPrizes()->count() === 0) {
                $b->spinPrizes()->createMany([
                    ['label' => 'TRY AGAIN', 'kind' => 'none', 'weight' => 4],
                    ['label' => '10% OFF', 'kind' => 'percent', 'value' => 10, 'weight' => 2],
                    ['label' => 'FREE ITEM', 'kind' => 'free_item', 'weight' => 1],
                    ['label' => 'GH₵ 5', 'kind' => 'amount', 'value' => 5, 'weight' => 2],
                ]);
            }
            if ($existing) {
                $existing->update(array_filter(['role' => 'owner', 'business_id' => $b->id, 'pin_hash' => $pin ? Hash::make((string) $pin) : null]));
            } else {
                User::create(['name' => $name, 'email' => $email, 'password' => $password, 'business_id' => $b->id, 'role' => 'owner', 'pin_hash' => $pin ? Hash::make((string) $pin) : null]);
            }
        });

        $this->info("{$cfg['name']} is ready. Owner: {$email}".($pin ? ' (manager PIN set)' : ' (no manager PIN yet: set one with this command and --owner-pin)'));
        return self::SUCCESS;
    }
}
