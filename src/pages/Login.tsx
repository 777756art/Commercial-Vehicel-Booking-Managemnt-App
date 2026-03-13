import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Truck, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'customer@example.com', color: '#3b82f6' },
  { label: 'Driver', email: 'driver@example.com', color: '#10b981' },
  { label: 'Admin', email: 'admin@example.com', color: '#8b5cf6' },
];

const DEMO_PASSWORD = 'password123';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login(email, password);
      const { user, token } = response.data;
      localStorage.setItem('token', token);
      login(user);
      navigate(`/${user.role}`);
    } catch (err: any) {
      // Fallback mock login for demo
      const demo = DEMO_ACCOUNTS.find((d) => d.email === email);
      if (demo && password === DEMO_PASSWORD) {
        const mockUser = {
          id: String(DEMO_ACCOUNTS.indexOf(demo) + 1),
          name: demo.label === 'Customer' ? 'John Customer' : demo.label === 'Driver' ? 'Mike Driver' : 'Admin User',
          email: demo.email,
          phone: '+1234567890',
          role: demo.label.toLowerCase() as 'customer' | 'driver' | 'admin',
        };
        login(mockUser);
        navigate(`/${mockUser.role}`);
        return;
      }
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background blobs */}
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logoWrap}>
          <div style={styles.logoIcon}>
            <Truck size={28} color="#fff" />
          </div>
          <h1 style={styles.brand}>VehicleHub</h1>
          <p style={styles.tagline}>Commercial Vehicle Booking Platform</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <h2 style={styles.title}>Welcome back</h2>
          <p style={styles.subtitle}>Sign in to continue</p>

          {/* Error */}
          {error && (
            <div style={styles.errorBox}>
              {error}
            </div>
          )}

          {/* Email */}
          <div style={styles.field}>
            <label style={styles.label}>Email address</label>
            <div style={styles.inputWrap}>
              <Mail size={17} color="#94a3b8" style={styles.inputIcon} />
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="you@example.com"
                style={styles.input}
                required
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrap}>
              <Lock size={17} color="#94a3b8" style={styles.inputIcon} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="••••••••"
                style={{ ...styles.input, paddingRight: '44px' }}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={17} color="#94a3b8" /> : <Eye size={17} color="#94a3b8" />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? (
              <Loader2 size={18} color="#fff" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Demo accounts */}
        <div style={styles.demoSection}>
          <p style={styles.demoLabel}>Try a demo account</p>
          <div style={styles.demoBtns}>
            {DEMO_ACCOUNTS.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => fillDemo(d.email)}
                style={{ ...styles.demoBtn, borderColor: d.color, color: d.color }}
              >
                {d.label}
              </button>
            ))}
          </div>
          <p style={styles.demoHint}>Password: <code style={styles.code}>{DEMO_PASSWORD}</code></p>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        input::placeholder { color: #cbd5e1; }
        input:focus { outline: none; border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
        button:active { transform: scale(0.98); }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  blob1: {
    position: 'absolute',
    top: '-120px',
    right: '-120px',
    width: '500px',
    height: '500px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'absolute',
    bottom: '-150px',
    left: '-100px',
    width: '600px',
    height: '600px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px',
    padding: '40px 36px',
    boxShadow: '0 32px 64px rgba(0,0,0,0.4)',
    position: 'relative',
    zIndex: 1,
  },
  logoWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '32px',
  },
  logoIcon: {
    width: '60px',
    height: '60px',
    borderRadius: '18px',
    background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '14px',
    boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
  },
  brand: {
    fontSize: '26px',
    fontWeight: '800',
    color: '#fff',
    margin: '0 0 4px',
    letterSpacing: '-0.5px',
  },
  tagline: {
    fontSize: '13px',
    color: '#94a3b8',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  title: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#fff',
    margin: '0 0 2px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#64748b',
    margin: '0 0 4px',
  },
  errorBox: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: '10px',
    padding: '10px 14px',
    fontSize: '13px',
    color: '#fca5a5',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#cbd5e1',
  },
  inputWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '13px',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    paddingLeft: '40px',
    paddingRight: '14px',
    paddingTop: '11px',
    paddingBottom: '11px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    fontSize: '14px',
    color: '#f1f5f9',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  },
  eyeBtn: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  submitBtn: {
    marginTop: '8px',
    width: '100%',
    padding: '13px',
    background: 'linear-gradient(135deg, #6366f1, #3b82f6)',
    color: '#fff',
    fontWeight: '700',
    fontSize: '15px',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
    transition: 'opacity 0.2s, transform 0.15s',
  },
  demoSection: {
    marginTop: '28px',
    paddingTop: '24px',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  demoLabel: {
    fontSize: '12px',
    color: '#475569',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    margin: 0,
  },
  demoBtns: {
    display: 'flex',
    gap: '8px',
  },
  demoBtn: {
    padding: '7px 18px',
    borderRadius: '999px',
    background: 'transparent',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s, transform 0.15s',
  },
  demoHint: {
    fontSize: '12px',
    color: '#475569',
    margin: 0,
  },
  code: {
    background: 'rgba(255,255,255,0.06)',
    padding: '2px 6px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    color: '#94a3b8',
  },
};
