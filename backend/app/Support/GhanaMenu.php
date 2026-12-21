<?php

namespace App\Support;

use App\Models\Business;

/** The starter menu: 12 Ghanaian plates (prices in cedis), each with a free-licence photo from Wikimedia Commons. The owner can replace any photo from Menu. */
class GhanaMenu
{
    /** [name, price, category, description, photo file on Wikimedia Commons] */
    public const DISHES = [
        ['Waakye with Beef', 40, 'Local', 'Waakye with stew, gari, boiled egg and beef.', 'Waakye_in_Ghana.jpg'],
        ['Banku with Tilapia', 60, 'Local', 'Banku with grilled tilapia and hot pepper.', 'Banku_with_pepper_in_Asanka.jpg'],
        ['Kenkey with Fried Fish', 35, 'Local', 'Ga kenkey with fried fish, shito and pepper.', 'Ga_kenkey_and_shito_in_asanka.jpg'],
        ['Fufu with Light Soup', 45, 'Local', 'Fufu with goat light soup.', 'Fufu_with_light_soup_and_chicken_in_a_ceramic_bowl.jpg'],
        ['Groundnut Soup with Chicken', 50, 'Local', 'Creamy groundnut soup with chicken, served with rice balls.', 'Groundnut_Soup.JPG'],
        ['Tuo Zaafi with Ayoyo Soup', 45, 'Local', 'Northern tuo zaafi with green ayoyo soup and meat.', 'Tuo_Zaafi_and_ayoyo_soup.jpg'],
        ['Yam and Kontomire Stew', 40, 'Local', 'Boiled yam with kontomire (cocoyam leaf) stew and egg.', 'Boiled_yam,_vegetable_stew_and_avocado.jpg'],
        ['Red Red', 35, 'Local', 'Fried plantain and beans in palm oil stew.', 'Red_red_and_ripe_plantain.jpg'],
        ['Kelewele', 15, 'Local', 'Spiced fried plantain cubes.', '“Kelewele”_in_Ghana.jpg'],
        ['Jollof Rice with Chicken', 45, 'Rice', 'Smoky party jollof with a grilled chicken leg.', 'Ghana_Jollof_Rice_with_Chicken.jpg'],
        ['Fried Rice with Chicken', 50, 'Rice', 'Fried rice with vegetables and chicken.', 'FRIED_RICE_WITH_GRILLED_CHICKEN.jpg'],
        ['Grilled Quarter Chicken', 80, 'Grill', 'Charcoal grilled quarter chicken with pepper sauce.', 'Charcoal_Grilled_Chicken.jpg'],
    ];

    /** Link to a Wikimedia Commons file, resized to 800px wide. */
    public static function photo(string $file): string
    {
        return 'https://commons.wikimedia.org/wiki/Special:FilePath/'.rawurlencode($file).'?width=800';
    }

    private const STATIONS = ['Grill' => 'grill'];

    /** A real EAN-13: 12 digits plus the check digit, so printed codes actually scan. */
    public static function ean13(string $base12): string
    {
        $sum = 0;
        foreach (str_split($base12) as $i => $d) $sum += (int) $d * ($i % 2 ? 3 : 1);

        return $base12.((10 - $sum % 10) % 10);
    }

    /** Adds any of the 12 plates that are missing, and gives a photo to listed dishes that have none. Prices, descriptions and photos you set yourself are never changed. Returns how many plates were added. */
    public static function load(Business $b): int
    {
        $cats = collect(['Local', 'Rice', 'Grill'])->mapWithKeys(
            fn ($name, $i) => [$name => $b->categories()->firstOrCreate(['name' => $name], ['sort_order' => $i])->id]
        );

        $added = 0;
        foreach (self::DISHES as $i => [$name, $price, $cat, $desc, $file]) {
            $dish = $b->products()->firstOrCreate(['name' => $name], [
                'price' => $price, 'category_id' => $cats[$cat], 'image_url' => self::photo($file), 'description' => $desc, 'sort_order' => $i,
                'barcode' => self::ean13('6001000000'.str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT)), 'station' => self::STATIONS[$cat] ?? 'pots',
            ]);
            if ($dish->wasRecentlyCreated) $added++;
            elseif (! $dish->image_url) $dish->update(['image_url' => self::photo($file)]);
        }

        return $added;
    }
}
