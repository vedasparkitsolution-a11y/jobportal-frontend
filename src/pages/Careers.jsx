import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiBriefcase,
    FiMapPin,
    FiClock,
    FiUsers,
    FiSearch,
    FiCheckCircle,
    FiArrowRight,
    FiAward,
    FiHeart,
    FiTrendingUp,
    FiCpu,
    FiSend,
    FiGlobe,
    FiUpload
} from 'react-icons/fi';
import SEOHead from '../components/SEOHead';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

const STORAGE_KEY = 'vedaspark_career_applications';

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' }
    })
};

const PERKS = [
    {
        icon: <FiGlobe />,
        title: 'Hybrid & Flexible Work',
        description: 'Collaborate from our Tamil Nadu hubs or work remotely with outcome-focused schedules.'
    },
    {
        icon: <FiTrendingUp />,
        title: 'High-Impact Career Growth',
        description: 'Grow alongside a fast-moving HR tech platform helping 10K+ job seekers and 200+ companies.'
    },
    {
        icon: <FiCpu />,
        title: 'Modern Tech & Ownership',
        description: 'Ship real features across React, Node.js, AI Career Analysis, and live recruitment workflows.'
    },
    {
        icon: <FiHeart />,
        title: 'Wellness & Learning Support',
        description: 'Comprehensive health coverage, mentorship stipends, and certification reimbursements.'
    }
];

const HIRING_STEPS = [
    {
        step: '01',
        title: 'Application Review',
        description: 'We review your profile, portfolio, or HR track record within 3 business days.'
    },
    {
        step: '02',
        title: 'Practical Assessment',
        description: 'A role-relevant coding exercise, placement case study, or mentoring walkthrough.'
    },
    {
        step: '03',
        title: 'Team Conversation',
        description: 'Meet the hiring manager and peers to align on craft, values, and impact.'
    },
    {
        step: '04',
        title: 'Offer & Onboarding',
        description: 'Receive a transparent offer and join our structured 2-week onboarding.'
    }
];

