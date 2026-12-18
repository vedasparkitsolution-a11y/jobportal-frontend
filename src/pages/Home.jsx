import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiSearch,
    FiBriefcase,
    FiUsers,
    FiShield,
    FiTrendingUp,
    FiCheckCircle,
    FiMapPin,
    FiZap,
    FiArrowRight,
    FiCpu,
    FiCode,
    FiDollarSign,
    FiPenTool,
    FiSettings,
    FiGlobe
} from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import EmployerLoginModal from '../components/company/EmployerLoginModal';
import CandidateAuthModal from '../components/jobseeker/CandidateAuthModal';
import SEOHead from '../components/SEOHead';

const TRENDING_ROLES = [
    'Software Engineer',
    'HR Recruiter',
    'Sales Executive',
    'Data Analyst',
    'Remote'
];

export default function Home() {
    const [jobTitle, setJobTitle] = useState('');
    const [location, setLocation] = useState('');
    const [isEmployerModalOpen, setIsEmployerModalOpen] = useState(false);
    const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
    const navigate = useNavigate();
    const { currentUser, userRole } = useAuth();
    const { t } = useLanguage();

    function handleSearch(e) {
        e.preventDefault();
        navigate(`/jobs?keyword=${encodeURIComponent(jobTitle)}&location=${encodeURIComponent(location)}`);
    }

    function handleCandidateAction() {
        if (currentUser && (userRole === 'jobseeker' || userRole === 'candidate')) {
            navigate('/jobseeker');
            return;
        }
        setIsCandidateModalOpen(true);
    }

    function handleEmployerAction() {
        if (currentUser && (userRole === 'company' || userRole === 'employer')) {
            navigate('/company');
            return;
        }
        setIsEmployerModalOpen(true);
    }

    const fadeUp = {
        hidden: { opacity: 0, y: 24 },
        visible: (i = 0) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' }
        })
    };

    const categories = [
        { icon: <FiCode />, title: t('home.techCategory', 'Technology & IT'), meta: '180+ Roles', query: 'Developer' },
        { icon: <FiUsers />, title: t('home.hrCategory', 'HR & Consultancy'), meta: '65+ Roles', query: 'HR' },
        { icon: <FiTrendingUp />, title: t('home.salesCategory', 'Sales & Marketing'), meta: '95+ Roles', query: 'Sales' },
        { icon: <FiDollarSign />, title: t('home.financeCategory', 'Finance & Banking'), meta: '55+ Roles', query: 'Finance' },
        { icon: <FiPenTool />, title: t('home.designCategory', 'Design & Creative'), meta: '40+ Roles', query: 'Design' },
        { icon: <FiSettings />, title: t('home.engineeringCategory', 'Engineering'), meta: '75+ Roles', query: 'Engineer' }
    ];

    const platformPillars = [
        {
            icon: <FiShield />,
            title: t('home.whyChoose1Title', 'Verified Employers Only'),
            desc: t('home.whyChoose1Desc', 'All companies are strictly vetted with approved access verification.')
        },
        {
            icon: <FiCheckCircle />,
            title: t('home.whyChoose2Title', 'Instant Application Tracking'),
            desc: t('home.whyChoose2Desc', 'Track your hiring progress from review to offer in real time.')
        },
        {
            icon: <FiCpu />,
            title: 'AI Career & Skill Matching',
            desc: 'Analyze resumes, uncover skill gaps, and get matched with high-fit opportunities.'
        },
        {
            icon: <FiGlobe />,
            title: 'Multilingual & Mentorship Ready',
            desc: 'Use Vedaspark in English, Tamil, Hindi, or Telugu with 1-on-1 career coaching.'
        }
    ];

    const orgSchema = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Vedaspark.pro',
        url: 'https://www.vedaspark.pro',
        logo: 'https://www.vedaspark.pro/images/vedaspark-logo.png',
        description:
            'Vedaspark.pro - Leading Job, HR Consultancy & Placement Portal connecting top candidate talent with verified hiring employers.',
        sameAs: ['https://facebook.com', 'https://twitter.com', 'https://linkedin.com']
    };

    return (
        <>
            <SEOHead
                title="Vedaspark.pro | JOB | CONSULTANCY | PLACEMENT"
                description="Search thousands of verified jobs in Tech, Sales, HR & Finance. Recruit top talent with Vedaspark consultancy & placement solutions."
                keywords="jobs in india, tech jobs, developer hiring, remote jobs, career analyzer, vedaspark, job portal, placement"
                jsonLd={orgSchema}
            />

            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    <motion.div
                        className="hero-pill-badge"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                    >
                        <FiZap /> {t('home.heroTag', 'Connecting Talent with Opportunity')}
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        {t('home.heroTitle', 'Find Your')}{' '}
                        <span className="gradient-text">{t('home.heroTitleHighlight', 'Dream Job')}</span>{' '}
                        {t('home.heroTitleEnd', 'Today')}
                    </motion.h1>

                    <motion.p
                        className="hero-lead"
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.12 }}
                    >
                        {t(
                            'home.heroSubtitle',
                            'Search thousands of job listings from top companies around the world. Verified employers, instant matching, and dedicated career mentors.'
                        )}
                    </motion.p>

                    {/* Search Bar */}
                    <motion.form
                        className="hero-search"
                        onSubmit={handleSearch}
                        initial={{ opacity: 0, y: 18, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.22 }}
                    >
                        <div className="search-input-wrapper">
                            <FiBriefcase className="search-icon" />
                            <input
                                type="text"
                                placeholder={t('home.searchKeywordPlaceholder', 'Job title, skill, or keyword...')}
                                value={jobTitle}
                                onChange={(e) => setJobTitle(e.target.value)}
                            />
                        </div>
                        <div className="search-input-divider" />
                        <div className="search-input-wrapper">
                            <FiMapPin className="search-icon" />
                            <input
                                type="text"
                                placeholder={t('home.searchLocationPlaceholder', 'Location / City...')}
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="search-btn">
                            <FiSearch /> {t('home.searchButton', 'Search Jobs')}
                        </button>
                    </motion.form>

                    {/* Trending Role Quick-Chips */}
                    <motion.div
                        className="hero-trending-chips"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.32 }}
                    >
                        <span className="trending-label">{t('home.popularSearches', 'Popular')}:</span>
                        {TRENDING_ROLES.map((term) => (
                            <Link
                                key={term}
                                to={`/jobs?keyword=${encodeURIComponent(term)}`}
                                className="trending-chip"
                            >
                                {term}
                            </Link>
                        ))}
                    </motion.div>

                    {/* Primary Hero Actions */}
                    <motion.div
                        className="hero-cta-buttons"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.38 }}
                    >
                        <Link to="/jobs" className="btn btn-primary btn-lg hero-cta-search">
                            <FiSearch /> {t('jobs.browseTitle', 'Explore Open Vacancies')}
                        </Link>
                        <button
                            type="button"
                            onClick={handleEmployerAction}
                            className="btn btn-secondary btn-lg hero-cta-employer"
                        >
                            <FiBriefcase /> {t('home.ctaEmployerBtn', 'Post Jobs as Employer')}
                        </button>
                    </motion.div>

                    {/* 3-Column Metrics Strip */}
                    <motion.div
                        className="hero-stats"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.45 }}
                    >
                        <div className="hero-stat">
                            <div className="stat-number">500+</div>
                            <div className="stat-label">{t('home.statsJobs', 'Active Jobs')}</div>
                        </div>
                        <div className="hero-stat">
                            <div className="stat-number">200+</div>
                            <div className="stat-label">{t('home.statsCompanies', 'Top Companies')}</div>
                        </div>
                        <div className="hero-stat">
                            <div className="stat-number">10K+</div>
                            <div className="stat-label">{t('home.statsCandidates', 'Happy Candidates')}</div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Explore by Category */}
            <section className="categories-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.25 }}
                        variants={fadeUp}
                    >
                        <span className="section-eyebrow">Career Opportunities</span>
                        <h2>{t('home.categoriesTitle', 'Browse by Category')}</h2>
                        <p>{t('home.categoriesSubtitle', 'Explore verified job vacancies across high-demand industries.')}</p>
                    </motion.div>

                    <div className="categories-grid">
                        {categories.map((cat, idx) => (
                            <motion.div
                                key={cat.title}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <Link
                                    to={`/jobs?keyword=${encodeURIComponent(cat.query)}`}
                                    className="category-card"
                                >
                                    <div className="category-icon">{cat.icon}</div>
                                    <div className="category-body">
                                        <h3>{cat.title}</h3>
                                        <span>{cat.meta}</span>
                                    </div>
                                    <FiArrowRight className="category-arrow" />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Dual Spotlight + Platform Advantage */}
            <section className="features-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.25 }}
                        variants={fadeUp}
                    >
                        <span className="section-eyebrow">Built for Speed &amp; Trust</span>
                        <h2>{t('home.whyChooseTitle', 'Why Choose Vedaspark.pro?')}</h2>
                        <p>
                            {t(
                                'home.whyChooseSubtitle',
                                'One connected ecosystem for job discovery, HR consultancy, skill assessment, and placement.'
                            )}
                        </p>
                    </motion.div>

                    {/* Dual Role Spotlight */}
                    <div className="role-spotlight-grid">
                        <motion.div
                            className="spotlight-card spotlight-candidate"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUp}
                        >
                            <span className="spotlight-tag">For Job Seekers</span>
                            <h3>Launch Your Next Career Move</h3>
                            <p>
                                Discover vetted roles, benchmark your skills with our AI Career Analyzer, and track
                                every application from shortlist to offer.
                            </p>
                            <ul className="spotlight-list">
                                <li><FiCheckCircle /> Verified companies with zero spam or fake listings</li>
                                <li><FiCheckCircle /> 1-on-1 resume teardowns &amp; mock interviews</li>
                                <li><FiCheckCircle /> Instant match scores &amp; live interview alerts</li>
                            </ul>
                            <button
                                type="button"
                                onClick={handleCandidateAction}
                                className="btn btn-primary"
                            >
                                <FiUsers /> {t('home.ctaCandidateBtn', 'Create Free Candidate Profile')}
                            </button>
                        </motion.div>

                        <motion.div
                            className="spotlight-card spotlight-employer"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            custom={1}
                            variants={fadeUp}
                        >
                            <span className="spotlight-tag spotlight-tag-dark">For Employers &amp; HR</span>
                            <h3>Hire Verified Talent Faster</h3>
                            <p>
                                Post openings, screen applicants with custom assessments, and collaborate across an
                                organized Kanban hiring pipeline.
                            </p>
                            <ul className="spotlight-list">
                                <li><FiCheckCircle /> Pre-screened candidates matched to job requirements</li>
                                <li><FiCheckCircle /> Integrated skill tests &amp; interview scheduling</li>
                                <li><FiCheckCircle /> Dedicated Vedaspark HR consultancy &amp; placement support</li>
                            </ul>
                            <button
                                type="button"
                                onClick={handleEmployerAction}
                                className="btn spotlight-dark-btn"
                            >
                                <FiBriefcase /> {t('home.ctaEmployerBtn', 'Post Jobs as Employer')}
                            </button>
                        </motion.div>
                    </div>

                    {/* 4-Pillar Compact Grid */}
                    <div className="pillars-grid">
                        {platformPillars.map((f, i) => (
                            <motion.div
                                key={f.title}
                                className="feature-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                custom={i}
                                variants={fadeUp}
                            >
                                <div className="feature-icon">{f.icon}</div>
                                <div className="feature-card-body">
                                    <h3>{f.title}</h3>
                                    <p>{f.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Trusted Companies */}
            <section className="trusted-section">
                <div className="container">
                    <motion.p
                        className="trusted-eyebrow"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        variants={fadeUp}
                    >
                        {t('home.featuredJobsSubtitle', 'Trusted by leading hiring teams')}
                    </motion.p>
                    <div className="trusted-logos">
                        {['Google', 'Microsoft', 'Amazon', 'TCS', 'Infosys', 'Wipro'].map((name) => (
                            <span key={name}>{name}</span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Floating Gradient CTA Card */}
            <section className="cta-band-wrapper">
                <div className="container">
                    <div className="cta-section cta-card-rounded">
                        <motion.h2
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={fadeUp}
                        >
                            {t('home.ctaTitle', 'Ready to Take the Next Step in Your Career?')}
                        </motion.h2>
                        <motion.p
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            custom={1}
                            variants={fadeUp}
                        >
                            {t(
                                'home.ctaSubtitle',
                                'Create a candidate profile in less than 2 minutes and let top recruiters discover you.'
                            )}
                        </motion.p>
                        <motion.div
                            className="cta-actions-row"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            custom={2}
                            variants={fadeUp}
                        >
                            <button
                                type="button"
                                onClick={handleCandidateAction}
                                className="btn btn-white btn-lg"
                                style={{ cursor: 'pointer' }}
                            >
                                <FiUsers /> {t('home.ctaCandidateBtn', 'Create Free Candidate Profile')}
                            </button>
                            <button
                                type="button"
                                onClick={handleEmployerAction}
                                className="btn btn-outline btn-lg"
                                style={{
                                    color: 'white',
                                    borderColor: 'rgba(255,255,255,0.55)',
                                    cursor: 'pointer'
                                }}
                            >
                                <FiBriefcase /> {t('home.ctaEmployerBtn', 'Post Jobs as Employer')}
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            <EmployerLoginModal isOpen={isEmployerModalOpen} onClose={() => setIsEmployerModalOpen(false)} />
            <CandidateAuthModal isOpen={isCandidateModalOpen} onClose={() => setIsCandidateModalOpen(false)} />
        </>
    );
}
