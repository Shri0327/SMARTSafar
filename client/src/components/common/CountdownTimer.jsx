import React, { useEffect, useState } from 'react';

const CountdownTimer = ({ targetDate }) => {
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    function calculateTimeLeft() {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60)
            };
        }
        return timeLeft;
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearTimeout(timer);
    });

    const pad = (n) => n < 10 ? `0${n}` : n;

    if (Object.keys(timeLeft).length === 0) {
        return <span className="text-green-400 font-bold animate-pulse">Journey Started!</span>;
    }

    return (
        <div className="flex items-center gap-4 text-slate-900 font-mono">
            <div className="flex flex-col items-center">
                <span className="text-3xl md:text-5xl font-bold">{pad(timeLeft.days)}</span>
                <span className="text-[10px] uppercase text-slate-400">Days</span>
            </div>
            <span className="text-2xl text-slate-600">:</span>
            <div className="flex flex-col items-center">
                <span className="text-3xl md:text-5xl font-bold">{pad(timeLeft.hours)}</span>
                <span className="text-[10px] uppercase text-slate-400">Hours</span>
            </div>
            <span className="text-2xl text-slate-600">:</span>
            <div className="flex flex-col items-center">
                <span className="text-3xl md:text-5xl font-bold">{pad(timeLeft.minutes)}</span>
                <span className="text-[10px] uppercase text-slate-400">Mins</span>
            </div>
        </div>
    );
};

export default CountdownTimer;
