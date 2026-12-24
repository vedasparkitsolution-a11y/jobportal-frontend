import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiBriefcase,
    FiUsers,
    FiShield,
    FiAward,
    FiTarget,
    FiEye,
    FiCpu,
    FiGlobe,
    FiCheckCircle,
    FiTrendingUp,
    FiMail,
    FiMapPin,
    FiArrowRight,
    FiLayers,
    FiLock,
    FiPhone
} from 'react-icons/fi';
import SEOHead from '../components/SEOHead';

const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' }
    })
};

const PLATFORM_STATS = [
    { value: '500+', label: 'Active Verified Jobs' },
    { value: '200+', label: 'Hiring Partner Companies' },
    { value: '10K+', label: 'Registered Job Seekers' },
    { value: '4 Languages', label: 'EN • TA • HI • TE Support' }
];

const PLATFORM_PILLARS = [
    {
        icon: <FiBriefcase />,
        title: 'Job Discovery & Live Tracking',
        description:
            'Candidates search verified opportunities across Tech, Sales, HR, and Finance with smart filters, saved jobs, alerts, and real-time application tracking.'
    },
    {
        icon: <FiCpu />,
        title: 'AI Career Analyzer & Resume Insights',
        description:
            'Our guided 6-step Career Analyzer extracts skills from resumes, evaluates readiness, and recommends tailored career paths and matching roles.'
    },
    {
        icon: <FiLayers />,
        title: 'Employer Hiring & Pipeline Suite',
        description:
            'Employers manage verified company profiles, post openings, schedule interviews, run skill assessments, and track applicants across Kanban hiring stages.'
    },
    {
        icon: <FiUsers />,
        title: 'HR Consultancy & 1-on-1 Mentorship',
        description:
            'Dedicated placement consultants and certified career mentors support candidates with resume teardowns, mock interviews, and personalized job roadmaps.'
    },
    {
        icon: <FiGlobe />,
        title: 'Multilingual Accessibility',
        description:
            'Built for inclusivity across India with seamless language switching across English, Tamil, Hindi, and Telugu for broader candidate reach.'
    },
    {
        icon: <FiLock />,
        title: 'Security & Compliance First',
        description:
            'Strict employer vetting, 256-bit SSL/TLS encryption, DPDP Act 2023 alignment, and PCI-DSS Level 1 compliant payments powered by Razorpay.'
    }
];

const CORE_VALUES = [
    {
        icon: <FiShield />,
        title: 'Verified Employers Only',
        description:
            'We strictly prohibit MLM schemes, pyramid sales, or jobs charging candidate registration fees. Every employer is vetted for genuine hiring.'
    },
    {
        icon: <FiCheckCircle />,
        title: 'Candidate-First Transparency',
        description:
            'Job seekers always know where their application stands—from submission and assessment to shortlisting, interview scheduling, and offer.'
    },
    {
        icon: <FiTrendingUp />,
        title: 'Skill-Driven Matching',
        description:
            'Beyond keywords, we combine structured skill assessments, career analytics, and recruiter matching so talent is judged on real capability.'
    },
    {
        icon: <FiAward />,
        title: 'Consultancy Excellence',
        description:
            'We pair modern recruitment software with human HR consultancy expertise to deliver faster placements and higher retention for growing teams.'
    }
];

