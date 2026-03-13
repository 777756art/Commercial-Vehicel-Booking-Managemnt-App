import { useEffect, useState } from 'react';
import { X, Bell, CheckCircle, AlertCircle, Info } from 'lucide-react';

export interface Toast {
    id: string;
    type: 'success' | 'error' | 'info' | 'booking' | 'sms';
    title: string;
    message: string;
}

interface ToastProps {
    toasts: Toast[];
    onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastProps) {
    return (
        <div className="fixed top-4 right-4 z-[9999] space-y-3 max-w-sm w-full pointer-events-none">
            {toasts.map(toast => (
                <div
                    key={toast.id}
                    className="pointer-events-auto transform transition-all duration-300 ease-out"
                    style={{ animation: 'slideIn 0.3s ease-out' }}
                >
                    <div className={`rounded-2xl shadow-2xl border p-4 flex items-start gap-3 ${toast.type === 'success' ? 'bg-green-900 border-green-700 text-white' :
                        toast.type === 'error' ? 'bg-red-900 border-red-700 text-white' :
                            toast.type === 'booking' ? 'bg-blue-900 border-blue-700 text-white' :
                                toast.type === 'sms' ? 'bg-emerald-900 border-emerald-700 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)]' :
                                    'bg-gray-900 border-gray-700 text-white'
                        }`}>
                        {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />}
                        {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
                        {toast.type === 'booking' && <Bell className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5 animate-bounce" />}
                        {toast.type === 'sms' && <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5 animate-pulse" />}
                        {toast.type === 'info' && <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />}
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{toast.title}</p>
                            <p className="text-xs opacity-80 mt-0.5">{toast.message}</p>
                        </div>
                        <button
                            onClick={() => onRemove(toast.id)}
                            className="opacity-60 hover:opacity-100 flex-shrink-0"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

// Hook for managing toasts
export function useToasts() {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = (toast: Omit<Toast, 'id'>) => {
        const id = Date.now().toString();
        setToasts(prev => [...prev, { ...toast, id }]);
        // Auto-remove after 5s
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 5000);
    };

    const removeToast = (id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return { toasts, addToast, removeToast };
}

// SSE Notification Hook
export function useSSENotifications(onNotification: (toast: Omit<Toast, 'id'>) => void) {
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const es = new EventSource(`http://localhost:5000/api/live/stream?token=${token}`);

        es.onmessage = (e) => {
            try {
                const data = JSON.parse(e.data);

                if (data.type === 'chat_message') {
                    // Dispatch custom event for ChatDialog to listen to
                    window.dispatchEvent(new CustomEvent('chat-message', { detail: data }));

                    // Also show a toast notification
                    onNotification({
                        type: 'info',
                        title: 'New Message',
                        message: data.message.text
                    });
                } else if (data.type === 'sms_received') {
                    onNotification({
                        type: 'sms',
                        title: data.title || '📲 SMS Received',
                        message: data.message
                    });
                } else if (data.type === 'driver_alert') {
                    onNotification({
                        type: 'booking',
                        title: '🚨 Trip Request',
                        message: data.message
                    });
                } else if (data.message) {
                    onNotification({
                        type: data.type === 'booking' ? 'booking' : 'info',
                        title: data.type === 'booking' ? '🔔 New Booking' : '📍 Update',
                        message: data.message
                    });
                }
            } catch (err) {
                console.error('Error parsing SSE data:', err);
            }
        };

        es.onerror = (err) => {
            console.error('SSE connection error:', err);
            es.close();
        };

        return () => es.close();
    }, [onNotification]);
}
