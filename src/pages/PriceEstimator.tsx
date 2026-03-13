import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import api from '../services/api';

const VEHICLE_OPTIONS = [
    { value: 'pickup', label: '🛻 Pickup Truck', cap: 'Up to 1 ton' },
    { value: 'mini-truck', label: '🚐 Mini Truck', cap: 'Up to 2 tons' },
    { value: '5-ton', label: '🚛 5-Ton Truck', cap: 'Up to 5 tons' },
    { value: '10-ton', label: '🚚 10-Ton Truck', cap: 'Up to 10 tons' },
    { value: 'refrigerated', label: '❄️ Refrigerated', cap: 'Temperature controlled' },
];

const ADD_ONS = [
    { value: 'fragile', label: '📦 Fragile Handling' },
    { value: 'insurance', label: '🛡️ Premium Insurance' },
    { value: 'crane', label: '🏗️ Crane Service' },
    { value: 'refrigeration', label: '❄️ Refrigeration' },
];

export function PriceEstimator() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        vehicleType: 'pickup',
        pickupLocation: '',
        dropoffLocation: '',
        hours: 4,
        specialRequirements: [] as string[],
    });
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const toggleAddOn = (val: string) => {
        setForm(prev => ({
            ...prev,
            specialRequirements: prev.specialRequirements.includes(val)
                ? prev.specialRequirements.filter(r => r !== val)
                : [...prev.specialRequirements, val],
        }));
    };

    const handleEstimate = async () => {
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await api.post('/pricing/estimate', {
                ...form,
                pickupDate: new Date().toISOString(),
            });
            setResult(res.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to get estimate');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
            {/* Header */}
            <header className="border-b border-white/10 px-6 py-4 flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-white text-xl font-bold flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-400" />
                        Local Logistics Price Estimator
                    </h1>
                    <p className="text-gray-400 text-xs">AI-powered city-wide pricing based on local demand & route</p>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left: Form */}
                <div className="space-y-6">
                    {/* Vehicle Type */}
                    <div>
                        <label className="text-white font-semibold mb-3 block">Vehicle Type</label>
                        <div className="grid grid-cols-1 gap-2">
                            {VEHICLE_OPTIONS.map(v => (
                                <button
                                    key={v.value}
                                    onClick={() => setForm(p => ({ ...p, vehicleType: v.value }))}
                                    className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all ${form.vehicleType === v.value
                                        ? 'bg-blue-600 border-blue-500 text-white'
                                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                                        }`}
                                >
                                    <span className="font-medium">{v.label}</span>
                                    <span className="text-xs opacity-70">{v.cap}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Locations */}
                    <div className="space-y-3">
                        <div>
                            <label className="text-white font-semibold mb-2 block">📍 Departure Area / Street</label>
                            <input
                                type="text"
                                placeholder="e.g. Downtown North"
                                value={form.pickupLocation}
                                onChange={e => setForm(p => ({ ...p, pickupLocation: e.target.value }))}
                                className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="text-white font-semibold mb-2 block">🏁 Destination Area / Street</label>
                            <input
                                type="text"
                                placeholder="e.g. Industrial Park"
                                value={form.dropoffLocation}
                                onChange={e => setForm(p => ({ ...p, dropoffLocation: e.target.value }))}
                                className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-500 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>

                    {/* Duration */}
                    <div>
                        <label className="text-white font-semibold mb-3 block">
                            ⏱️ Duration: <span className="text-blue-400">{form.hours} hours</span>
                        </label>
                        <input
                            type="range"
                            min={1}
                            max={24}
                            value={form.hours}
                            onChange={e => setForm(p => ({ ...p, hours: Number(e.target.value) }))}
                            className="w-full accent-blue-500"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>1h</span><span>6h</span><span>12h</span><span>24h</span>
                        </div>
                    </div>

                    {/* Add-ons */}
                    <div>
                        <label className="text-white font-semibold mb-3 block">⚙️ Special Requirements</label>
                        <div className="grid grid-cols-2 gap-2">
                            {ADD_ONS.map(a => (
                                <button
                                    key={a.value}
                                    onClick={() => toggleAddOn(a.value)}
                                    className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all ${form.specialRequirements.includes(a.value)
                                        ? 'bg-green-600/30 border-green-500 text-green-300'
                                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                        }`}
                                >
                                    {a.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={handleEstimate}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 text-lg transition-all disabled:opacity-60"
                    >
                        {loading ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                        ) : (
                            <Zap className="w-5 h-5" />
                        )}
                        {loading ? 'Analyzing Neural Weather Patterns...' : 'Get Smart Estimate'}
                    </button>

                    {error && (
                        <div className="flex items-center gap-2 bg-red-900/40 border border-red-800 text-red-300 rounded-xl px-4 py-3 text-sm">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            {error}
                        </div>
                    )}
                </div>

                {/* Right: Result */}
                <div>
                    {!result ? (
                        <div className="h-full flex flex-col items-center justify-center text-center py-20">
                            <div className="text-6xl mb-4">🧮</div>
                            <p className="text-white text-xl font-bold mb-2">Get an Instant Quote</p>
                            <p className="text-gray-400">Fill in the details and our AI pricing engine will calculate the best rate for you.</p>
                            <div className="mt-8 grid grid-cols-2 gap-4 text-left w-full max-w-sm">
                                {['⚡ Real-time surge pricing', '💡 Cost-saving tips', '📊 Full cost breakdown', '🔒 No hidden fees'].map(f => (
                                    <div key={f} className="flex items-center gap-2 text-gray-400 text-sm">
                                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                                        {f.slice(2)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 animate-[fadeIn_0.4s_ease-out]">
                            {/* Total Price Hero */}
                            <div className="bg-gradient-to-br from-blue-600 to-cyan-700 rounded-2xl p-6 text-center relative overflow-hidden">
                                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_50%_150%,white,transparent)]" />
                                <p className="text-blue-100 text-sm font-medium mb-1">Your Estimated Price</p>
                                <p className="text-white text-5xl font-black">${result.breakdown.total}</p>
                                <p className="text-blue-200 text-sm mt-2">{result.estimatedDistance}</p>
                            </div>

                            {/* Surge Warning */}
                            {result.surge?.active && (
                                <div className="flex items-center gap-3 bg-orange-900/40 border border-orange-700 rounded-xl p-4">
                                    <TrendingUp className="w-5 h-5 text-orange-400 flex-shrink-0" />
                                    <div>
                                        <p className="text-orange-300 font-semibold text-sm">Surge Active: +{result.surge.factor}</p>
                                        <p className="text-orange-400 text-xs">{result.surge.reason}</p>
                                    </div>
                                </div>
                            )}

                            {/* Breakdown */}
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
                                <h3 className="text-white font-bold text-sm uppercase tracking-wider">Cost Breakdown</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400">Base rate</span>
                                        <span className="text-white">${result.breakdown.basePrice}</span>
                                    </div>
                                    {result.breakdown.surgeAmount > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-orange-400">Surge surcharge</span>
                                            <span className="text-orange-400">+${result.breakdown.surgeAmount}</span>
                                        </div>
                                    )}
                                    {result.breakdown.weatherSurcharge > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-blue-400">Neural Weather Override ({result.weatherOverride.factor})</span>
                                            <span className="text-blue-400">+${result.breakdown.weatherSurcharge}</span>
                                        </div>
                                    )}
                                    {result.breakdown.addOns?.map((a: any) => (
                                        <div key={a.label} className="flex justify-between text-sm">
                                            <span className="text-gray-400">{a.label}</span>
                                            <span className="text-white">+${a.amount}</span>
                                        </div>
                                    ))}
                                    <div className="border-t border-white/10 pt-2 flex justify-between text-sm">
                                        <span className="text-gray-400">Subtotal</span>
                                        <span className="text-white">${result.breakdown.subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-400">Platform fee (8%)</span>
                                        <span className="text-gray-400">+${result.breakdown.platformFee}</span>
                                    </div>
                                    <div className="border-t border-white/20 pt-2 flex justify-between font-bold">
                                        <span className="text-white">Total</span>
                                        <span className="text-cyan-400 text-lg">${result.breakdown.total}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Savings Tip */}
                            <div className="bg-green-900/30 border border-green-800 rounded-xl px-4 py-3 text-sm text-green-300">
                                {result.savingsTip}
                            </div>

                            {/* Book Now Button */}
                            <button
                                onClick={() => navigate('/customer/booking')}
                                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 text-lg transition-all"
                            >
                                <CheckCircle className="w-5 h-5" />
                                Book Now at This Price
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
