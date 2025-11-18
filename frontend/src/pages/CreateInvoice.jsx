import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, ArrowLeft, Calculator } from 'lucide-react'
import { invoiceAPI } from '../services/api'

const CreateInvoice = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    customer_name: '',
    due_date: '',
    items: [{ description: '', qty: 1, price: 0 }]
  })

  const [errors, setErrors] = useState({})

  const mutation = useMutation({
    mutationFn: invoiceAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices'])
      queryClient.invalidateQueries(['report'])
      navigate('/invoices')
    },
    onError: (error) => {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors)
      }
    }
  })

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', qty: 1, price: 0 }]
    }))
  }

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }))
    }
  }

  const updateItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: field === 'description' ? value : parseFloat(value) || 0 } : item
      )
    }))
    // Clear errors when user starts typing
    if (errors[`items.${index}.${field}`]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[`items.${index}.${field}`]
        return newErrors
      })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})
    mutation.mutate(formData)
  }

  const totalAmount = formData.items.reduce((sum, item) => 
    sum + (item.qty * item.price), 0
  )

  const getItemError = (index, field) => {
    return errors[`items.${index}.${field}`]?.[0]
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/invoices')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Invoices</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Create Invoice</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        {/* Customer and Due Date */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer Name *
            </label>
            <input
              type="text"
              required
              value={formData.customer_name}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, customer_name: e.target.value }))
                if (errors.customer_name) {
                  setErrors(prev => ({ ...prev, customer_name: undefined }))
                }
              }}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.customer_name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter customer name"
            />
            {errors.customer_name && (
              <p className="mt-1 text-sm text-red-600">{errors.customer_name[0]}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date *
            </label>
            <input
              type="date"
              required
              value={formData.due_date}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, due_date: e.target.value }))
                if (errors.due_date) {
                  setErrors(prev => ({ ...prev, due_date: undefined }))
                }
              }}
              min={new Date().toISOString().split('T')[0]}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.due_date ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.due_date && (
              <p className="mt-1 text-sm text-red-600">{errors.due_date[0]}</p>
            )}
          </div>
        </div>

        {/* Line Items */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">Items</h3>
            <button
              type="button"
              onClick={addItem}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </button>
          </div>

          {formData.items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-4 mb-4 items-start border border-gray-200 rounded-lg p-4">
              <div className="col-span-5">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={item.description}
                  onChange={(e) => updateItem(index, 'description', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    getItemError(index, 'description') ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Item description"
                />
                {getItemError(index, 'description') && (
                  <p className="mt-1 text-sm text-red-600">{getItemError(index, 'description')}</p>
                )}
              </div>
              
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Qty *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={item.qty}
                  onChange={(e) => updateItem(index, 'qty', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    getItemError(index, 'qty') ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {getItemError(index, 'qty') && (
                  <p className="mt-1 text-sm text-red-600">{getItemError(index, 'qty')}</p>
                )}
              </div>
              
              <div className="col-span-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={item.price}
                  onChange={(e) => updateItem(index, 'price', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    getItemError(index, 'price') ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {getItemError(index, 'price') && (
                  <p className="mt-1 text-sm text-red-600">{getItemError(index, 'price')}</p>
                )}
              </div>
              
              <div className="col-span-2 flex items-end">
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  disabled={formData.items.length === 1}
                  className="w-full p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="col-span-12">
                <p className="text-sm font-medium text-gray-700">
                  Line Total: ${(item.qty * item.price).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Total and Actions */}
        <div className="flex justify-between items-center border-t pt-6">
          <div className="flex items-center space-x-4">
            <Calculator className="w-6 h-6 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => navigate('/invoices')}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {mutation.isLoading ? 'Creating...' : 'Create Invoice'}
            </button>
          </div>
        </div>

        {errors.items && typeof errors.items === 'string' && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{errors.items}</p>
          </div>
        )}
      </form>
    </div>
  )
}

export default CreateInvoice