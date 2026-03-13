import { useEffect, useState } from 'react';
import { liveAPI } from '../services/api';
import { Clock, MessageSquare, Package, CreditCard, Activity } from 'lucide-react';

export function ActivityFeed() {
    const [activities, setActivities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const res = await liveAPI.getActivities();
                setActivities(res.data);
            } catch (err) {
                console.error('Error fetching activity:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchActivity();

        // Listen for real-time activity events from SSE (custom event dispatched by ToastNotifications)
        const handlePlatformActivity = (e: any) => {
            setActivities(prev => [e.detail.activity, ...prev].slice(0, 30));
        };

        window.addEventListener('platform-activity', handlePlatformActivity);

        // Also poll every 60s as backup
        const interval = setInterval(fetchActivity, 60000);

        return () => {
            window.removeEventListener('platform-activity', handlePlatformActivity);
            clearInterval(interval);
        };
    }, []);

    const getIcon = (type: string) => {
        switch (type) {
            case 'chat': return <MessageSquare className="w-4 h-4 text-blue-500" />;
            case 'booking': return <Package className="w-4 h-4 text-green-500" />;
            case 'payment': return <CreditCard className="w-4 h-4 text-purple-500" />;
            default: return <Activity className="w-4 h-4 text-gray-500" />;
        }
    };

    if (loading) return <div className="animate-pulse space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="h-12 bg-gray-100 rounded"></div>)}
    </div>;

    return (
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {activities.map((activity) => (
                <div key={activity.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="mt-1">{getIcon(activity.type)}</div>
                    <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium">{activity.message}</p>
                        <div className="flex items-center gap-1 mt-1">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-400">
                                {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
            {activities.length === 0 && (
                <div className="text-center py-8 text-gray-500 italic text-sm">
                    No recent activity to show
                </div>
            )}
        </div>
    );
}
