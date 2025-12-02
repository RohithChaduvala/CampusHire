import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle } from 'lucide-react';

const ManageCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/companies`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCompanies(res.data);
        } catch (error) {
            console.error('Failed to fetch companies', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/admin/companies/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCompanies();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'APPROVED': return 'text-success';
            case 'REJECTED': return 'text-error';
            default: return 'text-warning';
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Manage Companies</h2>

            <div className="card overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border text-text-muted">
                            <th className="p-4">Code</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Email</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {companies.map((company) => (
                            <tr key={company.company_id} className="border-b border-border hover:bg-white/5 transition-colors">
                                <td className="p-4 font-mono text-sm">{company.company_code}</td>
                                <td className="p-4">{company.company_name}</td>
                                <td className="p-4 text-sm">{company.company_email}</td>
                                <td className={`p-4 font-bold ${getStatusColor(company.status)}`}>
                                    {company.status}
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        {company.status !== 'APPROVED' && (
                                            <button
                                                onClick={() => updateStatus(company.company_id, 'APPROVED')}
                                                className="p-2 hover:bg-success/20 text-success rounded-full"
                                                title="Approve"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                        )}
                                        {company.status !== 'REJECTED' && (
                                            <button
                                                onClick={() => updateStatus(company.company_id, 'REJECTED')}
                                                className="p-2 hover:bg-error/20 text-error rounded-full"
                                                title="Reject"
                                            >
                                                <XCircle size={18} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {companies.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-text-muted">
                                    No companies found. Register one to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageCompanies;
