<?php

namespace Database\Seeders;

use App\Models\Business;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Local demo data that mirrors the Next.js demo store (Queeny's Kitchen). Dev only: password is "password". */
class DemoSeeder extends Seeder
{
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

        // 12 Ghanaian plates, no stock photos: upload real photos from Menu.
        \App\Support\GhanaMenu::load($b);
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
