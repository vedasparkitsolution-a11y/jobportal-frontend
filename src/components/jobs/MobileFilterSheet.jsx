import { useEffect, useRef } from 'react';
import { FiX, FiRotateCcw, FiCheck } from 'react-icons/fi';

const SORT_OPTIONS = [
    { label: 'Recommended', value: 'recommended' },
    { label: 'Latest First', value: 'latest' },
    { label: 'Salary: High to Low', value: 'salary_desc' },
    { label: 'Nearest Distance', value: 'nearest' }
];

const SALARY_OPTIONS = [
    { label: 'Any Salary', value: '' },
    { label: 'Up to ₹25k / mo', value: 'up_to_3l' },
    { label: '₹25k - ₹50k / mo', value: '3l_6l' },
    { label: '₹50k - ₹1L / mo', value: '6l_12l' },
    { label: 'Above ₹1L / mo', value: 'above_12l' }
];

const JOB_TYPE_OPTIONS = [
    { label: 'All Types', value: '' },
    { label: 'Full-Time', value: 'Full-Time' },
    { label: 'Part-Time', value: 'Part-Time' },
    { label: 'Internship', value: 'Internship' },
    { label: 'Contract', value: 'Contract' }
];

const EXPERIENCE_OPTIONS = [
    { label: 'All Levels', value: '' },
    { label: 'Student / Intern', value: 'student' },
    { label: 'Fresher (0 - 1 Yr)', value: 'fresher' },
    { label: '1 - 3 Years', value: 'experienced' },
    { label: '3+ Years Senior', value: 'senior' }
];

const EDUCATION_OPTIONS = [
    { label: 'Any Education', value: '' },
    { label: 'Diploma / 12th Pass', value: 'Diploma' },
    { label: 'Any Graduate', value: 'Graduate' },
    { label: 'B.E. / B.Tech', value: "Bachelor's" },
    { label: "Master's / MBA", value: "Master's" }
];

const WORK_MODE_OPTIONS = [
    { label: 'All Modes', value: '' },
    { label: 'On-Site', value: 'Onsite' },
    { label: 'Remote / WFH', value: 'Remote' },
    { label: 'Hybrid', value: 'Hybrid' }
];

const DATE_POSTED_OPTIONS = [
    { label: 'Any Time', value: '' },
    { label: 'Past 24 Hours', value: '1' },
    { label: 'Past 3 Days', value: '3' },
    { label: 'Past 7 Days', value: '7' },
    { label: 'Past 30 Days', value: '30' }
];

export default function MobileFilterSheet({
    isOpen,
    focusSection,
    filters,
    sortBy,
    resultCount,
    onFilterChange,
    onSortChange,
    onClearAll,
    onClose
}) {
    const bodyRef = useRef(null);

    useEffect(() => {
        if (!isOpen || !focusSection || !bodyRef.current) return;
        const target = bodyRef.current.querySelector(`[data-filter-section="${focusSection}"]`);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [isOpen, focusSection]);

    if (!isOpen) return null;

    const sections = [
        {
            id: 'sort',
            title: 'Sort By',
            value: sortBy,
            options: SORT_OPTIONS,
            onSelect: onSortChange
        },
        {
            id: 'salary',
            title: 'Monthly Salary',
            value: filters.salary,
            options: SALARY_OPTIONS,
            onSelect: (val) => onFilterChange('salary', val)
        },
        {
            id: 'jobType',
            title: 'Job Type',
            value: filters.jobType,
            options: JOB_TYPE_OPTIONS,
            onSelect: (val) => onFilterChange('jobType', val)
        },
        {
            id: 'level',
            title: 'Experience Level',
            value: filters.level,
            options: EXPERIENCE_OPTIONS,
            onSelect: (val) => onFilterChange('level', val)
        },
        {
            id: 'education',
            title: 'Education',
            value: filters.education,
            options: EDUCATION_OPTIONS,
            onSelect: (val) => onFilterChange('education', val)
        },
        {
            id: 'workMode',
            title: 'Work Mode',
            value: filters.workMode,
            options: WORK_MODE_OPTIONS,
            onSelect: (val) => onFilterChange('workMode', val)
        },
        {
            id: 'datePosted',
            title: 'Date Posted',
            value: filters.datePosted,
            options: DATE_POSTED_OPTIONS,
            onSelect: (val) => onFilterChange('datePosted', val)
        }
    ];

    return (
        <div className="mfj-sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Job Filters">
            <div className="mfj-sheet-panel" onClick={(e) => e.stopPropagation()}>
                <div className="mfj-sheet-handle" />
                <div className="mfj-sheet-header">
                    <h3>Filters &amp; Sort</h3>
                    <button type="button" className="mfj-sheet-close" onClick={onClose} aria-label="Close filters">
                        <FiX size={20} />
                    </button>
                </div>

                <div className="mfj-sheet-body" ref={bodyRef}>
                    {sections.map((sec) => (
                        <div key={sec.id} className="mfj-sheet-group" data-filter-section={sec.id}>
                            <h4 className="mfj-sheet-group-title">{sec.title}</h4>
                            <div className="mfj-sheet-chips">
                                {sec.options.map((opt) => {
                                    const active = sec.value === opt.value;
                                    return (
                                        <button
                                            key={opt.value || 'all'}
                                            type="button"
                                            className={`mfj-sheet-chip ${active ? 'active' : ''}`}
                                            onClick={() => sec.onSelect(opt.value)}
                                        >
                                            {active && <FiCheck size={13} />}
                                            <span>{opt.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mfj-sheet-footer">
                    <button type="button" className="mfj-sheet-reset" onClick={onClearAll}>
                        <FiRotateCcw size={15} />
                        <span>Clear All</span>
                    </button>
                    <button type="button" className="mfj-sheet-apply" onClick={onClose}>
                        Show {resultCount} Job{resultCount === 1 ? '' : 's'}
                    </button>
                </div>
            </div>
        </div>
    );
}
