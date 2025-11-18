<?php

use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ReportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', function (Request $request) {
    return response()->json([
        'status' => 'OK',
        'timestamp' => now()->toISOString(),
        'service' => 'Mini Invoicing API'
    ]);
});

Route::get('/reports/summary', [ReportController::class, 'summary']);

Route::apiResource('invoices', InvoiceController::class);
Route::put('/invoices/{id}/submit', [InvoiceController::class, 'submit']);

Route::apiResource('payments', PaymentController::class)->only(['index', 'show']);
Route::post('/payments/process', [PaymentController::class, 'processPayment']);

Route::fallback(function () {
    return response()->json([
        'message' => 'Endpoint not found'
    ], 404);
});