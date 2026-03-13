import { Info } from 'lucide-react';

interface PricingBreakdownProps {
    estimate: {
        breakdown: {
            basePrice: number;
            surgeAmount: number;
            addOns: Array<{ label: string; amount: number }>;
            subtotal: number;
            platformFee: number;
            total: number;
        };
        torque?: {
            active: boolean;
            reason: string;
            factor: string;
        };
        savingsTip?: string;
    };
}

export function PricingBreakdown({ estimate }: PricingBreakdownProps) {
    const { breakdown, surge, savingsTip, weatherOverride } = estimate as any;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-gray-50 pb-4">
                <h3 className="text-lg font-bold text-gray-900">Fare Breakdown</h3>
                {surge?.active && (
                    <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                        <span className="animate-pulse">🔥</span> {surge.factor} Surge
                    </span>
                )}
                {weatherOverride?.active && (
                    <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                        {weatherOverride.type === 'rainy' ? '🌧️' : weatherOverride.type === 'monsoon' ? '🌊' : '🌩️'} {weatherOverride.factor} Weather
                    </span>
                )}
            </div>

            <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Base Rate</span>
                    <span className="font-medium text-gray-900">${breakdown.basePrice}</span>
                </div>

                {breakdown.surgeAmount > 0 && (
                    <div className="flex justify-between text-sm text-orange-600">
                        <div className="flex items-center gap-1">
                            <span>Dynamic Pricing Surcharge</span>
                            <span title={surge?.reason}><Info className="w-3 h-3 cursor-help text-orange-400" /></span>
                        </div>
                        <span className="font-medium">+${breakdown.surgeAmount}</span>
                    </div>
                )}

                {breakdown.weatherSurcharge > 0 && (
                    <div className="flex justify-between text-sm text-blue-600">
                        <div className="flex items-center gap-1">
                            <span>Neural Weather Override</span>
                            <span title={weatherOverride?.reason}><Info className="w-3 h-3 cursor-help text-blue-400" /></span>
                        </div>
                        <span className="font-medium">+${breakdown.weatherSurcharge}</span>
                    </div>
                )}

                {breakdown.addOns.map((addon: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm text-gray-600">
                        <span>{addon.label}</span>
                        <span className="font-medium text-gray-900">+${addon.amount}</span>
                    </div>
                ))}

                <div className="flex justify-between text-sm text-gray-600">
                    <span>Platform Fee (Booking & Support)</span>
                    <span className="font-medium text-gray-900">+${breakdown.platformFee}</span>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex justify-between items-center">
                    <span className="text-gray-900 font-bold">Total Amount</span>
                    <span className="text-2xl font-black text-blue-600">${breakdown.total}</span>
                </div>
            </div>

            {savingsTip && (
                <div className="bg-blue-50 p-3 rounded-lg flex gap-3 items-start">
                    <span className="text-lg">💡</span>
                    <p className="text-xs text-blue-800 leading-relaxed font-medium">
                        {savingsTip}
                    </p>
                </div>
            )}
        </div>
    );
}
