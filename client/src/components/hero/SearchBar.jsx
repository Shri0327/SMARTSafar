import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Inline Icons
const TrainIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="16" height="16" x="4" y="3" rx="2" /><path d="M4 11h16" /><path d="M12 3v8" /><path d="m8 19-2 3" /><path d="m18 22-2-3" /><path d="M8 15h0" /><path d="M16 15h0" /></svg>
);
const BusIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M8 6v6" /><path d="M15 6v6" /><path d="M2 12h19.6" /><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" /><circle cx="7" cy="18" r="2" /><path d="M9 18h5" /><circle cx="16" cy="18" r="2" /></svg>
);
const FileTextIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><line x1="10" x2="8" y1="9" y2="9" /></svg>
);
const SearchIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
);

export default function SearchBar() {
    const [activeTab, setActiveTab] = useState('trains');
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const tabs = [
        { id: 'trains', label: 'Search Trains', icon: TrainIcon },
        { id: 'buses', label: 'Search Buses', icon: BusIcon },
        { id: 'pnr', label: 'PNR Status', icon: FileTextIcon },
    ];

    const handleSearch = () => {
        if (activeTab === 'trains') {
            navigate('/search-page', { state: { query: searchQuery } });
        } else if (activeTab === 'buses') {
            // Placeholder for Bus Search
            console.log('Bus search logic here');
        } else if (activeTab === 'pnr') {
            navigate('/trains/pnr');
        }
    };

    return (
        <div className="w-full bg-white rounded-3xl shadow-2xl p-6 md:p-8 transform transition-all duration-300 hover:shadow-indigo-500/20">
            {/* Tabs */}
            <div className="flex space-x-2 md:space-x-4 mb-8 border-b border-gray-100 pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 pb-4 px-4 font-bold text-sm md:text-base border-b-2 transition-all duration-300 ${activeTab === tab.id
                            ? 'text-indigo-600 border-indigo-600'
                            : 'text-gray-400 border-transparent hover:text-gray-600'
                            }`}
                    >
                        <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-indigo-600' : 'text-gray-400'}`} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Form Content */}
            <div className="transition-all duration-300">
                {activeTab === 'pnr' ? (
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-grow w-full">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 ml-1">PNR Number</label>
                            <input
                                type="text"
                                placeholder="Enter 10-digit PNR Number"
                                maxLength={10}
                                className="w-full px-5 py-4 bg-gray-50 rounded-xl border-2 border-transparent focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-mono text-lg font-medium text-gray-900 placeholder-gray-400"
                            />
                        </div>
                        <button
                            onClick={() => navigate('/trains/pnr')}
                            className="w-full md:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 active:scale-95 transition-all text-lg flex items-center justify-center gap-2 mt-auto"
                        >
                            <SearchIcon className="w-5 h-5" />
                            Check Status
                        </button>
                    </div>
                ) : activeTab === 'trains' ? (
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="flex-grow w-full">
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1 ml-1">Train Name or Number</label>
                            <input
                                type="text"
                                placeholder="Search train by name or number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-5 py-4 bg-gray-50 rounded-xl border-2 border-transparent focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium text-gray-900 placeholder-gray-400"
                            />
                        </div>

                        <button
                            onClick={handleSearch}
                            className="w-full md:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center justify-center gap-2 text-lg mt-auto"
                        >
                            <SearchIcon className="w-5 h-5" />
                            Search Trains
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-12">
                            <div className="p-4 bg-gray-50 rounded-xl text-center text-gray-500">
                                Bus booking coming soon!
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
