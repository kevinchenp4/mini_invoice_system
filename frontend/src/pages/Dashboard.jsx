import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { DollarSign, FileText, TrendingUp, Clock, AlertCircle } from 'lucide-react'
import { reportAPI, healthAPI } from '../services/api'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'

const Dashboard = () => {
  const { data: report, isLoading: reportLoading, error: reportError } = useQuery({
    queryKey: ['report'],
    queryFn: () => reportAPI.getSummary().then(res => res.data),
    refetchInterval: 30000, // Refetch every 30 seconds
  })

  const { data: health, isLoading: healthLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () => healthAPI.check().then(res => res.data),
    refetchInterval: 60000, // Refetch every minute
  })

  if (reportLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" />
      </div>
    )
  }

  if (reportError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center">
          <AlertCircle className="w-6 h-6 text-red-600 mr-2" />
          <h3 className="text-lg font-medium text-red-800">Error loading dashboard</h3>
        </div>
        <p className="text-red-700 mt-2">Failed to load dashboard data. Please try again later.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <div className={`w-2 h-2 rounded-full ${health?.status === 'OK' ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span>API Status: {health?.status || 'Checking...'}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Invoices"
          value={report?.total_invoices || 0}
          icon={<FileText className="w-6 h-6 text-blue-600" />}
          color="text-blue-600"
        />
        <StatCard
          title="Paid Invoices"
          value={report?.total_paid || 0}
          icon={<TrendingUp className="w-6 h-6 text-green-600" />}
          color="text-green-600"
          subtitle={`$${(report?.total_paid_amount || 0).toLocaleString()} total`}
        />
        <StatCard
          title="Unpaid Invoices"
          value={report?.total_unpaid || 0}
          icon={<Clock className="w-6 h-6 text-yellow-600" />}
          color="text-yellow-600"
          subtitle={`$${(report?.total_outstanding || 0).toLocaleString()} outstanding`}
        />
        <StatCard
          title="Draft Invoices"
          value={report?.total_draft || 0}
          icon={<DollarSign className="w-6 h-6 text-gray-600" />}
          color="text-gray-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Revenue</span>
              <span className="font-semibold">${(report?.total_amount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Paid Revenue</span>
              <span className="font-semibold text-green-600">${(report?.total_paid_amount || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Outstanding</span>
              <span className="font-semibold text-yellow-600">${(report?.total_outstanding || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button 
              onClick={() => window.location.href = '/invoices/create'}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
            >
              Create New Invoice
            </button>
            <button 
              onClick={() => window.location.href = '/invoices'}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors"
            >
              View All Invoices
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard