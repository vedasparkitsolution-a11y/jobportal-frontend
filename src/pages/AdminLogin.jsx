import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiShield,
    FiMail,
    FiLock,
    FiEye,
    FiEyeOff,
    FiLogIn,
    FiAlertCircle,
    FiArrowLeft
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import SEOHead from '../components/SEOHead';
import { useToast } from '../components/Toast';

export default function AdminLogin() {
    const { currentUser, userRole, login, logout } = useAuth();
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (currentUser && userRole === 'admin') {
            navigate('/admin', { replace: true });
        }
    }, [currentUser, userRole, navigate]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (!email.trim() || !password) {
            setError('Please enter your administrator email and password.');
            return;
        }

        setLoading(true);
        try {
            const result = await login(email.trim(), password);
            const role = result?.user?.role;

            if (role !== 'admin') {
                await logout();
                setError('Access denied: This account does not have administrator privileges.');
                setLoading(false);
                return;
            }

            addToast('Signed in to Admin Portal successfully.', 'success');
            navigate('/admin', { replace: true });
        } catch (err) {
            setError(err.message || 'Invalid administrator email or password.');
        } finally {
            setLoading(false);
        }
    }

    const isNonAdminLoggedIn = Boolean(currentUser && userRole && userRole !== 'admin');

    return (
        <div
            className="auth-page"
            style={{
                padding: '44px 20px',
                minHeight: 'calc(100vh - 72px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f8fafc'
            }}
        >
            <SEOHead
                title="Admin Portal Login"
                description="Authorized administrator sign-in for the Vedaspark.pro management portal."
                noindex={true}
            />

            <div
                className="auth-card"
                style={{
                    maxWidth: '460px',
                    width: '100%',
                    padding: 0,
                    overflow: 'hidden',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.08)'
                }}
            >
                {/* Employer-Themed Square Portal Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '20px 28px',
                        borderBottom: '1px solid #f1f5f9',
                        background: '#ffffff'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Link
                            to="/"
                            aria-label="Back to Home"
                            style={{
                                color: '#64748b',
                                display: 'inline-flex',
                                alignItems: 'center',
                                fontSize: '1.15rem'
                            }}
                        >
                            <FiArrowLeft />
                        </Link>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                            <span style={{ color: '#7c3aed' }}>Admin</span> Portal
                        </h3>
                    </div>
                    <div
                        style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            background: '#f5f3ff',
                            color: '#7c3aed',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <FiShield size={17} />
                    </div>
                </div>

                <div style={{ padding: '28px' }}>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', margin: '0 0 4px' }}>
                        Admin Login
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '22px' }}>
                        Sign in to access your Admin Dashboard
                    </p>

                    {isNonAdminLoggedIn && (
                        <div
                            style={{
                                padding: '12px 14px',
                                borderRadius: '8px',
                                background: '#f5f3ff',
                                border: '1px solid #ddd6fe',
                                color: '#5b21b6',
                                fontSize: '0.84rem',
                                marginBottom: '18px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px'
                            }}
                        >
                            <span>
                                You are currently signed in as a <strong>{userRole}</strong> account. Signing in
                                below will switch your session to Admin.
                            </span>
                            <button
                                type="button"
                                onClick={logout}
                                style={{
                                    alignSelf: 'flex-start',
                                    background: '#ffffff',
                                    border: '1px solid #c4b5fd',
                                    color: '#6d28d9',
                                    padding: '5px 12px',
                                    borderRadius: '6px',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                Sign Out Current Session
                            </button>
                        </div>
                    )}

                    {error && (
                        <div
                            style={{
                                padding: '12px 14px',
                                borderRadius: '8px',
                                background: '#fef2f2',
                                border: '1px solid #fecaca',
                                color: '#dc2626',
                                fontSize: '0.88rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                marginBottom: '18px'
                            }}
                        >
                            <FiAlertCircle style={{ flexShrink: 0 }} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '14px' }}>
                            <label
                                htmlFor="admin-email"
                                style={{
                                    display: 'block',
                                    fontSize: '0.84rem',
                                    fontWeight: 700,
                                    color: '#334155',
                                    marginBottom: '6px'
                                }}
                            >
                                Email Address *
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter administrator email"
                                    autoComplete="username"
                                    required
                                    autoFocus
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px 12px 40px',
                                        borderRadius: '8px',
                                        border: '1.5px solid #cbd5e1',
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        outline: 'none',
                                        background: '#ffffff',
                                        color: '#0f172a'
                                    }}
                                />
                                <FiMail
                                    style={{
                                        position: 'absolute',
                                        left: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#94a3b8',
                                        fontSize: '1.05rem'
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label
                                htmlFor="admin-password"
                                style={{
                                    display: 'block',
                                    fontSize: '0.84rem',
                                    fontWeight: 700,
                                    color: '#334155',
                                    marginBottom: '6px'
                                }}
                            >
                                Password *
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    id="admin-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '12px 44px 12px 40px',
                                        borderRadius: '8px',
                                        border: '1.5px solid #cbd5e1',
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        outline: 'none',
                                        background: '#ffffff',
                                        color: '#0f172a'
                                    }}
                                />
                                <FiLock
                                    style={{
                                        position: 'absolute',
                                        left: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#94a3b8',
                                        fontSize: '1.05rem'
                                    }}
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    style={{
                                        position: 'absolute',
                                        right: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        color: '#94a3b8',
                                        display: 'flex',
                                        alignItems: 'center'
                                    }}
                                >
                                    {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: '100%',
                                padding: '14px',
                                borderRadius: '8px',
                                background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '1rem',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                boxShadow: '0 8px 16px rgba(124, 58, 237, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            <FiLogIn size={18} />
                            {loading ? 'Logging in...' : 'Login to Admin Dashboard'}
                        </button>
                    </form>

                    {/* Navigation Links */}
                    <div
                        style={{
                            marginTop: '20px',
                            paddingTop: '16px',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '10px',
                            fontSize: '0.86rem'
                        }}
                    >
                        <Link
                            to="/"
                            style={{
                                color: '#64748b',
                                fontWeight: 600,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <FiArrowLeft size={14} /> Back to Home
                        </Link>
                        <Link to="/login" style={{ color: '#7c3aed', fontWeight: 800 }}>
                            Candidate / Employer Login &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
