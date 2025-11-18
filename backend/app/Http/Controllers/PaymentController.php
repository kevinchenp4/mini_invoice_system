<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    public function processPayment(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'invoice_id' => 'required|exists:invoices,id',
            'amount' => 'required|numeric|min:0.01'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            $invoice = Invoice::findOrFail($request->invoice_id);

            if ($invoice->status !== 'SUBMITTED') {
                return response()->json([
                    'message' => 'Only submitted invoices can be paid'
                ], 422);
            }

            if ((float) $request->amount < (float) $invoice->total_amount) {
                return response()->json([
                    'message' => 'Payment amount must be at least the invoice total'
                ], 422);
            }

            $payment = Payment::create([
                'invoice_id' => $invoice->id,
                'amount' => $request->amount,
                'status' => 'COMPLETED',
                'payment_method' => 'mock',
                'transaction_id' => 'MOCK_' . uniqid()
            ]);

            $invoice->markAsPaid();

            return response()->json([
                'message' => 'Payment processed successfully',
                'data' => [
                    'payment' => $payment,
                    'invoice' => $invoice
                ]
            ]);
        });
    }

    public function index(): JsonResponse
    {
        $payments = Payment::with('invoice')->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'data' => $payments
        ]);
    }

    public function show($id): JsonResponse
    {
        $payment = Payment::with('invoice')->findOrFail($id);
        
        return response()->json([
            'data' => $payment
        ]);
    }
}