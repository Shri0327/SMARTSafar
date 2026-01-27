import React from 'react';

// Color mapping for Seat Type text
const getTypeColor = (type, isSelected) => {
    if (isSelected) return 'text-white';
    if (type?.includes('LOWER')) return 'text-green-600';
    if (type?.includes('MIDDLE')) return 'text-orange-500'; // EaseMyTrip uses different colors sometimes
    if (type?.includes('UPPER')) return 'text-blue-500';
    if (type?.includes('SIDE')) return 'text-purple-600';
    return 'text-slate-400';
};

const SeatIcon = ({ type = 'BERTH', status = 'AVAILABLE', label, subLabel, onClick, className = '' }) => {
    // subLabel e.g., "LB", "MB", "SL" -> Convert to "LOWER", "MIDDLE"
    let typeText = subLabel || '';
    if (subLabel === 'LB') typeText = 'LOWER';
    if (subLabel === 'MB') typeText = 'MIDDLE';
    if (subLabel === 'UB') typeText = 'UPPER';
    if (subLabel === 'SL') typeText = 'S-LOWER';
    if (subLabel === 'SU') typeText = 'S-UPPER';
    if (subLabel === 'WS') typeText = 'WINDOW';
    if (subLabel === 'MS') typeText = 'MIDDLE';
    if (subLabel === 'AS') typeText = 'AISLE';

    let bg = "bg-white";
    let border = "border-slate-300";
    let text = "text-slate-700";
    let typeColor = getTypeColor(typeText, false);
    let shadow = "shadow-sm";

    if (status === 'BOOKED') {
        bg = "bg-slate-100";
        border = "border-slate-200";
        text = "text-slate-300";
        typeColor = "text-slate-300";
        shadow = "";
    }
    if (status === 'SELECTED') {
        bg = "bg-blue-500"; // EaseMyTrip uses Blue/Green
        border = "border-blue-600";
        text = "text-white";
        typeColor = "text-blue-100";
    }

    return (
        <div
            onClick={status !== 'BOOKED' ? onClick : undefined}
            className={`
                relative w-14 h-14 rounded-md border ${bg} ${border} ${shadow}
                flex flex-col items-center justify-center
                cursor-pointer transition-all hover:shadow-md select-none
                ${status === 'BOOKED' ? 'cursor-not-allowed opacity-80' : 'hover:border-blue-400'}
                ${className}
            `}
        >
            <span className={`text-sm font-bold ${text}`}>{label}</span>
            <span className={`text-[8px] font-bold uppercase tracking-tighter ${typeColor}`}>
                {typeText}
            </span>
        </div>
    );
};

export default SeatIcon;
