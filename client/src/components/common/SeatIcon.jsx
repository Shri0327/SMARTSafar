import React from 'react';

const SeatIcon = ({ type = 'BERTH', status = 'AVAILABLE', label, subLabel, onClick, className = '' }) => {
    // Label Logic
    let typeText = subLabel || '';
    if (subLabel === 'LB') typeText = 'LOWER';
    if (subLabel === 'MB') typeText = 'MIDDLE';
    if (subLabel === 'UB') typeText = 'UPPER';
    if (subLabel === 'SL') typeText = 'SIDE LOWER';
    if (subLabel === 'SU') typeText = 'SIDE UPPER';
    if (subLabel === 'WS') typeText = 'WIN';
    if (subLabel === 'MS') typeText = 'MID';
    if (subLabel === 'AS') typeText = 'AISLE';

    // Status Colors
    const isBooked = status === 'BOOKED';
    const isSelected = status === 'SELECTED';

    // Base Classes
    let fillClass = isBooked ? "fill-slate-800" : isSelected ? "fill-indigo-500" : "fill-white";
    let strokeClass = isBooked ? "stroke-slate-600" : isSelected ? "stroke-indigo-600" : "stroke-slate-300";
    let textClass = isBooked ? "text-slate-500" : isSelected ? "text-white" : "text-slate-600";
    let subTextClass = isBooked ? "text-slate-600" : isSelected ? "text-indigo-200" : "text-slate-400";
    let hoverClass = isBooked ? "" : "hover:fill-indigo-50 hover:stroke-indigo-400 group-hover:shadow-lg";

    // Pulse effect for available sc
    const pulseEffect = (!isBooked && !isSelected) ? "active:scale-95 transition-transform" : "";

    return (
        <div
            onClick={!isBooked ? onClick : undefined}
            className={`relative flex flex-col items-center justify-center p-1 ${!isBooked ? 'cursor-pointer group' : 'cursor-not-allowed'} ${className} ${pulseEffect}`}
            title={isBooked ? `Seat ${label} - Booked` : `Seat ${label} (${typeText})`}
        >
            {/* SVG ICON based on TYPE */}
            <div className="relative">
                {type === 'CHAIR' ? (
                    // CHAIR CAR ICON
                    <svg width="40" height="40" viewBox="0 0 40 40" className={`transition-all duration-300 drop-shadow-sm ${fillClass} ${strokeClass} ${hoverClass}`}>
                        {/* Backrest & Seat */}
                        <path d="M10 10 C 10 5, 30 5, 30 10 L 30 28 L 10 28 Z" strokeWidth="2" />
                        {/* Armrests */}
                        <path d="M8 20 L 8 30 L 12 30" strokeWidth="2" strokeLinecap="round" fill="none" />
                        <path d="M32 20 L 32 30 L 28 30" strokeWidth="2" strokeLinecap="round" fill="none" />
                        {/* Bottom Cushion */}
                        <rect x="9" y="28" width="22" height="6" rx="2" strokeWidth="2" />
                    </svg>
                ) : (
                    // SLEEPER BERTH ICON (Landscape Rectangle)
                    <svg width="60" height="35" viewBox="0 0 60 35" className={`transition-all duration-300 drop-shadow-sm ${fillClass} ${strokeClass} ${hoverClass}`}>
                        {/* Berth Rect */}
                        <rect x="2" y="5" width="56" height="25" rx="4" strokeWidth="2" />
                        {/* Pillow (Left) */}
                        <path d="M6 8 L 12 8 Q 14 8, 14 17.5 Q 14 27, 12 27 L 6 27 Z" className={isSelected ? 'fill-indigo-400' : isBooked ? 'fill-slate-300' : 'fill-slate-100'} stroke="none" />
                    </svg>
                )}

                {/* SEAT NUMBER OVERLAY */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className={`text-[10px] font-bold font-mono ${textClass}`}>{label}</span>
                </div>
            </div>

            {/* SEAT TYPE TEXT BELOW */}
            <div className={`text-[7px] font-bold uppercase tracking-wider mt-0.5 ${subTextClass}`}>
                {typeText}
            </div>
        </div>
    );
};

export default SeatIcon;
