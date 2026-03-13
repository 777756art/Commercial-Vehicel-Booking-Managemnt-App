import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Coffee, Timer } from 'lucide-react';

export function SafetyCheck() {
    const [seconds, setSeconds] = useState(0);
    const [isOnDuty, setIsOnDuty] = useState(false);

    useEffect(() => {
        let interval: any;
        if (isOnDuty) {
            interval = setInterval(() => {
                setSeconds(s => s + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isOnDuty]);

    const formatTime = (totalSeconds: number) => {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const dutyHours = seconds / 3600;
    const needsBreak = dutyHours > 4;
    const hazardous = dutyHours > 8;

    return (
        <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-600" />
                    <h3 className="font-bold text-gray-900">Driver Safety Monitor</h3>
                </div>
                <button
                    onClick={() => setIsOnDuty(!isOnDuty)}
                    className={`px-4 py-1 rounded-full text-sm font-medium transition-colors ${isOnDuty ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                >
                    {isOnDuty ? 'Go Off Duty' : 'Go On Duty'}
                </button>
            </div>

            <div className="flex items-center gap-4 mb-4">
                <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Active Duty Time</span>
                        <Timer className="w-4 h-4 text-gray-400" />
                    </div>
                    <p className={`text-3xl font-mono font-bold ${hazardous ? 'text-red-600' : needsBreak ? 'text-orange-600' : 'text-gray-900'}`}>
                        {formatTime(seconds)}
                    </p>
                </div>
            </div>

            {isOnDuty && (
                <div className="space-y-3">
                    {hazardous ? (
                        <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm">
                            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <p><strong>DANGER:</strong> You have exceeded 8 hours of duty. For your safety and others, please stop and rest immediately.</p>
                        </div>
                    ) : needsBreak ? (
                        <div className="flex items-start gap-2 p-3 bg-orange-50 border border-orange-100 rounded-lg text-orange-700 text-sm">
                            <Coffee className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <p>You've been driving for over 4 hours. We recommend taking a 15-minute break.</p>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 text-sm">
                            <CheckCircle className="w-4 h-4 flex-shrink-0" />
                            <p>Driver status is safe. Keep up the good work!</p>
                        </div>
                    )}
                </div>
            )}

            {!isOnDuty && (
                <p className="text-sm text-gray-500 italic mt-2">Currently offline. Stay safe on the road!</p>
            )}
        </div>
    );
}

function CheckCircle({ className }: { className?: string }) {
    return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
}
