import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiBriefcase, FiDollarSign, FiCalendar, FiBookmark } from 'react-icons/fi';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { isJobSaved, toggleSaveJob } from '../services/candidateService';
import { useToast } from './Toast';

function parseArray(val) {
    if (!val) return [];
    if (Array.isArray(val)) return val.map(s => String(s).trim()).filter(Boolean);
    if (typeof val === 'string') {
        return val.split(',').map(s => s.trim()).filter(Boolean);
    }
    return [String(val)];
}

export default function JobCard({ job, onSavedToggle }) {
    if (!job) return null;

    const { currentUser, userData } = useAuth();
    const { addToast } = useToast();
    const candidateId = currentUser?.uid || userData?.id || 'guest';
    const jobIdTarget = job.job_id || job.jobId || job.id;
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        let active = true;
        isJobSaved(candidateId, jobIdTarget).then(res => {
            if (active) setSaved(Boolean(res));
        });
        return () => { active = false; };
    }, [candidateId, jobIdTarget]);

    async function handleToggleSave(e) {
        e.preventDefault();
        e.stopPropagation();
        const res = await toggleSaveJob(candidateId, job);
        setSaved(res.isSaved);
        if (res.message) {
            addToast(res.message, res.isSaved ? 'success' : 'info');
        }
        if (typeof onSavedToggle === 'function') {
            onSavedToggle(jobIdTarget, res.isSaved);
        }
    }

    let deadline = null;
    let isExpired = false;
    try {
        if (job.deadline || job.application_deadline) {
            const dlStr = job.application_deadline || job.deadline;
            deadline = dlStr?.toDate ? dlStr.toDate() : new Date(dlStr);
            isExpired = deadline < new Date() && !isNaN(deadline.getTime());
        }
    } catch {
        deadline = null;
    }

    const skillsList = parseArray(job.required_skills || job.skills);
    const companyInitial = String(job.companyName || job.company_name || 'C').charAt(0).toUpperCase();

    return (
        <div className="job-card">
            <div className="job-card-header">
                <div className="job-card-company">
                    {job.companyLogo || job.company_logo ? (
                        <img
                            src={job.companyLogo || job.company_logo}
                            alt={job.companyName || job.company_name || 'Company'}
                            className="job-card-logo"
                            style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                objectFit: 'contain',
                                background: '#ffffff',
                                border: '1px solid #e2e8f0'
                            }}
                            onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                            }}
                        />
                    ) : null}
                    <div
                        className="job-card-logo-placeholder"
                        style={{
                            display: (job.companyLogo || job.company_logo) ? 'none' : 'flex',
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #6d28d9, #5b21b6)',
                            color: '#ffffff',
                            fontWeight: 800,
                            fontSize: '1.2rem',
                            alignItems: 'center',
                            justify: 'center'
                        }}
                    >
                        {companyInitial}
                    </div>
                    <div>
                        <h3 className="job-card-title">{job.title || job.jobTitle || job.job_title || 'Job Title'}</h3>
                        <p className="job-card-company-name">{job.companyName || job.company_name || 'Company'}</p>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {(job.hiring_priority === 'Urgent' || job.hiringPriority === 'Urgent') && (
                        <span style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 800 }}>
                            🔥 Urgent
                        </span>
                    )}
                    <span className={`job-type-badge ${(job.jobType || job.job_type || 'fulltime')?.toLowerCase().replace(/[\s-]/g, '')}`}>
                        {job.jobType || job.job_type || 'Full Time'}
                    </span>
                    <button
                        type="button"
                        onClick={handleToggleSave}
                        aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
                        title={saved ? 'Saved' : 'Save job'}
                        style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            border: saved ? '1.5px solid #6d28d9' : '1px solid #e2e8f0',
                            background: saved ? '#f5f3ff' : '#ffffff',
                            color: saved ? '#6d28d9' : '#64748b',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            flexShrink: 0
                        }}
                    >
                        <FiBookmark size={16} style={{ fill: saved ? '#6d28d9' : 'none' }} />
                    </button>
                </div>
            </div>

            <div className="job-card-meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <span className="meta-pill"><FiMapPin style={{ color: '#6d28d9' }} /> {job.location || job.job_location || 'Location Not Specified'}</span>
                {job.distance_km !== undefined && job.distance_km !== null && (
                    <span className="meta-pill" style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontWeight: 700 }}>
                        <FiMapPin style={{ color: '#2563eb' }} /> {job.distance_km === 0 ? '📍 Nearby (< 1 km)' : `📍 ${job.distance_km} km away`}
                    </span>
                )}
                <span className="meta-pill"><FiBriefcase style={{ color: '#6366f1' }} /> {job.experience || job.experience_type || 'Any Experience'}</span>
                <span className="meta-pill"><FiDollarSign style={{ color: '#10b981' }} /> {job.salary || job.salaryRange || 'Competitive Salary'}</span>
            </div>

            {skillsList.length > 0 && (
                <div className="job-card-skills">
                    {skillsList.slice(0, 4).map((skill, i) => (
                        <span key={i} className="skill-tag">{skill}</span>
                    ))}
                </div>
            )}

            <div className="job-card-footer">
                <span className={`job-card-deadline ${isExpired ? 'expired-text' : ''}`}>
                    <FiCalendar style={{ color: isExpired ? '#ef4444' : '#6d28d9' }} />
                    {!deadline ? 'Open Position' : isExpired ? 'Expired' : `Deadline: ${format(deadline, 'MMM dd, yyyy')}`}
                </span>
                <Link to={`/jobs/${jobIdTarget}`} className="btn btn-sm btn-primary view-details-btn">
                    View Details
                </Link>
            </div>
        </div>
    );
}
