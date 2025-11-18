<?php

namespace Tests\Feature;

use App\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_process_payment(): void
    {
        $invoice = Invoice::factory()->create([
            'status' => 'SUBMITTED',
            'total_amount' => 100
        ]);

        $response = $this->postJson('/api/payments/process', [
            'invoice_id' => $invoice->id,
            'amount' => 100
        ]);

        $response->assertStatus(200)
                ->assertJson(['message' => 'Payment processed successfully']);

        $this->assertDatabaseHas('invoices', [
            'id' => $invoice->id,
            'status' => 'PAID'
        ]);
    }

    public function test_cannot_pay_draft_invoice(): void
    {
        $invoice = Invoice::factory()->create([
            'status' => 'DRAFT',
            'total_amount' => 100
        ]);

        $response = $this->postJson('/api/payments/process', [
            'invoice_id' => $invoice->id,
            'amount' => 100
        ]);

        $response->assertStatus(422)
                ->assertJson(['message' => 'Only submitted invoices can be paid']);
    }

    public function test_cannot_pay_less_than_invoice_total(): void
    {
        $invoice = Invoice::factory()->create([
            'status' => 'SUBMITTED',
            'total_amount' => 100
        ]);

        $response = $this->postJson('/api/payments/process', [
            'invoice_id' => $invoice->id,
            'amount' => 50
        ]);

        $response->assertStatus(422)
                ->assertJson(['message' => 'Payment amount must be at least the invoice total']);
    }
}