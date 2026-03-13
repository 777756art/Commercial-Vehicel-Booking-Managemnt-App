import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Truck, Phone, MessageCircle } from 'lucide-react';
import { ChatDialog } from '../components/ChatDialog';

// We use dynamic import for leaflet to avoid SSR issues
const HYDERABAD = { lat: 17.385044, lng: 78.486671 };

export function TrackingPage() {
    const navigate = useNavigate();
    const { bookingId } = useParams();
    const mapRef = useRef<any>(null);
    const markerRef = useRef<any>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const [trackingData, setTrackingData] = useState({
        driverName: 'Mike Driver',
        vehicleType: 'Heavy Truck',
        eta: 12,
        status: 'en_route',
        driverLocation: HYDERABAD,
    });
    const [showChat, setShowChat] = useState(false);

    useEffect(() => {
        const initMap = async () => {
            if (!mapContainerRef.current || mapRef.current) return;
            const L = await import('leaflet');
            await import('leaflet/dist/leaflet.css');

            delete (L.Icon.Default.prototype as any)._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
            });

            const map = L.map(mapContainerRef.current).setView([HYDERABAD.lat, HYDERABAD.lng], 14);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

            const destIcon = L.divIcon({
                html: `<div style="background:#3B82F6;color:white;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3)">📍 Your Location</div>`,
                className: '', iconAnchor: [50, 20]
            });
            L.marker([HYDERABAD.lat + 0.015, HYDERABAD.lng + 0.01], { icon: destIcon }).addTo(map);

            const driverIcon = L.divIcon({
                html: `<div style="background:#10B981;color:white;padding:6px 10px;border-radius:20px;font-size:12px;font-weight:bold;box-shadow:0 2px 8px rgba(0,0,0,0.3)">🚚 Driver</div>`,
                className: '', iconAnchor: [30, 20]
            });
            const marker = L.marker([HYDERABAD.lat, HYDERABAD.lng], { icon: driverIcon }).addTo(map);
            markerRef.current = marker;

            const routePoints: [number, number][] = [
                [HYDERABAD.lat, HYDERABAD.lng],
                [HYDERABAD.lat + 0.015, HYDERABAD.lng + 0.01],
            ];
            L.polyline(routePoints, { color: '#3B82F6', weight: 4, dashArray: '8, 8' }).addTo(map);
            mapRef.current = map;
        };

        if (bookingId) initMap();

        const fetchTracking = async () => {
            try {
                const { liveAPI } = await import('../services/api');
                const res = await liveAPI.getTracking(bookingId || 'live');
                const data = res.data;

                setTrackingData(prev => ({
                    ...prev,
                    driverName: data.driverName,
                    vehicleType: data.vehicleType,
                    status: data.status,
                    eta: data.eta,
                    driverLocation: data.driverLocation
                }));

                if (markerRef.current && data.driverLocation) {
                    markerRef.current.setLatLng([data.driverLocation.lat, data.driverLocation.lng]);
                }
            } catch (err) {
                console.error('Tracking fetch failed');
            }
        };

        fetchTracking();
        const interval = setInterval(fetchTracking, 3000);

        return () => {
            clearInterval(interval);
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, [bookingId]);


    return (
        <div className="min-h-screen bg-gray-900 flex flex-col">
            {/* Header */}
            <header className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between z-10 relative">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="text-gray-300 hover:text-white">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-white font-bold text-lg">Live Tracking</h1>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                            <span className="text-green-400 text-xs font-medium">Driver En Route</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowChat(true)}
                        className="relative bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                    >
                        <MessageCircle className="w-4 h-4" />
                        Chat
                    </button>
                </div>
            </header>

            <div className="flex flex-1 relative overflow-hidden">
                {/* Map */}
                <div
                    ref={mapContainerRef}
                    style={{ height: 'calc(100vh - 64px)' }}
                    className="flex-1"
                />

                {/* Info Panel */}
                <div className="absolute bottom-0 left-0 right-0 z-20">
                    <div className="mx-4 mb-4 bg-gray-900 bg-opacity-95 backdrop-blur-sm rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
                        {/* ETA Banner */}
                        <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 flex items-center justify-between">
                            <div>
                                <p className="text-green-100 text-sm">Estimated Arrival</p>
                                <p className="text-white text-3xl font-bold">{trackingData.eta} min</p>
                            </div>
                            <div className="text-right">
                                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <Truck className="w-8 h-8 text-white" />
                                </div>
                            </div>
                        </div>

                        {/* Driver Info */}
                        <div className="px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center text-white text-lg font-bold">
                                    M
                                </div>
                                <div>
                                    <p className="text-white font-bold">{trackingData.driverName}</p>
                                    <p className="text-gray-400 text-sm">{trackingData.vehicleType}</p>
                                    <div className="flex items-center gap-1 mt-1">
                                        {'★★★★★'.split('').map((star, i) => (
                                            <span key={i} className="text-yellow-400 text-xs">{star}</span>
                                        ))}
                                        <span className="text-gray-400 text-xs ml-1">4.8</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button className="w-11 h-11 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center">
                                    <Phone className="w-5 h-5 text-white" />
                                </button>
                                <button
                                    onClick={() => setShowChat(true)}
                                    className="w-11 h-11 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center"
                                >
                                    <MessageCircle className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Location Info */}
                        <div className="px-6 pb-4 flex items-center gap-3 text-gray-400 text-sm border-t border-gray-700 pt-3">
                            <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                            <span>Tracking live location · Updated every 2s</span>
                            <Clock className="w-4 h-4 ml-auto text-gray-500" />
                        </div>
                    </div>
                </div>

                <ChatDialog
                    bookingId={bookingId || 'live-demo'}
                    recipientName={trackingData.driverName}
                    isOpen={showChat}
                    onClose={() => setShowChat(false)}
                />
            </div>
        </div>
    );
}