export default function About() {
    const aboutSchema = {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About Us | Vedaspark.pro',
        url: 'https://www.vedaspark.pro/about',
        description:
            'Learn about Vedaspark.pro (Vedaspark IT & HR Solutions) — a Job Portal, HR Consultancy, and Career Placement platform connecting verified employers and skilled talent.',
        mainEntity: {
            '@type': 'Organization',
            name: 'Vedaspark.pro',
            legalName: 'Vedaspark IT & HR Solutions',
            url: 'https://www.vedaspark.pro',
            email: 'vedasparkitsolution@gmail.com',
            telephone: '+91 7448601203',
            areaServed: 'India'
        }
    };

    return (
        <div className="info-page">
            <SEOHead
                title="About Us"
                description="Discover Vedaspark.pro — your trusted partner in Job Search, HR Consultancy, Skill Assessments & Career Placements across India."
                keywords="about vedaspark, vedaspark.pro, hr consultancy, job portal india, career placement, verified employers"
                jsonLd={aboutSchema}
            />

            {/* Hero Section */}
            <section className="info-hero">
                <div className="container info-hero-inner">
                    <motion.div
                        className="info-badge"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                    >
                        <FiBriefcase /> Vedaspark.pro &bull; Job &bull; Consultancy &bull; Placement
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.08 }}
                    >
                        Connecting Talent with <span className="gradient-text">Verified Opportunity</span>
                    </motion.h1>

                    <motion.p
                        className="info-hero-subtitle"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.16 }}
                    >
                        Vedaspark.pro (Vedaspark IT &amp; HR Solutions) is a unified job portal, HR consultancy,
                        and career placement platform built to make hiring trustworthy, skill-focused, and
                        accessible for both candidates and employers.
                    </motion.p>

                    <motion.div
                        className="info-hero-actions"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.24 }}
                    >
                        <Link to="/jobs" className="btn btn-primary">
                            Explore Open Jobs <FiArrowRight />
                        </Link>
                        <Link to="/careers" className="btn btn-secondary">
                            Careers at Vedaspark
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Impact Stats */}
            <section className="info-stats-strip">
                <div className="container">
                    <div className="info-stats-grid">
                        {PLATFORM_STATS.map((stat, idx) => (
                            <motion.div
                                key={stat.label}
                                className="info-stat-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <div className="info-stat-value">{stat.value}</div>
                                <div className="info-stat-label">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Story + Mission & Vision */}
            <section className="info-section bg-white-section">
                <div className="container">
                    <div className="about-story-grid">
                        <motion.div
                            className="about-story-copy"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            variants={fadeUp}
                        >
                            <span className="section-eyebrow">Who We Are</span>
                            <h2>Built to Solve Real Hiring &amp; Career Challenges</h2>
                            <p>
                                Finding a genuine role—or hiring the right candidate—often feels fragmented across
                                unverified listings, opaque application black holes, and disconnected tools.
                                <strong> Vedaspark.pro</strong> brings job discovery, HR consultancy, candidate skill
                                assessments, interview scheduling, and career mentorship together in one platform.
                            </p>
                            <p>
                                Operating from Tamil Nadu, India and serving candidates and companies nationwide, we
                                empower fresh graduates, experienced professionals, and high-growth employers with
                                transparent workflows, multilingual access, and verified hiring standards.
                            </p>
                            <div className="about-quick-links">
                                <Link to="/pricing" className="about-inline-link">
                                    View Candidate &amp; Employer Plans <FiArrowRight />
                                </Link>
                                <Link to="/blog" className="about-inline-link">
                                    Read Career Guides <FiArrowRight />
                                </Link>
                            </div>
                        </motion.div>

                        <div className="about-mv-stack">
                            <motion.div
                                className="info-card mv-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={1}
                                variants={fadeUp}
                            >
                                <div className="info-card-icon">
                                    <FiTarget />
                                </div>
                                <div>
                                    <h3>Our Mission</h3>
                                    <p>
                                        To bridge ambitious job seekers and verified employers through intelligent
                                        skill matching, practical career guidance, and reliable HR placement services
                                        that turn potential into long-term careers.
                                    </p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="info-card mv-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={2}
                                variants={fadeUp}
                            >
                                <div className="info-card-icon">
                                    <FiEye />
                                </div>
                                <div>
                                    <h3>Our Vision</h3>
                                    <p>
                                        To become India&apos;s most trusted career ecosystem where every candidate—regardless
                                        of background or preferred language—has clear visibility, verified opportunities,
                                        and dedicated mentorship to grow.
                                    </p>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platform Pillars */}
            <section className="info-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp}
                    >
                        <h2>What Vedaspark.pro Delivers</h2>
                        <p>
                            A complete recruitment, assessment, and placement ecosystem engineered for job seekers,
                            employers, and HR consultants.
                        </p>
                    </motion.div>

                    <div className="features-grid">
                        {PLATFORM_PILLARS.map((item, idx) => (
                            <motion.div
                                key={item.title}
                                className="feature-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.15 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <div className="feature-icon">{item.icon}</div>
                                <div className="feature-card-body">
                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="info-section bg-white-section">
                <div className="container">
                    <motion.div
                        className="section-title"
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        variants={fadeUp}
                    >
                        <h2>Our Core Principles</h2>
                        <p>Every feature and placement workflow at Vedaspark.pro is guided by trust and accountability.</p>
                    </motion.div>

                    <div className="values-grid">
                        {CORE_VALUES.map((val, idx) => (
                            <motion.div
                                key={val.title}
                                className="info-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                custom={idx}
                                variants={fadeUp}
                            >
                                <div className="info-card-icon">{val.icon}</div>
                                <h3>{val.title}</h3>
                                <p>{val.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact & Legal Trust Banner */}
            <section className="info-section">
                <div className="container">
                    <div className="about-contact-panel">
                        <div>
                            <span className="section-eyebrow">Get In Touch</span>
                            <h2>Connect with Vedaspark.pro</h2>
                            <p>
                                Have questions about hiring partnerships, placement consultancy, candidate support,
                                or compliance? Reach our dedicated teams directly.
                            </p>
                            <div className="about-contact-meta">
                                <span>
                                    <FiMapPin /> Tamil Nadu, India
                                </span>
                                <a href="mailto:vedasparkitsolution@gmail.com">
                                    <FiMail /> vedasparkitsolution@gmail.com
                                </a>
                                <a href="tel:+917448601203">
                                    <FiPhone /> +91 7448601203
                                </a>
                            </div>
                        </div>

                        <div className="about-contact-actions">
                            <Link to="/register/company" className="btn btn-primary">
                                Partner as Employer <FiArrowRight />
                            </Link>
                            <Link to="/register/jobseeker" className="btn btn-secondary">
                                Join as Candidate
                            </Link>
                            <Link to="/privacy" className="about-legal-link">
                                Review Privacy &amp; Compliance Policies
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
