import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    FiMapPin,
    FiChevronDown,
    FiShare2,
    FiHeart,
    FiBell,
    FiSearch,
    FiX,
    FiSliders,
    FiCompass,
    FiPlus,
    FiCheck,
    FiTrendingUp,
    FiBriefcase,
    FiDollarSign,
    FiNavigation,
    FiArrowRight,
    FiStar,
    FiClock
} from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../Toast';
import { getSavedJobs } from '../../services/candidateService';
import MobileJobCard from './MobileJobCard';
import MobileFilterSheet from './MobileFilterSheet';
import {
    CITY_COORDINATES,
    POPULAR_CITY_LIST,
    getJobDistanceKm,
    matchesPopularCategory,
    computeCandidateMatchScore,
    isNewJob
} from '../../utils/jobHelpers';

const POPULAR_CATEGORIES = [
    {
        key: 'sales_marketing',
        title: 'Sales & Marketing Jobs',
        subtitle: 'BDM, Field Sales & Digital',
        icon: FiTrendingUp,
        accentClass: 'violet'
    },
    {
        key: 'office',
        title: 'Office Jobs',
        subtitle: 'Admin, HR, Finance & Ops',
        icon: FiBriefcase,
        accentClass: 'indigo'
    },
    {
        key: 'high_salary',
        title: 'High Salary Jobs',
        subtitle: '₹50,000+ / month roles',
        icon: FiDollarSign,
        accentClass: 'emerald'
    },
    {
        key: 'nearby',
        title: 'Nearby Jobs',
        subtitle: 'Hiring around your city',
        icon: FiNavigation,
        accentClass: 'fuchsia'
    }
];

