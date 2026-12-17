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
    FiArrowLeft,
    FiKey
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

    function fillDemoCredentials(demoEmail, demoPassword) {
        setEmail(demoEmail);
        setPassword(demoPassword);
        setError('');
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
                background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #fefce8 100%)'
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
                    maxWidth: '480px',
                    width: '100%',
                    padding: 0,
                    overflow: 'hidden',
                    borderRadius: '24px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.1)'
                }}
            >
                {/* Admin Header Banner */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                        color: '#ffffff',
                        padding: '28px 32px',
                        borderBottom: '3px solid #f59e0b'
                    }}
                >
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: 'rgba(245, 158, 11, 0.16)',
                            color: '#fbbf24',
                            border: '1px solid rgba(251, 191, 36, 0.3)',
                            padding: '5px 12px',
                            borderRadius: '999px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            marginBottom: '12px'
                        }}
                    >
                        <FiShield size={14} /> Restricted Access &bull; Admin Portal
                    </div>
                    <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', color: '#ffffff' }}>
                        Administrator Sign In
                    </h1>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 }}>
                        Manage companies, job approvals, users, premium plans, and platform reports.
                    </p>
                </div>

                <div style={{ padding: '28px 32px' }}>
                    {isNonAdminLoggedIn && (
                        <div
                            style={{
                                padding: '12px 14px',
                                borderRadius: '12px',
                                background: '#fffbeb',
                                border: '1px solid #fde68a',
                                color: '#92400e',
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
                                    border: '1px solid #f59e0b',
                                    color: '#b45309',
                                    padding: '5px 12px',
                                    borderRadius: '8px',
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
                                borderRadius: '12px',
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
                        <div style={{ marginBottom: '16px' }}>
                            <label
                                htmlFor="admin-email"
                                style={{
                                    display: 'block',
                                    fontSize: '0.85rem',
                                    fontWeight: 700,
                                    color: '#334155',
                                    marginBottom: '6px'
                                }}
                            >
                                Administrator Email *
                            </label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@jobportal.com"
                                    required
                                    autoFocus
                                    style={{
                                        width: '100%',
                                        padding: '12px 14px 12px 40px',
                                        borderRadius: '12px',
                                        border: '1.5px solid #cbd5e1',
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        outline: 'none',
                                        background: '#f8fafc'
                                    }}
                                />
                                <FiMail
                                    style={{
                                        position: 'absolute',
                                        left: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#64748b',
                                        fontSize: '1.05rem'
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '22px' }}>
                            <label
                                htmlFor="admin-password"
                                style={{
                                    display: 'block',
                                    fontSize: '0.85rem',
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
                                    required
                                    style={{
                                        width: '100%',
                                        padding: '12px 44px 12px 40px',
                                        borderRadius: '12px',
                                        border: '1.5px solid #cbd5e1',
                                        fontSize: '0.95rem',
                                        fontWeight: 600,
                                        outline: 'none',
                                        background: '#f8fafc'
                                    }}
                                />
                                <FiLock
                                    style={{
                                        position: 'absolute',
                                        left: '14px',
                                        top: '50%',
                                        transform: 'translateY(-50%)',
                                        color: '#64748b',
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
                                        color: '#64748b',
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
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #0f172a, #334155)',
                                color: '#ffffff',
                                fontWeight: 700,
                                fontSize: '1rem',
                                border: 'none',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                boxShadow: '0 10px 20px rgba(15, 23, 42, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px'
                            }}
                        >
                            <FiLogIn size={18} />
                            {loading ? 'Signing in...' : 'Sign In to Admin Portal'}
                        </button>
                    </form>

                    {/* Demo Admin Helper */}
                    <div
                        style={{
                            marginTop: '22px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            background: '#f8fafc',
                            border: '1px dashed #cbd5e1'
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '10px',
                                marginBottom: '8px'
                            }}
                        >
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    color: '#334155'
                                }}
                            >
                                <FiKey size={13} color="#d97706" /> Demo Admin Credentials
                            </span>
                            <button
                                type="button"
                                onClick={() => fillDemoCredentials('admin@jobportal.com', 'admin123')}
                                style={{
                                    background: '#fef3c7',
                                    color: '#b45309',
                                    border: '1px solid #fcd34d',
                                    borderRadius: '8px',
                                    padding: '4px 10px',
                                    fontSize: '0.76rem',
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                }}
                            >
                                Auto-Fill
                            </button>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#475569', lineHeight: 1.6 }}>
                            <div>
                                Email: <code>admin@jobportal.com</code> &bull; Password: <code>admin123</code>
                            </div>
                            <div>
                                Alt: <code>admin@test.com</code> &bull; Password: <code>password</code>
                            </div>
                        </div>
                    </div>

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
                            fontSize: '0.85rem'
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
                        <Link to="/login" style={{ color: '#0ea5e9', fontWeight: 700 }}>
                            Candidate / Employer Login &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
