<?php

namespace App\Console\Commands;

use App\Models\Business;
use App\Support\GhanaMenu;
use Illuminate\Console\Command;

/** Loads the 12 starter Ghanaian plates into the live kitchen. Safe to run again: it only adds plates that are missing and never changes existing ones. */
class KitchenMenu extends Command
{
    protected $signature = 'kitchen:menu';
    protected $description = 'Add the 12 starter Ghanaian plates to the kitchen menu (existing dishes are never changed)';

    public function handle(): int
    {
        $slug = config('kitchen.business.slug');
        $b = Business::where('slug', $slug)->first();
        if (! $b) {
            $this->error("No kitchen with the slug \"$slug\". Run kitchen:install first.");
            return self::FAILURE;
        }

        $added = GhanaMenu::load($b);
        $this->info($added === 0 ? 'All 12 plates are already on the menu. Nothing changed.' : "Added $added plate(s). Upload a photo for each one from Menu.");

        return self::SUCCESS;
    }
}
