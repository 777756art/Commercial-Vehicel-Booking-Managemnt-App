import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Download, Filter } from 'lucide-react';

export function PaymentHistory() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState('all');

  const payments = user?.role === 'driver' ? [
    { id: 1, date: '2024-01-15', customer: 'John Doe', amount: '$150', status: 'Completed', type: 'Trip Earnings' },
    { id: 2, date: '2024-01-12', customer: 'Jane Smith', amount: '$100', status: 'Completed', type: 'Trip Earnings' },
    { id: 3, date: '2024-01-10', customer: 'Mike Johnson', amount: '$75', status: 'Completed', type: 'Trip Earnings' },
    { id: 4, date: '2024-01-08', customer: 'Sarah Lee', amount: '$200', status: 'Pending', type: 'Trip Earnings' },
    { id: 5, date: '2024-01-05', customer: 'Tom Brown', amount: '$125', status: 'Completed', type: 'Trip Earnings' },
  ] : [
    { id: 1, date: '2024-01-15', description: '10-Ton Truck Booking', amount: '-$150', status: 'Completed', type: 'Booking' },
    { id: 2, date: '2024-01-12', description: '5-Ton Truck Booking', amount: '-$75', status: 'Completed', type: 'Booking' },
    { id: 3, date: '2024-01-10', description: 'Booking Refund', amount: '+$50', status: 'Completed', type: 'Refund' },
    { id: 4, date: '2024-01-08', description: 'Pickup Truck Booking', amount: '-$50', status: 'Pending', type: 'Booking' },
    { id: 5, date: '2024-01-05', description: '10-Ton Truck Booking', amount: '-$150', status: 'Completed', type: 'Booking' },
  ];

  const filteredPayments = filterStatus === 'all' 
    ? payments 
    : payments.filter(p => p.status === filterStatus);

  const totalSpent = user?.role === 'customer'
    ? payments.reduce((sum, p) => sum + (p.amount.startsWith('-') ? parseInt(p.amount.substring(1)) : -parseInt(p.amount)), 0)
    : payments.reduce((sum, p) => sum + parseInt(p.amount), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.role === 'driver' ? 'Earnings History' : 'Payment History'}
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Total {user?.role === 'driver' ? 'Earnings' : 'Spent'}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">${Math.abs(totalSpent)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Completed Transactions</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {filteredPayments.filter(p => p.status === 'Completed').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Pending Transactions</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">
              {filteredPayments.filter(p => p.status === 'Pending').length}
            </p>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
              <Filter className="w-5 h-5 text-gray-600" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Transactions</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              <Download className="w-4 h-4" />
              Download Report
            </button>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                    {user?.role === 'driver' ? 'Customer' : 'Description'}
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Type</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">{payment.date}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user?.role === 'driver' ? (payment as any).customer : (payment as any).description}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{payment.type}</td>
                    <td className="px-6 py-4 text-sm font-bold">
                      <span className={payment.amount.startsWith('-') ? 'text-red-600' : 'text-green-600'}>
                        {payment.amount}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        payment.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-blue-600 hover:text-blue-700 font-medium">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredPayments.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600">No transactions found</p>
          </div>
        )}
      </main>
    </div>
  );
}
