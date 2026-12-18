import React from 'react';
import { Calendar } from 'lucide-react';
import { formatDateMMDDYYYY } from '../lib/dateUtils';

/**
 * DateInput renders a consistent MM-DD-YYYY visual display across all browsers/OS locales
 * while keeping the native <input type="date"> picker interaction and YYYY-MM-DD value.
 */
const DateInput = ({
    name,
    value,
    onChange,
    disabled = false,
    className = '',
    placeholder = 'MM-DD-YYYY'
}) => {
    const displayValue = value ? formatDateMMDDYYYY(value) : '';

    return (
        <div
            className={`relative flex items-center justify-between bg-slate-900 border border-gray-700 rounded-lg p-3 text-sm transition-colors focus-within:border-brand-500 ${
                disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-500 cursor-pointer'
            } ${className}`}
        >
            <span className={displayValue ? 'text-white font-medium' : 'text-gray-500'}>
                {displayValue || placeholder}
            </span>
            <Calendar className="w-4 h-4 text-gray-400 shrink-0 ml-2 pointer-events-none" />
            <input
                type="date"
                name={name}
                value={value || ''}
                onChange={onChange}
                disabled={disabled}
                onClick={(e) => {
                    if (!disabled && typeof e.currentTarget.showPicker === 'function') {
                        try {
                            e.currentTarget.showPicker();
                        } catch {
                            // Ignore if browser blocks programmatic showPicker
                        }
                    }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
        </div>
    );
};

export default DateInput;
