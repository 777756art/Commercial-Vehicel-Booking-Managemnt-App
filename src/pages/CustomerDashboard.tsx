import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingAPI } from '../services/api';
import { Truck, Plus, History, CreditCard, User, LogOut, Navigation, MapPin, Zap, RefreshCw } from 'lucide-react';
import { ChatBubble } from '../components/ChatDialog';

export function CustomerDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Show a toast when redirected from booking page
  useEffect(() => {
    if (location.state?.bookingCreated) {
      setToast('✅ Booking submitted! We\'re searching for a nearby driver...');
      const t = setTimeout(() => setToast(null), 5000);
      // Clear location state so toast doesn't reappear on re-render
      window.history.replaceState({}, document.title);
      return () => clearTimeout(t);
    }
  }, [location.state]);

  const fetchBookings = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      const response = await bookingAPI.getMyBookings();
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
    // Auto-refresh every 10 seconds to detect driver acceptance
    const interval = setInterval(() => fetchBookings(true), 10000);
    return () => clearInterval(interval);
  }, [fetchBookings]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    navigate('/login');
  };

  const quickStats = [
    { label: 'Total Bookings', value: bookings.length.toString(), color: 'blue' },
    { label: 'Total Spent', value: `$${bookings.reduce((sum, b) => sum + (b.finalPrice || b.estimatedPrice || 0), 0)}`, color: 'green' },
    { label: 'Active Bookings', value: bookings.filter(b => ['pending', 'accepted', 'in_progress'].includes(b.status)).length.toString(), color: 'purple' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Truck className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">VehicleHub</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Welcome, {user?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toast Notification */}
        {toast && (
          <div className="mb-6 px-5 py-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
            <span className="text-green-600 text-lg">🔍</span>
            <p className="text-green-800 font-semibold text-sm">{toast}</p>
            <span className="ml-auto text-xs text-green-500 font-medium">Auto-refreshing every 10s</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {quickStats.map((stat) => (
            <div key={stat.label} className={`bg-white rounded-lg shadow p-6 border-l-4 border-${stat.color}-500`}>
              <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => navigate('/customer/booking')}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 font-medium transition-all"
          >
            <Plus className="w-5 h-5" />
            New Booking
          </button>
          <button
            onClick={() => navigate('/price-estimator')}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-3 rounded-xl hover:from-yellow-600 hover:to-orange-600 font-medium transition-all shadow-lg"
          >
            <Zap className="w-5 h-5" />
            ⚡ Price Estimator
          </button>
          <button
            onClick={() => navigate('/tracking')}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-cyan-700 hover:to-blue-700 font-medium transition-all shadow-lg"
          >
            <Navigation className="w-5 h-5" />
            🗺️ Track Order
          </button>
          <button
            onClick={() => navigate('/customer/booking-history')}
            className="flex items-center justify-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-xl hover:bg-purple-700 font-medium transition-all"
          >
            <History className="w-5 h-5" />
            Booking History
          </button>
          <button
            onClick={() => navigate('/customer/payment-history')}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-xl hover:bg-green-700 font-medium transition-all"
          >
            <CreditCard className="w-5 h-5" />
            Payments
          </button>
          <button
            onClick={() => navigate('/customer/profile')}
            className="flex items-center justify-center gap-2 bg-gray-600 text-white px-6 py-3 rounded-xl hover:bg-gray-700 font-medium transition-all"
          >
            <User className="w-5 h-5" />
            Profile
          </button>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
            <button
              onClick={() => fetchBookings(true)}
              disabled={refreshing}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Vehicle</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Route</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Driver</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Chat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bookings.slice(0, 8).map((booking: any) => {
                  const bookingId = booking.id || booking._id;
                  const driver = booking.driverId; // enriched object: { id, name, phone, rating }
                  const hasDriver = !!(driver && (driver.name || driver.id));
                  const driverName = driver?.name || 'Driver';
                  const isCancelled = ['cancelled', 'rejected'].includes(booking.status);
                  const isPending = booking.status === 'pending';

                  return (
                    <tr key={bookingId} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium capitalize">{booking.vehicleType}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex flex-col gap-0.5">
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></span>
                            <span className="truncate max-w-[120px]">{booking.pickupLocation}</span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0"></span>
                            <span className="truncate max-w-[120px]">{booking.dropoffLocation}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(booking.pickupDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {isPending && !hasDriver ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block"></span>
                            Searching Driver...
                          </span>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${booking.status === 'completed' ? 'bg-green-100 text-green-800' :
                            booking.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                              booking.status === 'in_progress' ? 'bg-indigo-100 text-indigo-800' :
                                isCancelled ? 'bg-red-100 text-red-800' :
                                  'bg-yellow-100 text-yellow-800'
                            }`}>
                            {booking.status === 'in_progress' ? '🚗 In Progress' :
                              booking.status === 'accepted' ? '✅ Driver Assigned' :
                                booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {hasDriver ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-gray-900">{driverName}</span>
                            {driver?.phone && <span className="text-xs text-gray-500">{driver.phone}</span>}
                            {driver?.rating && <span className="text-xs text-yellow-600">⭐ {driver.rating}</span>}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        ${booking.finalPrice || booking.estimatedPrice || '—'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {hasDriver && !isCancelled ? (
                          <ChatBubble
                            bookingId={bookingId}
                            recipientName={driverName}
                            recipientRole="driver"
                          />
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {bookings.length === 0 && !loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-3">
                        <Truck className="w-10 h-10 text-gray-300" />
                        <p>No bookings yet.</p>
                        <button
                          onClick={() => navigate('/customer/booking')}
                          className="text-blue-600 font-semibold text-sm hover:underline"
                        >
                          Create your first booking →
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                {loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      Loading bookings...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Featured Vehicles */}
        <div className="mt-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Available Vehicles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: '10-Ton Truck', price: '$150/day', location: 'Downtown' },
              { name: '5-Ton Truck', price: '$75/day', location: 'Uptown' },
              { name: 'Pickup Truck', price: '$50/day', location: 'Midtown' },
            ].map((vehicle, idx) => (
              <div key={idx} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="h-40 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  <Truck className="w-16 h-16 text-white opacity-80" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900">{vehicle.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                    <MapPin className="w-4 h-4" />
                    {vehicle.location}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-bold text-blue-600">{vehicle.price}</span>
                    <button
                      onClick={() => navigate('/customer/booking')}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
