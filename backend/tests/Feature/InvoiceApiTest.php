<?php

namespace Tests\Feature;

use App\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InvoiceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_invoice_via_api(): void
    {
        $invoiceData = [
            'customer_name' => 'John Doe',
            'due_date' => now()->addDays(30)->format('Y-m-d'),
            'items' => [
                [
                    'description' => 'Website Development',
                    'qty' => 1,
                    'price' => 1000
                ],
                [
                    'description' => 'Domain Registration',
                    'qty' => 1,
                    'price' => 20
                ]
            ]
        ];

        $response = $this->postJson('/api/invoices', $invoiceData);

        $response->assertStatus(201)
                ->assertJson(['message' => 'Invoice created successfully'])
                ->assertJsonPath('data.customer_name', 'John Doe')
                ->assertJsonPath('data.total_amount', 1020.00);
    }

    public function test_can_list_invoices(): void
    {
        Invoice::factory()->count(3)->create();

        $response = $this->getJson('/api/invoices');

        $response->assertStatus(200)
                ->assertJsonCount(3);
    }

    public function test_can_submit_invoice_via_api(): void
    {
        $invoice = Invoice::factory()->create(['status' => 'DRAFT']);

        $response = $this->putJson("/api/invoices/{$invoice->id}/submit");

        $response->assertStatus(200)
                ->assertJson(['message' => 'Invoice submitted successfully'])
                ->assertJsonPath('data.status', 'SUBMITTED');
    }
}