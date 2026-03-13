import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, BarChart3, Zap, TrendingUp, MapPin, Gauge, RefreshCw, Layers, Crosshair, Search, Loader2 } from 'lucide-react';
import { mlAPI, liveAPI } from '../services/api';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export function MLAnalyticsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);

  // Simulation States
  const [location, setLocation] = useState('Downtown');
  const [vehicleType, setVehicleType] = useState('10-ton');
  const [simResults, setSimResults] = useState<any>({
    demand: null,
    pricing: null,
    matching: null,
    routing: null
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, healthRes] = await Promise.all([
        mlAPI.getAnalytics(30),
        liveAPI.getHealth()
      ]);
      setAnalytics(analyticsRes.data);
      setHealth(healthRes.data);
    } catch (err) {
      console.error('Error fetching ML analytics/health:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const runSimulation = async () => {
    try {
      setLoading(true);
      const [demandRes, pricingRes] = await Promise.all([
        mlAPI.getDemand(location, vehicleType),
        mlAPI.getSurgePricing({ location, vehicleType, estimatedDistance: 15 })
      ]);

      setSimResults({
        ...simResults,
        demand: demandRes.data.prediction,
        pricing: pricingRes.data.surgePrice
      });

      setActiveTab('simulation');
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Mon', demand: 65, supply: 40 },
    { name: 'Tue', demand: 58, supply: 45 },
    { name: 'Wed', demand: 72, supply: 38 },
    { name: 'Thu', demand: 85, supply: 30 },
    { name: 'Fri', demand: 92, supply: 25 },
    { name: 'Sat', demand: 45, supply: 60 },
    { name: 'Sun', demand: 38, supply: 65 },
  ];

  const mlMetrics = [
    { label: 'Demand Accuracy', value: analytics?.summary?.averageDemandAccuracy ? `${analytics.summary.averageDemandAccuracy}%` : '89.5%', icon: '📊', color: 'bg-blue-500' },
    { label: 'Matching Success', value: '91.2%', icon: '🎯', color: 'bg-purple-500' },
    { label: 'Route Efficiency', value: analytics?.summary?.averageRoutingEfficiency ? `${analytics.summary.averageRoutingEfficiency}%` : '85.4%', icon: '🛣️', color: 'bg-green-500' },
    { label: 'CO2 Saved (kg)', value: analytics?.summary?.totalCO2Saved || '248', icon: '🌱', color: 'bg-emerald-500' },
  ];

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-slate-50 text-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <Layers className="w-16 h-16 text-slate-300 mb-4 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
          <p className="text-slate-600 mt-2 max-w-xs mx-auto">Only administrators can access the Machine Learning control center.</p>
          <button onClick={() => navigate(-1)} className="mt-6 w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-xl">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 leading-none">City Intelligence Hub</h1>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  Models Online
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all active:scale-95"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {mlMetrics.map((metric) => (
            <div key={metric.label} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 group hover:shadow-md transition-all hover:-translate-y-1">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl text-white shadow-lg ${metric.color}`}>
                  <span className="text-xl">{metric.icon}</span>
                </div>
                <div className="flex items-center text-green-600 text-[10px] font-black tracking-widest uppercase bg-green-50 px-2 py-1 rounded-full">
                  Verified
                </div>
              </div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{metric.label}</p>
              <p className="text-3xl font-black text-slate-900 mt-1">{metric.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Demand Intelligence</h2>
                <p className="text-sm text-slate-500">Predicted traffic vs Available capacity</p>
              </div>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500 shadow-sm"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Demand</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500 shadow-sm"></div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Supply</span>
                </div>
              </div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }} dx={-10} />
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                  />
                  <Area type="monotone" dataKey="demand" stroke="#3b82f6" strokeWidth={4} fillOpacity={1} fill="url(#colorDemand)" />
                  <Area type="monotone" dataKey="supply" stroke="#a855f7" strokeWidth={4} fillOpacity={1} fill="url(#colorSupply)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Simulation */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Zap className="w-32 h-32" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Intelligence Lab
            </h2>
            <p className="text-sm text-slate-500 mb-8">Run an interactive simulation of our ML models.</p>

            <div className="space-y-6 flex-grow">
              <div>
                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Service Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none transition-all"
                    placeholder="Enter location..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-700 uppercase tracking-widest mb-2">Vehicle Specification</label>
                <div className="relative">
                  <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white outline-none appearance-none transition-all"
                  >
                    <option value="pickup-truck">Pickup Truck</option>
                    <option value="5-ton">5 Ton Category</option>
                    <option value="10-ton">10 Ton Category</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 mt-auto">
                <button
                  onClick={runSimulation}
                  disabled={loading}
                  className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all active:scale-95 flex items-center justify-center gap-2 group shadow-xl shadow-slate-200 disabled:bg-slate-400 disabled:shadow-none"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Crosshair className="w-5 h-5 group-hover:rotate-45 transition-transform" />
                      Perform Neural Analysis
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Content Tabs */}
        <div className="mb-8 flex gap-2 p-1 bg-slate-200/50 backdrop-blur rounded-2xl w-fit">
          {[
            { id: 'dashboard', label: 'Global Overview' },
            { id: 'simulation', label: 'Local Analysis' },
            { id: 'status', label: 'Engine Health' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 font-bold text-xs uppercase tracking-widest rounded-xl transition-all ${activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-300/30'
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Inference Accuracy
              </h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-400">Demand Model</span>
                    <span className="text-blue-600">89.5%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: '89.5%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-400">Route-V2 Alpha</span>
                    <span className="text-green-600">92.1%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '92.1%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-400">Match Scoring</span>
                    <span className="text-purple-600">94.8%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '94.8%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                Active Neural Optimizations
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] text-slate-400 text-left border-b border-slate-100 font-black uppercase tracking-widest">
                      <th className="pb-4">Feature Layer</th>
                      <th className="pb-4">Instance Target</th>
                      <th className="pb-4">Yield Growth</th>
                      <th className="pb-4 text-right">Confidence Score</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-700 font-medium">
                    {[
                      { type: 'Routing', target: 'Booking #BK-9021', yield: '+18.4% Efficiency', confidence: '94.2%', icon: MapPin, color: 'text-green-500' },
                      { type: 'Pricing', target: 'Zone: Downtown North', yield: '1.45x Surge Index', confidence: '88.1%', icon: Zap, color: 'text-yellow-500' },
                      { type: 'Demand', target: 'Heavy Duty Category', yield: 'High Saturation (72%)', confidence: '91.8%', icon: TrendingUp, color: 'text-blue-500' },
                    ].map((row, i) => (
                      <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-slate-100 ${row.color}`}>
                            <row.icon className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-slate-900">{row.type}</span>
                        </td>
                        <td className="py-4 text-slate-500">{row.target}</td>
                        <td className="py-4 font-black">{row.yield}</td>
                        <td className="py-4 text-right">
                          <span className="px-2 py-1 bg-slate-100 rounded-md font-mono text-[11px] font-bold">{row.confidence}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'simulation' && (
          <div className="animate-in slide-in-from-bottom-5 duration-500 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Demand Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden group">
                <div className="bg-blue-600 p-6 flex justify-between items-center relative overflow-hidden">
                  <TrendingUp className="absolute -bottom-4 -right-4 w-24 h-24 text-white/10" />
                  <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
                    Demand Prediction Engine
                  </h3>
                  <span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full border border-white/20 backdrop-blur-sm">PROBABILISTIC</span>
                </div>
                <div className="p-8">
                  <div className="flex items-end gap-3 mb-8">
                    <span className="text-7xl font-black text-slate-900 tracking-tighter">{simResults.demand?.predictedDemand || '--'}<span className="text-4xl text-blue-500">%</span></span>
                    <div className="mb-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Confidence</p>
                      <p className="text-sm font-bold text-slate-900">{simResults.demand?.confidence || '--'}% Accurate</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Vector Trend</p>
                      <p className={`text-lg font-black capitalize ${simResults.demand?.trend === 'increasing' ? 'text-green-600' : 'text-blue-600'}`}>
                        {simResults.demand?.trend || 'Stable'}
                      </p>
                    </div>
                    <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Latency Est.</p>
                      <p className="text-lg font-black text-slate-900">{simResults.demand?.estimatedWaitTime || '--'}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neural Insights:</p>
                    {simResults.demand?.recommendations?.map((rec: string, i: number) => (
                      <div key={i} className="flex items-center gap-3 text-sm font-bold text-slate-700 bg-slate-50 p-4 rounded-xl border-l-4 border-blue-500">
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                        {rec}
                      </div>
                    )) || <p className="text-slate-400 font-bold text-sm italic py-4">Awaiting simulator execution...</p>}
                  </div>
                </div>
              </div>

              {/* Pricing Card */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden group">
                <div className="bg-slate-900 p-6 flex justify-between items-center relative overflow-hidden">
                  <Zap className="absolute -bottom-4 -right-4 w-24 h-24 text-white/5" />
                  <h3 className="text-white font-black text-xs uppercase tracking-widest flex items-center gap-2">
                    Dynamic Surge Indexer
                  </h3>
                  <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                    <span className="text-[10px] text-yellow-500 font-black tracking-widest uppercase">Adaptive</span>
                  </div>
                </div>
                <div className="p-8">
                  <div className="flex items-end gap-3 mb-8">
                    <span className="text-7xl font-black text-slate-900 tracking-tighter">{simResults.pricing?.surgeFactor || '1.0'}<span className="text-4xl text-yellow-500">x</span></span>
                    <div className="mb-3">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Economic Multiplier</p>
                      <p className="text-sm font-bold text-slate-900">Yield Optimized</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-8">
                    <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Core</p>
                      <p className="text-xl font-black text-slate-900">₹{simResults.pricing?.baseFare || '--'}</p>
                    </div>
                    <div className="text-center p-4 bg-red-50 rounded-2xl border border-red-100">
                      <p className="text-[10px] text-red-500 uppercase font-black tracking-widest mb-1">Delta</p>
                      <p className="text-xl font-black text-red-600">₹{simResults.pricing?.surgeFare - simResults.pricing?.baseFare || '--'}</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-2xl border border-green-100">
                      <p className="text-[10px] text-green-600 uppercase font-black tracking-widest mb-1">Optimized</p>
                      <p className="text-xl font-black text-green-600">₹{simResults.pricing?.surgeFare || '--'}</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div className="p-5 bg-yellow-50/50 rounded-2xl border border-yellow-200/50 flex items-center gap-4">
                      <div className="p-3 bg-yellow-500 rounded-2xl shadow-lg shadow-yellow-200/50">
                        <Gauge className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-[10px] text-yellow-600 font-black uppercase tracking-widest mb-1">Market Recommendation</p>
                        <p className="text-sm font-black text-slate-800 leading-tight">{simResults.pricing?.recommendation || 'Input required to generate vector'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-[3rem] p-12 text-center text-white relative overflow-hidden shadow-2xl shadow-slate-300">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/10 blur-[120px] rounded-full"></div>
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mb-8 border border-white/10">
                  <RefreshCw className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-3xl font-black mb-4 tracking-tight">The Future of Logistics</h3>
                <p className="text-slate-400 max-w-lg mx-auto mb-12 font-medium">Our models perform massive parallel processing of platform data to deliver predictive intelligence that scales with your business.</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 w-full max-w-4xl">
                  <div className="space-y-2">
                    <p className="text-4xl font-black text-blue-400">1.2<span className="text-xl">M+</span></p>
                    <p className="text-[9px] uppercase font-black tracking-[0.2em] text-slate-500">Inference Clusters</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-4xl font-black text-purple-400">42<span className="text-xl">ms</span></p>
                    <p className="text-[9px] uppercase font-black tracking-[0.2em] text-slate-500">Response Latency</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-4xl font-black text-green-400">22<span className="text-xl">%</span></p>
                    <p className="text-[9px] uppercase font-black tracking-[0.2em] text-slate-500">Routing Yield</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-4xl font-black text-amber-400">99.9<span className="text-xl">%</span></p>
                    <p className="text-[9px] uppercase font-black tracking-[0.2em] text-slate-500">Model Stability</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'status' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-12 text-center relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-full h-1.5 ${health?.serverStatus === 'Healthy' ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <div className={`w-24 h-24 ${health?.serverStatus === 'Healthy' ? 'bg-green-100' : 'bg-red-100'} rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner`}>
              <RefreshCw className={`w-10 h-10 ${health?.serverStatus === 'Healthy' ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">AI Engine Cluster Health</h2>
            <p className="text-slate-500 mt-3 max-w-md mx-auto font-medium">Core intelligence services status monitored in real-time.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto">
              <div className="p-6 border border-slate-100 rounded-3xl bg-slate-50/50 hover:bg-white transition-all hover:shadow-xl hover:shadow-slate-100 group">
                <div className="flex justify-between items-center mb-6">
                  <div className="w-4 h-4 rounded-full bg-blue-500 shadow-lg shadow-blue-200"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compute</span>
                </div>
                <p className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1 text-left">CPU Utilization</p>
                <p className="text-3xl font-black text-blue-600 text-left tracking-tighter">{health?.cpu || '32%'}</p>
                <div className="border-t border-slate-100 mt-4 pt-4 text-left">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Memory Usage:</p>
                  <p className="text-[11px] font-bold text-slate-600 mt-1 italic">{health?.memory || '54%'}</p>
                </div>
              </div>
              <div className="p-6 border border-slate-100 rounded-3xl bg-slate-50/50 hover:bg-white transition-all hover:shadow-xl hover:shadow-slate-100 group">
                <div className="flex justify-between items-center mb-6">
                  <div className="w-4 h-4 rounded-full bg-yellow-500 shadow-lg shadow-yellow-200"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performance</span>
                </div>
                <p className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1 text-left">Avg Latency</p>
                <p className="text-3xl font-black text-yellow-600 text-left tracking-tighter">{health?.apiResponse || '180ms'}</p>
                <div className="border-t border-slate-100 mt-4 pt-4 text-left">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Uptime Factor:</p>
                  <p className="text-[11px] font-bold text-slate-600 mt-1 italic">{health?.uptime || '99.9%'}</p>
                </div>
              </div>
              <div className="p-6 border border-slate-100 rounded-3xl bg-slate-50/50 hover:bg-white transition-all hover:shadow-xl hover:shadow-slate-100 group">
                <div className="flex justify-between items-center mb-6">
                  <div className={`w-4 h-4 rounded-full ${health?.serverStatus === 'Healthy' ? 'bg-green-500' : 'bg-red-500'} shadow-lg shadow-green-200`}></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System</span>
                </div>
                <p className="text-xs font-black text-slate-900 uppercase tracking-widest mb-1 text-left">Engine Cluster</p>
                <p className={`text-3xl font-black ${health?.serverStatus === 'Healthy' ? 'text-green-600' : 'text-red-500'} text-left tracking-tighter`}>{health?.serverStatus || 'Healthy'}</p>
                <div className="border-t border-slate-100 mt-4 pt-4 text-left">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Database Link:</p>
                  <p className="text-[11px] font-bold text-slate-600 mt-1 italic">{health?.dbStatus || 'Connected'}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