const OPEN_POSITIONS = [
    {
        id: 'vs-eng-fullstack',
        title: 'Full-Stack React & Node.js Engineer',
        department: 'Engineering',
        location: 'Chennai / Remote (India)',
        type: 'Full-Time',
        experience: '2–5 Years',
        salary: '₹8 LPA – ₹16 LPA',
        summary:
            'Build scalable candidate and employer workflows across our React + Vite frontend and Express/SQLite/PostgreSQL backend.',
        responsibilities: [
            'Develop responsive dashboard modules for job seekers, employers, and platform admins.',
            'Design reliable REST APIs, authentication flows, and Razorpay subscription integrations.',
            'Collaborate with product and HR teams to improve job matching and application pipelines.'
        ],
        requirements: [
            'Strong proficiency in React, JavaScript (ES6+), Node.js, and Express.',
            'Experience with relational databases (SQLite, PostgreSQL, or MySQL) and Firebase Auth.',
            'Passion for clean UI, accessibility, and performance optimization.'
        ]
    },
    {
        id: 'vs-hr-consultant',
        title: 'Senior HR & Placement Consultant',
        department: 'HR & Placement',
        location: 'Chennai / Coimbatore',
        type: 'Full-Time',
        experience: '3–6 Years',
        salary: '₹6 LPA – ₹11 LPA',
        summary:
            'Partner with verified hiring companies to source, screen, and place top talent across Tech, Sales, Operations, and Finance.',
        responsibilities: [
            'Manage end-to-end recruitment mandates for enterprise and startup employer accounts.',
            'Conduct structured candidate screening and coordinate interview pipelines.',
            'Maintain high employer satisfaction and placement conversion metrics.'
        ],
        requirements: [
            'Proven experience in recruitment consultancy, technical hiring, or campus/lateral placements.',
            'Excellent stakeholder communication and candidate relationship skills.',
            'Familiarity with ATS/Kanban hiring pipelines and assessment-led screening.'
        ]
    },
    {
        id: 'vs-career-mentor',
        title: 'Career Mentor & Interview Coach',
        department: 'HR & Placement',
        location: 'Remote (India)',
        type: 'Full-Time / Part-Time',
        experience: '4+ Years',
        salary: '₹5 LPA – ₹10 LPA',
        summary:
            'Guide job seekers through 1-on-1 resume teardowns, mock interviews, and personalized career roadmaps.',
        responsibilities: [
            'Run live mock interview drills for software, product, and corporate roles.',
            'Provide actionable feedback on resumes, skill gaps, and Career Analyzer reports.',
            'Host interactive webinars and publish career preparation guides.'
        ],
        requirements: [
            'Prior experience interviewing or mentoring candidates in tech or corporate domains.',
            'Empathy, clarity, and ability to tailor advice to freshers and mid-level professionals.',
            'Fluency in English plus Tamil, Hindi, or Telugu is a strong plus.'
        ]
    },
    {
        id: 'vs-eng-ai-matching',
        title: 'AI & Resume Parsing Specialist',
        department: 'Engineering',
        location: 'Remote (India)',
        type: 'Full-Time',
        experience: '2–4 Years',
        salary: '₹9 LPA – ₹15 LPA',
        summary:
            'Enhance our Career Analyzer, skill extraction engine, and candidate-to-job compatibility scoring algorithms.',
        responsibilities: [
            'Improve PDF/DOCX resume parsing accuracy across diverse Indian & global resume formats.',
            'Refine skill taxonomy, career path recommendations, and match-score weighting.',
            'Evaluate recommendation quality using real feedback loops and assessment outcomes.'
        ],
        requirements: [
            'Hands-on experience with NLP, document parsing (PDF.js/Python), and ranking heuristics.',
            'Strong JavaScript/TypeScript or Python engineering background.',
            'Data-driven mindset for measuring match relevance.'
        ]
    },
    {
        id: 'vs-design-uiux',
        title: 'UI/UX Product Designer',
        department: 'Product & Design',
        location: 'Hybrid • Chennai / Remote',
        type: 'Full-Time',
        experience: '2–5 Years',
        salary: '₹7 LPA – ₹13 LPA',
        summary:
            'Craft intuitive, multilingual experiences for job search, career analysis, assessments, and employer hiring suites.',
        responsibilities: [
            'Design clear, high-trust flows for candidate onboarding, job applications, and employer pipelines.',
            'Maintain a cohesive white & skyblue design system across web and mobile surfaces.',
            'Validate prototypes through usability testing with job seekers and HR recruiters.'
        ],
        requirements: [
            'Strong portfolio demonstrating web application and dashboard UX design.',
            'Proficiency in Figma and understanding of responsive CSS and accessibility.',
            'Experience designing multi-language interfaces is a plus.'
        ]
    },
    {
        id: 'vs-growth-employer',
        title: 'Employer Success & Partnerships Executive',
        department: 'Growth & Support',
        location: 'Chennai / Bengaluru',
        type: 'Full-Time',
        experience: '1–4 Years',
        salary: '₹4.5 LPA – ₹8.5 LPA',
        summary:
            'Onboard verified employers onto Vedaspark.pro, drive recruitment plan adoption, and ensure hiring success.',
        responsibilities: [
            'Verify new company registrations in line with Vedaspark anti-fraud standards.',
            'Help HR teams launch job postings, skill assessments, and subscription plans.',
            'Build long-term B2B relationships across IT, SaaS, manufacturing, and consulting sectors.'
        ],
        requirements: [
            'Experience in B2B SaaS customer success, recruitment sales, or HR partnerships.',
            'Strong verbal and written communication skills in English and regional languages.',
            'Goal-oriented, organized, and customer-centric approach.'
        ]
    }
];

const DEPARTMENTS = ['All', 'Engineering', 'HR & Placement', 'Product & Design', 'Growth & Support'];

