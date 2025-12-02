import { useState, useEffect } from 'react';
import axios from 'axios';

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/student/applications`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplications(res.data);
        } catch (error) {
            console.error('Failed to fetch applications');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">My Applications</h2>

            <div className="grid gap-4">
                {applications.map((app) => (
                    <div key={app.apply_id} className="card">
                        <div className="flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold">{app.JobApplication.role}</h3>
                                <p className="text-text-muted">at {app.JobApplication.Company?.company_name}</p>
                                <div className="text-xs text-text-muted mt-2">
                                    Applied on: {new Date(app.applied_at).toLocaleDateString()}
                                </div>
                            </div>

                            <span className={`font-bold px-4 py-2 rounded-full bg-surface ${app.status === 'SELECTED' ? 'text-success' :
                                app.status === 'REJECTED' ? 'text-error' : 'text-warning'
                                }`}>
                                {app.status}
                            </span>
                        </div>
                    </div>
                ))}

                {applications.length === 0 && (
                    <div className="text-center p-12 text-text-muted">
                        You haven't applied to any jobs yet.
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyApplications;
