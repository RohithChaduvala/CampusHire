import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Briefcase, Users } from 'lucide-react';

const MyJobs = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/recruiter/jobs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(res.data);
        } catch (error) {
            console.error('Failed to fetch jobs');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">My Job Postings</h2>

            <div className="grid gap-4">
                {jobs.map((job) => (
                    <div key={job.job_id} className="card hover:border-primary transition-colors">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Briefcase size={20} className="text-primary" />
                                    {job.role}
                                </h3>
                                <p className="text-text-muted mb-2">at {job.College?.college_name}</p>
                                <div className="flex gap-4 text-sm text-text-muted">
                                    <span>Posted: {new Date(job.createdAt).toLocaleDateString()}</span>
                                    <span className={`font-bold ${job.status === 'APPROVED' ? 'text-success' :
                                        job.status === 'REJECTED' ? 'text-error' : 'text-warning'
                                        }`}>Status: {job.status}</span>
                                </div>
                            </div>

                            <Link
                                to={`/recruiter/jobs/${job.job_id}/applicants`}
                                className="btn bg-surface hover:bg-border flex items-center gap-2"
                            >
                                <Users size={18} /> View Applicants
                            </Link>
                        </div>
                    </div>
                ))}

                {jobs.length === 0 && (
                    <div className="text-center p-12 text-text-muted">
                        No jobs posted yet. Click "Post New Job" to start.
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyJobs;
