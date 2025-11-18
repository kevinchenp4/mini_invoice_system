<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Illuminate\Http\JsonResponse;

class ReportController extends Controller
{
    public function summary(): JsonResponse
    {
        $totalInvoices = Invoice::count();
        $totalPaid = Invoice::where('status', 'PAID')->count();
        $totalUnpaid = Invoice::where('status', 'SUBMITTED')->count();
        $totalDraft = Invoice::where('status', 'DRAFT')->count();
        
        $totalOutstanding = Invoice::where('status', 'SUBMITTED')->sum('total_amount');
        $totalAmount = Invoice::sum('total_amount');
        $totalPaidAmount = Invoice::where('status', 'PAID')->sum('total_amount');

        return response()->json([
            'total_invoices' => $totalInvoices,
            'total_paid' => $totalPaid,
            'total_unpaid' => $totalUnpaid,
            'total_draft' => $totalDraft,
            'total_outstanding' => (float) $totalOutstanding,
            'total_amount' => (float) $totalAmount,
            'total_paid_amount' => (float) $totalPaidAmount
        ]);
    }
}