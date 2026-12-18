/**
 * Format a date value into DD-MM-YYYY.
 * Handles YYYY-MM-DD strings without timezone shifting.
 */
export const formatDateDDMMYYYY = (val, fallback = '-') => {
    if (!val || val === '-' || val === 'Never' || val === 'N/A') {
        return val || fallback;
    }

    if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
        const [y, m, d] = val.trim().split('-');
        return `${d}-${m}-${y}`;
    }

    const dateObj = new Date(val);
    if (isNaN(dateObj.getTime())) return String(val);

    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();

    return `${day}-${month}-${year}`;
};

/**
 * Format a date/time value into DD-MM-YYYY HH:MM AM/PM.
 */
export const formatDateTimeDDMMYYYY = (val, fallback = '-') => {
    if (!val || val === '-' || val === 'Never' || val === 'N/A') {
        return val || fallback;
    }

    const dateObj = new Date(val);
    if (isNaN(dateObj.getTime())) return String(val);

    const datePart = formatDateDDMMYYYY(dateObj, fallback);
    const timePart = dateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    return `${datePart} ${timePart}`;
};
