<?php

return [
    // The one kitchen this install runs. `php artisan kitchen:install` creates it.
    'business' => [
        'name' => env('KITCHEN_NAME', "Queenzy's Kitchen"),
        'slug' => env('KITCHEN_SLUG', 'queenzy-kitchen'),
        'phone' => env('KITCHEN_PHONE'),
        'city' => env('KITCHEN_CITY'),
        'primary_color' => env('KITCHEN_PRIMARY_COLOR', '#0b4a2f'),
    ],

    // Prep stations. A paid order is split into one ticket per station; the order is Ready only when every ticket is Ready.
    'stations' => ['grill', 'wok', 'pots'],
    'default_station' => 'pots',
];
