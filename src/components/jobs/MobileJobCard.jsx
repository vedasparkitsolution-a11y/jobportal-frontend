import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FiMapPin,
    FiBriefcase,
    FiHeart,
    FiChevronRight,
    FiUsers,
    FiClock,
    FiNavigation
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { isJobSaved, toggleSaveJob } from '../../services/candidateService';
import { useToast } from '../Toast';
import { formatMonthlySalary, isNewJob, getVacancyCount } from '../../utils/jobHelpers';

export default function MobileJobCard({ job, distanceKm, onSavedToggle }) {
    const navigate = useNavigate();
    const { currentUser, userData } = useAuth();
    const { addToast } = useToast();

    if (!job) return null;

    const candidateId = currentUser?.uid || userData?.id || 'guest';
    const jobIdTarget = job.job_id || job.jobId || job.id;
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        let active = true;
        isJobSaved(candidateId, jobIdTarget).then((res) => {
            if (active) setSaved(Boolean(res));
        });
        return () => {
            active = false;
        };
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

    function openJobDetails() {
        navigate(`/jobs/${jobIdTarget}`);
    }

    const title = job.title || job.jobTitle || job.job_title || 'Job Opening';
    const companyName = job.companyName || job.company_name || 'Verified Employer';
    const location = job.location || job.job_location || job.city || 'India';
    const jobType = job.jobType || job.job_type || 'Full-Time';
    const workMode = job.workMode || job.location_type || '';
    const vacancies = getVacancyCount(job);
    const monthlySalary = formatMonthlySalary(job);
    const isFresh = isNewJob(job);
    const isUrgent = job.hiring_priority === 'Urgent' || job.hiringPriority === 'Urgent';
    const resolvedDistance =
        distanceKm !== undefined && distanceKm !== null
            ? distanceKm
            : job.distance_km !== undefined && job.distance_km !== null
            ? job.distance_km
            : null;
    const hasLogo = Boolean(job.companyLogo || job.company_logo);
    const [imgError, setImgError] = useState(false);

    return (
        <article
            className="mfj-job-card"
            onClick={openJobDetails}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openJobDetails();
                }
            }}
            aria-label={`${title} at ${companyName}`}
        >
            {/* Top row: Badges & Save Heart */}
            <div className="mfj-card-top">
                <div className="mfj-card-badges">
                    {isFresh && <span className="mfj-badge-new">New Job</span>}
                    {isUrgent && <span className="mfj-badge-urgent">Urgent</span>}
                    <span className="mfj-badge-type">{jobType}</span>
                </div>
                <button
                    type="button"
                    className={`mfj-heart-btn ${saved ? 'saved' : ''}`}
                    onClick={handleToggleSave}
                    aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
                >
                    <FiHeart className="mfj-heart-icon" />
                </button>
            </div>

            {/* Company logo + Title + Company name */}
            <div className="mfj-card-main">
                <div className="mfj-logo-box">
                    {hasLogo && !imgError ? (
                        <img
                            src={job.companyLogo || job.company_logo}
                            alt={companyName}
                            className="mfj-logo-img"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className="mfj-logo-fallback" aria-hidden="true">
                            <FiBriefcase size={20} />
                        </div>
                    )}
                </div>

                <div className="mfj-title-group">
                    <h3 className="mfj-job-title">{title}</h3>
                    <p className="mfj-company-name">{companyName}</p>
                    <div className="mfj-salary-line">{monthlySalary}</div>
                </div>
            </div>

            {/* Location, Distance, Vacancies & Work Mode */}
            <div className="mfj-meta-row">
                <span className="mfj-meta-chip">
                    <FiMapPin size={13} />
                    <span>{location}</span>
                </span>
                {resolvedDistance !== null && (
                    <span className="mfj-meta-chip mfj-meta-distance">
                        <FiNavigation size={12} />
                        <span>{resolvedDistance === 0 ? 'Nearby (<1 km)' : `${resolvedDistance} km`}</span>
                    </span>
                )}
                <span className="mfj-meta-chip">
                    <FiUsers size={13} />
                    <span>
                        {vacancies} {vacancies === 1 ? 'Vacancy' : 'Vacancies'}
                    </span>
                </span>
                {workMode && (
                    <span className="mfj-meta-chip">
                        <FiClock size={12} />
                        <span>{workMode}</span>
                    </span>
                )}
            </div>

            {/* Card Footer CTA */}
            <div className="mfj-card-footer">
                <span className="mfj-exp-text">
                    {job.experience || job.experience_type || 'Any Experience'}
                </span>
                <span className="mfj-details-link">
                    <span>View Details</span>
                    <FiChevronRight size={17} />
                </span>
            </div>
        </article>
    );
}
