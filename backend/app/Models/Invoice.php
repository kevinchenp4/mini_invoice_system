<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Invoice extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'customer_name',
        'items',
        'total_amount',
        'due_date',
        'status'
    ];

    protected $casts = [
        'items' => 'array',
        'due_date' => 'datetime',
        'total_amount' => 'decimal:2'
    ];

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function calculateTotal(): float
    {
        return collect($this->items)->sum(function ($item) {
            return $item['qty'] * $item['price'];
        });
    }

    public function isPaid(): bool
    {
        return $this->status === 'PAID';
    }

    public function markAsPaid(): void
    {
        $this->update(['status' => 'PAID']);
    }

    public function submit(): void
    {
        $this->update(['status' => 'SUBMITTED']);
    }

    public function getTotalPaidAttribute(): float
    {
        return $this->payments()->where('status', 'COMPLETED')->sum('amount');
    }

    public function getBalanceDueAttribute(): float
    {
        return $this->total_amount - $this->total_paid;
    }
}