import { NavLink, useLocation } from 'react-router-dom';
import { FiHome, FiSearch, FiBookmark, FiUser } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const HIDDEN_PREFIXES = [
    '/company',
    '/admin',
    '/login',
    '/admin/login',
    '/register',
    '/candidate/create-profile',
    '/jobseeker/assessments/take'
];

export function shouldShowMobileBottomNav(pathname) {
    if (!pathname) return true;
    if (pathname.endsWith('/apply')) return false;
    return !HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export default function MobileBottomNav() {
    const { pathname } = useLocation();
    const { userRole } = useAuth();

    if (!shouldShowMobileBottomNav(pathname)) {
        return null;
    }

    const normalizedRole =
        userRole === 'employer' ? 'company' : userRole === 'candidate' ? 'jobseeker' : userRole;

    const profilePath =
        normalizedRole === 'company'
            ? '/company/profile'
            : normalizedRole === 'admin'
            ? '/admin'
            : '/jobseeker/profile';

    const tabs = [
        {
            key: 'home',
            label: 'Home',
            to: '/',
            icon: FiHome,
            isActive: pathname === '/'
        },
        {
            key: 'jobs',
            label: 'Find Jobs',
            to: '/jobs',
            icon: FiSearch,
            isActive:
                pathname === '/jobs' ||
                pathname.startsWith('/jobs/') ||
                pathname === '/jobseeker/jobs' ||
                pathname === '/jobseeker/recommended-jobs'
        },
        {
            key: 'saved',
            label: 'Saved Jobs',
            to: '/jobseeker/saved-jobs',
            icon: FiBookmark,
            isActive: pathname === '/jobseeker/saved-jobs'
        },
        {
            key: 'profile',
            label: 'Profile',
            to: profilePath,
            icon: FiUser,
            isActive:
                pathname === '/jobseeker/profile' ||
                pathname === '/jobseeker' ||
                pathname === '/jobseeker/settings'
        }
    ];

    return (
        <nav className="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                    <NavLink
                        key={tab.key}
                        to={tab.to}
                        className={`mobile-bottom-nav-item ${tab.isActive ? 'active' : ''}`}
                        aria-current={tab.isActive ? 'page' : undefined}
                    >
                        <span className="mobile-bottom-nav-indicator" aria-hidden="true" />
                        <span className="mobile-bottom-nav-icon-wrap">
                            <Icon className="mobile-bottom-nav-icon" />
                        </span>
                        <span className="mobile-bottom-nav-label">{tab.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
