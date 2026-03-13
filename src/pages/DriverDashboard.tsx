import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, userAPI } from '../services/api';
import { Truck, CheckCircle, XCircle, History, CreditCard, User, LogOut, MapPin, Clock, Wrench, Plus, MessageCircle } from 'lucide-react';
import { DriverEarningsChart } from '../components/DriverEarningsChart';
import { SafetyCheck } from '../components/SafetyCheck';
import { ChatDialog } from '../components/ChatDialog';
import { DriverEfficiencyChart } from '../components/DriverEfficiencyChart';
import { BarChart2, Zap } from 'lucide-react';

export function DriverDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [driverStats, setDriverStats] = useState<any>(null);
  const [efficiencyData, setEfficiencyData] = useState<any[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<any[]>([]);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState({ type: 'General Checkup', description: '', cost: '' });
  const [activeChat, setActiveChat] = useState<{ id: string, name: string } | null>(null);
  const [otpTrip, setOtpTrip] = useState<{ id: string, otp: string } | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [tripAction, setTripAction] = useState<string | null>(null); // loading tripId

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [pendingRes, tripsRes, statsRes, efficiencyRes, maintenanceRes] = await Promise.all([
          bookingAPI.getPendingBookings(),
          bookingAPI.getDriverBookings(),
          userAPI.getDriverStats(),
          userAPI.getDriverEfficiency(),
          userAPI.getMaintenanceLogs(),
        ]);
        setPendingRequests(pendingRes.data);
        setTrips(tripsRes.data);
        setDriverStats(statsRes.data);
        setEfficiencyData(efficiencyRes.data.hourlyDistribution);
        setMaintenanceLogs(maintenanceRes.data);
      } catch (err) {
        console.error('Failed to fetch driver data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const submitMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await userAPI.addMaintenanceLog(maintenanceForm);
      setMaintenanceLogs(prev => [res.data, ...prev]);
      setShowMaintenanceModal(false);
      setMaintenanceForm({ type: 'General Checkup', description: '', cost: '' });
    } catch (err) {
      alert('Failed to log maintenance');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAccept = async (requestId: string) => {
    try {
      await bookingAPI.accept(requestId);
      setPendingRequests(prev => prev.filter(r => (r.id || r._id) !== requestId));
      // Refresh trips
      const tripsRes = await bookingAPI.getDriverBookings();
      setTrips(tripsRes.data);
    } catch (err) {
      alert('Failed to accept booking');
    }
  };

  const handleDecline = (request: any) => {
    setSelectedRequest(request);
    setShowDeclineModal(true);
  };

  const submitDecline = async () => {
    if (declineReason && selectedRequest) {
      try {
        const id = selectedRequest.id || selectedRequest._id;
        await bookingAPI.decline(id, declineReason);
        setPendingRequests(prev => prev.filter(r => (r.id || r._id) !== id));
        setShowDeclineModal(false);
        setDeclineReason('');
        setSelectedRequest(null);
      } catch (err) {
        alert('Failed to decline booking');
      }
    }
  };

  const handleStartTrip = async (tripId: string) => {
    try {
      setTripAction(tripId);
      const res = await bookingAPI.startTrip(tripId);
      setOtpTrip({ id: tripId, otp: res.data.otp });
      const tripsRes = await bookingAPI.getDriverBookings();
      setTrips(tripsRes.data);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to start trip');
    } finally {
      setTripAction(null);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpTrip) return;
    try {
      setTripAction(otpTrip.id);
      await bookingAPI.verifyOtp(otpTrip.id, otpInput);
      setOtpInput('');
      setOtpError('');
      setOtpTrip(null);
      const tripsRes = await bookingAPI.getDriverBookings();
      setTrips(tripsRes.data);
    } catch (err: any) {
      setOtpError(err?.response?.data?.message || 'Invalid OTP');
    } finally {
      setTripAction(null);
    }
  };

  const handleEndTrip = async (tripId: string, estimatedPrice: number) => {
    if (!confirm('Mark this trip as completed?')) return;
    try {
      setTripAction(tripId);
      await bookingAPI.complete(tripId, estimatedPrice);
      const tripsRes = await bookingAPI.getDriverBookings();
      setTrips(tripsRes.data);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to complete trip');
    } finally {
      setTripAction(null);
    }
  };

  const stats = [
    {
      label: 'Total Earnings',
      value: `$${trips.filter(t => t.status === 'completed').reduce((sum, t) => sum + (t.finalPrice || t.estimatedPrice || 0), 0)}`,
      icon: '💰'
    },
    { label: 'Trips Completed', value: trips.filter(t => t.status === 'completed').length.toString(), icon: '✅' },
    { label: 'Rating', value: (user as any)?.rating ? `${(user as any).rating}★` : '5.0★', icon: '⭐' },
    { label: 'Active Status', value: (user as any)?.isAvailable ? 'Available' : 'Busy', icon: '🟢', status: 'available' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Truck className="w-8 h-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">VehicleHub Driver</h1>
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <DriverEarningsChart data={driverStats?.earningsTrend || []} />
          </div>
          <div className="space-y-8">
            {/* Live Hot Zones */}
            <div className="bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-800">
              <div className="p-4 bg-gradient-to-r from-orange-600 to-red-600 flex items-center justify-between">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Live Hot Zones
                </h2>
                <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">
                  Neural Sync
                </span>
              </div>
              <div className="p-4 space-y-4">
                {[
                  { area: 'Downtown North', demand: 'High', multiplier: '1.8x', icon: '🔥' },
                  { area: 'Industrial Park', demand: 'Medium', multiplier: '1.4x', icon: '⚡' },
                  { area: 'Gate 2 Sector', demand: 'High', multiplier: '2.1x', icon: '💎' },
                ].map((zone) => (
                  <div key={zone.area} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-all cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{zone.icon}</span>
                      <div>
                        <p className="text-white text-sm font-bold">{zone.area}</p>
                        <p className="text-slate-500 text-[10px] font-bold uppercase">{zone.demand} Demand</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-orange-400 font-black text-lg">{zone.multiplier}</p>
                      <p className="text-slate-500 text-[9px] font-medium">Extra Earnings</p>
                    </div>
                  </div>
                ))}
                <button className="w-full py-2 text-slate-400 hover:text-white text-xs font-bold transition-colors">
                  View Full Map →
                </button>
              </div>
            </div>

            <SafetyCheck />

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Peak Hour Efficiency
              </h2>
              <DriverEfficiencyChart data={efficiencyData} />
              <p className="text-xs text-gray-500 mt-4 italic">
                💡 Work during green bars to maximize your hourly earnings.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-lg shadow p-6">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <button
            onClick={() => navigate('/driver/profile')}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
          >
            <User className="w-5 h-5" />
            Manage Profile
          </button>
          <button
            onClick={() => navigate('/driver/payment-history')}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
          >
            <CreditCard className="w-5 h-5" />
            Earnings
          </button>
          <button
            onClick={() => navigate('/driver/booking-history')}
            className="flex items-center justify-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 font-medium"
          >
            <History className="w-5 h-5" />
            Trip History
          </button>
          <button
            onClick={() => setShowMaintenanceModal(true)}
            className="flex items-center justify-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 font-medium"
          >
            <Wrench className="w-5 h-5" />
            Vehicle Logs
          </button>
        </div>

        {/* Booking Requests */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Pending Booking Requests</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingRequests.map((request: any) => (
              <div key={request.id || request._id} className="p-6 hover:bg-gray-50">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{request.customerId?.name || 'Customer'}</h3>
                    <div className="flex flex-col gap-2 mt-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {request.pickupLocation}
                      </div>
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        Vehicle: {request.vehicleType}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Pickup: {new Date(request.pickupDate).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleAccept(request.id || request._id)}
                      className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleDecline(request)}
                      className="flex items-center gap-2 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
                    >
                      <XCircle className="w-5 h-5" />
                      Decline
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {pendingRequests.length === 0 && (
              <div className="p-12 text-center text-gray-500">
                No new booking requests at the moment.
              </div>
            )}
          </div>
        </div>

        {/* Recent Trips */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Recent Trips</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Customer</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Earnings</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {trips.map((trip: any) => {
                  const tripId = trip.id || trip._id;
                  const isLoading = tripAction === tripId;
                  return (
                    <tr key={tripId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{trip.customerId?.name || 'Customer'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{new Date(trip.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-600">${trip.finalPrice || trip.estimatedPrice}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${trip.status === 'completed' ? 'bg-green-100 text-green-800' :
                            trip.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              trip.status === 'cancelled' || trip.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                          }`}>
                          {trip.status === 'in_progress' ? '🚗 In Progress' : trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Chat always available unless cancelled */}
                          {trip.status !== 'cancelled' && (
                            <button
                              onClick={() => setActiveChat({ id: tripId, name: trip.customerId?.name || 'Customer' })}
                              className="text-blue-600 hover:text-blue-700 p-1"
                              title="Chat with Customer"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          )}
                          {/* Start Trip button */}
                          {trip.status === 'accepted' && (
                            <button
                              onClick={() => handleStartTrip(tripId)}
                              disabled={isLoading}
                              className="flex items-center gap-1 bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
                            >
                              🚀 {isLoading ? 'Starting...' : 'Start Trip'}
                            </button>
                          )}
                          {/* Verify OTP button */}
                          {trip.status === 'in_progress' && !trip.otpVerified && (
                            <button
                              onClick={() => setOtpTrip({ id: tripId, otp: trip.otp || '' })}
                              disabled={isLoading}
                              className="flex items-center gap-1 bg-yellow-500 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-yellow-600 disabled:opacity-50 font-semibold"
                            >
                              🔐 {isLoading ? 'Verifying...' : 'Verify OTP'}
                            </button>
                          )}
                          {/* End Trip button */}
                          {['accepted', 'in_progress'].includes(trip.status) && (
                            <button
                              onClick={() => handleEndTrip(tripId, trip.estimatedPrice)}
                              disabled={isLoading}
                              className="flex items-center gap-1 bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50 font-semibold"
                            >
                              🏁 {isLoading ? 'Finishing...' : 'End Trip'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vehicle Maintenance Logs */}
        <div className="bg-white rounded-lg shadow overflow-hidden mt-8">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Vehicle Maintenance Logs</h2>
            <button
              onClick={() => setShowMaintenanceModal(true)}
              className="text-orange-600 hover:text-orange-700 text-sm font-bold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add Checkup
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Type</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Cost</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {maintenanceLogs.map((log: any) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(log.timestamp).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{log.type}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">${log.cost}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{log.description}</td>
                  </tr>
                ))}
                {maintenanceLogs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No maintenance records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {activeChat && (
        <ChatDialog
          bookingId={activeChat.id}
          recipientName={activeChat.name}
          isOpen={!!activeChat}
          onClose={() => setActiveChat(null)}
        />
      )}

      {/* OTP Verification Modal */}
      {otpTrip && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <div className="text-center mb-5">
              <div className="text-5xl mb-3">🔐</div>
              <h2 className="text-xl font-bold text-gray-900">Verify Customer OTP</h2>
              <p className="text-gray-500 text-sm mt-1">Ask the customer for their OTP and enter it below to confirm the trip has started.</p>
            </div>
            <input
              type="text"
              maxLength={4}
              value={otpInput}
              onChange={(e) => { setOtpInput(e.target.value.replace(/\D/g, '')); setOtpError(''); }}
              placeholder="Enter 4-digit OTP"
              className="w-full text-center text-3xl font-black tracking-[1rem] border-2 border-gray-300 rounded-xl py-4 focus:border-blue-500 focus:outline-none mb-3"
            />
            {otpError && (
              <p className="text-red-500 text-sm text-center mb-3">{otpError}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => { setOtpTrip(null); setOtpInput(''); setOtpError(''); }}
                className="flex-1 bg-gray-200 text-gray-800 py-2.5 rounded-xl font-semibold hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifyOtp}
                disabled={otpInput.length !== 4 || tripAction === otpTrip.id}
                className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {tripAction === otpTrip.id ? 'Verifying...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Decline Booking</h2>
            <p className="text-gray-600 mb-4">Please provide a reason for declining this booking:</p>
            <div className="space-y-3 mb-6">
              {['Too far away', 'Vehicle not available', 'Personal emergency', 'Other'].map((reason) => (
                <label key={reason} className="flex items-center">
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={declineReason === reason}
                    onChange={(e) => setDeclineReason(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="ml-3 text-gray-700">{reason}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeclineModal(false)}
                className="flex-1 bg-gray-300 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={submitDecline}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Modal */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Log Vehicle Maintenance</h2>
            <form onSubmit={submitMaintenance}>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Checkup Type</label>
                  <select
                    value={maintenanceForm.type}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, type: e.target.value })}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500"
                  >
                    {['General Checkup', 'Oil Change', 'Tire Rotation', 'Brake Inspection', 'Engine Repair'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cost ($)</label>
                  <input
                    type="number"
                    required
                    value={maintenanceForm.cost}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cost: e.target.value })}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description / Notes</label>
                  <textarea
                    required
                    rows={3}
                    value={maintenanceForm.description}
                    onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                    className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-orange-500 focus:border-orange-500"
                  ></textarea>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowMaintenanceModal(false)}
                  className="flex-1 bg-gray-300 text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
                >
                  Save Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
