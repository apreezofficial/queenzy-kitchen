<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo data (sample menu, staff with the password "password") is for local development only.
        // A real install runs `php artisan kitchen:install` instead.
        if (app()->environment('local', 'testing')) $this->call(DemoSeeder::class);
    }
}
