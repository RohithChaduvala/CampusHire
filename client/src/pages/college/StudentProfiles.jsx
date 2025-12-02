import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, XCircle, User, Trash2, Clock, AlertCircle, Mail, Phone, Calendar, MapPin, BookOpen, Briefcase, Code, FileText, Linkedin, Github, Edit, Plus } from 'lucide-react';

const StudentProfiles = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('approved');
    const [editingStudent, setEditingStudent] = useState(null);
    const [viewingStudent, setViewingStudent] = useState(null);
    const [fullImage, setFullImage] = useState(null);
    const [editForm, setEditForm] = useState({
        name: '',
        college_email: '',
        password: '',
        profile_photo: '',
        personal_details: {},
        academic_details: {},
        skills: [],
        projects: [],
        internships: [],
        work_experience: [],
        documents: {}
    });

    useEffect(() => {
        fetchStudents();
    }, []);


    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/college/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(res.data);
        } catch (error) {
            console.error('Failed to fetch students', error);
        } finally {
            setLoading(false);
        }
    };

    const verifyStudent = async (id, status, e) => {
        if (e) e.stopPropagation();
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/college/students/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchStudents();
            alert(`Student status updated to ${status}`);
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const deleteStudent = async (id, e) => {
        if (e) e.stopPropagation();
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${import.meta.env.VITE_API_URL}/api/college/students/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchStudents();
            alert('Student deleted successfully');
        } catch (error) {
            alert('Failed to delete student');
        }
    };

    const handleEditClick = (student, e) => {
        if (e) e.stopPropagation();
        setEditingStudent(student);

        const personal = parseJson(student.personal_details, {});
        const academic = parseJson(student.academic_details, {});
        const skills = parseJson(student.skills, []);
        const projects = parseJson(student.projects, []);
        const internships = parseJson(student.internships, []);
        const work_experience = parseJson(student.work_experience, []);
        const documents = parseJson(student.documents, {});

        setEditForm({
            name: student.name || '',
            college_email: student.college_email || '',
            password: '',
            profile_photo: student.profile_photo || '',
            personal_details: personal,
            academic_details: academic,
            skills: skills,
            projects: projects,
            internships: internships,
            work_experience: work_experience,
            documents: documents
        });
    };

    const handleUpdateStudent = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');

            const payload = {
                name: editForm.name,
                college_email: editForm.college_email,
                profile_photo: editForm.profile_photo,
                personal_details: editForm.personal_details,
                academic_details: editForm.academic_details,
                skills: editForm.skills,
                projects: editForm.projects,
                internships: editForm.internships,
                work_experience: editForm.work_experience,
                documents: editForm.documents
            };

            if (editForm.password) payload.password = editForm.password;

            console.log("Sending update payload:", payload); // Debug log

            await axios.put(`${import.meta.env.VITE_API_URL}/api/college/students/${editingStudent.student_id}`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setEditingStudent(null);
            fetchStudents();
            alert('Student updated successfully');
        } catch (error) {
            console.error('Update failed:', error);
            alert(`Failed to update student: ${error.response?.data?.message || error.message}`);
        }
    };

    const filteredStudents = students.filter(student => {
        if (activeTab === 'approved') return student.profile_status === 'APPROVED';
        if (activeTab === 'pending') return student.profile_status === 'PENDING' || student.profile_status === 'REJECTED';
        if (activeTab === 'revoked') return student.profile_status === 'REVOKED';
        return false;
    });

    // Helper to check if approval was requested
    const isApprovalRequested = (student) => !!student.approval_requested_at;

    const parseJson = (data, fallback = {}) => {
        if (!data) return fallback;
        let parsed = data;

        // Try parsing if it's a string
        if (typeof parsed === 'string') {
            try {
                parsed = JSON.parse(parsed);
            } catch (e) {
                return fallback;
            }
        }

        // If we expect an array (fallback is array) but got something else, return fallback
        if (Array.isArray(fallback)) {
            return Array.isArray(parsed) ? parsed : fallback;
        }

        // If we expect an object (fallback is object) but got something else, return fallback
        if (typeof fallback === 'object' && fallback !== null) {
            return (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) ? parsed : fallback;
        }

        return parsed;
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-white">Student Profiles</h2>

            {/* Tabs */}
            <div className="flex p-1 bg-surface rounded-xl border border-border w-fit">
                <button
                    onClick={() => setActiveTab('approved')}
                    className={`px-6 py-3 rounded-lg text-lg font-bold transition-all duration-200 ${activeTab === 'approved'
                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                        : 'text-text-muted hover:text-white hover:bg-white/5'
                        }`}
                >
                    Approved Students
                </button>
                <button
                    onClick={() => setActiveTab('pending')}
                    className={`px-6 py-3 rounded-lg text-lg font-bold transition-all duration-200 flex items-center gap-2 ${activeTab === 'pending'
                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                        : 'text-text-muted hover:text-white hover:bg-white/5'
                        }`}
                >
                    Pending Requests
                    {students.filter(s => s.profile_status === 'PENDING').length > 0 && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'pending' ? 'bg-white text-primary' : 'bg-primary text-white'
                            }`}>
                            {students.filter(s => s.profile_status === 'PENDING').length}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('revoked')}
                    className={`px-6 py-3 rounded-lg text-lg font-bold transition-all duration-200 ${activeTab === 'revoked'
                        ? 'bg-primary text-white shadow-lg shadow-primary/25'
                        : 'text-text-muted hover:text-white hover:bg-white/5'
                        }`}
                >
                    Revoked Students
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStudents.map((student) => (
                    <div
                        key={student.student_id}
                        className="card hover:border-primary transition-all group hover:shadow-lg hover:shadow-primary/5 flex flex-col"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <div
                                className="relative cursor-pointer shrink-0"
                                onClick={(e) => {
                                    if (student.profile_photo) {
                                        e.stopPropagation();
                                        setFullImage(student.profile_photo);
                                    }
                                }}
                            >
                                {student.profile_photo ? (
                                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-surface ring-2 ring-primary/20 group-hover:ring-primary transition-all shadow-sm" style={{ width: '56px', height: '56px' }}>
                                        <img
                                            src={student.profile_photo}
                                            alt={student.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center border-2 border-surface ring-2 ring-white/5 group-hover:ring-white/20 transition-all shadow-sm">
                                        <User size={24} className="text-white/90" />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                    <h3 className="text-lg font-bold truncate pr-2">{student.name}</h3>
                                    {isApprovalRequested(student) && student.profile_status === 'PENDING' && (
                                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning/20 text-warning flex items-center gap-1">
                                            <Clock size={10} /> Requested
                                        </span>
                                    )}
                                </div>
                                <p className="text-text-muted text-xs truncate">{student.college_email}</p>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm border-t border-border pt-4 mb-4">
                            {(() => {
                                const academic = parseJson(student.academic_details, {});
                                return (
                                    <>
                                        <div className="flex justify-between">
                                            <span className="text-text-muted">Branch</span>
                                            <span className="font-medium">{academic.branch || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-text-muted">CGPA</span>
                                            <span className="font-medium">{academic.current_cgpa || academic.cgpa || 'N/A'}</span>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>

                        <div className="flex flex-col gap-3 mt-auto">
                            <button
                                onClick={() => setViewingStudent(student)}
                                className="btn w-full bg-primary/10 text-primary hover:bg-primary/20 flex items-center justify-center gap-2"
                            >
                                <User size={18} /> View Full Profile
                            </button>

                            <div className="flex gap-2">
                                <button
                                    onClick={(e) => handleEditClick(student, e)}
                                    className="flex-1 btn bg-surface hover:bg-white/5 border border-border text-sm py-1.5"
                                >
                                    Edit
                                </button>

                                {activeTab === 'pending' && (
                                    <>
                                        <button
                                            onClick={(e) => verifyStudent(student.student_id, 'APPROVED', e)}
                                            className="flex-1 btn btn-primary flex items-center justify-center gap-2 text-sm py-1.5"
                                        >
                                            <CheckCircle size={14} /> Approve
                                        </button>
                                        <button
                                            onClick={(e) => verifyStudent(student.student_id, 'REVOKED', e)}
                                            className="btn bg-error/10 text-error hover:bg-error/20 px-3"
                                            title="Revoke/Reject"
                                        >
                                            <XCircle size={16} />
                                        </button>
                                    </>
                                )}

                                {activeTab === 'approved' && (
                                    <button
                                        onClick={(e) => verifyStudent(student.student_id, 'REVOKED', e)}
                                        className="flex-1 btn bg-warning/10 text-warning hover:bg-warning/20 flex items-center justify-center gap-2 text-sm py-1.5"
                                    >
                                        <XCircle size={14} /> Revoke
                                    </button>
                                )}

                                {activeTab === 'revoked' && (
                                    <button
                                        onClick={(e) => verifyStudent(student.student_id, 'APPROVED', e)}
                                        className="flex-1 btn btn-primary flex items-center justify-center gap-2 text-sm py-1.5"
                                    >
                                        <CheckCircle size={14} /> Approve
                                    </button>
                                )}
                            </div>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
                                        deleteStudent(student.student_id, e);
                                    }
                                }}
                                className="btn bg-error/10 text-error hover:bg-error/20 flex items-center justify-center gap-2 text-sm py-1.5 w-full"
                            >
                                <Trash2 size={14} /> Delete Profile
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredStudents.length === 0 && (
                <div className="text-center p-12 text-text-muted bg-surface/50 rounded-xl border border-dashed border-border">
                    <User size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-lg font-medium">No students found in this category.</p>
                </div>
            )}

            {/* Detailed View Modal */}
            {viewingStudent && (
                <div className="modal-overlay z-50" onClick={() => setViewingStudent(null)}>
                    <div
                        className="card max-w-4xl w-full m-4 animate-in fade-in zoom-in duration-200"
                        onClick={e => e.stopPropagation()}
                        style={{ maxHeight: '85vh', overflowY: 'auto' }}
                    >
                        {(() => {
                            try {
                                const safeDate = (dateStr) => {
                                    if (!dateStr) return 'N/A';
                                    try {
                                        const d = new Date(dateStr);
                                        if (isNaN(d.getTime())) return 'N/A';
                                        return d.toLocaleDateString();
                                    } catch (e) {
                                        return 'N/A';
                                    }
                                };

                                return (
                                    <>
                                        <div className="flex justify-between items-start mb-6 border-b border-border pb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                    {viewingStudent.profile_photo ? (
                                                        <div
                                                            className="rounded-full overflow-hidden border-2 border-surface ring-2 ring-primary shadow-sm"
                                                            style={{ width: '80px', height: '80px', minWidth: '80px', minHeight: '80px' }}
                                                        >
                                                            <img
                                                                src={viewingStudent.profile_photo}
                                                                alt={viewingStudent.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div
                                                            className="rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center border-2 border-surface ring-2 ring-white/5 shadow-sm"
                                                            style={{ width: '80px', height: '80px', minWidth: '80px', minHeight: '80px' }}
                                                        >
                                                            <User size={32} className="text-white/90" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <h2 className="text-3xl font-bold">{viewingStudent.name}</h2>
                                                    <p className="text-text-muted flex items-center gap-2 mt-1">
                                                        <Mail size={14} /> {viewingStudent.college_email}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={(e) => {
                                                        handleEditClick(viewingStudent, e);
                                                        setViewingStudent(null);
                                                    }}
                                                    className="btn hover:bg-white/10 p-2 rounded-full transition-colors text-primary"
                                                    title="Edit Student Profile"
                                                >
                                                    <Edit size={24} />
                                                </button>
                                                <button onClick={() => setViewingStudent(null)} className="btn hover:bg-white/10 p-2 rounded-full transition-colors">
                                                    <XCircle size={24} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {/* Personal Details */}
                                            <section>
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <User size={20} /> Personal Details
                                                </h3>
                                                <div className="space-y-4 bg-surface p-6 rounded-xl border border-border">
                                                    {(() => {
                                                        const personal = parseJson(viewingStudent.personal_details, {});
                                                        return (
                                                            <>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                                        <Phone size={16} className="text-text-muted" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs text-text-muted">Mobile</p>
                                                                        <p className="font-medium">{personal.mobile || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                                        <Mail size={16} className="text-text-muted" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs text-text-muted">Personal Email</p>
                                                                        <p className="font-medium">{personal.personal_email || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                                        <Calendar size={16} className="text-text-muted" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs text-text-muted">Date of Birth</p>
                                                                        <p className="font-medium">{safeDate(personal.dob)}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                                        <User size={16} className="text-text-muted" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs text-text-muted">Gender</p>
                                                                        <p className="font-medium">{personal.gender || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                                                        <MapPin size={16} className="text-text-muted" />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-xs text-text-muted">Nationality</p>
                                                                        <p className="font-medium">{personal.nationality || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </section>

                                            {/* Academic Details */}
                                            <section>
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <BookOpen size={20} /> Academic Details
                                                </h3>
                                                <div className="space-y-4 bg-surface p-6 rounded-xl border border-border">
                                                    {(() => {
                                                        const academic = parseJson(viewingStudent.academic_details, {});
                                                        return (
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div>
                                                                    <p className="text-xs text-text-muted">Degree</p>
                                                                    <p className="font-medium">{academic.degree || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-text-muted">Branch</p>
                                                                    <p className="font-medium">{academic.branch || 'N/A'}</p>
                                                                </div>
                                                                <div className="col-span-2">
                                                                    <p className="text-xs text-text-muted">University/College</p>
                                                                    <p className="font-medium">{academic.university || academic.college_name || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-text-muted">Current Semester</p>
                                                                    <p className="font-medium">{academic.current_semester || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-text-muted">Graduation Year</p>
                                                                    <p className="font-medium">{academic.expected_grad_year || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-text-muted">CGPA</p>
                                                                    <p className="font-bold text-success text-lg">{academic.current_cgpa || academic.cgpa || 'N/A'}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="text-xs text-text-muted">Backlogs</p>
                                                                    <p className="font-medium">{academic.backlogs || '0'}</p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </section>

                                            {/* Skills */}
                                            <section className="md:col-span-2">
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <Code size={20} /> Skills
                                                </h3>
                                                <div className="bg-surface p-6 rounded-xl border border-border">
                                                    <div className="flex flex-wrap gap-2">
                                                        {(() => {
                                                            const rawSkills = parseJson(viewingStudent.skills, []);
                                                            const skills = Array.isArray(rawSkills)
                                                                ? rawSkills.filter(s => s && typeof s === 'object' && s.name)
                                                                : [];

                                                            return skills.length > 0 ? (
                                                                skills.map((skill, idx) => (
                                                                    <span key={idx} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 flex items-center gap-2">
                                                                        <span className="font-medium text-primary">{skill.name}</span>
                                                                        <span className="text-xs text-text-muted bg-black/20 px-2 py-0.5 rounded">{skill.level}</span>
                                                                    </span>
                                                                ))
                                                            ) : (
                                                                <p className="text-text-muted italic">No skills added yet.</p>
                                                            );
                                                        })()}
                                                    </div>
                                                </div>
                                            </section>

                                            {/* Projects */}
                                            <section className="md:col-span-2">
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <Briefcase size={20} /> Projects
                                                </h3>
                                                <div className="grid gap-4">
                                                    {(() => {
                                                        const rawProjects = parseJson(viewingStudent.projects, []);
                                                        const projects = Array.isArray(rawProjects)
                                                            ? rawProjects.filter(p => p && typeof p === 'object' && p.title)
                                                            : [];

                                                        return projects.length > 0 ? (
                                                            projects.map((project, idx) => {
                                                                let techs = [];
                                                                if (Array.isArray(project.technologies)) {
                                                                    techs = project.technologies;
                                                                } else if (typeof project.technologies === 'string') {
                                                                    techs = project.technologies.split(',').map(t => t.trim()).filter(t => t);
                                                                }

                                                                return (
                                                                    <div key={idx} className="bg-surface p-6 rounded-xl border border-border hover:border-primary/50 transition-colors">
                                                                        <div className="flex justify-between items-start mb-2">
                                                                            <h4 className="font-bold text-lg">{project.title}</h4>
                                                                            {project.link && (
                                                                                <a href={project.link} target="_blank" rel="noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1">
                                                                                    View <FileText size={12} />
                                                                                </a>
                                                                            )}
                                                                        </div>
                                                                        <p className="text-text-muted text-sm mb-3 leading-relaxed">{project.description}</p>
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {techs.map((tech, i) => (
                                                                                <span key={i} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded border border-primary/20">{tech}</span>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })
                                                        ) : (
                                                            <div className="bg-surface p-6 rounded-xl border border-border text-center text-text-muted italic">
                                                                No projects added yet.
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </section>

                                            {/* Internships */}
                                            <section className="md:col-span-2">
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <Briefcase size={20} /> Internships
                                                </h3>
                                                <div className="grid gap-4">
                                                    {(() => {
                                                        const rawInternships = parseJson(viewingStudent.internships, []);
                                                        const internships = Array.isArray(rawInternships)
                                                            ? rawInternships.filter(i => i && typeof i === 'object' && i.company)
                                                            : [];

                                                        return internships.length > 0 ? (
                                                            internships.map((internship, idx) => (
                                                                <div key={idx} className="bg-surface p-6 rounded-xl border border-border hover:border-primary/50 transition-colors">
                                                                    <div className="flex justify-between items-start mb-2">
                                                                        <h4 className="font-bold text-lg">{internship.company}</h4>
                                                                        <span className="text-xs bg-white/5 px-2 py-1 rounded text-text-muted">{internship.duration || 'N/A'}</span>
                                                                    </div>
                                                                    <p className="text-sm font-medium text-primary mb-2">{internship.role}</p>
                                                                    <p className="text-text-muted text-sm leading-relaxed">{internship.responsibilities || internship.description || 'N/A'}</p>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="bg-surface p-6 rounded-xl border border-border text-center text-text-muted italic">
                                                                No internships added yet.
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </section>

                                            {/* Work Experience */}
                                            <section className="md:col-span-2">
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <Briefcase size={20} /> Work Experience
                                                </h3>
                                                <div className="grid gap-4">
                                                    {(() => {
                                                        const rawWork = parseJson(viewingStudent.work_experience, []);
                                                        const work = Array.isArray(rawWork)
                                                            ? rawWork.filter(w => w && typeof w === 'object' && w.company)
                                                            : [];

                                                        return work.length > 0 ? (
                                                            work.map((exp, idx) => (
                                                                <div key={idx} className="bg-surface p-6 rounded-xl border border-border hover:border-primary/50 transition-colors">
                                                                    <div className="flex justify-between items-start mb-2">
                                                                        <h4 className="font-bold text-lg">{exp.company}</h4>
                                                                        <span className="text-xs bg-white/5 px-2 py-1 rounded text-text-muted">{exp.duration || 'N/A'}</span>
                                                                    </div>
                                                                    <p className="text-sm font-medium text-primary mb-2">{exp.position}</p>
                                                                    <p className="text-text-muted text-sm leading-relaxed">{exp.contributions || exp.description || 'N/A'}</p>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="bg-surface p-6 rounded-xl border border-border text-center text-text-muted italic">
                                                                No work experience added yet.
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </section>

                                            {/* Links & Documents */}
                                            <section className="md:col-span-2">
                                                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                                                    <FileText size={20} /> Documents & Links
                                                </h3>
                                                <div className="flex gap-4 flex-wrap">
                                                    {(() => {
                                                        const docs = parseJson(viewingStudent.documents, {});
                                                        const personal = parseJson(viewingStudent.personal_details, {});

                                                        const hasLinks = docs.resume_url || personal.linkedin || personal.github || personal.portfolio;

                                                        return (
                                                            <>
                                                                {docs.resume_url && (
                                                                    <a href={docs.resume_url} target="_blank" rel="noreferrer" className="btn bg-surface hover:bg-white/10 flex items-center gap-2 border border-border px-6 py-3 rounded-xl">
                                                                        <FileText size={20} className="text-primary" />
                                                                        <span className="font-medium">Resume</span>
                                                                    </a>
                                                                )}
                                                                {personal.linkedin && (
                                                                    <a href={personal.linkedin} target="_blank" rel="noreferrer" className="btn bg-[#0077b5]/10 text-[#0077b5] hover:bg-[#0077b5]/20 flex items-center gap-2 border border-[#0077b5]/20 px-6 py-3 rounded-xl">
                                                                        <Linkedin size={20} />
                                                                        <span className="font-medium">LinkedIn</span>
                                                                    </a>
                                                                )}
                                                                {personal.github && (
                                                                    <a href={personal.github} target="_blank" rel="noreferrer" className="btn bg-white/5 hover:bg-white/10 flex items-center gap-2 border border-white/10 px-6 py-3 rounded-xl">
                                                                        <Github size={20} />
                                                                        <span className="font-medium">GitHub</span>
                                                                    </a>
                                                                )}
                                                                {personal.portfolio && (
                                                                    <a href={personal.portfolio} target="_blank" rel="noreferrer" className="btn bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 flex items-center gap-2 border border-purple-500/20 px-6 py-3 rounded-xl">
                                                                        <Briefcase size={20} />
                                                                        <span className="font-medium">Portfolio</span>
                                                                    </a>
                                                                )}
                                                                {!hasLinks && (
                                                                    <p className="text-text-muted italic">No links or documents provided.</p>
                                                                )}
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </section>
                                        </div>

                                        <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-border sticky bottom-0 bg-background/95 backdrop-blur py-4 -mb-4">
                                            <button onClick={() => setViewingStudent(null)} className="btn bg-surface hover:bg-white/5 px-6">
                                                Close
                                            </button>
                                            {viewingStudent.profile_status === 'PENDING' && (
                                                <button
                                                    onClick={() => {
                                                        verifyStudent(viewingStudent.student_id, 'APPROVED');
                                                        setViewingStudent(null);
                                                    }}
                                                    className="btn btn-primary px-6"
                                                >
                                                    Approve Student
                                                </button>
                                            )}
                                        </div>
                                    </>
                                );
                            } catch (error) {
                                console.error("Error rendering student profile:", error);
                                return (
                                    <div className="p-8 text-center">
                                        <AlertCircle size={48} className="mx-auto mb-4 text-error" />
                                        <h3 className="text-xl font-bold mb-2">Error Loading Profile</h3>
                                        <p className="text-text-muted mb-6">There was an issue displaying this student's data. The data might be corrupted or incomplete.</p>
                                        <button onClick={() => setViewingStudent(null)} className="btn btn-primary">
                                            Close
                                        </button>
                                    </div>
                                );
                            }
                        })()}
                    </div>
                </div>
            )
            }

            {/* Full Image Modal */}
            {
                fullImage && (
                    <div
                        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 animate-in fade-in duration-200"
                        onClick={() => setFullImage(null)}
                    >
                        <div className="relative max-w-4xl max-h-[90vh] p-4">
                            <img
                                src={fullImage}
                                alt="Full Profile"
                                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl"
                            />
                            <button
                                className="absolute top-4 right-4 text-white hover:text-gray-300 bg-black/50 rounded-full p-2 backdrop-blur-sm"
                                onClick={() => setFullImage(null)}
                            >
                                <XCircle size={24} />
                            </button>
                        </div>
                    </div>
                )
            }

            {
                editingStudent && (
                    <div className="modal-overlay z-[60]" onClick={() => setEditingStudent(null)}>
                        <div
                            className="card max-w-4xl w-full flex flex-col m-4 overflow-hidden"
                            onClick={e => e.stopPropagation()}
                            style={{ maxHeight: '90vh' }}
                        >
                            <div className="flex justify-between items-center p-6 border-b border-border flex-none">
                                <h2 className="text-2xl font-bold">Edit Student Profile</h2>
                                <button onClick={() => setEditingStudent(null)} className="text-text-muted hover:text-white">
                                    <XCircle size={24} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 min-h-0">
                                <form id="edit-form" onSubmit={handleUpdateStudent} className="space-y-8">
                                    {/* Identity Section */}
                                    <section className="space-y-4">
                                        <h3 className="text-lg font-bold text-primary border-b border-border pb-2">Identity & Login</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="label">Full Name</label>
                                                <input
                                                    type="text" className="input" required
                                                    value={editForm.name}
                                                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">College Email</label>
                                                <input
                                                    type="email" className="input" required
                                                    value={editForm.college_email}
                                                    onChange={e => setEditForm({ ...editForm, college_email: e.target.value })}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="label">Profile Photo URL</label>
                                                <input
                                                    type="text" className="input"
                                                    value={editForm.profile_photo}
                                                    onChange={e => setEditForm({ ...editForm, profile_photo: e.target.value })}
                                                    placeholder="https://..."
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="label">New Password (leave blank to keep current)</label>
                                                <input
                                                    type="password" className="input"
                                                    value={editForm.password}
                                                    onChange={e => setEditForm({ ...editForm, password: e.target.value })}
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                        </div>
                                    </section>

                                    {/* Personal Details Section */}
                                    <section className="space-y-4">
                                        <h3 className="text-lg font-bold text-primary border-b border-border pb-2">Personal Details</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="label">Mobile</label>
                                                <input
                                                    type="text" className="input"
                                                    value={editForm.personal_details.mobile || ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, mobile: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Personal Email</label>
                                                <input
                                                    type="email" className="input"
                                                    value={editForm.personal_details.personal_email || ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, personal_email: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Date of Birth</label>
                                                <input
                                                    type="date" className="input"
                                                    value={editForm.personal_details.dob ? new Date(editForm.personal_details.dob).toISOString().split('T')[0] : ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, dob: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Gender</label>
                                                <select
                                                    className="input"
                                                    value={editForm.personal_details.gender || ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, gender: e.target.value } })}
                                                >
                                                    <option value="">Select Gender</option>
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="label">Nationality</label>
                                                <input
                                                    type="text" className="input"
                                                    value={editForm.personal_details.nationality || ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, nationality: e.target.value } })}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="label">Address</label>
                                                <textarea
                                                    className="input min-h-[80px]"
                                                    value={editForm.personal_details.address || ''}
                                                    onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, address: e.target.value } })}
                                                />
                                            </div>
                                            <div className="col-span-2">
                                                <h4 className="font-bold mb-2 text-sm text-text-muted">Social Links</h4>
                                                <div className="grid grid-cols-1 gap-3">
                                                    <input
                                                        type="text" className="input" placeholder="LinkedIn URL"
                                                        value={editForm.personal_details.linkedin || ''}
                                                        onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, linkedin: e.target.value } })}
                                                    />
                                                    <input
                                                        type="text" className="input" placeholder="GitHub URL"
                                                        value={editForm.personal_details.github || ''}
                                                        onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, github: e.target.value } })}
                                                    />
                                                    <input
                                                        type="text" className="input" placeholder="Portfolio URL"
                                                        value={editForm.personal_details.portfolio || ''}
                                                        onChange={e => setEditForm({ ...editForm, personal_details: { ...editForm.personal_details, portfolio: e.target.value } })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Academic Details Section */}
                                    <section className="space-y-4">
                                        <h3 className="text-lg font-bold text-primary border-b border-border pb-2">Academic Details</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="label">Degree</label>
                                                <select
                                                    className="input"
                                                    value={editForm.academic_details.degree || ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, degree: e.target.value } })}
                                                >
                                                    <option value="">Select Degree</option>
                                                    <option value="B.Tech">B.Tech</option>
                                                    <option value="M.Tech">M.Tech</option>
                                                    <option value="B.E">B.E</option>
                                                    <option value="M.E">M.E</option>
                                                    <option value="BCA">BCA</option>
                                                    <option value="MCA">MCA</option>
                                                    <option value="MBA">MBA</option>
                                                    <option value="BBA">BBA</option>
                                                    <option value="B.Sc">B.Sc</option>
                                                    <option value="M.Sc">M.Sc</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="label">Branch</label>
                                                <select
                                                    className="input"
                                                    value={editForm.academic_details.branch || ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, branch: e.target.value } })}
                                                >
                                                    <option value="">Select Branch</option>
                                                    <option value="CSE">Computer Science (CSE)</option>
                                                    <option value="ECE">Electronics (ECE)</option>
                                                    <option value="EEE">Electrical (EEE)</option>
                                                    <option value="MECH">Mechanical (MECH)</option>
                                                    <option value="CIVIL">Civil (CIVIL)</option>
                                                    <option value="IT">Information Tech (IT)</option>
                                                    <option value="AI&DS">AI & DS</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="label">CGPA</label>
                                                <input
                                                    type="number" step="0.01" className="input"
                                                    value={editForm.academic_details.current_cgpa ?? ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, current_cgpa: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Backlogs</label>
                                                <input
                                                    type="number" className="input"
                                                    value={editForm.academic_details.backlogs ?? ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, backlogs: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Current Semester</label>
                                                <select
                                                    className="input"
                                                    value={editForm.academic_details.current_semester || ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, current_semester: e.target.value } })}
                                                >
                                                    <option value="">Select Semester</option>
                                                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                                        <option key={sem} value={sem}>{sem}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="label">Graduation Year</label>
                                                <select
                                                    className="input"
                                                    value={editForm.academic_details.expected_grad_year || ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, expected_grad_year: e.target.value } })}
                                                >
                                                    <option value="">Select Year</option>
                                                    {Array.from({ length: 11 }, (_, i) => 2020 + i).map(year => (
                                                        <option key={year} value={year}>{year}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-span-2">
                                                <label className="label">University/College Name</label>
                                                <select
                                                    className="input"
                                                    value={editForm.academic_details.university || user?.name || ''}
                                                    onChange={e => setEditForm({ ...editForm, academic_details: { ...editForm.academic_details, university: e.target.value } })}
                                                >
                                                    {user?.name && <option value={user.name}>{user.name}</option>}
                                                </select>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Skills Section */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center border-b border-border pb-2">
                                            <h3 className="text-lg font-bold text-primary">Skills</h3>
                                            <button
                                                type="button"
                                                onClick={() => setEditForm({
                                                    ...editForm,
                                                    skills: [...editForm.skills, { name: '', level: 'Intermediate' }]
                                                })}
                                                className="btn btn-sm bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-2"
                                            >
                                                <Plus size={16} /> Add Skill
                                            </button>
                                        </div>
                                        <div className="space-y-3">
                                            {editForm.skills.map((skill, index) => (
                                                <div key={index} className="flex gap-4 items-start bg-white/5 p-3 rounded-lg border border-white/10">
                                                    <div className="flex-1">
                                                        <label className="text-xs text-text-muted mb-1 block">Skill Name</label>
                                                        <input
                                                            type="text"
                                                            className="input"
                                                            placeholder="e.g. React"
                                                            value={skill.name}
                                                            onChange={e => {
                                                                const newSkills = [...editForm.skills];
                                                                newSkills[index].name = e.target.value;
                                                                setEditForm({ ...editForm, skills: newSkills });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="w-1/3">
                                                        <label className="text-xs text-text-muted mb-1 block">Level</label>
                                                        <select
                                                            className="input"
                                                            value={skill.level}
                                                            onChange={e => {
                                                                const newSkills = [...editForm.skills];
                                                                newSkills[index].level = e.target.value;
                                                                setEditForm({ ...editForm, skills: newSkills });
                                                            }}
                                                        >
                                                            <option value="Beginner">Beginner</option>
                                                            <option value="Intermediate">Intermediate</option>
                                                            <option value="Advanced">Advanced</option>
                                                            <option value="Expert">Expert</option>
                                                        </select>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newSkills = editForm.skills.filter((_, i) => i !== index);
                                                            setEditForm({ ...editForm, skills: newSkills });
                                                        }}
                                                        className="mt-6 p-2 text-red-400 hover:bg-red-400/10 rounded-full transition-colors"
                                                        title="Remove Skill"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            ))}
                                            {editForm.skills.length === 0 && (
                                                <div className="text-center py-8 text-text-muted bg-white/5 rounded-lg border border-dashed border-white/10">
                                                    No skills added yet. Click "Add Skill" to start.
                                                </div>
                                            )}
                                        </div>
                                    </section>

                                    {/* Projects Section */}
                                    <section className="space-y-4">
                                        <div className="flex justify-between items-center border-b border-border pb-2">
                                            <h3 className="text-lg font-bold text-primary">Projects</h3>
                                            <button
                                                type="button"
                                                onClick={() => setEditForm({
                                                    ...editForm,
                                                    projects: [...editForm.projects, { title: '', description: '', technologies: '', link: '' }]
                                                })}
                                                className="btn btn-sm bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-2"
                                            >
                                                <Plus size={16} /> Add Project
                                            </button>
                                        </div>
                                        <div className="space-y-4">
                                            {editForm.projects.map((project, index) => (
                                                <div key={index} className="bg-white/5 p-4 rounded-lg border border-white/10 relative group">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newProjects = editForm.projects.filter((_, i) => i !== index);
                                                            setEditForm({ ...editForm, projects: newProjects });
                                                        }}
                                                        className="absolute top-4 right-4 text-red-400 hover:bg-red-400/10 p-2 rounded-full transition-colors"
                                                        title="Remove Project"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                    <div className="grid grid-cols-1 gap-4 pr-12">
                                                        <div>
                                                            <label className="text-xs text-text-muted mb-1 block">Project Title</label>
                                                            <input
                                                                type="text" className="input" placeholder="Project Name"
                                                                value={project.title}
                                                                onChange={e => {
                                                                    const newProjects = [...editForm.projects];
                                                                    newProjects[index].title = e.target.value;
                                                                    setEditForm({ ...editForm, projects: newProjects });
                                                                }}
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-xs text-text-muted mb-1 block">Description</label>
                                                            <textarea
                                                                className="input min-h-[80px]" placeholder="Describe the project..."
                                                                value={project.description}
                                                                onChange={e => {
                                                                    const newProjects = [...editForm.projects];
                                                                    newProjects[index].description = e.target.value;
                                                                    setEditForm({ ...editForm, projects: newProjects });
                                                                }}
                                                            />
                                                        </div>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Technologies (comma separated)</label>
                                                                <input
                                                                    type="text" className="input" placeholder="React, Node.js, MongoDB"
                                                                    value={project.technologies}
                                                                    onChange={e => {
                                                                        const newProjects = [...editForm.projects];
                                                                        newProjects[index].technologies = e.target.value;
                                                                        setEditForm({ ...editForm, projects: newProjects });
                                                                    }}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Project Link</label>
                                                                <input
                                                                    type="text" className="input" placeholder="https://github.com/..."
                                                                    value={project.link}
                                                                    onChange={e => {
                                                                        const newProjects = [...editForm.projects];
                                                                        newProjects[index].link = e.target.value;
                                                                        setEditForm({ ...editForm, projects: newProjects });
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            {editForm.projects.length === 0 && (
                                                <div className="text-center py-8 text-text-muted bg-white/5 rounded-lg border border-dashed border-white/10">
                                                    No projects added yet.
                                                </div>
                                            )}
                                        </div>
                                    </section>

                                    {/* Experience Section */}
                                    <section className="space-y-8">
                                        {/* Internships */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center border-b border-border pb-2">
                                                <h3 className="text-lg font-bold text-primary">Internships</h3>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditForm({
                                                        ...editForm,
                                                        internships: [...editForm.internships, { company: '', role: '', duration: '', description: '' }]
                                                    })}
                                                    className="btn btn-sm bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-2"
                                                >
                                                    <Plus size={16} /> Add Internship
                                                </button>
                                            </div>
                                            <div className="space-y-4">
                                                {editForm.internships.map((internship, index) => (
                                                    <div key={index} className="bg-white/5 p-4 rounded-lg border border-white/10 relative group">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newInternships = editForm.internships.filter((_, i) => i !== index);
                                                                setEditForm({ ...editForm, internships: newInternships });
                                                            }}
                                                            className="absolute top-4 right-4 text-red-400 hover:bg-red-400/10 p-2 rounded-full transition-colors"
                                                            title="Remove Internship"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                        <div className="grid grid-cols-1 gap-4 pr-12">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="text-xs text-text-muted mb-1 block">Company</label>
                                                                    <input
                                                                        type="text" className="input"
                                                                        value={internship.company}
                                                                        onChange={e => {
                                                                            const newInternships = [...editForm.internships];
                                                                            newInternships[index].company = e.target.value;
                                                                            setEditForm({ ...editForm, internships: newInternships });
                                                                        }}
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <label className="text-xs text-text-muted mb-1 block">Role</label>
                                                                    <input
                                                                        type="text" className="input"
                                                                        value={internship.role}
                                                                        onChange={e => {
                                                                            const newInternships = [...editForm.internships];
                                                                            newInternships[index].role = e.target.value;
                                                                            setEditForm({ ...editForm, internships: newInternships });
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Duration</label>
                                                                <input
                                                                    type="text" className="input" placeholder="e.g. Jun 2023 - Aug 2023"
                                                                    value={internship.duration}
                                                                    onChange={e => {
                                                                        const newInternships = [...editForm.internships];
                                                                        newInternships[index].duration = e.target.value;
                                                                        setEditForm({ ...editForm, internships: newInternships });
                                                                    }}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Description</label>
                                                                <textarea
                                                                    className="input min-h-[80px]"
                                                                    value={internship.description}
                                                                    onChange={e => {
                                                                        const newInternships = [...editForm.internships];
                                                                        newInternships[index].description = e.target.value;
                                                                        setEditForm({ ...editForm, internships: newInternships });
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {editForm.internships.length === 0 && (
                                                    <div className="text-center py-8 text-text-muted bg-white/5 rounded-lg border border-dashed border-white/10">
                                                        No internships added yet.
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Work Experience */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center border-b border-border pb-2">
                                                <h3 className="text-lg font-bold text-primary">Work Experience</h3>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditForm({
                                                        ...editForm,
                                                        work_experience: [...editForm.work_experience, { company: '', role: '', duration: '', description: '' }]
                                                    })}
                                                    className="btn btn-sm bg-primary/10 text-primary hover:bg-primary/20 flex items-center gap-2"
                                                >
                                                    <Plus size={16} /> Add Experience
                                                </button>
                                            </div>
                                            <div className="space-y-4">
                                                {editForm.work_experience.map((exp, index) => (
                                                    <div key={index} className="bg-white/5 p-4 rounded-lg border border-white/10 relative group">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newExp = editForm.work_experience.filter((_, i) => i !== index);
                                                                setEditForm({ ...editForm, work_experience: newExp });
                                                            }}
                                                            className="absolute top-4 right-4 text-red-400 hover:bg-red-400/10 p-2 rounded-full transition-colors"
                                                            title="Remove Experience"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                        <div className="grid grid-cols-1 gap-4 pr-12">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="text-xs text-text-muted mb-1 block">Company</label>
                                                                    <input
                                                                        type="text" className="input"
                                                                        value={exp.company}
                                                                        onChange={e => {
                                                                            const newExp = [...editForm.work_experience];
                                                                            newExp[index].company = e.target.value;
                                                                            setEditForm({ ...editForm, work_experience: newExp });
                                                                        }}
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <label className="text-xs text-text-muted mb-1 block">Role</label>
                                                                    <input
                                                                        type="text" className="input"
                                                                        value={exp.role}
                                                                        onChange={e => {
                                                                            const newExp = [...editForm.work_experience];
                                                                            newExp[index].role = e.target.value;
                                                                            setEditForm({ ...editForm, work_experience: newExp });
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Duration</label>
                                                                <input
                                                                    type="text" className="input" placeholder="e.g. Jan 2024 - Present"
                                                                    value={exp.duration}
                                                                    onChange={e => {
                                                                        const newExp = [...editForm.work_experience];
                                                                        newExp[index].duration = e.target.value;
                                                                        setEditForm({ ...editForm, work_experience: newExp });
                                                                    }}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-xs text-text-muted mb-1 block">Description</label>
                                                                <textarea
                                                                    className="input min-h-[80px]"
                                                                    value={exp.description}
                                                                    onChange={e => {
                                                                        const newExp = [...editForm.work_experience];
                                                                        newExp[index].description = e.target.value;
                                                                        setEditForm({ ...editForm, work_experience: newExp });
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {editForm.work_experience.length === 0 && (
                                                    <div className="text-center py-8 text-text-muted bg-white/5 rounded-lg border border-dashed border-white/10">
                                                        No work experience added yet.
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </section>

                                    {/* Documents Section */}
                                    <section className="space-y-4">
                                        <h3 className="text-lg font-bold text-primary border-b border-border pb-2">Documents</h3>
                                        <div className="grid grid-cols-1 gap-4">
                                            <div>
                                                <label className="label">Resume URL</label>
                                                <input
                                                    type="text" className="input"
                                                    value={editForm.documents.resume_url || ''}
                                                    onChange={e => setEditForm({ ...editForm, documents: { ...editForm.documents, resume_url: e.target.value } })}
                                                />
                                            </div>
                                            <div>
                                                <label className="label">Marksheets URL</label>
                                                <input
                                                    type="text" className="input"
                                                    value={editForm.documents.marksheets_url || ''}
                                                    onChange={e => setEditForm({ ...editForm, documents: { ...editForm.documents, marksheets_url: e.target.value } })}
                                                />
                                            </div>
                                        </div>
                                    </section>
                                </form>
                            </div>

                            <div className="p-6 border-t border-border flex justify-end gap-4 bg-surface rounded-b-xl">
                                <button type="button" onClick={() => setEditingStudent(null)} className="btn hover:bg-white/5">Cancel</button>
                                <button type="button" onClick={handleUpdateStudent} className="btn btn-primary">Save Changes</button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default StudentProfiles;
