/**
 * Format a date value into MM-DD-YYYY.
 * Handles YYYY-MM-DD strings without timezone shifting.
 */
export const formatDateMMDDYYYY = (val, fallback = '-') => {
    if (!val || val === '-' || val === 'Never' || val === 'N/A') {
        return val || fallback;
    }

    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
        const [y, m, d] = val.trim().split('-');
        return `${m}-${d}-${y}`;
    }

    const dateObj = new Date(val);
    if (isNaN(dateObj.getTime())) return String(val);

    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const year = dateObj.getFullYear();

    return `${month}-${day}-${year}`;
};

/**
 * Format a date/time value into MM-DD-YYYY HH:MM AM/PM.
 */
export const formatDateTimeMMDDYYYY = (val, fallback = '-') => {
    if (!val || val === '-' || val === 'Never' || val === 'N/A') {
        return val || fallback;
    }

    const dateObj = new Date(val);
    if (isNaN(dateObj.getTime())) return String(val);

    const datePart = formatDateMMDDYYYY(dateObj, fallback);
    const timePart = dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    return `${datePart} ${timePart}`;
};
