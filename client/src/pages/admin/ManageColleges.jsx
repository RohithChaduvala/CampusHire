import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const ManageColleges = () => {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchColleges();
    }, []);

    const fetchColleges = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/admin/colleges`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setColleges(res.data);
        } catch (error) {
            console.error('Failed to fetch colleges', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/admin/colleges/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchColleges();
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
            <h2 className="text-2xl font-bold mb-6">Manage Colleges</h2>

            <div className="card overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border text-text-muted">
                            <th className="p-4">Code</th>
                            <th className="p-4">Name</th>
                            <th className="p-4">Coordinator</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {colleges.map((college) => (
                            <tr key={college.college_id} className="border-b border-border hover:bg-white/5 transition-colors">
                                <td className="p-4 font-mono text-sm">{college.college_code}</td>
                                <td className="p-4">{college.college_name}</td>
                                <td className="p-4">
                                    <div className="text-sm">{college.coordinator_name}</div>
                                    <div className="text-xs text-text-muted">{college.coordinator_email}</div>
                                </td>
                                <td className={`p-4 font-bold ${getStatusColor(college.status)}`}>
                                    {college.status}
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        {college.status !== 'APPROVED' && (
                                            <button
                                                onClick={() => updateStatus(college.college_id, 'APPROVED')}
                                                className="p-2 hover:bg-success/20 text-success rounded-full"
                                                title="Approve"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                        )}
                                        {college.status !== 'REJECTED' && (
                                            <button
                                                onClick={() => updateStatus(college.college_id, 'REJECTED')}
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
                        {colleges.length === 0 && (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-text-muted">
                                    No colleges found. Register one to get started.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageColleges;
