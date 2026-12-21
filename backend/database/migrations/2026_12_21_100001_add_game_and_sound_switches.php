<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Play & win and storefront sounds are off until the owner turns them on. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('storefronts', function (Blueprint $t) {
            $t->boolean('spin_enabled')->default(false);
            $t->boolean('sound_enabled')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('storefronts', function (Blueprint $t) {
            $t->dropColumn(['spin_enabled', 'sound_enabled']);
        });
    }
};
