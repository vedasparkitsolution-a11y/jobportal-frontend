import { Link } from 'react-router-dom';
import {
    FiShield,
    FiFileText,
    FiCreditCard,
    FiRefreshCw,
    FiLock,
    FiCheckCircle,
    FiAlertTriangle,
    FiMail,
    FiMapPin,
    FiArrowRight,
    FiAward
} from 'react-icons/fi';
import PolicyLayout from '../components/PolicyLayout';

const POLICY_CARDS = [
    {
        path: '/privacy',
        icon: FiShield,
        title: 'Privacy Policy',
        summary:
            'How candidate resumes, employer profiles, assessment scores, and technical metadata are collected, encrypted, and protected under the IT Act 2000 & DPDP Act 2023.'
    },
    {
        path: '/terms',
        icon: FiFileText,
        title: 'Terms of Use',
        summary:
            'Eligibility rules, truthful candidate representations, strict verified-employer obligations, and platform conduct standards.'
    },
    {
        path: '/payment-policy',
        icon: FiCreditCard,
        title: 'Payment Policy',
        summary:
            'Authorized RBI Payment Aggregator (Razorpay) billing, PCI-DSS Level 1 security, accepted UPI/card/netbanking channels, and GST invoicing.'
    },
    {
        path: '/refund-policy',
        icon: FiRefreshCw,
        title: 'Return & Refund Policy',
        summary:
            'Subscription cancellation rules, duplicate-charge or technical non-delivery 100% refund eligibility, and processing timelines.'
    }
];

const COMPLIANCE_PILLARS = [
    {
        icon: FiLock,
        title: 'Data Protection & DPDP Act 2023 Alignment',
        points: [
            '256-bit SSL/TLS encryption for all traffic across web and mobile applications.',
            'Industry-standard Bcrypt salted password hashing and strict role-based access control.',
            'Zero sale or third-party advertising rental of candidate resumes or personal data.',
            'Right to access, update visibility, or request permanent account deletion via privacy@vedaspark.pro.'
        ]
    },
    {
        icon: FiAward,
        title: 'Employer Verification & Anti-Fraud Standards',
        points: [
            'Employers are vetted for legitimate corporate identity (CIN/GSTIN, official email, domain verification).',
            'Strict prohibition on multi-level marketing (MLM), pyramid schemes, or jobs demanding registration fees from job seekers.',
            'Equal opportunity compliance prohibiting discrimination across hiring workflows.'
        ]
    },
    {
        icon: FiCreditCard,
        title: 'Financial & Payment Security Compliance',
        points: [
            'Payments processed solely via Razorpay Software Private Limited (RBI-authorized Payment Aggregator).',
            'PCI-DSS Level 1 compliant checkout — Vedaspark.pro never stores raw card numbers or CVVs.',
            'Transparent INR pricing with clear subscription cycle and cancellation terms.'
        ]
    }
];

