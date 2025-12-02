import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, Briefcase } from 'lucide-react';

const JobRequests = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/college/jobs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Fetched jobs:', res.data);
            if (Array.isArray(res.data)) {
                setJobs(res.data);
            } else {
                console.error('API returned non-array:', res.data);
                setJobs([]);
            }
        } catch (error) {
            console.error('Failed to fetch jobs', error);
            setJobs([]);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/college/jobs/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update local state to avoid refetching and potential flickering
            setJobs(jobs.map(job => job.job_id === id ? { ...job, status } : job));
            if (selectedJob && selectedJob.job_id === id) {
                setSelectedJob({ ...selectedJob, status });
            }
        } catch (error) {
            alert('Failed to update status');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Job Applications</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.isArray(jobs) && jobs.map((job) => (
                    <div
                        key={job.job_id}
                        className="card hover:border-primary cursor-pointer transition-all"
                        onClick={() => setSelectedJob(job)}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <Briefcase size={18} className="text-primary" />
                                <h3 className="font-bold text-lg">{job.role || 'Unknown Role'}</h3>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full ${job.status === 'APPROVED' ? 'bg-success/10 text-success' :
                                job.status === 'REJECTED' ? 'bg-error/10 text-error' :
                                    'bg-warning/10 text-warning'
                                }`}>
                                {job.status || 'PENDING'}
                            </span>
                        </div>
                        <p className="text-sm text-text-muted mb-1">{job.Company?.company_name || 'Unknown Company'}</p>
                        <div className="flex justify-between text-xs text-text-muted mt-4">
                            <span>Start: {job.start_date}</span>
                            <span>End: {job.end_date}</span>
                        </div>
                    </div>
                ))}

                {(!Array.isArray(jobs) || jobs.length === 0) && (
                    <div className="col-span-full text-center p-12 text-text-muted">
                        No job applications received yet.
                    </div>
                )}
            </div>

            {selectedJob && (
                <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
                    <div className="card max-w-2xl w-full max-h-90vh overflow-y-auto m-4" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                            <div>
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <Briefcase size={24} className="text-primary" />
                                    {selectedJob.role}
                                </h2>
                                <p className="text-text-muted">at {selectedJob.Company?.company_name}</p>
                            </div>
                            <button onClick={() => setSelectedJob(null)} className="text-text-muted hover:text-white">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h3 className="font-bold mb-2 text-primary">Job Description</h3>
                                <p className="text-text-muted whitespace-pre-wrap">{selectedJob.job_description}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 bg-surface p-4 rounded-lg">
                                <div>
                                    <label className="text-xs text-text-muted uppercase">Start Date</label>
                                    <p>{selectedJob.start_date}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase">End Date</label>
                                    <p>{selectedJob.end_date}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase">Min CGPA</label>
                                    <p>{selectedJob.eligibility?.min_cgpa || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase">Max Backlogs</label>
                                    <p>{selectedJob.eligibility?.max_backlogs ?? 'Any'}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase">Graduation Year</label>
                                    <p>{selectedJob.eligibility?.graduation_year || 'Any'}</p>
                                </div>
                            </div>

                            {selectedJob.eligibility && Array.isArray(selectedJob.eligibility.required_skills) && selectedJob.eligibility.required_skills.length > 0 && (
                                <div>
                                    <h3 className="font-bold mb-2 text-primary">Required Skills</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedJob.eligibility.required_skills.map((skill, idx) => (
                                            <span key={idx} className="px-3 py-1 rounded-full bg-white/10 text-sm">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {selectedJob.status === 'PENDING' && (
                            <div className="flex gap-4 mt-8 pt-4 border-t border-border">
                                <button
                                    onClick={() => {
                                        updateStatus(selectedJob.job_id, 'REJECTED');
                                        setSelectedJob(null); // Close modal on action
                                    }}
                                    className="btn flex-1 bg-error/10 text-error hover:bg-error/20 flex justify-center items-center gap-2"
                                >
                                    <XCircle size={18} /> Reject
                                </button>
                                <button
                                    onClick={() => {
                                        updateStatus(selectedJob.job_id, 'APPROVED');
                                        setSelectedJob(null); // Close modal on action
                                    }}
                                    className="btn flex-1 bg-success/10 text-success hover:bg-success/20 flex justify-center items-center gap-2"
                                >
                                    <CheckCircle size={18} /> Approve
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobRequests;
