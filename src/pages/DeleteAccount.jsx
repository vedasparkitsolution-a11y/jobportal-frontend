import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FiTrash2,
    FiAlertTriangle,
    FiCheckCircle,
    FiShield,
    FiMail,
    FiPhone,
    FiLock
} from 'react-icons/fi';
import PolicyLayout from '../components/PolicyLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL } from '../config/api';

export default function DeleteAccount() {
    const { currentUser, userData, token, logout } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [reason, setReason] = useState('');
    const [confirmText, setConfirmText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [deleted, setDeleted] = useState(false);

    useEffect(() => {
        const prefill = userData?.email || currentUser?.email || '';
        if (prefill && !email) {
            setEmail(prefill);
        }
    }, [userData, currentUser, email]);

    async function handleDeleteAccount(e) {
        e.preventDefault();
        setError('');

        if (!email.trim()) {
            setError('Please enter your registered email address.');
            return;
        }
        if (!password) {
            setError('Please enter your account password to verify your identity.');
            return;
        }
        if (confirmText.trim().toUpperCase() !== 'DELETE') {
            setError('Please type DELETE in the confirmation box to proceed.');
            return;
        }

        setLoading(true);
        try {
            const activeToken = token || localStorage.getItem('token');
            const headers = { 'Content-Type': 'application/json' };
            if (activeToken) {
                headers['Authorization'] = `Bearer ${activeToken}`;
            }

            const res = await fetch(`${API_BASE_URL}/api/auth/delete-account`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                    reason: reason.trim()
                })
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || 'Unable to delete account. Please verify your email and password.');
            }

            if (currentUser) {
                await logout().catch(() => {});
            }
            setDeleted(true);
            setPassword('');
            setConfirmText('');
        } catch (err) {
            setError(err.message || 'Failed to delete account. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <PolicyLayout
            title="Delete Account"
            subtitle="Permanently delete your Vedaspark.pro account and associated personal data in accordance with DPDP Act 2023 & Google Play Data Safety guidelines."
            lastUpdated="December 24, 2026"
        >
            <div className="policy-content" style={{ fontSize: '0.96rem', color: '#334155' }}>
                {deleted ? (
                    <div style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        borderRadius: '14px',
                        padding: '28px 22px',
                        textAlign: 'center'
                    }}>
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            background: '#dcfce7',
                            color: '#16a34a',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: '14px'
                        }}>
                            <FiCheckCircle size={28} />
                        </div>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#14532d', margin: '0 0 10px' }}>
                            Account Permanently Deleted
                        </h2>
                        <p style={{ color: '#166534', margin: '0 0 20px', lineHeight: 1.6 }}>
                            Your Vedaspark.pro account and associated personal profile, resume, and application records have been permanently removed from our active systems.
                        </p>
                        <Link
                            to="/"
                            style={{
                                display: 'inline-block',
                                background: '#16a34a',
                                color: '#ffffff',
                                padding: '10px 22px',
                                borderRadius: '10px',
                                fontWeight: 700,
                                textDecoration: 'none'
                            }}
                        >
                            Return to Home
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Warning Banner */}
                        <div style={{
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            borderRadius: '12px',
                            padding: '18px 18px',
                            marginBottom: '26px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '12px'
                        }}>
                            <FiAlertTriangle size={22} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
                            <div>
                                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#991b1b', margin: '0 0 6px' }}>
                                    Permanent &amp; Irreversible Action
                                </h2>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#7f1d1d', lineHeight: 1.55 }}>
                                    Deleting your account permanently removes your profile, uploaded resume, job applications, saved jobs, and active subscription access. This action cannot be undone.
                                </p>
                            </div>
                        </div>

                        {/* What gets deleted vs retained */}
                        <section style={{ marginBottom: '28px' }}>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                                1. Data Deleted Upon Confirmation
                            </h2>
                            <ul style={{ paddingLeft: '20px', margin: '0 0 18px' }}>
                                <li style={{ marginBottom: '6px' }}>Candidate profile, contact details, skills, and uploaded resumes/CVs.</li>
                                <li style={{ marginBottom: '6px' }}>Job applications, saved jobs, and notification preferences.</li>
                                <li style={{ marginBottom: '6px' }}>Employer company profile and active job listings (for employer accounts).</li>
                                <li>Login credentials and active session tokens.</li>
                            </ul>

                            <div style={{
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '10px',
                                padding: '14px 16px',
                                fontSize: '0.88rem',
                                color: '#475569',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '10px'
                            }}>
                                <FiShield size={18} color="#4f46e5" style={{ flexShrink: 0, marginTop: '2px' }} />
                                <div>
                                    <strong>Legal Retention Notice:</strong> Minimal billing/GST invoice records (if you completed paid transactions) may be retained as required under Indian tax and financial regulations, without keeping your active profile or resume.
                                </div>
                            </div>
                        </section>

                        {/* Interactive Deletion Form */}
                        <section style={{ marginBottom: '28px' }}>
                            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                                2. Request Immediate Account Deletion
                            </h2>

                            <form onSubmit={handleDeleteAccount} style={{
                                background: '#ffffff',
                                border: '1px solid #e2e8f0',
                                borderRadius: '14px',
                                padding: '22px 20px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '16px'
                            }}>
                                {error && (
                                    <div style={{
                                        background: '#fef2f2',
                                        border: '1px solid #fecaca',
                                        color: '#b91c1c',
                                        padding: '12px 14px',
                                        borderRadius: '8px',
                                        fontSize: '0.88rem',
                                        fontWeight: 500
                                    }}>
                                        {error}
                                    </div>
                                )}

                                <div>
                                    <label htmlFor="delete-email" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', color: '#0f172a', marginBottom: '6px' }}>
                                        Registered Email Address <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                        id="delete-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your registered email"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '11px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            fontSize: '0.94rem',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="delete-password" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', color: '#0f172a', marginBottom: '6px' }}>
                                        Account Password <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <PasswordInput
                                        id="delete-password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your current password"
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="delete-reason" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', color: '#0f172a', marginBottom: '6px' }}>
                                        Reason for Leaving (Optional)
                                    </label>
                                    <select
                                        id="delete-reason"
                                        value={reason}
                                        onChange={(e) => setReason(e.target.value)}
                                        style={{
                                            width: '100%',
                                            padding: '11px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            fontSize: '0.94rem',
                                            background: '#ffffff',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        <option value="">Select a reason (optional)</option>
                                        <option value="Found a job">I already found a job</option>
                                        <option value="Privacy concerns">Privacy or data preferences</option>
                                        <option value="Duplicate account">Created a duplicate account</option>
                                        <option value="Not using platform">No longer using the platform</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="delete-confirm" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', color: '#0f172a', marginBottom: '6px' }}>
                                        Type <strong>DELETE</strong> to confirm <span style={{ color: '#dc2626' }}>*</span>
                                    </label>
                                    <input
                                        id="delete-confirm"
                                        type="text"
                                        value={confirmText}
                                        onChange={(e) => setConfirmText(e.target.value)}
                                        placeholder="Type DELETE"
                                        required
                                        style={{
                                            width: '100%',
                                            padding: '11px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid #cbd5e1',
                                            fontSize: '0.94rem',
                                            boxSizing: 'border-box'
                                        }}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        background: '#dc2626',
                                        color: '#ffffff',
                                        border: 'none',
                                        padding: '12px 20px',
                                        borderRadius: '10px',
                                        fontSize: '0.95rem',
                                        fontWeight: 700,
                                        cursor: loading ? 'not-allowed' : 'pointer',
                                        opacity: loading ? 0.7 : 1,
                                        width: '100%'
                                    }}
                                >
                                    <FiTrash2 size={16} />
                                    <span>{loading ? 'Deleting Account...' : 'Permanently Delete My Account'}</span>
                                </button>
                            </form>
                        </section>

                        {/* Manual Support Fallback */}
                        <section>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                                3. Need Help Accessing Your Account?
                            </h2>
                            <p style={{ marginBottom: '12px', fontSize: '0.9rem', color: '#475569' }}>
                                If you forgot your password or are unable to sign in, you can request manual account deletion by contacting our support team from your registered email address:
                            </p>
                            <div style={{
                                background: '#f8fafc',
                                padding: '16px 18px',
                                borderRadius: '10px',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                wordBreak: 'break-word'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <FiMail size={15} color="#4f46e5" style={{ flexShrink: 0 }} />
                                    <span>
                                        Email: <a href="mailto:vedasparkitsolution@gmail.com" style={{ color: '#4338ca', fontWeight: 600 }}>vedasparkitsolution@gmail.com</a>
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                    <FiPhone size={15} color="#059669" style={{ flexShrink: 0 }} />
                                    <span>
                                        Contact No: <a href="tel:+917448601203" style={{ color: '#4338ca', fontWeight: 600 }}>+91 7448601203</a>
                                    </span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.84rem', color: '#64748b' }}>
                                    <FiLock size={14} style={{ flexShrink: 0 }} />
                                    <span>Manual deletion requests are processed within 48 hours of ownership verification.</span>
                                </div>
                            </div>
                        </section>
                    </>
                )}
            </div>
        </PolicyLayout>
    );
}
