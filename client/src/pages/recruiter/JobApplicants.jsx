import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, ExternalLink, Download } from 'lucide-react';

const JobApplicants = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const [applicants, setApplicants] = useState([]);
    const [selectedApplicant, setSelectedApplicant] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchApplicants();
    }, [jobId]);

    const fetchApplicants = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/recruiter/jobs/${jobId}/applicants`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplicants(res.data);
        } catch (error) {
            console.error('Failed to fetch applicants');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (applyId, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/recruiter/applications/${applyId}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchApplicants();
            setSelectedApplicant(null); // Close modal after update
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const parseJson = (data, fallback = []) => {
        if (!data) return fallback;
        try {
            const parsed = typeof data === 'string' ? JSON.parse(data) : data;
            return parsed || fallback;
        } catch (e) {
            return fallback;
        }
    };

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const handleExport = () => {
        if (filteredApplicants.length === 0) {
            alert('No applicants to export');
            return;
        }

        const headers = ['Name', 'Roll Number', 'Email', 'Mobile', 'Gender', 'DOB', 'Degree', 'Branch', 'CGPA', 'Backlogs', 'Status'];
        const csvContent = [
            headers.join(','),
            ...filteredApplicants.map(app => {
                const personal = parseJson(app.Student.personal_details, {});
                const academic = parseJson(app.Student.academic_details, {});
                return [
                    `"${app.Student.name}"`,
                    `"${app.Student.roll_number || ''}"`,
                    `"${app.Student.college_email}"`,
                    `"${personal.mobile || ''}"`,
                    `"${personal.gender || ''}"`,
                    `"${personal.dob ? new Date(personal.dob).toLocaleDateString() : ''}"`,
                    `"${academic.degree || ''}"`,
                    `"${academic.branch || ''}"`,
                    `"${academic.current_cgpa || academic.cgpa || ''}"`,
                    `"${academic.backlogs || 0}"`,
                    `"${app.status}"`
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `applicants_${statusFilter.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <div>Loading...</div>;

    const filteredApplicants = applicants.filter(app => {
        const matchesSearch = (
            app.Student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (app.Student.roll_number && app.Student.roll_number.toLowerCase().includes(searchTerm.toLowerCase()))
        );
        const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <button
                onClick={() => navigate('/recruiter/jobs')}
                className="flex items-center text-text-muted hover:text-primary mb-6"
            >
                <ArrowLeft size={20} className="mr-2" /> Back to Jobs
            </button>

            <div className="flex flex-col gap-6 mb-8">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Applicants</h2>
                    <button
                        onClick={handleExport}
                        className="btn bg-surface border border-border hover:border-primary flex items-center gap-2"
                        title="Export current list to CSV"
                    >
                        <Download size={18} />
                        Export CSV
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-surface p-4 rounded-xl border border-border">
                    {/* Tabs */}
                    <div className="flex p-1 bg-background rounded-lg border border-border overflow-x-auto max-w-full">
                        {['ALL', 'PENDING', 'SELECTED', 'REJECTED'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${statusFilter === status
                                    ? 'bg-primary text-white shadow-md'
                                    : 'text-text-muted hover:text-text hover:bg-white/5'
                                    }`}
                            >
                                {status.charAt(0) + status.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search by name or roll no..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input max-w-xs"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredApplicants.map((app) => {
                    const academic = parseJson(app.Student.academic_details, {});
                    return (
                        <div
                            key={app.apply_id}
                            className="card hover:border-primary cursor-pointer transition-all"
                            onClick={() => setSelectedApplicant(app)}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h3 className="font-bold text-lg">{app.Student.name}</h3>
                                    <p className="text-xs text-text-muted">{app.Student.roll_number || 'No Roll No'}</p>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded-full ${app.status === 'SELECTED' ? 'bg-success/10 text-success' :
                                    app.status === 'REJECTED' ? 'bg-error/10 text-error' :
                                        'bg-warning/10 text-warning'
                                    }`}>
                                    {app.status}
                                </span>
                            </div>

                            <div className="space-y-1 mt-3">
                                <p className="text-sm text-text-muted flex items-center gap-2">
                                    <span className="font-medium text-text">Email:</span> {app.Student.college_email}
                                </p>
                                <p className="text-sm text-text-muted flex items-center gap-2">
                                    <span className="font-medium text-text">Branch:</span> {academic.branch || 'N/A'}
                                </p>
                                <p className="text-sm text-text-muted flex items-center gap-2">
                                    <span className="font-medium text-text">CGPA:</span> {academic.current_cgpa || academic.cgpa || 'N/A'}
                                </p>
                            </div>
                        </div>
                    );
                })}

                {filteredApplicants.length === 0 && (
                    <div className="col-span-full text-center p-12 text-text-muted">
                        No applicants found matching your filters.
                    </div>
                )}
            </div>

            {selectedApplicant && createPortal(
                <div className="modal-overlay z-[9999]" onClick={() => setSelectedApplicant(null)}>
                    <div
                        className="card p-0 max-w-4xl w-full m-4 overflow-hidden shadow-2xl"
                        onClick={e => e.stopPropagation()}
                        style={{ display: 'grid', gridTemplateRows: 'auto minmax(0, 1fr)', maxHeight: '85vh' }}
                    >
                        <div className="flex justify-between items-center p-6 border-b border-border bg-surface">
                            <h2 className="text-2xl font-bold">{selectedApplicant.Student.name}</h2>
                            <button onClick={() => setSelectedApplicant(null)} className="text-text-muted hover:text-white">
                                <XCircle size={24} />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-6 space-y-8 custom-scrollbar">
                            {/* Status Actions */}
                            <div className="flex justify-end gap-4 border-b border-border pb-6">
                                <button
                                    onClick={() => updateStatus(selectedApplicant.apply_id, 'REJECTED')}
                                    className="btn border border-error text-error hover:bg-error/10"
                                >
                                    Reject Application
                                </button>
                                <button
                                    onClick={() => updateStatus(selectedApplicant.apply_id, 'SELECTED')}
                                    className="btn bg-success text-white hover:bg-success/90"
                                >
                                    Select Applicant
                                </button>
                            </div>

                            {(() => {
                                const personal = parseJson(selectedApplicant.Student.personal_details, {});
                                const academic = parseJson(selectedApplicant.Student.academic_details, {});
                                const documents = parseJson(selectedApplicant.Student.documents, {});

                                return (
                                    <>
                                        {/* Personal & Academic */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <h3 className="text-lg font-bold text-primary mb-3">Personal Details</h3>
                                                <div className="space-y-2 text-sm">
                                                    <p><span className="text-text-muted">Email:</span> {selectedApplicant.Student.college_email}</p>
                                                    <p><span className="text-text-muted">Mobile:</span> {personal.mobile || 'N/A'}</p>
                                                    <p><span className="text-text-muted">Gender:</span> {personal.gender || 'N/A'}</p>
                                                    <p><span className="text-text-muted">DOB:</span> {personal.dob ? new Date(personal.dob).toLocaleDateString() : 'N/A'}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-primary mb-3">Academic Details</h3>
                                                <div className="space-y-2 text-sm">
                                                    <p><span className="text-text-muted">Degree:</span> {academic.degree || 'N/A'}</p>
                                                    <p><span className="text-text-muted">Branch:</span> {academic.branch || 'N/A'}</p>
                                                    <p><span className="text-text-muted">CGPA:</span> {academic.current_cgpa || academic.cgpa || 'N/A'}</p>
                                                    <p><span className="text-text-muted">Backlogs:</span> {academic.backlogs || 0}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Skills */}
                                        <div>
                                            <h3 className="text-lg font-bold text-primary mb-3">Skills</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {parseJson(selectedApplicant.Student.skills).map((skill, i) => (
                                                    <span key={i} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm border border-primary/20">
                                                        {skill.name} <span className="text-xs opacity-70">({skill.level})</span>
                                                    </span>
                                                ))}
                                                {parseJson(selectedApplicant.Student.skills).length === 0 && <p className="text-text-muted text-sm">No skills listed.</p>}
                                            </div>
                                        </div>

                                        {/* Projects */}
                                        <div>
                                            <h3 className="text-lg font-bold text-primary mb-3">Projects</h3>
                                            <div className="space-y-4">
                                                {parseJson(selectedApplicant.Student.projects).map((project, i) => (
                                                    <div key={i} className="bg-surface p-4 rounded-lg border border-border">
                                                        <div className="flex justify-between items-start">
                                                            <h4 className="font-bold">{project.title}</h4>
                                                            {project.link && (
                                                                <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 text-sm">
                                                                    View <ExternalLink size={14} />
                                                                </a>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-text-muted mt-1">{project.description}</p>
                                                        <p className="text-xs text-text-muted mt-2">Tech: {project.technologies}</p>
                                                    </div>
                                                ))}
                                                {parseJson(selectedApplicant.Student.projects).length === 0 && <p className="text-text-muted text-sm">No projects listed.</p>}
                                            </div>
                                        </div>

                                        {/* Experience */}
                                        <div>
                                            <h3 className="text-lg font-bold text-primary mb-3">Experience</h3>
                                            <div className="space-y-4">
                                                {[...parseJson(selectedApplicant.Student.internships), ...parseJson(selectedApplicant.Student.work_experience)].map((exp, i) => (
                                                    <div key={i} className="bg-surface p-4 rounded-lg border border-border">
                                                        <h4 className="font-bold">{exp.role} <span className="text-text-muted font-normal">at {exp.company}</span></h4>
                                                        <p className="text-xs text-text-muted mb-2">{exp.duration}</p>
                                                        <p className="text-sm text-text-muted">{exp.description}</p>
                                                    </div>
                                                ))}
                                                {[...parseJson(selectedApplicant.Student.internships), ...parseJson(selectedApplicant.Student.work_experience)].length === 0 &&
                                                    <p className="text-text-muted text-sm">No experience listed.</p>
                                                }
                                            </div>
                                        </div>

                                        {/* Documents */}
                                        <div>
                                            <h3 className="text-lg font-bold text-primary mb-3">Documents</h3>
                                            <div className="flex gap-4">
                                                {documents.resume_url ? (
                                                    <a href={documents.resume_url} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-surface border border-border hover:border-primary">
                                                        View Resume
                                                    </a>
                                                ) : (
                                                    <span className="text-text-muted text-sm italic">No resume uploaded.</span>
                                                )}
                                                {/* Add other document links if needed */}
                                            </div>
                                        </div>
                                    </>
                                );
                            })()}

                            {/* Custom Responses */}
                            {(() => {
                                let responses = selectedApplicant.application_responses;
                                if (typeof responses === 'string') {
                                    try { responses = JSON.parse(responses); } catch (e) { responses = {}; }
                                }

                                if (responses && Object.keys(responses).length > 0) {
                                    return (
                                        <div className="bg-surface p-4 rounded-lg border border-border">
                                            <h3 className="font-bold mb-4 text-primary">Application Responses</h3>
                                            <div className="space-y-4">
                                                {Object.entries(responses).map(([question, answer]) => (
                                                    <div key={question}>
                                                        <p className="text-sm text-text-muted mb-1">{question}</p>
                                                        <p className="text-white">{answer}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            })()}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default JobApplicants;
