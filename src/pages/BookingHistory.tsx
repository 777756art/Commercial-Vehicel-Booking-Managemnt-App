import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Filter, Eye, MapPin, Calendar, Truck } from 'lucide-react';

export function BookingHistory() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  const bookings = user?.role === 'driver' ? [
    { id: 1, customer: 'John Doe', vehicle: '10-Ton Truck', date: '2024-01-15', location: 'Downtown', earnings: '$150', status: 'Completed' },
    { id: 2, customer: 'Jane Smith', vehicle: '5-Ton Truck', date: '2024-01-12', location: 'Uptown', earnings: '$100', status: 'Completed' },
    { id: 3, customer: 'Mike Johnson', vehicle: 'Pickup Truck', date: '2024-01-10', location: 'Midtown', earnings: '-', status: 'Cancelled' },
    { id: 4, customer: 'Sarah Lee', vehicle: '10-Ton Truck', date: '2024-01-08', location: 'Downtown', earnings: '$200', status: 'Completed' },
    { id: 5, customer: 'Tom Brown', vehicle: '5-Ton Truck', date: '2024-01-05', location: 'Suburbs', earnings: '$125', status: 'Completed' },
  ] : [
    { id: 1, driver: 'Mike Driver', vehicle: '10-Ton Truck', date: '2024-01-15', location: 'Downtown to Uptown', amount: '$150', status: 'Completed', details: 'Cargo transport' },
    { id: 2, driver: 'Alex Driver', vehicle: '5-Ton Truck', date: '2024-01-12', location: 'City Center to Airport', amount: '$75', status: 'Completed', details: 'Equipment delivery' },
    { id: 3, driver: 'Mike Driver', vehicle: 'Pickup Truck', date: '2024-01-10', location: 'Downtown to Warehouse', amount: '$50', status: 'Cancelled', details: 'Personal use' },
    { id: 4, driver: 'Sam Driver', vehicle: '10-Ton Truck', date: '2024-01-08', location: 'Factory to Store', amount: '$200', status: 'Completed', details: 'Bulk goods transport' },
    { id: 5, driver: 'Mike Driver', vehicle: '5-Ton Truck', date: '2024-01-05', location: 'Warehouse to Distribution', amount: '$125', status: 'Completed', details: 'Logistics' },
  ];

  const filteredBookings = filterStatus === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filterStatus);

  const stats = {
    total: bookings.length,
    completed: bookings.filter(b => b.status === 'Completed').length,
    cancelled: bookings.filter(b => b.status === 'Cancelled').length,
  };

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
            {user?.role === 'driver' ? 'Trip History' : 'Booking History'}
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Total {user?.role === 'driver' ? 'Trips' : 'Bookings'}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Completed</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-medium">Cancelled</p>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.cancelled}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-gray-600" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Bookings</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Bookings Grid */}
        <div className="grid grid-cols-1 gap-6">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 mb-2">
                      {user?.role === 'driver' ? (booking as any).customer : (booking as any).driver}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Truck className="w-4 h-4" />
                        {booking.vehicle}
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        {booking.location}
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        {booking.date}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600 mb-2">
                      {user?.role === 'driver' ? (booking as any).earnings : (booking as any).amount}
                    </p>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      booking.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>

                {/* Additional Details */}
                {user?.role === 'customer' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">Details: {(booking as any).details}</p>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg font-medium"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                  {user?.role === 'customer' && booking.status === 'Completed' && (
                    <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium">
                      Rate & Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredBookings.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No bookings found</p>
          </div>
        )}
      </main>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-xl font-bold text-gray-900">Booking Details</h2>
              <button
                onClick={() => setSelectedBooking(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-600 uppercase font-semibold">Booking ID</p>
                  <p className="text-lg font-bold text-gray-900">#{selectedBooking.id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase font-semibold">Status</p>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    selectedBooking.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-600 uppercase font-semibold mb-1">
                  {user?.role === 'driver' ? 'Customer' : 'Driver'}
                </p>
                <p className="text-gray-900">
                  {user?.role === 'driver' ? (selectedBooking as any).customer : (selectedBooking as any).driver}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Vehicle</p>
                <p className="text-gray-900">{selectedBooking.vehicle}</p>
              </div>

              <div>
                <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Location</p>
                <p className="text-gray-900">{selectedBooking.location}</p>
              </div>

              <div>
                <p className="text-xs text-gray-600 uppercase font-semibold mb-1">Date</p>
                <p className="text-gray-900">{selectedBooking.date}</p>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Amount</span>
                  <span className="text-xl font-bold text-blue-600">
                    {user?.role === 'driver' ? selectedBooking.earnings : (selectedBooking as any).amount}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="w-full mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
