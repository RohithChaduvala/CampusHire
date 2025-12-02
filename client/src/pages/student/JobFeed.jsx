import { useState, useEffect } from 'react';
import axios from 'axios';
import { Briefcase, CheckCircle } from 'lucide-react';

const JobFeed = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedJob, setSelectedJob] = useState(null);
    const [responses, setResponses] = useState({});

    const [studentDetails, setStudentDetails] = useState(null);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/student/jobs`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.data.restricted) {
                setJobs({ restricted: true, ...res.data });
            } else {
                setJobs(res.data.jobs);
            }
            setStudentDetails(res.data.student);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch jobs');
        } finally {
            setLoading(false);
        }
    };

    const checkEligibility = (job) => {
        if (!studentDetails) return { eligible: false, reason: 'Loading...' };

        const criteria = job.eligibility || {};
        const academic = studentDetails.academic_details || {};

        // Check CGPA
        const studentCGPA = parseFloat(academic.current_cgpa || 0);
        const minCGPA = parseFloat(criteria.min_cgpa || 0);
        if (criteria.min_cgpa && studentCGPA < minCGPA) {
            return { eligible: false, reason: `Requires CGPA ${criteria.min_cgpa}` };
        }

        // Check Backlogs
        if (criteria.max_backlogs !== undefined && criteria.max_backlogs !== '') {
            const studentBacklogs = parseInt(academic.backlogs || 0);
            const maxBacklogs = parseInt(criteria.max_backlogs);
            if (studentBacklogs > maxBacklogs) {
                return { eligible: false, reason: `Max Backlogs allowed: ${criteria.max_backlogs}` };
            }
        }

        // Check Graduation Year
        if (criteria.graduation_year) {
            const studentGradYear = parseInt(academic.expected_grad_year);
            const requiredGradYear = parseInt(criteria.graduation_year);
            if (studentGradYear !== requiredGradYear) {
                return { eligible: false, reason: `Only for ${criteria.graduation_year} batch` };
            }
        }

        // Check Branch
        if (criteria.branches && criteria.branches.length > 0) {
            if (!criteria.branches.includes(academic.branch)) {
                return { eligible: false, reason: 'Branch not eligible' };
            }
        }

        // Check Skills
        if (criteria.required_skills && criteria.required_skills.length > 0) {
            const studentSkills = (studentDetails.skills || []).map(s => s.name.toLowerCase());
            const missingSkills = criteria.required_skills.filter(req => !studentSkills.includes(req.toLowerCase()));

            if (missingSkills.length > 0) {
                return { eligible: false, reason: `Missing skills: ${missingSkills.join(', ')}` };
            }
        }

        return { eligible: true };
    };

    const handleApplyClick = (job) => {
        let schema = job.application_schema;
        if (typeof schema === 'string') {
            try {
                schema = JSON.parse(schema);
            } catch (e) {
                console.error("Failed to parse schema", e);
                schema = [];
            }
        }
        setSelectedJob({ ...job, application_schema: schema });
        setResponses({});
    };

    const submitApplication = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL}/api/student/apply`, {
                job_id: selectedJob.job_id,
                responses
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Applied successfully!');
            setSelectedJob(null);
            fetchJobs();
        } catch (error) {
            alert('Failed to apply');
        }
    };

    if (loading) return <div>Loading...</div>;

    if (loading) return <div>Loading...</div>;

    if (error || (jobs.restricted)) {
        const student = studentDetails || {};
        const academic = student.academic_details || {};
        const personal = student.personal_details || {};

        // Calculate Completion
        const checks = [
            { label: 'Full Name', valid: !!student.name },
            { label: 'College Email', valid: !!student.college_email },
            { label: 'Mobile Number', valid: !!personal.mobile },
            { label: 'Date of Birth', valid: !!personal.dob },
            { label: 'Gender', valid: !!personal.gender },
            { label: 'Degree', valid: !!academic.degree },
            { label: 'Branch', valid: !!academic.branch },
            { label: 'CGPA', valid: !!academic.current_cgpa },
            { label: 'At least 1 Skill', valid: student.skills && student.skills.length > 0 },
            { label: 'At least 1 Project', valid: student.projects && student.projects.length > 0 },
            { label: 'Resume Uploaded', valid: !!student.resume_link }
        ];

        const completedChecks = checks.filter(c => c.valid).length;
        const totalChecks = checks.length;
        const percentage = Math.round((completedChecks / totalChecks) * 100);
        const isEligibleForApproval = percentage >= 90;

        const requestApproval = async () => {
            try {
                const token = localStorage.getItem('token');
                await axios.post(`${import.meta.env.VITE_API_URL}/api/student/request-approval`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert('Approval requested successfully!');
                fetchJobs(); // Refresh to show pending state
            } catch (err) {
                alert('Failed to request approval');
            }
        };

        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                <div className="max-w-2xl w-full bg-surface p-8 rounded-xl border border-border">
                    <h2 className="text-2xl font-bold mb-4">Access Restricted</h2>

                    {jobs.approval_requested_at ? (
                        <div className="bg-warning/10 text-warning p-4 rounded-lg mb-6">
                            <h3 className="font-bold flex items-center justify-center gap-2">
                                <CheckCircle size={20} /> Approval Pending
                            </h3>
                            <p className="mt-2">Your profile is under review by the college coordinator. Please wait for approval.</p>
                            <p className="text-xs mt-1 opacity-70">Requested at: {new Date(jobs.approval_requested_at).toLocaleString()}</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-text-muted mb-6">
                                You need to complete your profile to at least 90% to request access to job openings.
                            </p>

                            <div className="mb-8">
                                <div className="flex justify-between text-sm mb-2">
                                    <span>Profile Completion</span>
                                    <span>{percentage}%</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2.5">
                                    <div
                                        className={`h-2.5 rounded-full ${isEligibleForApproval ? 'bg-success' : 'bg-warning'}`}
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>

                            {!isEligibleForApproval && (
                                <div className="text-left bg-black/30 p-4 rounded-lg mb-6 max-h-60 overflow-y-auto">
                                    <h4 className="font-bold text-sm text-error mb-2">Missing Requirements:</h4>
                                    <ul className="space-y-1">
                                        {checks.filter(c => !c.valid).map((c, i) => (
                                            <li key={i} className="text-sm text-text-muted flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                                                {c.label}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <button
                                onClick={requestApproval}
                                disabled={!isEligibleForApproval}
                                className={`btn w-full py-3 font-bold ${isEligibleForApproval ? 'btn-primary' : 'bg-white/5 text-text-muted cursor-not-allowed'}`}
                            >
                                {isEligibleForApproval ? 'Send Approval Request' : 'Complete Profile to Request Access'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Eligible Job Openings</h2>

            <div className="grid gap-6">
                {jobs.map((job) => (
                    <div key={job.job_id} className="card hover:border-primary transition-colors">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2">
                                    <Briefcase size={20} className="text-primary" />
                                    {job.role}
                                </h3>
                                <p className="text-text-muted mb-2">at {job.Company?.company_name}</p>
                                <p className="text-sm text-text-muted line-clamp-2 max-w-3xl mb-4">{job.job_description}</p>

                                <div className="flex gap-4 text-xs text-text-muted">
                                    <span>Start: {job.start_date}</span>
                                    <span>End: {job.end_date}</span>
                                    <span>Min CGPA: {job.eligibility?.min_cgpa || 'N/A'}</span>
                                    <span>Max Backlogs: {job.eligibility?.max_backlogs ?? 'Any'}</span>
                                    <span>Batch: {job.eligibility?.graduation_year || 'Any'}</span>
                                </div>
                                {job.eligibility?.required_skills?.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {job.eligibility.required_skills.map((skill, idx) => (
                                            <span key={idx} className="px-2 py-0.5 rounded-full bg-white/5 text-xs text-text-muted border border-white/10">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                {(() => {
                                    const { eligible, reason } = checkEligibility(job);

                                    if (job.hasApplied) {
                                        return (
                                            <button disabled className="btn bg-success/10 text-success cursor-default flex items-center gap-2">
                                                <CheckCircle size={18} /> Applied
                                            </button>
                                        );
                                    }

                                    if (!eligible) {
                                        return (
                                            <div className="flex flex-col items-end">
                                                <button disabled className="btn bg-surface text-text-muted cursor-not-allowed opacity-50">
                                                    Apply Now
                                                </button>
                                                <span className="text-xs text-error mt-1">{reason}</span>
                                            </div>
                                        );
                                    }

                                    return (
                                        <button
                                            onClick={() => handleApplyClick(job)}
                                            className="btn btn-primary"
                                        >
                                            Apply Now
                                        </button>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                ))}

                {jobs.length === 0 && (
                    <div className="text-center p-12 text-text-muted">
                        No eligible jobs found at the moment.
                    </div>
                )}
            </div>
            {selectedJob && (
                <div className="modal-overlay">
                    <div className="card max-w-lg w-full max-h-90vh overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4">Apply to {selectedJob.Company?.company_name}</h2>
                        <p className="text-text-muted mb-6">Please answer the following questions to complete your application.</p>

                        <form onSubmit={submitApplication} className="space-y-4">
                            {selectedJob.application_schema?.map((field, idx) => (
                                <div key={idx}>
                                    <label className="label">{field.label}</label>
                                    {field.type === 'textarea' && (
                                        <textarea
                                            className="input"
                                            rows="3"
                                            required={field.required}
                                            onChange={(e) => setResponses({ ...responses, [field.label]: e.target.value })}
                                        />
                                    )}
                                    {(field.type === 'text' || field.type === 'number') && (
                                        <input
                                            type={field.type}
                                            className="input"
                                            required={field.required}
                                            onChange={(e) => setResponses({ ...responses, [field.label]: e.target.value })}
                                        />
                                    )}
                                    {field.type === 'checkbox' && (
                                        <label className="flex items-center gap-2 cursor-pointer mt-2">
                                            <input
                                                type="checkbox"
                                                className="checkbox"
                                                required={field.required}
                                                onChange={(e) => setResponses({ ...responses, [field.label]: e.target.checked ? 'Yes' : 'No' })}
                                            />
                                            <span className="text-sm">I agree / Confirm</span>
                                        </label>
                                    )}
                                    {field.type === 'yes_no' && (
                                        <div className="flex gap-4 mt-2">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name={`question-${idx}`}
                                                    value="Yes"
                                                    required={field.required}
                                                    onChange={(e) => setResponses({ ...responses, [field.label]: 'Yes' })}
                                                />
                                                <span>Yes</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name={`question-${idx}`}
                                                    value="No"
                                                    required={field.required}
                                                    onChange={(e) => setResponses({ ...responses, [field.label]: 'No' })}
                                                />
                                                <span>No</span>
                                            </label>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {(!selectedJob.application_schema || selectedJob.application_schema.length === 0) && (
                                <p className="text-text-muted italic">No additional questions. Click Submit to apply.</p>
                            )}

                            <div className="flex justify-end gap-4 mt-8">
                                <button type="button" onClick={() => setSelectedJob(null)} className="btn hover:bg-white/5">
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Submit Application
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobFeed;