export default function MobileFindJobs({
    allJobs,
    filteredJobs,
    filters,
    sortBy,
    activeTab,
    selectedOtherCities,
    popularCategory,
    userCoordinates,
    selectedRadius,
    detectingLocation,
    activeFilterCount,
    isStandalone = false,
    onFilterChange,
    onSortChange,
    onTabChange,
    onToggleOtherCity,
    onClearOtherCities,
    onSelectPopularCategory,
    onDetectLocation,
    onSelectCityPreset,
    onClearGeoLocation,
    onRadiusChange,
    onClearAll
}) {
    const navigate = useNavigate();
    const { currentUser, userData } = useAuth();
    const { addToast } = useToast();
    const candidateId = currentUser?.uid || userData?.id || 'guest';

    const [savedCount, setSavedCount] = useState(0);
    const [showLocationModal, setShowLocationModal] = useState(false);
    const [locationSearch, setLocationSearch] = useState('');
    const [showAddCityModal, setShowAddCityModal] = useState(false);
    const [customCityInput, setCustomCityInput] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const [filterSheetState, setFilterSheetState] = useState({ open: false, section: 'sort' });

    const resultsRef = useRef(null);
    const notifyRef = useRef(null);

    // Refresh saved count whenever jobs/saved status updates
    const refreshSavedCount = async () => {
        try {
            const list = await getSavedJobs(candidateId);
            setSavedCount(Array.isArray(list) ? list.length : 0);
        } catch {
            setSavedCount(0);
        }
    };

    useEffect(() => {
        refreshSavedCount();
    }, [candidateId]);

    useEffect(() => {
        function handleOutsideClick(e) {
            if (notifyRef.current && !notifyRef.current.contains(e.target)) {
                setShowNotifications(false);
            }
        }
        if (showNotifications) {
            document.addEventListener('mousedown', handleOutsideClick);
            return () => document.removeEventListener('mousedown', handleOutsideClick);
        }
    }, [showNotifications]);

    const availableCities = useMemo(() => {
        const set = new Set(POPULAR_CITY_LIST);
        allJobs.forEach((j) => {
            const rawCity = (j.city || j.location || j.job_location || '').split(',')[0].trim();
            if (rawCity && rawCity.length > 2 && !/remote|provided|india/i.test(rawCity)) {
                set.add(rawCity);
            }
        });
        return Array.from(set);
    }, [allJobs]);

    const filteredCityPickerList = useMemo(() => {
        if (!locationSearch.trim()) return availableCities;
        const q = locationSearch.toLowerCase();
        return availableCities.filter((c) => c.toLowerCase().includes(q));
    }, [availableCities, locationSearch]);

    const currentLocationLabel =
        userCoordinates?.name ||
        (filters.location ? filters.location : '') ||
        userData?.city ||
        'All India';

    const effectiveNearCoords = useMemo(() => {
        if (userCoordinates) return userCoordinates;
        const candidateLoc = filters.location || userData?.city || '';
        for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
            if (candidateLoc.toLowerCase().includes(city.toLowerCase().replace(' ncr', ''))) {
                return { ...coords, name: city };
            }
        }
        return null;
    }, [userCoordinates, filters.location, userData?.city]);

    const latestAlerts = useMemo(() => {
        return [...allJobs]
            .sort((a, b) => new Date(b.createdAt || b.posted_at || 0) - new Date(a.createdAt || a.posted_at || 0))
            .slice(0, 4);
    }, [allJobs]);

    const categoryCounts = useMemo(() => {
        const counts = {};
        POPULAR_CATEGORIES.forEach((cat) => {
            counts[cat.key] = allJobs.filter((j) => matchesPopularCategory(j, cat.key, effectiveNearCoords)).length;
        });
        return counts;
    }, [allJobs, effectiveNearCoords]);

    // Partition unique jobs into Recommended, Nearby, and Latest when in default continuous discovery feed
    const isNarrowedView = Boolean(
        filters.keyword.trim() ||
        filters.jobType ||
        filters.workMode ||
        filters.salary ||
        filters.level ||
        filters.education ||
        filters.datePosted ||
        popularCategory ||
        activeTab === 'other_cities' ||
        sortBy !== 'recommended'
    );

    const partitionedFeed = useMemo(() => {
        if (isNarrowedView) {
            return { recommended: [], nearby: [], latest: filteredJobs };
        }

        const seen = new Set();
        const getKey = (j) => String(j.job_id || j.jobId || j.id);

        const scored = [...filteredJobs]
            .map((j) => ({ job: j, score: computeCandidateMatchScore(j, userData) }))
            .sort((a, b) => b.score - a.score);

        const recommended = [];
        for (const item of scored) {
            if (recommended.length >= 3) break;
            const k = getKey(item.job);
            if (!seen.has(k)) {
                seen.add(k);
                recommended.push(item.job);
            }
        }

        const nearby = [];
        for (const job of filteredJobs) {
            if (nearby.length >= 4) break;
            const k = getKey(job);
            if (seen.has(k)) continue;
            const dist = getJobDistanceKm(job, effectiveNearCoords);
            const locText = `${job.location || ''} ${job.job_location || ''} ${job.city || ''}`.toLowerCase();
            const cityMatch =
                currentLocationLabel !== 'All India' &&
                locText.includes(currentLocationLabel.toLowerCase().replace(' ncr', ''));
            if ((dist !== null && dist <= Number(selectedRadius || 50)) || cityMatch) {
                seen.add(k);
                nearby.push(job);
            }
        }

        const latest = [...filteredJobs]
            .filter((job) => !seen.has(getKey(job)))
            .sort((a, b) => new Date(b.createdAt || b.posted_at || 0) - new Date(a.createdAt || a.posted_at || 0));

        return { recommended, nearby, latest };
    }, [filteredJobs, isNarrowedView, userData, effectiveNearCoords, currentLocationLabel, selectedRadius]);

    async function handleShareJobs() {
        const shareData = {
            title: 'Find Jobs on Vedaspark.pro',
            text: `Explore ${filteredJobs.length} verified job openings on Vedaspark.pro`,
            url: window.location.href
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
                return;
            }
        } catch (err) {
            if (err?.name === 'AbortError') return;
        }

        try {
            await navigator.clipboard.writeText(window.location.href);
            addToast('Job search link copied to share!', 'success');
        } catch {
            addToast('Ready to share: ' + window.location.href, 'info');
        }
    }

    function openSheetAt(section) {
        setFilterSheetState({ open: true, section });
    }

    function handlePopularClick(catKey) {
        const next = popularCategory === catKey ? '' : catKey;
        if (next === 'nearby') {
            onTabChange('near_you');
        }
        onSelectPopularCategory(next);
        setTimeout(() => {
            resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
    }

    function handleSelectLocationCity(cityName) {
        if (!cityName) {
            onClearGeoLocation();
            onFilterChange('location', '');
        } else if (CITY_COORDINATES[cityName]) {
            onFilterChange('location', '');
            onSelectCityPreset(cityName);
        } else {
            onClearGeoLocation();
            onFilterChange('location', cityName);
        }
        onTabChange('near_you');
        setShowLocationModal(false);
        setLocationSearch('');
    }

    function handleAddCustomCity(e) {
        e.preventDefault();
        const cleaned = customCityInput.trim();
        if (!cleaned) return;
        if (!selectedOtherCities.some((c) => c.toLowerCase() === cleaned.toLowerCase())) {
            onToggleOtherCity(cleaned);
        }
        setCustomCityInput('');
    }

    const filterChips = [
        {
            id: 'filters',
            label: activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters',
            icon: <FiSliders size={14} />,
            active: activeFilterCount > 0,
            section: 'sort'
        },
        {
            id: 'sort',
            label:
                sortBy === 'salary_desc'
                    ? 'Salary: High-Low'
                    : sortBy === 'latest'
                    ? 'Latest'
                    : sortBy === 'nearest'
                    ? 'Nearest'
                    : 'Sort By',
            active: sortBy !== 'recommended',
            section: 'sort'
        },
        {
            id: 'salary',
            label: filters.salary ? 'Salary Active' : 'Salary',
            active: Boolean(filters.salary),
            section: 'salary'
        },
        {
            id: 'jobType',
            label: filters.jobType || 'Job Type',
            active: Boolean(filters.jobType),
            section: 'jobType'
        },
        {
            id: 'level',
            label: filters.level ? `Exp: ${filters.level}` : 'Experience',
            active: Boolean(filters.level),
            section: 'level'
        },
        {
            id: 'education',
            label: filters.education || 'Education',
            active: Boolean(filters.education),
            section: 'education'
        },
        {
            id: 'workMode',
            label: filters.workMode || 'Work Mode',
            active: Boolean(filters.workMode),
            section: 'workMode'
        }
    ];

    const renderJobCard = (job) => (
        <MobileJobCard
            key={job.job_id || job.jobId || job.id}
            job={job}
            distanceKm={getJobDistanceKm(job, effectiveNearCoords)}
            onSavedToggle={() => refreshSavedCount()}
        />
    );

    return (
        <div className={`mobile-find-jobs ${isStandalone ? 'mfj-standalone' : ''}`}>
            {/* A. Sticky Location Header */}
            <header className="mfj-location-header">
                <button
                    type="button"
                    className="mfj-location-trigger"
                    onClick={() => setShowLocationModal(true)}
                    aria-label="Change job location"
                >
                    <span className="mfj-location-pin-wrap">
                        <FiMapPin size={16} />
                    </span>
                    <span className="mfj-location-text-col">
                        <span className="mfj-location-kicker">Showing jobs in</span>
                        <span className="mfj-location-current">
                            <span>{currentLocationLabel}</span>
                            <FiChevronDown size={15} />
                        </span>
                    </span>
                </button>

                <div className="mfj-header-actions" ref={notifyRef}>
                    <button
                        type="button"
                        className="mfj-icon-action"
                        onClick={handleShareJobs}
                        aria-label="Share jobs page"
                        title="Share"
                    >
                        <FiShare2 size={18} />
                    </button>

                    <button
                        type="button"
                        className="mfj-icon-action"
                        onClick={() => navigate('/jobseeker/saved-jobs')}
                        aria-label="Saved jobs"
                        title="Saved Jobs"
                    >
                        <FiHeart size={18} />
                        {savedCount > 0 && <span className="mfj-icon-badge">{savedCount}</span>}
                    </button>

                    <button
                        type="button"
                        className={`mfj-icon-action ${showNotifications ? 'active' : ''}`}
                        onClick={() => setShowNotifications((prev) => !prev)}
                        aria-label="Job notifications"
                        title="Job Alerts"
                    >
                        <FiBell size={18} />
                        {latestAlerts.length > 0 && <span className="mfj-icon-dot" />}
                    </button>

                    {showNotifications && (
                        <div className="mfj-notify-popover">
                            <div className="mfj-notify-head">
                                <span>New Job Alerts</span>
                                <Link to="/jobseeker/job-alerts" onClick={() => setShowNotifications(false)}>
                                    Settings
                                </Link>
                            </div>
                            <div className="mfj-notify-list">
                                {latestAlerts.length === 0 ? (
                                    <p className="mfj-notify-empty">No new alerts right now.</p>
                                ) : (
                                    latestAlerts.map((j) => (
                                        <button
                                            key={j.id || j.job_id}
                                            type="button"
                                            className="mfj-notify-item"
                                            onClick={() => {
                                                setShowNotifications(false);
                                                navigate(`/jobs/${j.job_id || j.id}`);
                                            }}
                                        >
                                            <span className="mfj-notify-title">
                                                {j.title || j.job_title}
                                                {isNewJob(j) && <span className="mfj-notify-new">New</span>}
                                            </span>
                                            <span className="mfj-notify-sub">
                                                {j.companyName || j.company_name} • {j.location || j.job_location}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </header>

            <div className="mfj-body">
                {/* B. Large Rounded Search Bar */}
                <div className="mfj-search-wrap">
                    <FiSearch className="mfj-search-icon" size={18} />
                    <input
                        type="search"
                        className="mfj-search-input"
                        placeholder="Search Jobs, Companies and Job Titles..."
                        value={filters.keyword}
                        onChange={(e) => onFilterChange('keyword', e.target.value)}
                        aria-label="Search Jobs, Companies and Job Titles"
                    />
                    {filters.keyword && (
                        <button
                            type="button"
                            className="mfj-search-clear"
                            onClick={() => onFilterChange('keyword', '')}
                            aria-label="Clear search"
                        >
                            <FiX size={16} />
                        </button>
                    )}
                </div>

                {/* C. Job Category Tabs: Jobs Near You | Other Cities */}
                <div className="mfj-tabs-bar" role="tablist" aria-label="Location job tabs">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'near_you'}
                        className={`mfj-tab-btn ${activeTab === 'near_you' ? 'active' : ''}`}
                        onClick={() => onTabChange('near_you')}
                    >
                        <FiNavigation size={15} />
                        <span>Jobs Near You</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === 'other_cities'}
                        className={`mfj-tab-btn ${activeTab === 'other_cities' ? 'active' : ''}`}
                        onClick={() => onTabChange('other_cities')}
                    >
                        <FiMapPin size={15} />
                        <span>
                            Other Cities
                            {selectedOtherCities.length > 0 ? ` (${selectedOtherCities.length})` : ''}
                        </span>
                    </button>
                </div>

                {/* Tab Context Strip */}
                {activeTab === 'near_you' && !userCoordinates && !filters.location && (
                    <div className="mfj-gps-prompt">
                        <span>See exact distances to jobs near you</span>
                        <button
                            type="button"
                            className="mfj-gps-prompt-btn"
                            onClick={onDetectLocation}
                            disabled={detectingLocation}
                        >
                            <FiCompass size={14} />
                            <span>{detectingLocation ? 'Locating...' : 'Detect GPS'}</span>
                        </button>
                    </div>
                )}

                {activeTab === 'other_cities' && (
                    <div className="mfj-other-cities-box">
                        <div className="mfj-other-cities-top">
                            <button
                                type="button"
                                className="mfj-add-city-btn"
                                onClick={() => setShowAddCityModal(true)}
                            >
                                <FiPlus size={15} />
                                <span>Add City</span>
                            </button>
                            {selectedOtherCities.length > 0 && (
                                <button
                                    type="button"
                                    className="mfj-clear-cities-btn"
                                    onClick={onClearOtherCities}
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        {selectedOtherCities.length > 0 ? (
                            <div className="mfj-city-chips-row">
                                {selectedOtherCities.map((city) => (
                                    <span key={city} className="mfj-selected-city-chip">
                                        <span>{city}</span>
                                        <button
                                            type="button"
                                            onClick={() => onToggleOtherCity(city)}
                                            aria-label={`Remove ${city}`}
                                        >
                                            <FiX size={13} />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="mfj-other-cities-hint">
                                Tap <strong>+ Add City</strong> to explore openings across multiple cities at once.
                            </p>
                        )}
                    </div>
                )}

                {/* D. Horizontally Scrollable Filter & Sort Strip */}
                <div className="mfj-filters-scroll" role="region" aria-label="Filters and Sorting">
                    {filterChips.map((chip) => (
                        <button
                            key={chip.id}
                            type="button"
                            className={`mfj-filter-pill ${chip.active ? 'active' : ''}`}
                            onClick={() => openSheetAt(chip.section)}
                        >
                            {chip.icon}
                            <span>{chip.label}</span>
                            <FiChevronDown size={13} />
                        </button>
                    ))}
                </div>

                {/* Active Popular Category Banner (when selected) */}
                {popularCategory && (
                    <div className="mfj-active-cat-banner">
                        <span>
                            Category:{' '}
                            <strong>
                                {POPULAR_CATEGORIES.find((c) => c.key === popularCategory)?.title || popularCategory}
                            </strong>
                        </span>
                        <button type="button" onClick={() => onSelectPopularCategory('')}>
                            Clear
                        </button>
                    </div>
                )}

                {/* E, F, G. Continuous Feed Content */}
                <div ref={resultsRef}>
                    {filteredJobs.length === 0 ? (
                        <div className="mfj-empty-card">
                            <div className="mfj-empty-icon">
                                <FiBriefcase size={28} />
                            </div>
                            <h3>No matching jobs found</h3>
                            <p>Try clearing filters, expanding your radius, or searching another city.</p>
                            <button type="button" className="mfj-empty-reset-btn" onClick={onClearAll}>
                                Reset All Filters
                            </button>
                        </div>
                    ) : isNarrowedView ? (
                        <section className="mfj-section">
                            <div className="mfj-section-header">
                                <h2 className="mfj-section-title">
                                    {activeTab === 'other_cities' && selectedOtherCities.length > 0
                                        ? `Jobs in ${selectedOtherCities.join(', ')}`
                                        : 'Matching Jobs'}
                                </h2>
                                <span className="mfj-section-count">{filteredJobs.length} found</span>
                            </div>
                            <div className="mfj-cards-stack">
                                {partitionedFeed.latest.map(renderJobCard)}
                            </div>
                        </section>
                    ) : (
                        <>
                            {/* Recommended Jobs */}
                            {partitionedFeed.recommended.length > 0 && (
                                <section className="mfj-section">
                                    <div className="mfj-section-header">
                                        <div className="mfj-section-title-wrap">
                                            <FiStar className="mfj-section-icon" size={17} />
                                            <h2 className="mfj-section-title">Recommended Jobs</h2>
                                        </div>
                                        <Link to="/jobseeker/recommended-jobs" className="mfj-section-link">
                                            See all <FiArrowRight size={13} />
                                        </Link>
                                    </div>
                                    <div className="mfj-cards-stack">
                                        {partitionedFeed.recommended.map(renderJobCard)}
                                    </div>
                                </section>
                            )}

                            {/* F. Popular Jobs for You (2-Column Grid) */}
                            <section className="mfj-section">
                                <div className="mfj-section-header">
                                    <h2 className="mfj-section-title">Popular Jobs for You</h2>
                                    <span className="mfj-section-sub">Tap to explore</span>
                                </div>
                                <div className="mfj-popular-grid">
                                    {POPULAR_CATEGORIES.map((cat) => {
                                        const Icon = cat.icon;
                                        const isSelected = popularCategory === cat.key;
                                        return (
                                            <button
                                                key={cat.key}
                                                type="button"
                                                className={`mfj-popular-card mfj-popular-${cat.accentClass} ${isSelected ? 'selected' : ''}`}
                                                onClick={() => handlePopularClick(cat.key)}
                                            >
                                                <div className="mfj-popular-icon">
                                                    <Icon size={20} />
                                                </div>
                                                <div className="mfj-popular-content">
                                                    <span className="mfj-popular-title">{cat.title}</span>
                                                    <span className="mfj-popular-meta">
                                                        {categoryCounts[cat.key] || 0} jobs
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Jobs Near Your Location */}
                            {partitionedFeed.nearby.length > 0 && (
                                <section className="mfj-section">
                                    <div className="mfj-section-header">
                                        <div className="mfj-section-title-wrap">
                                            <FiMapPin className="mfj-section-icon" size={17} />
                                            <h2 className="mfj-section-title">Jobs Near Your Location</h2>
                                        </div>
                                        <span className="mfj-section-count">{currentLocationLabel}</span>
                                    </div>
                                    <div className="mfj-cards-stack">
                                        {partitionedFeed.nearby.map(renderJobCard)}
                                    </div>
                                </section>
                            )}

                            {/* Latest Jobs */}
                            {partitionedFeed.latest.length > 0 && (
                                <section className="mfj-section">
                                    <div className="mfj-section-header">
                                        <div className="mfj-section-title-wrap">
                                            <FiClock className="mfj-section-icon" size={17} />
                                            <h2 className="mfj-section-title">Latest Jobs</h2>
                                        </div>
                                        <span className="mfj-section-count">
                                            {filteredJobs.length} total
                                        </span>
                                    </div>
                                    <div className="mfj-cards-stack">
                                        {partitionedFeed.latest.map(renderJobCard)}
                                    </div>
                                </section>
                            )}
                        </>
                    )}

                    {/* Popular Jobs always accessible below filtered results when narrowed (unless user filtered by Popular already) */}
                    {isNarrowedView && allJobs.length > 0 && (
                        <section className="mfj-section" style={{ marginTop: '20px' }}>
                            <div className="mfj-section-header">
                                <h2 className="mfj-section-title">Popular Jobs for You</h2>
                            </div>
                            <div className="mfj-popular-grid">
                                {POPULAR_CATEGORIES.map((cat) => {
                                    const Icon = cat.icon;
                                    const isSelected = popularCategory === cat.key;
                                    return (
                                        <button
                                            key={cat.key}
                                            type="button"
                                            className={`mfj-popular-card mfj-popular-${cat.accentClass} ${isSelected ? 'selected' : ''}`}
                                            onClick={() => handlePopularClick(cat.key)}
                                        >
                                            <div className="mfj-popular-icon">
                                                <Icon size={20} />
                                            </div>
                                            <div className="mfj-popular-content">
                                                <span className="mfj-popular-title">{cat.title}</span>
                                                <span className="mfj-popular-meta">
                                                    {categoryCounts[cat.key] || 0} jobs
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* Location Picker Bottom Sheet */}
            {showLocationModal && (
                <div className="mfj-sheet-backdrop" onClick={() => setShowLocationModal(false)} role="dialog" aria-modal="true" aria-label="Select Location">
                    <div className="mfj-sheet-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="mfj-sheet-handle" />
                        <div className="mfj-sheet-header">
                            <h3>Select Your Location</h3>
                            <button type="button" className="mfj-sheet-close" onClick={() => setShowLocationModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="mfj-sheet-body">
                            <button
                                type="button"
                                className="mfj-gps-action-row"
                                onClick={() => {
                                    onDetectLocation();
                                    setShowLocationModal(false);
                                }}
                                disabled={detectingLocation}
                            >
                                <FiCompass size={18} />
                                <span>
                                    {detectingLocation ? 'Detecting Current GPS Location...' : 'Use Current GPS Location'}
                                </span>
                            </button>

                            <div className="mfj-radius-row">
                                <span>Search Radius:</span>
                                <div className="mfj-radius-pills">
                                    {['5', '10', '25', '50', '100'].map((r) => (
                                        <button
                                            key={r}
                                            type="button"
                                            className={`mfj-radius-pill ${String(selectedRadius) === r ? 'active' : ''}`}
                                            onClick={() => onRadiusChange(r)}
                                        >
                                            {r} km
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="mfj-loc-search-wrap">
                                <FiSearch size={15} />
                                <input
                                    type="text"
                                    placeholder="Search city..."
                                    value={locationSearch}
                                    onChange={(e) => setLocationSearch(e.target.value)}
                                />
                            </div>

                            <div className="mfj-city-list">
                                <button
                                    type="button"
                                    className={`mfj-city-list-item ${currentLocationLabel === 'All India' ? 'active' : ''}`}
                                    onClick={() => handleSelectLocationCity('')}
                                >
                                    <span>All Locations (India)</span>
                                    {currentLocationLabel === 'All India' && <FiCheck size={16} />}
                                </button>
                                {filteredCityPickerList.map((city) => {
                                    const selected =
                                        currentLocationLabel.toLowerCase() === city.toLowerCase();
                                    return (
                                        <button
                                            key={city}
                                            type="button"
                                            className={`mfj-city-list-item ${selected ? 'active' : ''}`}
                                            onClick={() => handleSelectLocationCity(city)}
                                        >
                                            <span>{city}</span>
                                            {selected && <FiCheck size={16} />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Multi-Select Other Cities Bottom Sheet */}
            {showAddCityModal && (
                <div className="mfj-sheet-backdrop" onClick={() => setShowAddCityModal(false)} role="dialog" aria-modal="true" aria-label="Add Cities">
                    <div className="mfj-sheet-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="mfj-sheet-handle" />
                        <div className="mfj-sheet-header">
                            <h3>Select Multiple Cities</h3>
                            <button type="button" className="mfj-sheet-close" onClick={() => setShowAddCityModal(false)}>
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="mfj-sheet-body">
                            <form className="mfj-custom-city-form" onSubmit={handleAddCustomCity}>
                                <input
                                    type="text"
                                    placeholder="Type any city name..."
                                    value={customCityInput}
                                    onChange={(e) => setCustomCityInput(e.target.value)}
                                />
                                <button type="submit">Add</button>
                            </form>

                            <div className="mfj-sheet-chips" style={{ marginTop: '12px' }}>
                                {availableCities.map((city) => {
                                    const selected = selectedOtherCities.some(
                                        (c) => c.toLowerCase() === city.toLowerCase()
                                    );
                                    return (
                                        <button
                                            key={city}
                                            type="button"
                                            className={`mfj-sheet-chip ${selected ? 'active' : ''}`}
                                            onClick={() => onToggleOtherCity(city)}
                                        >
                                            {selected ? <FiCheck size={13} /> : <FiPlus size={13} />}
                                            <span>{city}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mfj-sheet-footer">
                            <button
                                type="button"
                                className="mfj-sheet-reset"
                                onClick={onClearOtherCities}
                            >
                                Clear Cities
                            </button>
                            <button
                                type="button"
                                className="mfj-sheet-apply"
                                onClick={() => setShowAddCityModal(false)}
                            >
                                Done ({selectedOtherCities.length} Selected)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters & Sort Bottom Sheet */}
            <MobileFilterSheet
                isOpen={filterSheetState.open}
                focusSection={filterSheetState.section}
                filters={filters}
                sortBy={sortBy}
                resultCount={filteredJobs.length}
                onFilterChange={onFilterChange}
                onSortChange={onSortChange}
                onClearAll={onClearAll}
                onClose={() => setFilterSheetState((prev) => ({ ...prev, open: false }))}
            />
        </div>
    );
}
