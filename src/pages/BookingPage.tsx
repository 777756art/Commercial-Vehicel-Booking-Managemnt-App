import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, pricingAPI } from '../services/api';
import { Truck, ArrowLeft, Calendar, MapPin, Clock, DollarSign, Calculator, ShieldCheck } from 'lucide-react';
import { PricingBreakdown } from '../components/PricingBreakdown';
import { PaymentGateway } from '../components/PaymentGateway';
import { useEffect } from 'react';

export function BookingPage() {
  const navigate = useNavigate();
  useAuth();
  const [bookingType, setBookingType] = useState('immediate');
  const [formData, setFormData] = useState({
    vehicleType: '10-ton',
    pickupLocation: '',
    dropoffLocation: '',
    pickupDate: '',
    pickupTime: '',
    returnDate: '',
    returnTime: '',
    specialRequirements: [] as string[],
  });
  const [estimate, setEstimate] = useState<any>(null);
  const [calculating, setCalculating] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const debouncedCalculate = setTimeout(async () => {
      if (formData.vehicleType && formData.pickupLocation && formData.dropoffLocation) {
        setCalculating(true);
        try {
          const res = await pricingAPI.getEstimate(formData);
          setEstimate(res.data);
        } catch (err) {
          console.error('Estimate failed');
        } finally {
          setCalculating(false);
        }
      }
    }, 800);

    return () => clearTimeout(debouncedCalculate);
  }, [formData]);

  const vehicles = [
    { id: '10-ton', name: '10-Ton Truck', price: '$150', capacity: '10 tons' },
    { id: '5-ton', name: '5-Ton Truck', price: '$90', capacity: '5 tons' },
    { id: 'pickup', name: 'Pickup Truck', price: '$50', capacity: '2 tons' },
    { id: 'mini-truck', name: 'Mini Truck', price: '$70', capacity: '1 ton' },
    { id: 'refrigerated', name: 'Refrigerated', price: '$200', capacity: '5 tons' },
  ];

  const selectedVehicle = vehicles.find(v => v.id === formData.vehicleType);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRequirementToggle = (req: string) => {
    setFormData(prev => ({
      ...prev,
      specialRequirements: prev.specialRequirements.includes(req)
        ? prev.specialRequirements.filter(r => r !== req)
        : [...prev.specialRequirements, req]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estimate) {
      alert('Please get a price estimate first');
      return;
    }

    if (bookingType === 'prepaid') {
      setShowPayment(true);
    } else {
      finalizeBooking();
    }
  };

  const finalizeBooking = async (paymentDetails?: any) => {
    try {
      setIsSubmitting(true);
      const response = await bookingAPI.create({
        ...formData,
        bookingType,
        estimatedPrice: estimate.breakdown.total,
        paymentMethod: bookingType === 'prepaid' ? 'prepaid' : 'cash',
        isPaid: !!paymentDetails
      });

      // If prepaid, create a payment record
      if (paymentDetails) {
        const bookingId = response.data.id || response.data._id;
        try {
          const { paymentAPI } = await import('../services/api');
          await paymentAPI.create({
            bookingId,
            amount: estimate.breakdown.total,
            type: 'booking_payment',
            paymentMethod: 'card'
          });
        } catch (payErr) {
          console.error('Payment record creation failed:', payErr);
        }
      }

      // Navigate to dashboard — booking is now visible with "Searching Driver..." status
      navigate('/customer', { state: { bookingCreated: true } });
    } catch (err: any) {
      console.error('Booking error:', err);
      // Still navigate — booking may have been created
      navigate('/customer', { state: { bookingCreated: true } });
    } finally {
      setIsSubmitting(false);
      setShowPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/customer')}
              className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">Book Local Logistics</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Local Area Service</p>
            </div>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setBookingType('immediate')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${bookingType === 'immediate' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Immediate
            </button>
            <button
              onClick={() => setBookingType('prepaid')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${bookingType === 'prepaid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Prepaid
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Form Fields */}
          <div className="lg:col-span-2 space-y-6">

            {/* Step 1: Route Information */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                  <MapPin className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Where are we going?</h2>
              </div>

              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500 ring-4 ring-blue-50" />
                  <div className="absolute left-[19px] top-[calc(50%+12px)] w-0.5 h-8 bg-slate-100" />
                  <input
                    type="text"
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={handleChange}
                    placeholder="Pickup Area (e.g. Downtown North)"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                    required
                  />
                </div>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                  <input
                    type="text"
                    name="dropoffLocation"
                    value={formData.dropoffLocation}
                    onChange={handleChange}
                    placeholder="Dropoff Area (e.g. Industrial Park)"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Schedule */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Schedule</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Pickup Date</label>
                  <input
                    type="date"
                    name="pickupDate"
                    value={formData.pickupDate}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Pickup Time</label>
                  <input
                    type="time"
                    name="pickupTime"
                    value={formData.pickupTime}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-slate-50 border-transparent rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Vehicle Selection */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-orange-50 rounded-xl text-orange-600">
                  <Truck className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Select Vehicle</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {vehicles.map(vehicle => (
                  <button
                    key={vehicle.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, vehicleType: vehicle.id })}
                    className={`p-4 rounded-2xl text-left transition-all border-2 relative overflow-hidden group ${formData.vehicleType === vehicle.id
                      ? 'border-blue-600 bg-blue-50/30'
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-slate-100/50'
                      }`}
                  >
                    {formData.vehicleType === vehicle.id && (
                      <div className="absolute -top-6 -right-6 w-12 h-12 bg-blue-600 rotate-45 flex items-end justify-center pb-1">
                        <ShieldCheck className="w-3 h-3 text-white -rotate-45" />
                      </div>
                    )}
                    <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{vehicle.name}</h3>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase bg-slate-200/50 px-2 py-0.5 rounded-md">{vehicle.capacity}</span>
                      <span className="text-blue-600 font-bold text-sm">{vehicle.price}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 4: Add-ons */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
              <h3 className="text-sm font-bold text-slate-900 mb-4">Special Requirements</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'fragile', label: 'Fragile Box', icon: '📦' },
                  { id: 'refrigeration', label: 'Cold Storage', icon: '❄️' },
                  { id: 'crane', label: 'Crane Lift', icon: '🏗️' },
                  { id: 'insurance', label: 'Insurance', icon: '🛡️' },
                ].map(req => (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => handleRequirementToggle(req.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 flex items-center gap-2 ${formData.specialRequirements.includes(req.id)
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                      : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                      }`}
                  >
                    <span>{req.icon}</span>
                    {req.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Summary */}
          <div className="space-y-6">
            <div className="sticky top-24 space-y-6">
              {estimate ? (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <PricingBreakdown estimate={estimate} />

                  <div className="mt-6 space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input type="checkbox" required className="w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500/20 transition-all cursor-pointer" />
                      <span className="text-xs text-slate-500 group-hover:text-slate-700 transition-colors">I accept the service terms and local logistics guidelines.</span>
                    </label>

                    <button
                      type="submit"
                      disabled={isSubmitting || calculating}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-2xl font-black text-lg shadow-lg shadow-blue-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                    >
                      {isSubmitting ? (
                        <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          {bookingType === 'immediate' ? 'Book Now' : 'Pay & Schedule'}
                          <ArrowLeft className="w-5 h-5 rotate-180" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/customer')}
                      className="w-full py-3 bg-white text-slate-500 hover:text-slate-800 rounded-2xl font-bold text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                    <Calculator className="w-8 h-8 text-slate-300" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">Enter Details</p>
                    <p className="text-xs text-slate-400 max-w-[180px] mx-auto leading-relaxed">Fill in the route and schedule to see your smart price estimate.</p>
                  </div>
                </div>
              )}

              {calculating && !estimate && (
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center text-center gap-4">
                  <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                  <p className="text-sm font-bold text-slate-600">Syncing with Neural Pricing Engine...</p>
                </div>
              )}
            </div>
          </div>
        </form>

        {showPayment && (
          <PaymentGateway
            amount={estimate?.breakdown?.total || estimate?.estimatedPrice || 0}
            bookingDetails={formData}
            onSuccess={finalizeBooking}
            onCancel={() => setShowPayment(false)}
          />
        )}
      </main>
    </div>
  );
}
