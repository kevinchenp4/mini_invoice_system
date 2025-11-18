<?php

namespace Tests\Unit;

use App\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InvoiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_invoice(): void
    {
        $invoice = Invoice::factory()->create([
            'customer_name' => 'Test Customer',
            'status' => 'DRAFT'
        ]);

        $this->assertDatabaseHas('invoices', [
            'customer_name' => 'Test Customer',
            'status' => 'DRAFT'
        ]);
    }

    public function test_invoice_total_calculation(): void
    {
        $items = [
            ['description' => 'Item 1', 'qty' => 2, 'price' => 100],
            ['description' => 'Item 2', 'qty' => 1, 'price' => 50]
        ];

        $invoice = Invoice::create([
            'customer_name' => 'Test Customer',
            'items' => $items,
            'total_amount' => 250,
            'due_date' => now()->addDays(30)
        ]);

        $this->assertEquals(250, $invoice->calculateTotal());
    }

    public function test_can_submit_invoice(): void
    {
        $invoice = Invoice::factory()->create(['status' => 'DRAFT']);

        $invoice->submit();

        $this->assertEquals('SUBMITTED', $invoice->status);
    }

    public function test_can_mark_invoice_as_paid(): void
    {
        $invoice = Invoice::factory()->create(['status' => 'SUBMITTED']);

        $invoice->markAsPaid();

        $this->assertEquals('PAID', $invoice->status);
        $this->assertTrue($invoice->isPaid());
    }
}