export default function LegalCompliance() {
    return (
        <PolicyLayout
            title="Legal & Compliance"
            subtitle="Regulatory governance, data privacy commitments, verified hiring safeguards, and policy documentation for Vedaspark.pro."
            lastUpdated="December 19, 2026"
        >
            <div className="policy-content" style={{ fontSize: '0.96rem', color: '#334155' }}>
                {/* 1. Corporate & Regulatory Overview */}
                <section style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                        1. Platform Governance &amp; Entity Details
                    </h2>
                    <p style={{ marginBottom: '14px' }}>
                        <strong>Vedaspark.pro</strong> (operated by <strong>Vedaspark IT &amp; HR Solutions</strong>) is a Job Portal, HR Consultancy, Skill Assessment, and Career Placement platform operating from Tamil Nadu, India and accessible at <code style={{ wordBreak: 'break-word' }}>https://www.vedaspark.pro</code>.
                    </p>
                    <p style={{ marginBottom: '16px' }}>
                        We maintain strict legal, data protection, and recruitment integrity standards in accordance with the <strong>Information Technology Act, 2000</strong>, the <strong>Information Technology (Intermediary Guidelines) Rules</strong>, and the <strong>Digital Personal Data Protection Act (DPDP Act, 2023)</strong>.
                    </p>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                        gap: '14px',
                        background: '#f5f3ff',
                        border: '1px solid #ddd6fe',
                        borderRadius: '12px',
                        padding: '18px 16px'
                    }}>
                        <div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase' }}>
                                Platform Operator
                            </div>
                            <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                                Vedaspark IT &amp; HR Solutions
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase' }}>
                                Operating Jurisdiction
                            </div>
                            <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FiMapPin size={14} color="#6d28d9" /> Tamil Nadu, India
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase' }}>
                                Payment Partner
                            </div>
                            <div style={{ fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>
                                Razorpay (PCI-DSS Level 1)
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Policy Directory */}
                <section style={{ marginBottom: '34px' }}>
                    <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                        2. Policy &amp; Compliance Documents
                    </h2>
                    <p style={{ marginBottom: '16px' }}>
                        Review our binding policies governing platform usage, candidate privacy, subscription payments, and refunds:
                    </p>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                        gap: '16px'
                    }}>
                        {POLICY_CARDS.map((card) => {
                            const Icon = card.icon;
                            return (
                                <Link
                                    key={card.path}
                                    to={card.path}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '10px',
                                        padding: '20px',
                                        background: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        color: '#334155',
                                        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span style={{
                                            width: '38px',
                                            height: '38px',
                                            borderRadius: '10px',
                                            background: '#f5f3ff',
                                            color: '#6d28d9',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <Icon size={18} />
                                        </span>
                                        <FiArrowRight size={16} color="#6d28d9" />
                                    </div>
                                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                                        {card.title}
                                    </h3>
                                    <p style={{ fontSize: '0.86rem', color: '#64748b', margin: 0, lineHeight: 1.55 }}>
                                        {card.summary}
                                    </p>
                                </Link>
                            );
                        })}
                    </div>
                </section>

                {/* 3. Core Compliance Pillars */}
                <section style={{ marginBottom: '34px' }}>
                    <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', marginBottom: '14px' }}>
                        3. Core Compliance Safeguards
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {COMPLIANCE_PILLARS.map((pillar) => {
                            const Icon = pillar.icon;
                            return (
                                <div
                                    key={pillar.title}
                                    style={{
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '12px',
                                        padding: '20px 22px'
                                    }}
                                >
                                    <h3 style={{
                                        fontSize: '1.06rem',
                                        fontWeight: 700,
                                        color: '#0f172a',
                                        margin: '0 0 10px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <Icon size={18} color="#6d28d9" />
                                        <span>{pillar.title}</span>
                                    </h3>
                                    <ul style={{ paddingLeft: '20px', margin: 0 }}>
                                        {pillar.points.map((pt) => (
                                            <li key={pt} style={{ marginBottom: '6px', fontSize: '0.92rem' }}>
                                                {pt}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* 4. Fraud Reporting & Candidate Protection */}
                <section style={{ marginBottom: '32px' }}>
                    <div style={{
                        background: '#fffbeb',
                        border: '1px solid #fde68a',
                        borderRadius: '12px',
                        padding: '18px 22px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px'
                    }}>
                        <FiAlertTriangle size={22} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                            <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#92400e', margin: '0 0 6px' }}>
                                Candidate Safety &amp; Zero Job-Fee Policy
                            </h3>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#78350f', lineHeight: 1.6 }}>
                                Vedaspark.pro strictly prohibits employers from charging registration, training, or placement fees to job applicants. If any listing requests upfront money or suspicious credentials, report it immediately to{' '}
                                <a href="mailto:support@vedaspark.pro" style={{ color: '#b45309', fontWeight: 700 }}>
                                    support@vedaspark.pro
                                </a>.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 5. Grievance & Compliance Officer */}
                <section>
                    <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                        4. Grievance Redressal &amp; Compliance Officer
                    </h2>
                    <p style={{ marginBottom: '12px' }}>
                        For regulatory notices, privacy data requests, billing compliance queries, or grievance escalation under the Information Technology Act, 2000:
                    </p>
                    <div style={{
                        background: '#f8fafc',
                        padding: '18px 16px',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        lineHeight: 1.7,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                    }}>
                        <div>
                            <strong>Grievance &amp; Compliance Officer</strong><br />
                            Vedaspark.pro (Vedaspark IT &amp; HR Solutions)
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                            <FiMail size={15} color="#6d28d9" style={{ flexShrink: 0, marginTop: '4px' }} />
                            <span style={{ wordBreak: 'break-word' }}>
                                Privacy &amp; Legal:{' '}
                                <a href="mailto:privacy@vedaspark.pro" style={{ color: '#6d28d9', fontWeight: 600 }}>
                                    privacy@vedaspark.pro
                                </a>
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                            <FiCheckCircle size={15} color="#6d28d9" style={{ flexShrink: 0, marginTop: '4px' }} />
                            <span style={{ wordBreak: 'break-word' }}>
                                Platform Support:{' '}
                                <a href="mailto:support@vedaspark.pro" style={{ color: '#6d28d9', fontWeight: 600 }}>
                                    support@vedaspark.pro
                                </a>
                            </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', flexWrap: 'wrap' }}>
                            <FiCreditCard size={15} color="#6d28d9" style={{ flexShrink: 0, marginTop: '4px' }} />
                            <span style={{ wordBreak: 'break-word' }}>
                                Billing:{' '}
                                <a href="mailto:billing@vedaspark.pro" style={{ color: '#6d28d9', fontWeight: 600 }}>
                                    billing@vedaspark.pro
                                </a>
                            </span>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#475569' }}>
                            Operating Jurisdiction: Tamil Nadu, India.
                        </div>
                    </div>
                </section>
            </div>
        </PolicyLayout>
    );
}
