import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AuthContext } from './context/AuthContext';
import { authAPI } from './services/api';
import { Login } from './pages/Login';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { DriverDashboard } from './pages/DriverDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { BookingPage } from './pages/BookingPage';
import { ProfilePage } from './pages/ProfilePage';
import { PaymentHistory } from './pages/PaymentHistory';
import { BookingHistory } from './pages/BookingHistory';
import { MLAnalyticsPage } from './pages/MLAnalyticsPage';
import { TrackingPage } from './pages/TrackingPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PriceEstimator } from './pages/PriceEstimator';
import { ToastContainer, useToasts, useSSENotifications } from './components/ToastNotifications';

export type UserRole = 'admin' | 'driver' | 'customer' | null;

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar?: string;
}

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast, removeToast } = useToasts();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const verifyResponse = await authAPI.verify();
          if (verifyResponse.data.valid) {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
              setUser(JSON.parse(storedUser));
            }
          }
        } catch (err) {
          console.error('Auth verification failed:', err);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  useSSENotifications(addToast);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Customer Routes */}
          <Route
            path="/customer/*"
            element={user?.role === 'customer' ? <CustomerDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/customer/booking"
            element={user?.role === 'customer' ? <BookingPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/customer/profile"
            element={user?.role === 'customer' ? <ProfilePage /> : <Navigate to="/login" />}
          />
          <Route
            path="/customer/payment-history"
            element={user?.role === 'customer' ? <PaymentHistory /> : <Navigate to="/login" />}
          />
          <Route
            path="/customer/booking-history"
            element={user?.role === 'customer' ? <BookingHistory /> : <Navigate to="/login" />}
          />

          {/* Driver Routes */}
          <Route
            path="/driver/*"
            element={user?.role === 'driver' ? <DriverDashboard /> : <Navigate to="/login" />}
          />
          <Route
            path="/driver/profile"
            element={user?.role === 'driver' ? <ProfilePage /> : <Navigate to="/login" />}
          />
          <Route
            path="/driver/payment-history"
            element={user?.role === 'driver' ? <PaymentHistory /> : <Navigate to="/login" />}
          />
          <Route
            path="/driver/booking-history"
            element={user?.role === 'driver' ? <BookingHistory /> : <Navigate to="/login" />}
          />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />}
          />

          {/* ML Analytics Route */}
          <Route
            path="/analytics"
            element={user ? <MLAnalyticsPage /> : <Navigate to="/login" />}
          />

          {/* Live Tracking Route */}
          <Route
            path="/tracking/:bookingId?"
            element={user ? <TrackingPage /> : <Navigate to="/login" />}
          />

          {/* Live Analytics Route (Admin) */}
          <Route
            path="/live-analytics"
            element={user?.role === 'admin' ? <AnalyticsPage /> : <Navigate to="/login" />}
          />

          {/* Price Estimator Route */}
          <Route
            path="/price-estimator"
            element={user ? <PriceEstimator /> : <Navigate to="/login" />}
          />

          {/* Default redirect */}
          <Route
            path="/"
            element={
              user ? (
                <Navigate to={`/${user.role}`} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}
