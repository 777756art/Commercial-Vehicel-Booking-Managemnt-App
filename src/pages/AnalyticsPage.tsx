import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, TrendingUp, Users, Package, DollarSign, RefreshCw } from 'lucide-react';
import api from '../services/api';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

interface Stats {
    totalBookings: number;
    totalUsers: number;
    totalRevenue: number;
    bookingsByStatus: { pending: number; accepted: number; completed: number; cancelled: number };
    revenueByVehicle: { name: string; value: number }[];
    dailyBookings: { day: string; bookings: number }[];
}

export function AnalyticsPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
    const [notifications, setNotifications] = useState<string[]>([]);
    const sseRef = useRef<EventSource | null>(null);

    const fetchStats = async () => {
        try {
            const res = await api.get('/live/stats');
            setStats(res.data);
            setLastUpdated(new Date());
        } catch (err) {
            // Fallback demo data
            setStats({
                totalBookings: 47,
                totalUsers: 12,
                totalRevenue: 28450,
                bookingsByStatus: { pending: 5, accepted: 12, completed: 28, cancelled: 2 },
                revenueByVehicle: [
                    { name: 'Heavy Truck', value: 15200 },
                    { name: 'Mini Truck', value: 8400 },
                    { name: 'Pickup', value: 4850 },
                ],
                dailyBookings: [
                    { day: 'Mon', bookings: 3 },
                    { day: 'Tue', bookings: 7 },
                    { day: 'Wed', bookings: 5 },
                    { day: 'Thu', bookings: 9 },
                    { day: 'Fri', bookings: 12 },
                    { day: 'Sat', bookings: 8 },
                    { day: 'Sun', bookings: 3 },
                ],
            });
            setLastUpdated(new Date());
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();

        // SSE for real-time notifications
        const token = localStorage.getItem('token');
        if (token) {
            const es = new EventSource(`http://localhost:5000/api/live/stream?token=${token}`);
            es.onmessage = (e) => {
                try {
                    const data = JSON.parse(e.data);
                    if (data.message) {
                        setNotifications(prev => [data.message, ...prev].slice(0, 5));
                    }
                } catch { }
            };
            sseRef.current = es;
        }

        // Auto-refresh every 30s
        const refreshInterval = setInterval(fetchStats, 30000);

        return () => {
            clearInterval(refreshInterval);
            sseRef.current?.close();
        };
    }, []);

    const formatCurrency = (v: number) => `$${v.toLocaleString()}`;

    const statusData = stats ? [
        { name: 'Completed', value: stats.bookingsByStatus.completed },
        { name: 'Accepted', value: stats.bookingsByStatus.accepted },
        { name: 'Pending', value: stats.bookingsByStatus.pending },
        { name: 'Cancelled', value: stats.bookingsByStatus.cancelled },
    ] : [];

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Header */}
            <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold">📊 Live Analytics</h1>
                        <p className="text-gray-400 text-xs">
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </p>
                    </div>
                </div>
                <button
                    onClick={fetchStats}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                </button>
            </header>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                    {/* Live Notifications */}
                    {notifications.length > 0 && (
                        <div className="bg-blue-900 bg-opacity-40 border border-blue-800 rounded-xl p-4">
                            <p className="text-blue-300 text-xs font-semibold uppercase tracking-wider mb-2">🔔 Live Updates</p>
                            {notifications.map((n, i) => (
                                <div key={i} className="text-blue-100 text-sm py-1 border-b border-blue-800 last:border-0">{n}</div>
                            ))}
                        </div>
                    )}

                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: <Package className="w-6 h-6" />, color: 'from-blue-600 to-blue-800', format: (v: number) => v.toString() },
                            { label: 'Total Users', value: stats?.totalUsers || 0, icon: <Users className="w-6 h-6" />, color: 'from-purple-600 to-purple-900', format: (v: number) => v.toString() },
                            { label: 'Total Revenue', value: stats?.totalRevenue || 0, icon: <DollarSign className="w-6 h-6" />, color: 'from-green-600 to-emerald-800', format: formatCurrency },
                            { label: 'Success Rate', value: stats ? Math.round((stats.bookingsByStatus.completed / (stats.totalBookings || 1)) * 100) : 0, icon: <TrendingUp className="w-6 h-6" />, color: 'from-amber-500 to-orange-700', format: (v: number) => `${v}%` },
                        ].map(card => (
                            <div key={card.label} className={`bg-gradient-to-br ${card.color} rounded-2xl p-5 relative overflow-hidden`}>
                                <div className="absolute right-4 top-4 opacity-30">{card.icon}</div>
                                <p className="text-white text-opacity-80 text-xs font-medium uppercase tracking-wider">{card.label}</p>
                                <p className="text-white text-3xl font-bold mt-2">{card.format(card.value)}</p>
                            </div>
                        ))}
                    </div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Bookings Trend */}
                        <div className="lg:col-span-2 bg-gray-900 rounded-2xl p-6 border border-gray-800">
                            <h2 className="text-white font-bold mb-6 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-400" />
                                Bookings This Week
                            </h2>
                            <ResponsiveContainer width="100%" height={220}>
                                <AreaChart data={stats?.dailyBookings || []}>
                                    <defs>
                                        <linearGradient id="bookingGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                    <XAxis dataKey="day" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                    <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }}
                                    />
                                    <Area type="monotone" dataKey="bookings" stroke="#3B82F6" strokeWidth={2} fill="url(#bookingGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Status Breakdown Pie */}
                        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                            <h2 className="text-white font-bold mb-6">Booking Status</h2>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {statusData.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }} />
                                    <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: '12px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Revenue by Vehicle Type */}
                    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                        <h2 className="text-white font-bold mb-6 flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-green-400" />
                            Revenue by Vehicle Type
                        </h2>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={stats?.revenueByVehicle || []}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                <XAxis dataKey="name" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                                <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    formatter={(v: number | undefined) => [`$${(v ?? 0).toLocaleString()}`, 'Revenue']}
                                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px', color: '#F3F4F6' }}
                                />
                                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                    {(stats?.revenueByVehicle || []).map((_, index) => (
                                        <Cell key={`bar-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </main>
            )}
        </div>
    );
}