function getSavedApplications() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export default function Careers() {
    const { addToast } = useToast();
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeRole, setActiveRole] = useState(null);
    const [appliedRoleIds, setAppliedRoleIds] = useState(() =>
        getSavedApplications().map((item) => item.roleId)
    );

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        experience: '',
        portfolioUrl: '',
        resumeName: '',
        coverNote: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const filteredPositions = useMemo(() => {
        return OPEN_POSITIONS.filter((role) => {
            const matchesDept =
                selectedDepartment === 'All' || role.department === selectedDepartment;
            const query = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !query ||
                role.title.toLowerCase().includes(query) ||
                role.department.toLowerCase().includes(query) ||
                role.location.toLowerCase().includes(query) ||
                role.summary.toLowerCase().includes(query);
            return matchesDept && matchesSearch;
        });
    }, [selectedDepartment, searchQuery]);

    function openApplyModal(role) {
        setActiveRole(role);
        setFormData({
            fullName: '',
            email: '',
            phone: '',
            experience: '',
            portfolioUrl: '',
            resumeName: '',
            coverNote: ''
        });
    }

    function openGeneralApplication() {
        openApplyModal({
            id: 'vs-general-application',
            title: 'General / Spontaneous Application',
            department: 'Any Team',
            location: 'Chennai / Remote (India)',
            type: 'Full-Time / Part-Time',
            experience: 'All Levels',
            salary: 'Competitive',
            summary:
                "Don't see an exact role match? Tell us how you can contribute to Vedaspark.pro's mission in engineering, HR consultancy, mentorship, or growth.",
            responsibilities: [],
            requirements: []
        });
    }

    function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (file) {
            setFormData((prev) => ({ ...prev, resumeName: file.name }));
        }
    }

    function handleSubmitApplication(e) {
        e.preventDefault();
        if (!activeRole) return;

        if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
            addToast('Please fill in your name, email, and phone number.', 'error');
            return;
        }

        setSubmitting(true);
        try {
            const existing = getSavedApplications();
            const record = {
                roleId: activeRole.id,
                roleTitle: activeRole.title,
                department: activeRole.department,
                ...formData,
                submittedAt: new Date().toISOString()
            };
            const updated = [...existing.filter((item) => item.roleId !== activeRole.id), record];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setAppliedRoleIds((prev) =>
                prev.includes(activeRole.id) ? prev : [...prev, activeRole.id]
            );
            addToast(`Application submitted for ${activeRole.title}!`, 'success');
            setActiveRole(null);
        } catch {
            addToast('Unable to save your application right now. Please email vedasparkitsolution@gmail.com.', 'error');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="info-page">
            <SEOHead
                title="Careers"
                description="Join the Vedaspark.pro team! Explore open roles in Engineering, HR & Placement Consultancy, Career Mentorship, Product Design, and Growth."
                keywords="vedaspark careers, jobs at vedaspark, hr consultant jobs, react engineer jobs chennai, career mentor jobs"
            />

            {/* Hero */}
            <section className="info-hero">
                <div className="container info-hero-inner">
                    <motion.div
                        className="info-badge"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                    >
                        <FiAward /> Careers at Vedaspark.pro
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.08 }}
                    >
                        Build the Future of <span className="gradient-text">Careers &amp; Hiring</span>
                    </motion.h1>

                    <motion.p
                        className="info-hero-subtitle"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.16 }}
                    >
                        Join our engineers, HR placement consultants, and career mentors on a mission to connect
                        ambitious talent with verified employers across India.
                    </motion.p>

                    <motion.div
                        className="info-hero-actions"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.24 }}
                    >
                        <a href="#open-positions" className="btn btn-primary">
                            View Open Positions ({OPEN_POSITIONS.length}) <FiArrowRight />
                        </a>
                        <Link to="/about" className="btn btn-secondary">
                            Learn About Us
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Note for Job Seekers looking for Partner Jobs */}
            <section className="careers-banner-strip">
                <div className="container">
                    <div className="careers-portal-callout">
                        <div className="careers-callout-text">
                            <FiBriefcase />
                            <span>
                                <strong>Looking for jobs at partner companies?</strong> Browse 500+ verified
                                openings across Tech, Sales, HR &amp; Finance on our Job Portal.
                            </span>
                        </div>
                        <Link to="/jobs" className="about-inline-link">
                            Browse Partner Jobs <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Why Work With Us */}
            <section className="info-section bg-white-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp}
                    >
                        <h2>Why Build Your Career at Vedaspark.pro</h2>
                        <p>We invest in people who care deeply about candidate trust, craft, and measurable outcomes.</p>
                    </motion.div>

                    <div className="values-grid">
                        {PERKS.map((perk, idx) => (
                            <motion.div
                                key={perk.title}
                                className="info-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <div className="info-card-icon">{perk.icon}</div>
                                <h3>{perk.title}</h3>
                                <p>{perk.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Open Positions */}
            <section id="open-positions" className="info-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp}
                    >
                        <h2>Open Positions</h2>
                        <p>Filter by team or search by skill and location to find your next role at Vedaspark.pro.</p>
                    </motion.div>

                    {/* Filter Bar */}
                    <div className="careers-controls">
                        <div className="careers-dept-tabs" role="tablist" aria-label="Filter positions by department">
                            {DEPARTMENTS.map((dept) => (
                                <button
                                    key={dept}
                                    type="button"
                                    role="tab"
                                    aria-selected={selectedDepartment === dept}
                                    className={`careers-tab ${selectedDepartment === dept ? 'active' : ''}`}
                                    onClick={() => setSelectedDepartment(dept)}
                                >
                                    {dept}
                                </button>
                            ))}
                        </div>

                        <div className="careers-search-box">
                            <FiSearch className="careers-search-icon" />
                            <input
                                type="text"
                                placeholder="Search roles, skills, or location..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Search open positions"
                            />
                        </div>
                    </div>

                    {/* Roles Grid */}
                    {filteredPositions.length > 0 ? (
                        <div className="careers-roles-grid">
                            {filteredPositions.map((role, idx) => {
                                const isApplied = appliedRoleIds.includes(role.id);
                                return (
                                    <motion.div
                                        key={role.id}
                                        className="career-role-card"
                                        initial="hidden"
                                        whileInView="visible"
                                        viewport={{ once: true, amount: 0.1 }}
                                        custom={idx}
                                        variants={fadeUp}
                                    >
                                        <div className="career-role-top">
                                            <span className="career-dept-badge">{role.department}</span>
                                            {isApplied && (
                                                <span className="career-applied-badge">
                                                    <FiCheckCircle /> Applied
                                                </span>
                                            )}
                                        </div>

                                        <h3>{role.title}</h3>
                                        <p className="career-role-summary">{role.summary}</p>

                                        <div className="career-role-meta">
                                            <span>
                                                <FiMapPin /> {role.location}
                                            </span>
                                            <span>
                                                <FiClock /> {role.type}
                                            </span>
                                            <span>
                                                <FiUsers /> {role.experience}
                                            </span>
                                        </div>

                                        <div className="career-role-footer">
                                            <span className="career-salary">{role.salary}</span>
                                            <button
                                                type="button"
                                                className="btn btn-primary career-apply-btn"
                                                onClick={() => openApplyModal(role)}
                                            >
                                                {isApplied ? 'View / Update' : 'View & Apply'} <FiArrowRight />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="careers-empty-state">
                            <p>No roles matched &ldquo;{searchQuery}&rdquo; in {selectedDepartment}.</p>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => {
                                    setSelectedDepartment('All');
                                    setSearchQuery('');
                                }}
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Hiring Process */}
            <section className="info-section bg-white-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp}
                    >
                        <h2>Our Hiring Process</h2>
                        <p>Fast, respectful, and transparent—so you always know what comes next.</p>
                    </motion.div>

                    <div className="hiring-steps-grid">
                        {HIRING_STEPS.map((item, idx) => (
                            <motion.div
                                key={item.step}
                                className="hiring-step-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <div className="hiring-step-num">{item.step}</div>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Spontaneous Application CTA */}
            <section className="info-section">
                <div className="container">
                    <div className="about-contact-panel">
                        <div>
                            <span className="section-eyebrow">Open Talent Network</span>
                            <h2>Don&apos;t See the Exact Role?</h2>
                            <p>
                                We&apos;re always excited to meet talented engineers, placement specialists, and
                                career mentors. Send us a spontaneous application and tell us what you&apos;d love to
                                build at Vedaspark.pro.
                            </p>
                        </div>
                        <div className="about-contact-actions">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={openGeneralApplication}
                            >
                                <FiSend /> Submit General Application
                            </button>
                            <a href="mailto:vedasparkitsolution@gmail.com" className="btn btn-secondary">
                                Email Our Hiring Team
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Role Details & Application Modal */}
            <Modal
                isOpen={Boolean(activeRole)}
                onClose={() => setActiveRole(null)}
                title={activeRole ? activeRole.title : 'Apply'}
            >
                {activeRole && (
                    <div className="career-modal-body">
                        <div className="career-modal-meta">
                            <span><FiBriefcase /> {activeRole.department}</span>
                            <span><FiMapPin /> {activeRole.location}</span>
                            <span><FiClock /> {activeRole.type}</span>
                            <span><FiUsers /> {activeRole.experience}</span>
                        </div>

                        <p className="career-modal-summary">{activeRole.summary}</p>

                        {activeRole.responsibilities.length > 0 && (
                            <div className="career-modal-list">
                                <h4>Key Responsibilities</h4>
                                <ul>
                                    {activeRole.responsibilities.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {activeRole.requirements.length > 0 && (
                            <div className="career-modal-list">
                                <h4>Requirements</h4>
                                <ul>
                                    {activeRole.requirements.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <form className="career-apply-form" onSubmit={handleSubmitApplication}>
                            <h4>Apply for this Position</h4>

                            <div className="career-form-grid">
                                <div className="career-form-group">
                                    <label htmlFor="career-full-name">Full Name *</label>
                                    <input
                                        id="career-full-name"
                                        type="text"
                                        required
                                        placeholder="e.g. Priya Sharma"
                                        value={formData.fullName}
                                        onChange={(e) =>
                                            setFormData((p) => ({ ...p, fullName: e.target.value }))
                                        }
                                    />
                                </div>

                                <div className="career-form-group">
                                    <label htmlFor="career-email">Email Address *</label>
                                    <input
                                        id="career-email"
                                        type="email"
                                        required
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData((p) => ({ ...p, email: e.target.value }))
                                        }
                                    />
                                </div>

                                <div className="career-form-group">
                                    <label htmlFor="career-phone">Phone Number *</label>
                                    <input
                                        id="career-phone"
                                        type="tel"
                                        required
                                        placeholder="+91 98765 43210"
                                        value={formData.phone}
                                        onChange={(e) =>
                                            setFormData((p) => ({ ...p, phone: e.target.value }))
                                        }
                                    />
                                </div>

                                <div className="career-form-group">
                                    <label htmlFor="career-exp">Years of Experience</label>
                                    <input
                                        id="career-exp"
                                        type="text"
                                        placeholder="e.g. 3 years"
                                        value={formData.experience}
                                        onChange={(e) =>
                                            setFormData((p) => ({ ...p, experience: e.target.value }))
                                        }
                                    />
                                </div>
                            </div>

                            <div className="career-form-group">
                                <label htmlFor="career-portfolio">LinkedIn / GitHub / Portfolio URL</label>
                                <input
                                    id="career-portfolio"
                                    type="url"
                                    placeholder="https://linkedin.com/in/..."
                                    value={formData.portfolioUrl}
                                    onChange={(e) =>
                                        setFormData((p) => ({ ...p, portfolioUrl: e.target.value }))
                                    }
                                />
                            </div>

                            <div className="career-form-group">
                                <label htmlFor="career-resume">Attach Resume (PDF / DOCX)</label>
                                <label htmlFor="career-resume" className="career-file-upload">
                                    <FiUpload />
                                    <span>
                                        {formData.resumeName
                                            ? formData.resumeName
                                            : 'Choose resume file (optional)'}
                                    </span>
                                </label>
                                <input
                                    id="career-resume"
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={handleFileChange}
                                    style={{ display: 'none' }}
                                />
                            </div>

                            <div className="career-form-group">
                                <label htmlFor="career-note">Why Vedaspark.pro?</label>
                                <textarea
                                    id="career-note"
                                    rows={3}
                                    placeholder="Share a brief note about your relevant experience..."
                                    value={formData.coverNote}
                                    onChange={(e) =>
                                        setFormData((p) => ({ ...p, coverNote: e.target.value }))
                                    }
                                />
                            </div>

                            <div className="career-form-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setActiveRole(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submitting}
                                >
                                    <FiSend /> {submitting ? 'Submitting...' : 'Submit Application'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </Modal>
        </div>
    );
}
