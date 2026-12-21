<?php

namespace App\Support;

use App\Models\Business;

/** The starter menu: 12 Ghanaian plates (prices in cedis). Photos are left empty so the owner uploads real ones. */
class GhanaMenu
{
    /** [name, price, category, description] */
    public const DISHES = [
        ['Waakye with Beef', 40, 'Local', 'Waakye with stew, gari, boiled egg and beef.'],
        ['Banku with Tilapia', 60, 'Local', 'Banku with grilled tilapia and hot pepper.'],
        ['Kenkey with Fried Fish', 35, 'Local', 'Ga kenkey with fried fish, shito and pepper.'],
        ['Fufu with Light Soup', 45, 'Local', 'Fufu with goat light soup.'],
        ['Groundnut Soup with Chicken', 50, 'Local', 'Creamy groundnut soup with chicken, served with rice balls.'],
        ['Tuo Zaafi with Ayoyo Soup', 45, 'Local', 'Northern tuo zaafi with green ayoyo soup and meat.'],
        ['Yam and Kontomire Stew', 40, 'Local', 'Boiled yam with kontomire (cocoyam leaf) stew and egg.'],
        ['Red Red', 35, 'Local', 'Fried plantain and beans in palm oil stew.'],
        ['Kelewele', 15, 'Local', 'Spiced fried plantain cubes.'],
        ['Jollof Rice with Chicken', 45, 'Rice', 'Smoky party jollof with a grilled chicken leg.'],
        ['Fried Rice with Chicken', 50, 'Rice', 'Fried rice with vegetables and chicken.'],
        ['Grilled Quarter Chicken', 80, 'Grill', 'Charcoal grilled quarter chicken with pepper sauce.'],
    ];

    private const STATIONS = ['Grill' => 'grill'];

    /** A real EAN-13: 12 digits plus the check digit, so printed codes actually scan. */
    public static function ean13(string $base12): string
    {
        $sum = 0;
        foreach (str_split($base12) as $i => $d) $sum += (int) $d * ($i % 2 ? 3 : 1);

        return $base12.((10 - $sum % 10) % 10);
    }

    /** Adds any of the 12 plates that are missing. Dishes that already exist are left exactly as they are (price, photo, everything). Returns how many were added. */
    public static function load(Business $b): int
    {
        $cats = collect(['Local', 'Rice', 'Grill'])->mapWithKeys(
            fn ($name, $i) => [$name => $b->categories()->firstOrCreate(['name' => $name], ['sort_order' => $i])->id]
        );

        $added = 0;
        foreach (self::DISHES as $i => [$name, $price, $cat, $desc]) {
            $dish = $b->products()->firstOrCreate(['name' => $name], [
                'price' => $price, 'category_id' => $cats[$cat], 'image_url' => null, 'description' => $desc, 'sort_order' => $i,
                'barcode' => self::ean13('6001000000'.str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT)), 'station' => self::STATIONS[$cat] ?? 'pots',
            ]);
            if ($dish->wasRecentlyCreated) $added++;
        }

        return $added;
    }
}
