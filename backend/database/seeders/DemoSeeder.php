<?php

namespace Database\Seeders;

use App\Models\Business;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Local demo data that mirrors the Next.js demo store (Queeny's Kitchen). Dev only: password is "password". */
class DemoSeeder extends Seeder
{
    /** A real EAN-13: 12 digits plus the check digit, so printed codes actually scan. */
    private static function ean13(string $base12): string
    {
        $sum = 0;
        foreach (str_split($base12) as $i => $d) $sum += (int) $d * ($i % 2 ? 3 : 1);

        return $base12.((10 - $sum % 10) % 10);
    }

    public function run(): void
    {
        $b = Business::updateOrCreate(['slug' => 'queenzy-kitchen'], [
            'name' => 'Queeny\'s Kitchen', 'type' => 'restaurant', 'phone' => '0545514179', 'city' => 'Accra', 'plan' => 'yearly',
        ]);
        $b->storefront()->updateOrCreate([], [
            'header_image_url' => null, 'primary_color' => '#0b4a2f', 'heading_font' => 'sans',
        ]);

        User::updateOrCreate(['email' => 'owner@queenzy.test'], [
            'name' => 'Demo Owner', 'password' => 'password', 'business_id' => $b->id, 'role' => 'owner', 'pin_hash' => \Illuminate\Support\Facades\Hash::make('1234'), // demo manager PIN, dev only
        ]);

        // Demo staff for local testing, password "password". The cashier has no manager rights and must ask for the manager PIN.
        foreach ([['cashier@queenzy.test', 'Demo Cashier', 'cashier'], ['kitchen@queenzy.test', 'Demo Kitchen', 'kitchen']] as [$email, $name, $role]) {
            User::updateOrCreate(['email' => $email], ['name' => $name, 'password' => 'password', 'business_id' => $b->id, 'role' => $role]);
        }

        $cats = collect(['Local', 'Rice', 'Grill'])->mapWithKeys(
            fn ($name, $i) => [$name => $b->categories()->updateOrCreate(['name' => $name], ['sort_order' => $i])->id]
        );

        // Ghanaian dishes. Prices are in cedis (GH₵). Photos are left empty on purpose: upload a real photo of each
        // dish from Menu, so the storefront shows your own food rather than stock pictures.
        $menu = [
            ['Waakye with Beef', 40, 'Local', 'Waakye with stew, gari, boiled egg and beef.'],
            ['Banku with Tilapia', 60, 'Local', 'Banku with grilled tilapia and hot pepper.'],
            ['Kenkey with Fried Fish', 35, 'Local', 'Ga kenkey with fried fish, shito and pepper.'],
            ['Fufu with Light Soup', 45, 'Local', 'Fufu with goat light soup.'],
            ['Groundnut Soup with Chicken', 50, 'Local', 'Creamy groundnut soup with chicken, served with rice balls.'],
            ['Red Red', 35, 'Local', 'Fried plantain and beans in palm oil stew.'],
            ['Kelewele', 15, 'Local', 'Spiced fried plantain cubes.'],
            ['Jollof Rice with Chicken', 45, 'Rice', 'Smoky party jollof with a grilled chicken leg.'],
            ['Fried Rice with Chicken', 50, 'Rice', 'Fried rice with vegetables and chicken.'],
            ['Grilled Quarter Chicken', 80, 'Grill', 'Charcoal grilled quarter chicken with pepper sauce.'],
        ];
        foreach ($menu as $i => [$name, $price, $cat, $desc]) {
            $b->products()->updateOrCreate(['name' => $name], [
                'price' => $price, 'category_id' => $cats[$cat], 'image_url' => null, 'description' => $desc, 'sort_order' => $i,
                'barcode' => self::ean13('6001000000'.str_pad((string) ($i + 1), 2, '0', STR_PAD_LEFT)), 'station' => ['Grill' => 'grill'][$cat] ?? 'pots',
            ]);
        }
        foreach ([['Pepper', 3], ['Fried Egg', 5], ['Extra Rice', 15], ['Plantain', 10]] as $i => [$name, $price]) {
            $b->products()->updateOrCreate(['name' => $name], ['price' => $price, 'is_extra' => true, 'sort_order' => 100 + $i]);
        }

        foreach (range(1, 8) as $n) {
            $b->floorTables()->updateOrCreate(['label' => (string) $n], ['zone' => $n <= 5 ? 'Indoor' : 'Patio', 'capacity' => $n <= 2 ? 2 : 4]);
        }

        $b->discountCodes()->updateOrCreate(['code' => 'WELCOME'], ['percent' => 10]);

        if ($b->spinPrizes()->doesntExist()) {
            $b->spinPrizes()->createMany([
                ['label' => 'TRY AGAIN', 'kind' => 'none', 'weight' => 4],
                ['label' => '10% OFF', 'kind' => 'percent', 'value' => 10, 'weight' => 2],
                ['label' => 'FREE ITEM', 'kind' => 'free_item', 'weight' => 1],
                ['label' => 'GH₵ 5', 'kind' => 'amount', 'value' => 5, 'weight' => 2],
            ]);
        }

        Customer::updateOrCreate(['business_id' => $b->id, 'phone' => '0240000000'], ['name' => 'Ama Demo', 'points' => 240]);
    }
}
