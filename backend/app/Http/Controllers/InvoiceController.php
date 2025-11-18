<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class InvoiceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Invoice::query();
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('customer_name')) {
            $query->where('customer_name', 'like', '%' . $request->customer_name . '%');
        }

        $invoices = $query->orderBy('created_at', 'desc')->get();

        return response()->json($invoices);
    }

    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'customer_name' => 'required|string|max:255',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'due_date' => 'required|date|after:today'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $invoice = DB::transaction(function () use ($request) {
            $items = $request->items;
            $totalAmount = collect($items)->sum(fn($item) => $item['qty'] * $item['price']);

            return Invoice::create([
                'customer_name' => $request->customer_name,
                'items' => $items,
                'total_amount' => $totalAmount,
                'due_date' => $request->due_date,
                'status' => 'DRAFT'
            ]);
        });

        return response()->json([
            'message' => 'Invoice created successfully',
            'data' => $invoice
        ], 201);
    }

    public function show($id): JsonResponse
    {
        $invoice = Invoice::with('payments')->findOrFail($id);

        return response()->json([
            'data' => $invoice
        ]);
    }

    public function submit($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        if ($invoice->status !== 'DRAFT') {
            return response()->json([
                'message' => 'Only draft invoices can be submitted'
            ], 422);
        }

        $invoice->submit();

        return response()->json([
            'message' => 'Invoice submitted successfully',
            'data' => $invoice
        ]);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        if ($invoice->status !== 'DRAFT') {
            return response()->json([
                'message' => 'Only draft invoices can be updated'
            ], 422);
        }

        $validator = Validator::make($request->all(), [
            'customer_name' => 'sometimes|required|string|max:255',
            'items' => 'sometimes|required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.qty' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'due_date' => 'sometimes|required|date|after:today'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $invoice->update($request->all());

        return response()->json([
            'message' => 'Invoice updated successfully',
            'data' => $invoice
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $invoice = Invoice::findOrFail($id);

        if ($invoice->status !== 'DRAFT') {
            return response()->json([
                'message' => 'Only draft invoices can be deleted'
            ], 422);
        }

        $invoice->delete();

        return response()->json([
            'message' => 'Invoice deleted successfully'
        ]);
    }
}