<?php

namespace Database\Factories;

use App\Models\Invoice;
use Illuminate\Database\Eloquent\Factories\Factory;

class PaymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'invoice_id' => Invoice::factory(),
            'amount' => $this->faker->randomFloat(2, 50, 2000),
            'payment_method' => 'mock',
            'transaction_id' => 'MOCK_' . $this->faker->uuid(),
            'status' => 'COMPLETED'
        ];
    }
}