export const CITY_COORDINATES = {
    Bangalore: { lat: 12.9716, lng: 77.5946 },
    Bengaluru: { lat: 12.9716, lng: 77.5946 },
    Mumbai: { lat: 19.076, lng: 72.8777 },
    'Delhi NCR': { lat: 28.6139, lng: 77.209 },
    Chennai: { lat: 13.0827, lng: 80.2707 },
    Hyderabad: { lat: 17.385, lng: 78.4867 },
    Pune: { lat: 18.5204, lng: 73.8567 },
    Kolkata: { lat: 22.5726, lng: 88.3639 },
    Ahmedabad: { lat: 23.0225, lng: 72.5714 },
    Jaipur: { lat: 26.9124, lng: 75.7873 },
    Kochi: { lat: 9.9312, lng: 76.2673 },
    Coimbatore: { lat: 11.0168, lng: 76.9558 }
};

export const POPULAR_CITY_LIST = [
    'Bangalore',
    'Mumbai',
    'Delhi NCR',
    'Chennai',
    'Hyderabad',
    'Pune',
    'Kolkata',
    'Coimbatore',
    'Kochi',
    'Ahmedabad'
];

export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const p1 = parseFloat(lat1);
    const l1 = parseFloat(lon1);
    const p2 = parseFloat(lat2);
    const l2 = parseFloat(lon2);
    if ([p1, l1, p2, l2].some((v) => Number.isNaN(v))) return null;

    const R = 6371;
    const dLat = ((p2 - p1) * Math.PI) / 180;
    const dLon = ((l2 - l1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((p1 * Math.PI) / 180) *
            Math.cos((p2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
}

export function resolveJobCoordinates(job) {
    if (!job) return null;
    const lat = parseFloat(job.latitude);
    const lng = parseFloat(job.longitude);
    if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
        return { lat, lng };
    }

    const locText = `${job.city || ''} ${job.location || ''} ${job.job_location || ''}`.toLowerCase();
    for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
        const token = city.toLowerCase().replace(' ncr', '');
        if (locText.includes(token)) {
            return coords;
        }
    }
    return null;
}

export function getJobDistanceKm(job, userCoords) {
    if (!job) return null;
    if (job.distance_km !== undefined && job.distance_km !== null && !Number.isNaN(Number(job.distance_km))) {
        return Number(job.distance_km);
    }
    if (!userCoords || userCoords.lat == null || userCoords.lng == null) {
        return null;
    }
    const jobCoords = resolveJobCoordinates(job);
    if (!jobCoords) return null;
    return calculateDistanceKm(userCoords.lat, userCoords.lng, jobCoords.lat, jobCoords.lng);
}

export function parseAnnualSalaryINR(job) {
    if (!job) return { minAnnual: 0, maxAnnual: 0 };

    const rawMin = parseFloat(String(job.minimum_salary || '').replace(/[^\d.]/g, ''));
    const rawMax = parseFloat(String(job.maximum_salary || '').replace(/[^\d.]/g, ''));
    const salaryType = String(job.salary_type || '').toLowerCase();
    const text = String(job.salary || job.salaryRange || '').trim();
    const lowerText = text.toLowerCase();

    if (!Number.isNaN(rawMin) && rawMin > 0) {
        const multiplier = salaryType.includes('month') || rawMin < 150000 ? 12 : 1;
        const maxVal = !Number.isNaN(rawMax) && rawMax >= rawMin ? rawMax : rawMin;
        return {
            minAnnual: Math.round(rawMin * multiplier),
            maxAnnual: Math.round(maxVal * multiplier)
        };
    }

    const numbers = (text.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || [])
        .map(Number)
        .filter((n) => !Number.isNaN(n) && n > 0);

    if (numbers.length === 0) return { minAnnual: 0, maxAnnual: 0 };

    let factor = 1;
    if (lowerText.includes('lpa') || lowerText.includes('lakh')) {
        factor = 100000;
    } else if (lowerText.includes('month') || lowerText.includes('/mo') || lowerText.includes('pm')) {
        factor = numbers[0] < 1000 ? 12000 : 12;
    } else if (lowerText.includes('k') && numbers[0] < 1000) {
        factor = 12000;
    } else if (numbers[0] < 100) {
        factor = 100000;
    } else if (numbers[0] < 150000) {
        factor = 12;
    }

    const minAnnual = Math.round(numbers[0] * factor);
    const maxAnnual = Math.round((numbers[1] || numbers[0]) * factor);
    return { minAnnual, maxAnnual };
}

export function formatMonthlySalary(job) {
    if (!job) return 'Competitive Salary';
    const rawMin = parseFloat(String(job.minimum_salary || '').replace(/[^\d.]/g, ''));
    const rawMax = parseFloat(String(job.maximum_salary || '').replace(/[^\d.]/g, ''));
    const salaryType = String(job.salary_type || '').toLowerCase();

    if (!Number.isNaN(rawMin) && rawMin > 0) {
        const isMonthly = salaryType.includes('month') || rawMin < 150000;
        const mMin = Math.round(isMonthly ? rawMin : rawMin / 12);
        const mMax = Math.round(
            !Number.isNaN(rawMax) && rawMax >= rawMin ? (isMonthly ? rawMax : rawMax / 12) : mMin
        );
        return mMax > mMin
            ? `₹${mMin.toLocaleString('en-IN')} - ₹${mMax.toLocaleString('en-IN')}/mo`
            : `₹${mMin.toLocaleString('en-IN')}/mo`;
    }

    const rawText = String(job.salary || job.salaryRange || '').trim();
    if (!rawText || /competitive|negotiable|not disclosed/i.test(rawText)) {
        return rawText || 'Competitive Salary';
    }

    if (/month|\/mo|pm/i.test(rawText)) {
        return rawText;
    }

    const { minAnnual, maxAnnual } = parseAnnualSalaryINR(job);
    if (minAnnual > 0) {
        const mMin = Math.round(minAnnual / 12);
        const mMax = Math.round(maxAnnual / 12);
        return mMax > mMin
            ? `₹${mMin.toLocaleString('en-IN')} - ₹${mMax.toLocaleString('en-IN')}/mo`
            : `₹${mMin.toLocaleString('en-IN')}/mo`;
    }

    return rawText;
}

export function isNewJob(job) {
    const rawDate = job?.createdAt || job?.posted_at;
    if (!rawDate) return false;
    const dt = new Date(rawDate);
    if (Number.isNaN(dt.getTime())) return false;
    const diffDays = (Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 7;
}

export function getVacancyCount(job) {
    const raw = parseInt(job?.number_of_openings ?? job?.vacancies ?? job?.openings, 10);
    return !Number.isNaN(raw) && raw > 0 ? raw : 1;
}

export function matchesPopularCategory(job, categoryKey, userCoords = null) {
    if (!job || !categoryKey) return true;
    const haystack = `${job.title || job.job_title || ''} ${job.skills || job.required_skills || ''} ${job.description || job.job_description || ''} ${job.job_category || ''}`.toLowerCase();

    switch (categoryKey) {
        case 'sales_marketing':
            return /(sales|marketing|business development|bdm|bde|telesales|field sales|account manager|digital marketing|growth|retail)/.test(haystack);
        case 'office':
            return /(office|admin|executive|back office|data entry|clerk|coordinator|reception|hr|human resource|accountant|finance|operations|support)/.test(haystack);
        case 'high_salary': {
            const { maxAnnual, minAnnual } = parseAnnualSalaryINR(job);
            return Math.max(maxAnnual, minAnnual) >= 600000;
        }
        case 'nearby': {
            const dist = getJobDistanceKm(job, userCoords);
            if (dist !== null) return dist <= 50;
            const loc = `${job.location || ''} ${job.job_location || ''} ${job.city || ''}`.toLowerCase();
            if (userCoords?.name) {
                const cityToken = userCoords.name.toLowerCase().replace(' ncr', '');
                return loc.includes(cityToken);
            }
            return Boolean(loc && !loc.includes('remote'));
        }
        default:
            return true;
    }
}

export function computeCandidateMatchScore(job, userData) {
    let score = 65;
    const candidateSkills = String(userData?.skills || '').toLowerCase();
    const candidateCity = String(userData?.city || userData?.address || '').toLowerCase();
    const candidatePrefLoc = String(userData?.preferences?.preferredLocation || '').toLowerCase();
    const jobSkills = String(job?.required_skills || job?.skills || '').toLowerCase();
    const jobLoc = String(job?.job_location || job?.location || '').toLowerCase();

    if (candidateSkills && jobSkills) {
        const skList = candidateSkills.split(',').map((s) => s.trim()).filter(Boolean);
        skList.forEach((sk) => {
            if (jobSkills.includes(sk)) score += 10;
        });
    }
    if (jobLoc && (candidateCity.includes(jobLoc) || candidatePrefLoc.includes(jobLoc))) {
        score += 15;
    }
    return Math.min(99, score);
}
