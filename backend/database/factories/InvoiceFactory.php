<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class InvoiceFactory extends Factory
{
    public function definition(): array
    {
        $items = [
            [
                'description' => $this->faker->sentence(3),
                'qty' => rand(1, 5),
                'price' => rand(100, 1000)
            ],
            [
                'description' => $this->faker->sentence(3),
                'qty' => rand(1, 3),
                'price' => rand(50, 500)
            ]
        ];

        $totalAmount = collect($items)->sum(fn($item) => $item['qty'] * $item['price']);

        return [
            'customer_name' => $this->faker->company(),
            'items' => $items,
            'total_amount' => $totalAmount,
            'due_date' => $this->faker->dateTimeBetween('+1 week', '+1 month'),
            'status' => $this->faker->randomElement(['DRAFT', 'SUBMITTED', 'PAID'])
        ];
    }
}