import React, { useState } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, Loader2, Lock, ArrowRight, Wallet } from 'lucide-react';

interface PaymentGatewayProps {
    amount: number;
    onSuccess: (details: any) => void;
    onCancel: () => void;
    bookingDetails: any;
}

export function PaymentGateway({ amount, onSuccess, onCancel, bookingDetails }: PaymentGatewayProps) {
    const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
    const [formData, setFormData] = useState({
        cardNumber: '',
        expiry: '',
        cvc: '',
        name: ''
    });

    const handlePayment = () => {
        setStep('processing');
        // Simulate API delay
        setTimeout(() => {
            setStep('success');
            setTimeout(() => {
                onSuccess({
                    method: 'card',
                    transactionId: 'TXN_' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                    paidAt: new Date().toISOString()
                });
            }, 2000);
        }, 2500);
    };

    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];

        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }

        if (parts.length) {
            return parts.join(' ');
        } else {
            return value;
        }
    };

    if (step === 'processing') {
        return (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 text-center shadow-2xl animate-in zoom-in-95 duration-300">
                    <div className="relative w-24 h-24 mx-auto mb-8">
                        <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-25"></div>
                        <div className="relative bg-white rounded-full w-24 h-24 flex items-center justify-center shadow-lg border border-slate-100">
                            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">Securing Transaction</h2>
                    <p className="text-slate-500 font-medium">Encrypting payment data and verifying with your bank...</p>
                    <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        <Lock className="w-3 h-3" />
                        PCI-DSS COMPLIANT
                    </div>
                </div>
            </div>
        );
    }

    if (step === 'success') {
        return (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 text-center shadow-2xl animate-in fade-in-0 slide-in-from-bottom-5 duration-500">
                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                        <CheckCircle2 className="w-12 h-12 text-green-600 animate-in zoom-in duration-300" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-900 mb-2">Payment Successful!</h2>
                    <p className="text-slate-500 font-medium mb-8">₹{amount.toLocaleString()} has been securely transferred.</p>

                    <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-left border border-slate-100">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Receipt Detail</span>
                            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest bg-green-100 px-2 py-1 rounded">Confirmed</span>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-slate-500">Service</span>
                                <span className="text-sm font-bold text-slate-900">{bookingDetails.vehicleType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-slate-500">Amount</span>
                                <span className="text-sm font-black text-slate-900">₹{amount.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400 font-medium">Redirecting you to complete your booking...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-5 h-full">
                    {/* Left Sidebar - Order Summary */}
                    <div className="md:col-span-2 bg-slate-900 p-10 text-white relative">
                        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                            <Wallet className="w-64 h-64 -ml-20 -mt-20" />
                        </div>

                        <div className="relative z-10 h-full flex flex-col">
                            <div className="mb-10">
                                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/5">
                                    <CreditCard className="w-6 h-6 text-blue-400" />
                                </div>
                                <h2 className="text-2xl font-black tracking-tight mb-2">Checkout</h2>
                                <p className="text-slate-400 text-sm font-medium">Complete your prepaid booking securement.</p>
                            </div>

                            <div className="mt-auto space-y-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Order Summary</p>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-slate-400 font-medium">{bookingDetails.vehicleType}</span>
                                            <span className="font-bold">₹{amount.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-slate-400 font-medium">Booking Fee</span>
                                            <span className="text-green-400 font-bold">FREEDOM</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/10 text-center">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Total Amount</p>
                                    <p className="text-4xl font-black text-white tracking-tighter">₹{amount.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Section - Card Details */}
                    <div className="md:col-span-3 p-10">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-lg font-black text-slate-900">Payment Details</h3>
                            <div className="flex gap-2">
                                <div className="w-8 h-5 bg-slate-100 rounded border border-slate-200"></div>
                                <div className="w-8 h-5 bg-slate-100 rounded border border-slate-200"></div>
                                <div className="w-8 h-5 bg-slate-100 rounded border border-slate-200"></div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Cardholder Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                                    placeholder="JOHN DOE"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Card Number</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={formData.cardNumber}
                                        onChange={(e) => setFormData({ ...formData, cardNumber: formatCardNumber(e.target.value) })}
                                        maxLength={19}
                                        className="w-full pl-5 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                                        placeholder="0000 0000 0000 0000"
                                    />
                                    <CreditCard className="absolute right-4 top-3.5 w-5 h-5 text-slate-300" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Expiry Date</label>
                                    <input
                                        type="text"
                                        value={formData.expiry}
                                        onChange={(e) => setFormData({ ...formData, expiry: e.target.value })}
                                        maxLength={5}
                                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                                        placeholder="MM/YY"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">CVC / CVV</label>
                                    <input
                                        type="password"
                                        value={formData.cvc}
                                        onChange={(e) => setFormData({ ...formData, cvc: e.target.value })}
                                        maxLength={3}
                                        className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-mono"
                                        placeholder="***"
                                    />
                                </div>
                            </div>

                            <div className="pt-8">
                                <button
                                    onClick={handlePayment}
                                    disabled={!formData.cardNumber || !formData.name}
                                    className="w-full bg-blue-600 text-white font-black py-4 rounded-[1.25rem] hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl shadow-blue-200 disabled:bg-slate-300 disabled:shadow-none"
                                >
                                    Pay ₹{amount.toLocaleString()}
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={onCancel}
                                    className="w-full text-slate-400 font-black py-4 text-xs uppercase tracking-widest hover:text-slate-600 transition-colors mt-2"
                                >
                                    Cancel and Go Back
                                </button>
                            </div>

                            <div className="flex items-center justify-center gap-2 mt-4">
                                <ShieldCheck className="w-4 h-4 text-green-500" />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure 256-bit SSL encrypted payment</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
