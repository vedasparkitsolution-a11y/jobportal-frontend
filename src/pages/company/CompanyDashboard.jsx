import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getJobsByCompany } from '../../services/jobService';
import { getApplicationsByCompany } from '../../services/applicationService';
import LoadingSpinner from '../../components/LoadingSpinner';
import { 
    FiPlus, FiList, FiUsers, FiClock, FiTrendingUp, FiActivity, 
    FiBriefcase, FiZap, FiCreditCard, FiCheck, FiStar, FiArrowRight, FiShield, FiFileText, FiPhone, FiDownload, FiAward
} from 'react-icons/fi';
import { useToast } from '../../components/Toast';
import { API_BASE_URL } from '../../config/api';

export default function CompanyDashboard() {
    const { currentUser, userData, token } = useAuth();
    const [stats, setStats] = useState({ jobs: 0, apps: 0, active: 0, short: 0, hired: 0, interviews: 0 });
    const [recentJobs, setRecentJobs] = useState([]);
    const [recentApps, setRecentApps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [subscription, setSubscription] = useState(null);
    const [employerPlans, setEmployerPlans] = useState([]);
    const navigate = useNavigate();
    const { addToast } = useToast();

    const DEFAULT_EMPLOYER_PLANS = [
        {
            id: 'emp_plan_1',
            name: 'Starter Employer',
            target_role: 'employer',
            price: 0,
            billing_type: 'monthly',
            duration_months: 1,
            status: 'active',
            job_limit: 3,
            contact_views: 10,
            resume_downloads: 5,
            data_request_limit: 0,
            features: 'Post up to 3 Active Jobs\nView 10 Candidate Profiles\n5 Resume Downloads\nStandard Email Support'
        },
        {
            id: 'emp_plan_2',
            name: 'Growth Recruiter',
            target_role: 'employer',
            price: 4999,
            billing_type: 'monthly',
            duration_months: 1,
            status: 'active',
            is_popular: 1,
            badge_text: 'Most Popular',
            job_limit: 25,
            contact_views: 100,
            resume_downloads: 100,
            data_request_limit: 50,
            features: 'Post up to 25 Active Jobs\n100 Contact Views & Resumes\n50 Candidate Data Exports\nAutomated Screening Questions\nPriority SLA Support'
        },
        {
            id: 'emp_plan_3',
            name: 'Enterprise Scale',
            target_role: 'employer',
            price: 19999,
            billing_type: 'monthly',
            duration_months: 1,
            status: 'active',
            is_popular: 0,
            badge_text: 'Enterprise',
            job_limit: 100,
            contact_views: 500,
            resume_downloads: 500,
            data_request_limit: 250,
            features: 'Post up to 100 Active Jobs\n500 Resume Downloads\n250 Candidate Data Exports\nDedicated Account Manager\nCustom Hiring Pipeline'
        }
    ];

    const [quotaData, setQuotaData] = useState(null);

    useEffect(() => {
        loadData();
    }, [currentUser, userData, token]);

    async function loadData() {
        try {
            const uid = currentUser?.uid || '';
            const compId = userData?.company_id || userData?.companyId || uid;
            const compName = (userData?.companyName || userData?.name || '').trim();

            let activeToken = token || localStorage.getItem('token');
            if (!activeToken) {
                try { activeToken = JSON.parse(localStorage.getItem('mock_current_session') || '{}')?.token; } catch(e){}
            }

            const [jobs, apps, subRes, plansRes, quotaRes] = await Promise.all([
                getJobsByCompany(compId, compName).catch(() => []),
                getApplicationsByCompany(compId, compName).catch(() => []),
                fetch(`${API_BASE_URL}/api/subscriptions/status`, {
                    headers: { 'Authorization': `Bearer ${activeToken}` }
                }).then(res => res.ok ? res.json() : null).catch(() => null),
                fetch(`${API_BASE_URL}/api/plans?plan_type=employer&status=active`)
                    .then(res => res.ok ? res.json() : null).catch(() => null),
                fetch(`${API_BASE_URL}/api/subscriptions/employer-quota`, {
                    headers: { 'Authorization': `Bearer ${activeToken}` }
                }).then(res => res.ok ? res.json() : null).catch(() => null)
            ]);
            
            if (quotaRes) {
                setQuotaData(quotaRes);
                if (quotaRes.isPremium && (!subRes || !subRes.hasActiveSubscription)) {
                    setSubscription({
                        hasActiveSubscription: true,
                        subscription: {
                            planName: quotaRes.activePlanName || 'Premium Plan',
                            expiryDate: quotaRes.expiryDate,
                            remainingDays: quotaRes.expiryDate ? Math.max(0, Math.ceil((new Date(quotaRes.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))) : 30,
                            contactsRemaining: quotaRes.contactsRemaining,
                            jobsRemaining: quotaRes.remainingJobs,
                            ...(quotaRes.subscription || {})
                        }
                    });
                }
            }

            if (subRes && subRes.hasActiveSubscription) {
                setSubscription(subRes);
            }

            // Set Employer Plans (from Admin)
            let fetchedPlans = [];
            if (plansRes && Array.isArray(plansRes)) {
                fetchedPlans = plansRes.map(p => ({
                    ...p,
                    id: p.id,
                    name: p.plan_name || p.name,
                    price: p.offer_price !== undefined ? p.offer_price : (p.price || 0),
                    job_limit: p.posting_limit !== undefined ? p.posting_limit : (p.job_limit || 20),
                    contact_views: p.candidate_views_limit !== undefined ? p.candidate_views_limit : (p.contact_views || 50),
                    resume_downloads: p.resume_download_limit !== undefined ? p.resume_download_limit : (p.resume_downloads || 50),
                    billing_type: p.duration || 'mo'
                }));
            }
            setEmployerPlans(fetchedPlans);
            
            const currentCompNameLower = compName.toLowerCase();
            const currentCompId = String(compId || '').trim();

            const employerJobs = (jobs || []).filter(j => {
                if (!currentCompNameLower && !currentCompId) return true;
                const jCompName = (j.company_name || j.companyName || '').toLowerCase().trim();
                const jCompId = String(j.company_id || j.companyId || '').trim();
                const jEmpId = String(j.employer_id || j.employerId || '').trim();

                const matchesName = Boolean(currentCompNameLower && jCompName && (jCompName === currentCompNameLower));
                const matchesId = Boolean(currentCompId && (jCompId === currentCompId || jEmpId === currentCompId));
                return matchesName || matchesId;
            });

            const employerApps = (apps || []).filter(a => {
                if (!currentCompNameLower && !currentCompId) return true;
                const aCompName = (a.companyName || a.company_name || '').toLowerCase().trim();
                const aCompId = String(a.companyId || a.company_id || a.employerId || '').trim();

                const matchesName = Boolean(currentCompNameLower && aCompName && (aCompName === currentCompNameLower));
                const matchesId = Boolean(currentCompId && (aCompId === currentCompId));
                return matchesName || matchesId;
            });

            setStats({
                jobs: employerJobs.length,
                active: employerJobs.filter(j => j.status === 'open' || j.jobStatus === 'open').length,
                apps: employerApps.length,
                newApps: employerApps.filter(a => (a.applicationStatus || a.status || '').toLowerCase() === 'applied' || (a.applicationStatus || a.status || '').toLowerCase() === 'pending').length,
                suitable: employerApps.filter(a => (a.matchScore || a.aiMatch || 0) >= 75).length,
                short: employerApps.filter(a => (a.applicationStatus || a.status || '').toLowerCase() === 'shortlisted').length,
                interviews: employerApps.filter(a => (a.applicationStatus || a.status || '').toLowerCase().includes('interview')).length,
                hired: employerApps.filter(a => (a.applicationStatus || a.status || '').toLowerCase() === 'selected' || (a.applicationStatus || a.status || '').toLowerCase() === 'hired').length,
                rejected: employerApps.filter(a => (a.applicationStatus || a.status || '').toLowerCase() === 'rejected').length
            });
            setRecentJobs(employerJobs.slice(0, 5));
            setRecentApps(employerApps.slice(0, 5));
        } catch (err) {
            console.error('CompanyDashboard loadData error:', err);
            setEmployerPlans(DEFAULT_EMPLOYER_PLANS);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return <LoadingSpinner />;

    const isPremium = Boolean(subscription?.hasActiveSubscription || quotaData?.isPremium);
    const activePlanName = subscription?.subscription?.planName || quotaData?.activePlanName || (isPremium ? 'Premium Plan' : 'Free Starter Tier');
    const postedCount = quotaData ? quotaData.postedCount : (stats.jobs || 0);
    const allowedLimit = quotaData ? quotaData.allowedLimit : (isPremium ? 20 : 3);
    const isUnlimited = Boolean(quotaData?.isUnlimited || allowedLimit >= 999999);
    const remainingJobs = isUnlimited ? 'Unlimited' : (quotaData?.remainingJobs !== undefined ? quotaData.remainingJobs : Math.max(0, allowedLimit - postedCount));
    const quotaPercent = isUnlimited ? 0 : Math.min(100, Math.round((postedCount / (allowedLimit || 1)) * 100));
    const contactsRemaining = quotaData?.contactsRemaining !== undefined ? quotaData.contactsRemaining : (isPremium ? 50 : 0);
    const contactsViewed = quotaData?.contactsViewed || 0;
    const resumeLimit = quotaData?.resumeDownloadLimit || (isPremium ? 50 : 0);
    const subExpiryDate = subscription?.subscription?.expiryDate || quotaData?.expiryDate;
    const subDaysLeft = subscription?.subscription?.remainingDays || (subExpiryDate ? Math.max(0, Math.ceil((new Date(subExpiryDate) - new Date()) / (1000 * 60 * 60 * 24))) : 30);
    const nextPlan = quotaData?.nextPlan || (employerPlans.find(p => p.price > 0) ? {
        id: employerPlans.find(p => p.price > 0).id,
        name: employerPlans.find(p => p.price > 0).name,
        posting_limit: employerPlans.find(p => p.price > 0).job_limit,
        price: employerPlans.find(p => p.price > 0).price,
        duration: '30 Days'
    } : null);

    return (
        <div className="cd-page-wrap" style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: '60px' }}>
            <div className="container cd-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                
                {/* â”€â”€ HEADER â”€â”€ */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '36px', paddingTop: '28px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#1e293b', margin: '0 0 4px' }}>
                                Hello, <span style={{ color: '#7c3aed' }}>{userData?.companyName || 'Company'} 👋</span>
                            </h1>
                            {isPremium ? (
                                <span style={{
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    color: 'white',
                                    fontSize: '0.82rem',
                                    fontWeight: 800,
                                    padding: '5px 16px',
                                    borderRadius: '20px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)'
                                }}>
                                    👑 {activePlanName} Active
                                </span>
                            ) : (
                                <span style={{
                                    background: '#f1f5f9',
                                    color: '#475569',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '0.82rem',
                                    fontWeight: 700,
                                    padding: '4px 14px',
                                    borderRadius: '20px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}>
                                    🆓 Free Starter Tier ({postedCount}/{allowedLimit} Jobs)
                                </span>
                            )}
                        </div>
                        <p style={{ color: '#64748b', fontSize: '1.05rem', margin: 0 }}>Monitor your hiring pipeline, candidate applications, and active subscription</p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {quotaData && !quotaData.canPostMore ? (
                            <Link to="/company/subscriptions" style={{
                                background: '#dc2626',
                                color: 'white', textDecoration: 'none',
                                padding: '11px 22px', borderRadius: '12px',
                                fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
                                boxShadow: '0 8px 18px rgba(220, 38, 38, 0.25)'
                            }}>
                                ⚡ Limit Reached ({quotaData.postedCount}/{quotaData.allowedLimit}) — Upgrade Plan
                            </Link>
                        ) : (
                            <Link to="/company/post-job" style={{
                                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                                color: 'white', textDecoration: 'none',
                                padding: '11px 22px', borderRadius: '12px',
                                fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
                                boxShadow: '0 8px 18px rgba(124, 58, 237, 0.25)'
                            }}>
                                <FiPlus /> Post New Job
                            </Link>
                        )}
                    </div>
                </div>

                {/* â”€â”€ PLAN LIMIT REACHED ALERT BANNER â”€â”€ */}
                {quotaData && !quotaData.canPostMore && (
                    <div style={{
                        background: '#fef2f2',
                        border: '2px solid #ef4444',
                        borderRadius: '20px',
                        padding: '20px 24px',
                        marginBottom: '28px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '16px',
                        boxShadow: '0 8px 24px rgba(239, 68, 68, 0.15)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '14px',
                                background: '#fee2e2', color: '#dc2626',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.5rem', flexShrink: 0
                            }}>
                                ⚠️
                            </div>
                            <div>
                                <h4 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 800, color: '#991b1b' }}>
                                    Job Posting Limit Reached ({quotaData.postedCount}/{quotaData.allowedLimit} jobs posted)
                                </h4>
                                <p style={{ margin: 0, color: '#b91c1c', fontSize: '0.88rem' }}>
                                    {quotaData.nextPlan ? (
                                        <>Next recommended package: <strong>{quotaData.nextPlan.name}</strong> ({quotaData.nextPlan.posting_limit === -1 ? 'Unlimited Jobs' : `${quotaData.nextPlan.posting_limit} Jobs`} - ₹{Number(quotaData.nextPlan.price).toLocaleString()}). Upgrade now to post more jobs.</>
                                    ) : (
                                        <>You have reached the maximum job limit for your current package. Please upgrade to post more jobs.</>
                                    )}
                                </p>
                            </div>
                        </div>
                        <Link
                            to="/company/subscriptions"
                            style={{
                                background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                                color: 'white',
                                textDecoration: 'none',
                                padding: '12px 24px',
                                borderRadius: '12px',
                                fontWeight: 800,
                                fontSize: '0.9rem',
                                boxShadow: '0 4px 14px rgba(220, 38, 38, 0.35)',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            Upgrade to Next Package →
                        </Link>
                    </div>
                )}

                {/* â”€â”€ ACTIVE PLAN & HIRING QUOTA SECTION â”€â”€ */}
                <div style={{
                    background: isPremium 
                        ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' 
                        : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                    color: 'white',
                    borderRadius: '24px',
                    padding: '28px 32px',
                    marginBottom: '36px',
                    border: isPremium ? '1px solid rgba(168, 85, 247, 0.35)' : '1px solid #334155',
                    boxShadow: isPremium ? '0 12px 30px rgba(124, 58, 237, 0.18)' : '0 10px 25px rgba(15, 23, 42, 0.12)'
                }}>
                    {/* Header Row */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '20px',
                        paddingBottom: '22px',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                <span style={{
                                    background: isPremium ? 'linear-gradient(135deg, #10b981, #059669)' : '#475569',
                                    color: '#ffffff',
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    padding: '4px 12px',
                                    borderRadius: '12px',
                                    letterSpacing: '0.5px',
                                    textTransform: 'uppercase',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                }}>
                                    {isPremium ? '✓ Active Plan' : 'Free Starter Tier'}
                                </span>
                                {isPremium && subExpiryDate && (
                                    <span style={{ color: '#94a3b8', fontSize: '0.84rem' }}>
                                        Expires on {new Date(subExpiryDate).toLocaleDateString('en-GB')} ({subDaysLeft} days remaining)
                                    </span>
                                )}
                            </div>
                            <h2 style={{ margin: '0 0 6px', fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {isPremium ? `👑 ${activePlanName} Active` : `🆓 Free Starter Tier`}
                            </h2>
                            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.94rem' }}>
                                {isPremium 
                                    ? 'Your organization is equipped with verified candidate unlocks, resume downloads, and active job postings.' 
                                    : 'You are currently on the Free Starter Tier (limited to 3 job postings). Upgrade your plan to post more jobs and unlock direct candidate contacts.'}
                            </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                            <Link to="/company/subscriptions" style={{
                                background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                                color: 'white',
                                textDecoration: 'none',
                                padding: '10px 22px',
                                borderRadius: '12px',
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 14px rgba(124, 58, 237, 0.35)'
                            }}>
                                <FiCreditCard /> {isPremium ? 'Change / Upgrade Plan' : 'View All Plans'}
                            </Link>
                        </div>
                    </div>

                    {/* 4 Quota Metrics Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: '16px',
                        marginTop: '22px'
                    }}>
                        {/* Metric 1: Job Postings Quota */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '18px 20px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Job Postings Quota
                                </span>
                                <span style={{
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    color: quotaPercent >= 100 ? '#ef4444' : quotaPercent >= 80 ? '#f59e0b' : '#10b981',
                                    background: quotaPercent >= 100 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                                    padding: '2px 8px',
                                    borderRadius: '8px'
                                }}>
                                    {isUnlimited ? 'Unlimited' : `${remainingJobs} Left`}
                                </span>
                            </div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', marginBottom: '8px' }}>
                                {postedCount} <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#94a3b8' }}>/ {isUnlimited ? 'âˆž' : allowedLimit} Posted</span>
                            </div>
                            {!isUnlimited && (
                                <div style={{ width: '100%', height: '7px', background: 'rgba(255, 255, 255, 0.15)', borderRadius: '10px', overflow: 'hidden' }}>
                                    <div style={{
                                        width: `${Math.min(quotaPercent, 100)}%`,
                                        height: '100%',
                                        background: quotaPercent >= 100 
                                            ? 'linear-gradient(90deg, #ef4444, #dc2626)' 
                                            : quotaPercent >= 80 
                                            ? 'linear-gradient(90deg, #f59e0b, #d97706)' 
                                            : 'linear-gradient(90deg, #10b981, #059669)',
                                        borderRadius: '10px',
                                        transition: 'width 0.5s ease'
                                    }} />
                                </div>
                            )}
                        </div>

                        {/* Metric 2: Candidate Contacts */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '18px 20px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Candidate Contacts
                                </span>
                                <FiPhone style={{ color: '#8b5cf6', fontSize: '1.1rem' }} />
                            </div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', marginBottom: '4px' }}>
                                {contactsRemaining} <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#94a3b8' }}>Available</span>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>
                                {isPremium ? `${contactsViewed} candidate contacts viewed` : 'Upgrade plan to unlock direct phone & email'}
                            </p>
                        </div>

                        {/* Metric 3: Resume Downloads */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '18px 20px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Resume Downloads
                                </span>
                                <FiDownload style={{ color: '#a855f7', fontSize: '1.1rem' }} />
                            </div>
                            <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#ffffff', marginBottom: '4px' }}>
                                {resumeLimit ? `${resumeLimit}` : (isPremium ? 'Unlimited' : 'Locked')} <span style={{ fontSize: '0.92rem', fontWeight: 600, color: '#94a3b8' }}>{resumeLimit ? 'Allowed' : ''}</span>
                            </div>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>
                                {isPremium ? 'Instant candidate resume PDF downloads' : 'Upgrade to download candidate resumes'}
                            </p>
                        </div>

                        {/* Metric 4: Placement Priority */}
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: '16px',
                            padding: '18px 20px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                                    Job Listing Priority
                                </span>
                                <FiAward style={{ color: '#fbbf24', fontSize: '1.1rem' }} />
                            </div>
                            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isPremium ? '#8b5cf6' : '#cbd5e1', marginBottom: '4px' }}>
                                {isPremium ? '⚡ Priority Placement' : 'Standard Search'}
                            </div>
                            <p style={{ margin: 0, fontSize: '0.78rem', color: '#94a3b8' }}>
                                {isPremium ? 'Featured placement in candidate job search' : 'Standard ranking in job searches'}
                            </p>
                        </div>
                    </div>

                    {/* â”€â”€ NEXT PLAN RECOMMENDATION ("Next What Plan You Podanum") â”€â”€ */}
                    {nextPlan && (
                        <div style={{
                            marginTop: '22px',
                            padding: '18px 24px',
                            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.18) 0%, rgba(59, 130, 246, 0.15) 100%)',
                            border: '1px solid rgba(168, 85, 247, 0.35)',
                            borderRadius: '18px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '16px'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                                <div style={{
                                    width: '46px',
                                    height: '46px',
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.4rem',
                                    flexShrink: 0
                                }}>
                                    🚀
                                </div>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <span style={{
                                            background: '#f59e0b',
                                            color: '#000',
                                            fontSize: '0.72rem',
                                            fontWeight: 900,
                                            padding: '2px 8px',
                                            borderRadius: '6px',
                                            textTransform: 'uppercase'
                                        }}>
                                            Next Recommended Plan
                                        </span>
                                        <h4 style={{ margin: 0, fontSize: '1.18rem', fontWeight: 800, color: '#ffffff' }}>
                                            {nextPlan.name} — ₹{Number(nextPlan.price).toLocaleString('en-IN')} <span style={{ fontSize: '0.82rem', fontWeight: 500, color: '#cbd5e1' }}>({nextPlan.duration || '90 Days'})</span>
                                        </h4>
                                    </div>
                                    <p style={{ margin: '4px 0 0', color: '#cbd5e1', fontSize: '0.86rem' }}>
                                        Need to post more jobs or access direct candidate contacts? Upgrade to <strong>{nextPlan.name}</strong> to get <strong>{nextPlan.posting_limit === -1 ? 'Unlimited Job Postings' : `${nextPlan.posting_limit} Job Postings`}</strong>, verified contacts & direct CV downloads.
                                    </p>
                                </div>
                            </div>

                            <Link
                                to="/company/subscriptions"
                                style={{
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    color: '#ffffff',
                                    padding: '11px 24px',
                                    borderRadius: '12px',
                                    textDecoration: 'none',
                                    fontWeight: 800,
                                    fontSize: '0.9rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                Upgrade to {nextPlan.name} →
                            </Link>
                        </div>
                    )}
                </div>

                {/* STATS GRID */}
                <div className="cd-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '40px' }}>
                    {[
                        { label: 'Total Jobs', value: stats.jobs, color: '#64748b', icon: <FiBriefcase /> },
                        { label: 'Active Jobs', value: stats.active, color: '#7c3aed', icon: <FiBriefcase /> },
                        { label: 'Total Applications', value: stats.apps, color: '#3b82f6', icon: <FiUsers /> },
                        { label: 'New Applications', value: stats.newApps || 0, color: '#6d28d9', icon: <FiClock /> },
                        { label: 'Suitable Candidates', value: stats.suitable || 0, color: '#059669', icon: <FiZap /> },
                        { label: 'Shortlisted', value: stats.short, color: '#8b5cf6', icon: <FiTrendingUp /> },
                        { label: 'Interviews', value: stats.interviews, color: '#f59e0b', icon: <FiClock /> },
                        { label: 'Selected', value: stats.hired, color: '#10b981', icon: <FiActivity /> },
                        { label: 'Rejected', value: stats.rejected || 0, color: '#ef4444', icon: <FiActivity /> },
                    ].map(s => (
                        <div key={s.label} style={{ background: 'white', borderRadius: '18px', padding: '20px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                            <div style={{ color: s.color, fontSize: '1.3rem', marginBottom: '12px' }}>{s.icon}</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{s.value}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 700, marginTop: '8px' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* DYNAMIC EMPLOYER SUBSCRIPTION PLANS (Posted by Admin) */}
                <div className="cd-section-card" style={{
                    marginBottom: '44px',
                    padding: '32px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '24px',
                    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.03)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                <span style={{ background: '#f5f3ff', color: '#7c3aed', fontSize: '0.78rem', fontWeight: 800, padding: '3px 10px', borderRadius: '12px' }}>
                                    Admin Posted Packages
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Hiring & Contact Quota Plans</span>
                            </div>
                            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                                Employer <span style={{ color: '#7c3aed' }}>Subscription Plans</span>
                            </h2>
                        </div>
                        <Link to="/company/subscriptions" style={{ color: '#7c3aed', textDecoration: 'none', fontWeight: 700, fontSize: '0.92rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            Compare All Plans & Quotas <FiArrowRight />
                        </Link>
                    </div>

                    <div className="cd-plans-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '20px'
                    }}>
                        {employerPlans.slice(0, 3).map((plan) => {
                            const isCurrentActive = Boolean(
                                (isPremium && (
                                    String(subscription?.subscription?.planId) === String(plan.id) ||
                                    (subscription?.subscription?.planName && plan.name && subscription.subscription.planName.trim().toLowerCase() === plan.name.trim().toLowerCase()) ||
                                    (quotaData?.activePlanName && plan.name && quotaData.activePlanName.trim().toLowerCase() === plan.name.trim().toLowerCase())
                                )) || (!isPremium && Number(plan.price) === 0)
                            );
                            const isFree = Number(plan.price) === 0;
                            const isPopular = plan.is_popular === 1 || plan.is_popular === true || plan.badge_text;
                            let featuresList = [];
                            if (Array.isArray(plan.features)) {
                                featuresList = plan.features
                                    .filter(f => f && (typeof f === 'string' || f.included !== false))
                                    .map(f => typeof f === 'string' ? f : (f.feature_name + (f.feature_value ? ` (${f.feature_value})` : '')))
                                    .slice(0, 4);
                            } else if (typeof plan.features === 'string' && plan.features.trim()) {
                                featuresList = plan.features.split('\n').filter(Boolean).slice(0, 4);
                            }
                            if (!featuresList || featuresList.length === 0) {
                                featuresList = [
                                    `${plan.job_limit === -1 ? 'Unlimited' : (plan.job_limit || 20)} Job Postings`,
                                    `${plan.contact_views === -1 ? 'Unlimited' : (plan.contact_views || 50)} Candidate Contact Views`,
                                    `${plan.resume_downloads === -1 ? 'Unlimited' : (plan.resume_downloads || 25)} Resume Downloads`
                                ];
                            }

                            return (
                                <div
                                    key={plan.id}
                                    style={{
                                        background: isPopular ? '#faf5ff' : '#ffffff',
                                        borderRadius: '18px',
                                        padding: '24px',
                                        border: isPopular ? '2px solid #a855f7' : '1px solid #e2e8f0',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        position: 'relative'
                                    }}
                                >
                                    {isPopular && (
                                        <div style={{
                                            position: 'absolute', top: '-11px', right: '20px',
                                            background: '#7c3aed', color: 'white', fontSize: '0.72rem',
                                            fontWeight: 800, padding: '3px 10px', borderRadius: '12px', textTransform: 'uppercase'
                                        }}>
                                            {plan.badge_text || 'Most Popular'}
                                        </div>
                                    )}

                                    <h3 style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                                        {plan.name}
                                    </h3>

                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '16px' }}>
                                        <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0f172a' }}>
                                            {isFree ? 'Free' : `₹${Number(plan.price).toLocaleString('en-IN')}`}
                                        </span>
                                        {!isFree && (
                                            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
                                                /{plan.billing_type || 'mo'}
                                            </span>
                                        )}
                                    </div>

                                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {featuresList.map((feat, idx) => (
                                            <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#334155' }}>
                                                <FiCheck style={{ color: '#16a34a', flexShrink: 0 }} />
                                                <span>{feat}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    {isCurrentActive ? (
                                        <div style={{
                                            padding: '10px', borderRadius: '10px', background: '#f3e8ff',
                                            color: '#7c3aed', fontWeight: 700, fontSize: '0.85rem', textAlign: 'center',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                                        }}>
                                            <FiCheck /> Current Active Plan
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => navigate('/company/subscriptions')}
                                            style={{
                                                padding: '10px', borderRadius: '10px',
                                                background: isPopular ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : '#0f172a',
                                                color: '#ffffff', border: 'none', fontWeight: 700, fontSize: '0.88rem',
                                                cursor: 'pointer', transition: 'all 0.2s',
                                                boxShadow: isPopular ? '0 4px 12px rgba(124, 58, 237, 0.3)' : 'none'
                                            }}
                                        >
                                            {isFree ? 'Select Free Tier' : `Upgrade to ${plan.name.replace(' Employer', '')}`}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* RECENT JOBS & APPLICANTS */}
                <div className="cd-recent-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: '24px', marginBottom: '40px' }}>
                    {/* Recent Jobs */}
                    <div className="cd-section-card" style={{ backgroundColor: 'white', borderRadius: '24px', padding: '32px', border: '1px solid #e2e8f0', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Recent Postings</h3>
                            <Link to="/company/manage-jobs" style={{ fontSize: '0.85rem', color: '#7c3aed', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>View All →</Link>
                        </div>
                        {recentJobs.length === 0 ? <p style={{ color: '#94a3b8' }}>No jobs posted yet.</p> : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {recentJobs.map(job => (
                                    <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem', overflowWrap: 'anywhere' }}>{job.title}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{job.jobType} • {job.location}</div>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', padding: '4px 12px', borderRadius: '20px', background: job.status === 'open' ? '#f0fdf4' : '#fef2f2', color: job.status === 'open' ? '#16a34a' : '#dc2626', fontWeight: 700, textTransform: 'capitalize', flexShrink: 0 }}>
                                            {job.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Latest Applicants */}
                    <div className="cd-section-card" style={{ backgroundColor: 'white', borderRadius: '24px', padding: '32px', border: '1px solid #e2e8f0', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' }}>Latest Applicants</h3>
                            <Link to="/company/applicants" style={{ fontSize: '0.85rem', color: '#7c3aed', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>View All →</Link>
                        </div>
                        {recentApps.length === 0 ? <p style={{ color: '#94a3b8' }}>No applicants yet.</p> : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {recentApps.map(app => (
                                    <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' }}>{app.applicantName || 'Candidate'}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{app.jobTitle}</div>
                                        </div>
                                        <span style={{ fontSize: '0.75rem', padding: '4px 12px', borderRadius: '20px', backgroundColor: app.status === 'shortlisted' ? '#f5f3ff' : app.status === 'hired' ? '#f0fdf4' : '#f8fafc', color: app.status === 'shortlisted' ? '#7c3aed' : app.status === 'hired' ? '#16a34a' : '#64748b', fontWeight: 700 }}>
                                            {app.status || 'pending'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* â”€â”€ BOTTOM ACTION BUTTONS â”€â”€ */}
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '32px' }}>
                    <Link to="/company/manage-jobs" style={{
                        background: 'white', color: '#1e293b', textDecoration: 'none',
                        padding: '14px 28px', borderRadius: '16px', border: '1px solid #e2e8f0',
                        fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
                    }}>
                        <FiList /> Manage Active Jobs
                    </Link>
                    <Link to="/company/analytics" style={{
                        background: 'white', color: '#1e293b', textDecoration: 'none',
                        padding: '14px 28px', borderRadius: '16px', border: '1px solid #e2e8f0',
                        fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.02)'
                    }}>
                        <FiTrendingUp /> Recruitment Analytics
                    </Link>
                </div>
            </div>
        </div>
    );
}
