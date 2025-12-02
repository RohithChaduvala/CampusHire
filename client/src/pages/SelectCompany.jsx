import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Building2, Globe } from 'lucide-react';

const SelectCompany = () => {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/auth/companies`);
            setCompanies(res.data);
        } catch (error) {
            console.error('Failed to fetch companies');
        } finally {
            setLoading(false);
        }
    };

    const filteredCompanies = companies.filter(c =>
        c.company_name.toLowerCase().includes(search.toLowerCase())
    );

    // Dynamic layout classes based on count
    const getGridClass = (count) => {
        if (count === 3) return "flex flex-row flex-wrap justify-between items-center w-full max-w-7xl px-12";
        if (count === 4) return "grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-32 max-w-5xl";
        return "flex flex-wrap justify-center gap-12 md:gap-24 max-w-7xl";
    };

    return (
        <div className="min-h-screen w-full bg-black flex flex-col relative overflow-hidden animate-fade-in">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black pointer-events-none z-0"></div>

            <div className="z-10 w-full px-8 md:px-24 py-8 flex-none">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center text-text-muted hover:text-white transition-colors"
                >
                    <ArrowLeft size={20} className="mr-2" /> Back
                </button>
            </div>

            <div className="z-10 flex-1 flex flex-col items-center justify-start w-full px-8 md:px-24 pb-12">
                <h1 className="text-3xl md:text-5xl font-medium text-white mb-12 tracking-wide text-center">
                    Select Your Company
                </h1>

                <div className="w-full max-w-md mb-20">
                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-full bg-transparent border-b border-text-muted/30 text-white text-center text-xl py-2 focus:outline-none focus:border-white transition-colors placeholder:text-text-muted/50"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-text-muted">Loading...</div>
                ) : (
                    <div className={getGridClass(filteredCompanies.length)}>
                        {filteredCompanies.map(company => (
                            <div
                                key={company.company_id}
                                onClick={() => navigate(`/login/recruiter?companyId=${company.company_id}&companyName=${encodeURIComponent(company.company_name)}`)}
                                className="group flex flex-col items-center gap-6 cursor-pointer transition-all duration-300 hover:scale-105"
                            >
                                <div className="w-32 h-32 md:w-48 md:h-48 rounded-full flex items-center justify-center bg-surface border-2 border-transparent group-hover:border-white group-hover:bg-white/10 transition-all duration-300 shadow-lg shadow-black/50">
                                    <Building2 size={64} className="text-text-muted group-hover:text-white transition-colors" />
                                </div>
                                <span className="text-xl text-text-muted group-hover:text-white font-medium transition-colors text-center max-w-[250px] tracking-wide">
                                    {company.company_name}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && filteredCompanies.length === 0 && (
                    <div className="text-text-muted mt-8">No companies found.</div>
                )}
            </div>


        </div>
    );
};

export default SelectCompany;
