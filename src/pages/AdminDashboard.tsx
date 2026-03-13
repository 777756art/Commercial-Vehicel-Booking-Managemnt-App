import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, bookingAPI, paymentAPI, liveAPI, disputeAPI } from '../services/api';
import { Truck, BarChart3, Users, AlertCircle, LogOut, Eye, BarChart2, Activity, Server, Smartphone, Zap, MessageCircle, RefreshCw, MapPin, Phone } from 'lucide-react';
import { AdminRevenueChart } from '../components/AdminRevenueChart';
import { ActivityFeed } from '../components/ActivityFeed';
import { ChatDialog } from '../components/ChatDialog';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState({
    users: [] as any[],
    bookings: [] as any[],
    payments: [] as any[],
    disputes: [] as any[],
    stats: null as any,
  });
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeChat, setActiveChat] = useState<{ id: string, name: string } | null>(null);

  const fetchData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      const [usersRes, bookingsRes, paymentsRes, statsRes, disputesRes, healthRes] = await Promise.all([
        userAPI.getAllUsers(),
        bookingAPI.getAllBookings(),
        paymentAPI.getAllPayments(),
        liveAPI.getStats(),
        disputeAPI.getAll(),
        liveAPI.getHealth()
      ]);
      setData({
        users: usersRes.data,
        bookings: bookingsRes.data,
        payments: paymentsRes.data,
        disputes: disputesRes.data,
        stats: statsRes.data,
      });
      setHealth(healthRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Auto-refresh every 15 seconds
    const interval = setInterval(() => fetchData(true), 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResolveDispute = async (id: string) => {
    try {
      await disputeAPI.resolve(id);
      const res = await disputeAPI.getAll();
      setData(prev => ({ ...prev, disputes: res.data }));
    } catch (err) {
      console.error('Error resolving dispute:', err);
    }
  };

  const stats = [
    {
      label: 'Total Revenue',
      value: `$${(data.stats?.totalRevenue || 0).toLocaleString()}`,
      change: '+12.5%',
      icon: '💰'
    },
    { label: 'Active Users', value: data.users.length.toString(), change: '+8.2%', icon: '👥' },
    { label: 'Total Bookings', value: data.bookings.length.toString(), change: '+15.3%', icon: '📦' },
    { label: 'Open Disputes', value: data.disputes.filter((d: any) => d.status === 'Open').length.toString(), change: '!', icon: '⚠️' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-indigo-100 text-indigo-800';
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'cancelled': case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'in_progress': return '🚗 In Progress';
      case 'accepted': return '✅ Accepted';
      case 'pending': return '⏳ Pending';
      case 'completed': return '🏁 Completed';
      case 'cancelled': return '❌ Cancelled';
      case 'rejected': return '❌ Rejected';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Truck className="w-8 h-8 text-red-600" />
            <h1 className="text-2xl font-bold text-gray-900">Admin Portal</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-700 font-medium">Welcome, {user?.name}</span>
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="p-2 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => navigate('/analytics')}
              className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 shadow-md shadow-purple-200 transition-all active:scale-95"
            >
              <Zap className="w-4 h-4" />
              AI Intelligence
            </button>
            <button
              onClick={() => navigate('/live-analytics')}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-200 transition-all active:scale-95"
            >
              <BarChart2 className="w-4 h-4" />
              Live Analytics
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-all active:scale-95"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              <p className="text-green-600 text-xs mt-2">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-4 border-b border-gray-200">
          {['overview', 'bookings', 'transactions', 'disputes', 'users'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium text-sm capitalize relative ${activeTab === tab
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
                }`}
            >
              {tab}
              {tab === 'bookings' && data.bookings.filter(b => ['pending', 'in_progress', 'accepted'].includes(b.status)).length > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {data.bookings.filter(b => ['pending', 'in_progress', 'accepted'].includes(b.status)).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Revenue Chart */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Revenue Trend (Last 7 Days)
              </h2>
              <AdminRevenueChart data={data.stats?.dailyStats || []} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activity Feed */}
              <div className="lg:col-span-1 bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  Live Platform Activity
                </h2>
                <ActivityFeed />
              </div>

              {/* Transactions / Stats Summary */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Quick Stats</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">Avg Fare</p>
                      <p className="text-xl font-bold text-blue-900">$142</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-600 font-medium">Growth</p>
                      <p className="text-xl font-bold text-green-900">+12%</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-sm text-purple-600 font-medium">Uptime</p>
                      <p className="text-xl font-bold text-purple-900">99.9%</p>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <p className="text-sm text-orange-600 font-medium">Load</p>
                      <p className="text-xl font-bold text-orange-900">Low</p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-600 rounded-lg shadow p-6 text-white text-center">
                  <h3 className="text-xl font-bold mb-2">Automated Optimization is ON</h3>
                  <p className="text-blue-100 text-sm mb-4">Dynamic pricing and driver allocation are being managed by ML</p>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-50 transition-colors">
                    Manage ML Settings
                  </button>
                </div>
              </div>
            </div>

            {/* System Health */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Server className="w-4 h-4 text-green-600" />
                  System Status
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Server Status</span>
                    <span className="text-green-600 font-semibold">🟢 {health?.serverStatus || 'Offline'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Database</span>
                    <span className="text-green-600 font-semibold">🟢 {health?.dbStatus || 'Disconnecting...'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Avg Latency</span>
                    <span className="text-blue-600 font-semibold">{health?.apiResponse || '---'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  Performance
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">CPU Usage</span>
                    <span className="font-semibold">{health?.cpu || '0%'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Memory</span>
                    <span className="font-semibold">{health?.memory || '0%'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Uptime</span>
                    <span className="font-semibold text-green-600">{health?.uptime || '0%'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-purple-600" />
                  Real-time Load
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Sessions</span>
                    <span className="font-semibold">{(data.users.length * 0.15).toFixed(0)} active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Sockets</span>
                    <span className="font-semibold">Connected</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Refresh Rate</span>
                    <span className="font-semibold">15s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── BOOKINGS TAB — full tri-party view ── */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            {/* Active Bookings — live connection view */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  All Bookings — Customer ↔ Driver Connection
                </h2>
                <span className="text-xs text-gray-500 font-medium">Auto-refreshes every 15s</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Booking ID</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Driver</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Route</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Fare</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Chat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {data.bookings.map((booking: any) => {
                      const bookingId = booking.id || booking._id;
                      const customer = booking.customerId;
                      const driver = booking.driverId;
                      const hasDriver = !!(driver && (driver.name || driver.id));
                      const isCancelled = ['cancelled', 'rejected'].includes(booking.status);

                      return (
                        <tr key={bookingId} className="hover:bg-blue-50/30 transition-colors">
                          {/* Booking ID */}
                          <td className="px-4 py-3 text-xs font-mono text-gray-500">
                            #{(bookingId || '').slice(-6).toUpperCase()}
                          </td>

                          {/* Customer */}
                          <td className="px-4 py-3">
                            {customer?.name ? (
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold flex-shrink-0">
                                  {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900 leading-tight">{customer.name}</p>
                                  {customer.phone && <p className="text-[10px] text-gray-500">{customer.phone}</p>}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">Unknown</span>
                            )}
                          </td>

                          {/* Driver */}
                          <td className="px-4 py-3">
                            {hasDriver ? (
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold flex-shrink-0">
                                  {driver.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900 leading-tight">{driver.name}</p>
                                  {driver.phone && <p className="text-[10px] text-gray-500">{driver.phone}</p>}
                                  {driver.rating && <p className="text-[10px] text-yellow-600">⭐ {driver.rating}</p>}
                                </div>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-amber-600 text-xs font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                                Searching...
                              </span>
                            )}
                          </td>

                          {/* Route */}
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-0.5 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></span>
                                <span className="truncate max-w-[100px]">{booking.pickupLocation || '—'}</span>
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0"></span>
                                <span className="truncate max-w-[100px]">{booking.dropoffLocation || '—'}</span>
                              </span>
                            </div>
                          </td>

                          {/* Vehicle */}
                          <td className="px-4 py-3 text-xs text-gray-700 font-medium capitalize">
                            {booking.vehicleType || '—'}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${getStatusColor(booking.status)}`}>
                              {getStatusLabel(booking.status)}
                            </span>
                          </td>

                          {/* Fare */}
                          <td className="px-4 py-3 text-sm font-bold text-gray-900">
                            ${booking.finalPrice || booking.estimatedPrice || '—'}
                          </td>

                          {/* Admin Chat — can enter any booking's chat */}
                          <td className="px-4 py-3">
                            {!isCancelled && hasDriver ? (
                              <button
                                onClick={() => setActiveChat({
                                  id: bookingId,
                                  name: `${customer?.name || 'Customer'} ↔ ${driver?.name || 'Driver'}`,
                                })}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-white transition-all hover:scale-105 active:scale-95"
                                style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                                title="Admin: View & join conversation"
                              >
                                <MessageCircle className="w-3 h-3" />
                                Monitor
                              </button>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {data.bookings.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                          <Truck className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                          <p>No bookings in the system yet.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Connection Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-5 border border-amber-100">
                <p className="text-amber-600 text-xs font-bold uppercase tracking-wider">Pending</p>
                <p className="text-3xl font-black text-amber-900 mt-1">
                  {data.bookings.filter(b => b.status === 'pending').length}
                </p>
                <p className="text-xs text-amber-600 mt-1">Waiting for driver</p>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                <p className="text-blue-600 text-xs font-bold uppercase tracking-wider">Connected</p>
                <p className="text-3xl font-black text-blue-900 mt-1">
                  {data.bookings.filter(b => b.status === 'accepted').length}
                </p>
                <p className="text-xs text-blue-600 mt-1">Driver assigned</p>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 border border-indigo-100">
                <p className="text-indigo-600 text-xs font-bold uppercase tracking-wider">In Progress</p>
                <p className="text-3xl font-black text-indigo-900 mt-1">
                  {data.bookings.filter(b => b.status === 'in_progress').length}
                </p>
                <p className="text-xs text-indigo-600 mt-1">Trips underway</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
                <p className="text-green-600 text-xs font-bold uppercase tracking-wider">Completed</p>
                <p className="text-3xl font-black text-green-900 mt-1">
                  {data.bookings.filter(b => b.status === 'completed').length}
                </p>
                <p className="text-xs text-green-600 mt-1">Total done</p>
              </div>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Recent Transactions</h2>
              <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Type</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Amount</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.payments.map((tx: any) => (
                    <tr key={tx.id || tx._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{tx.payerId?.name || 'Customer'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{tx.type}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{new Date(tx.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-900">${tx.amount}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${tx.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Disputes Tab */}
        {activeTab === 'disputes' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Disputes & Issues
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {data.disputes.map((dispute: any) => (
                <div key={dispute.id} className="p-6 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">
                        UID: {dispute.customerId} vs Driver: {dispute.driverId}
                      </h3>
                      <p className="text-gray-600 mt-1">Issue: {dispute.issue}</p>
                      <p className="text-xs text-gray-400 mt-1">Created: {new Date(dispute.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${dispute.status === 'Open' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                      {dispute.status}
                    </span>
                  </div>
                  {dispute.status === 'Open' && (
                    <button
                      onClick={() => handleResolveDispute(dispute.id)}
                      className="mt-3 text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      Mark as Resolved
                    </button>
                  )}
                </div>
              ))}
              {data.disputes.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  No active disputes at this time.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Management
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Phone</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Role</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.users.map((u: any) => (
                    <tr key={u.id || u._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white ${u.role === 'admin' ? 'bg-red-500' : u.role === 'driver' ? 'bg-green-500' : 'bg-blue-500'
                            }`}>
                            {(u.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{u.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{u.phone || '—'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-red-100 text-red-700' :
                            u.role === 'driver' ? 'bg-green-100 text-green-700' :
                              'bg-blue-100 text-blue-700'
                          }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${u.isActive !== false ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                          {u.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-blue-600 hover:text-blue-700 font-medium">
                          <Eye className="w-4 h-4 inline mr-1" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Admin Chat Dialog */}
      {activeChat && (
        <ChatDialog
          bookingId={activeChat.id}
          recipientName={activeChat.name}
          recipientRole="admin"
          isOpen={!!activeChat}
          onClose={() => setActiveChat(null)}
        />
      )}
    </div>
  );
}
