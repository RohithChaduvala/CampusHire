import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Save, User, BookOpen, Code, Briefcase, FileText, Plus, Trash2 } from 'lucide-react';

const StudentProfileEdit = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('identity');
    const [showFullImage, setShowFullImage] = useState(false);

    const [formData, setFormData] = useState({
        // Identity
        name: '',
        college_email: '',
        profile_photo: '',
        personal_details: {
            dob: '',
            gender: '',
            nationality: '',
            mobile: '',
            personal_email: '',
            linkedin: '',
            github: '',
            portfolio: ''
        },
        // Academic
        academic_details: {
            degree: '',
            college_name: '', // Read-only usually
            university: '',
            course: '',
            branch: '',
            specialization: '',
            current_semester: '',
            expected_grad_year: '',
            grading_system: 'CGPA',
            current_cgpa: '',
            backlogs: 0
        },
        // Skills
        skills: [], // { name, level }
        // Projects
        projects: [], // { title, domain, description, technologies, duration, role, link }
        // Internships
        internships: [], // { company, role, duration, type, responsibilities }
        // Work Experience
        work_experience: [], // { company, position, duration, contributions }
        // Documents
        documents: {
            resume_url: '',
            marksheets_url: '',
            degree_cert_url: '',
            internship_certs_url: '',
            id_proof_url: ''
        }
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/student/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = res.data;

            const parseJson = (data) => {
                if (typeof data === 'string') {
                    try { return JSON.parse(data); } catch (e) { return data; }
                }
                return data;
            };

            setFormData({
                name: data.name || '',
                college_email: data.college_email || '',
                profile_photo: data.profile_photo || '',
                personal_details: { ...formData.personal_details, ...(parseJson(data.personal_details) || {}) },
                academic_details: { ...formData.academic_details, ...(parseJson(data.academic_details) || {}) },
                skills: Array.isArray(parseJson(data.skills)) ? parseJson(data.skills) : [],
                projects: Array.isArray(parseJson(data.projects)) ? parseJson(data.projects) : [],
                internships: Array.isArray(parseJson(data.internships)) ? parseJson(data.internships) : [],
                work_experience: Array.isArray(parseJson(data.work_experience)) ? parseJson(data.work_experience) : [],
                documents: { ...formData.documents, ...(parseJson(data.documents) || {}) }
            });
        } catch (error) {
            console.error('Failed to fetch profile', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (section, field, value) => {
        if (section === 'root') {
            setFormData(prev => ({ ...prev, [field]: value }));
        } else {
            setFormData(prev => ({
                ...prev,
                [section]: { ...prev[section], [field]: value }
            }));
        }
    };

    const handleArrayChange = (section, index, field, value) => {
        const newArray = [...formData[section]];
        newArray[index] = { ...newArray[index], [field]: value };
        setFormData(prev => ({ ...prev, [section]: newArray }));
    };

    const addArrayItem = (section, template) => {
        setFormData(prev => ({
            ...prev,
            [section]: [...prev[section], template]
        }));
    };

    const removeArrayItem = (section, index) => {
        const newArray = [...formData[section]];
        newArray.splice(index, 1);
        setFormData(prev => ({ ...prev, [section]: newArray }));
    };

    const SKILL_OPTIONS = [
        "JavaScript", "Python", "Java", "C++", "C", "C#", "Ruby", "PHP", "Swift", "Kotlin", "Go", "Rust",
        "HTML/CSS", "React", "Angular", "Vue.js", "Next.js", "Node.js", "Express.js", "Django", "Flask", "Spring Boot",
        "SQL", "MySQL", "PostgreSQL", "MongoDB", "Firebase", "Redis",
        "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Git", "Jenkins",
        "Machine Learning", "Deep Learning", "Data Science", "Artificial Intelligence", "NLP",
        "Android Development", "iOS Development", "Flutter", "React Native",
        "Cyber Security", "Blockchain", "UI/UX Design", "Figma"
    ];

    const isValidUrl = (string) => {
        if (!string) return false;
        if (string.startsWith('blob:')) return true; // Allow local preview blobs
        if (string.startsWith('/')) return true; // Allow relative paths
        if (string.startsWith('http')) return true; // Allow absolute URLs
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    };

    const validateForm = () => {
        const errors = [];
        const { personal_details, academic_details, documents, skills, projects } = formData;

        // Personal Details
        if (!personal_details.mobile || !/^\d{10}$/.test(personal_details.mobile)) errors.push("Valid 10-digit Mobile Number is required.");
        if (!personal_details.personal_email || !/\S+@\S+\.\S+/.test(personal_details.personal_email)) errors.push("Valid Personal Email is required.");

        // Profile Photo Validation
        if (!formData.profile_photo) {
            errors.push("Profile Photo is required.");
        } else if (!isValidUrl(formData.profile_photo)) {
            // Only flag if it's definitely not a valid path/url
            errors.push("Invalid Profile Photo URL.");
        }

        // URLs
        const urlFields = [
            { val: personal_details.linkedin, name: "LinkedIn" },
            { val: documents.resume_url, name: "Resume" }
        ];

        urlFields.forEach(field => {
            if (field.val && !isValidUrl(field.val)) {
                errors.push(`Invalid URL for ${field.name}`);
            }
        });

        // Academic
        if (!academic_details.current_cgpa || isNaN(academic_details.current_cgpa) || academic_details.current_cgpa < 0 || academic_details.current_cgpa > 10) {
            errors.push("Valid CGPA (0-10) is required.");
        }
        if (academic_details.backlogs < 0) errors.push("Backlogs cannot be negative.");

        // Skills & Projects
        if (skills.some(s => !s.name)) errors.push("All skills must have a name selected.");
        if (projects.some(p => !p.title)) errors.push("All projects must have a title.");

        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            alert("Please fix the following errors:\n" + validationErrors.join("\n"));
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/student/profile`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile updated successfully!');
            navigate('/student/dashboard');
        } catch (error) {
            console.error('Failed to update profile', error);
            alert('Failed to update profile');
        }
    };

    if (loading) return <div className="p-8 text-center text-white">Loading...</div>;

    const tabs = [
        { id: 'identity', label: 'Identity', icon: User },
        { id: 'academic', label: 'Academic', icon: BookOpen },
        { id: 'skills', label: 'Skills', icon: Code },
        { id: 'projects', label: 'Projects', icon: Briefcase },
        { id: 'documents', label: 'Documents', icon: FileText },
    ];

    return (
        <div className="min-h-screen bg-black text-white p-8 animate-fade-in">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold">Edit Profile</h1>
                    <button onClick={handleSubmit} className="btn btn-primary flex items-center gap-2">
                        <Save size={20} /> Save Changes
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Navigation */}
                    <div className="w-full md:w-64 space-y-2">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === tab.id
                                    ? 'bg-primary text-white'
                                    : 'text-text-muted hover:bg-white/10 hover:text-white'
                                    }`}
                            >
                                <tab.icon size={20} />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 bg-surface p-6 rounded-xl border border-border">

                        {/* Identity Section */}
                        {activeTab === 'identity' && (
                            <div className="space-y-8 animate-fade-in max-w-2xl mx-auto">
                                {/* Small Avatar with View & Upload */}
                                <div className="flex flex-col items-center gap-4 mb-8">
                                    <div
                                        className="relative group cursor-pointer"
                                        onClick={() => formData.profile_photo && setShowFullImage(true)}
                                    >
                                        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-surface ring-2 ring-border group-hover:ring-primary transition-all">
                                            {formData.profile_photo ? (
                                                <img
                                                    src={formData.profile_photo}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-white/5 flex items-center justify-center text-text-muted">
                                                    <User size={32} />
                                                </div>
                                            )}
                                        </div>
                                        {formData.profile_photo && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                                <span className="text-white text-[10px] font-bold">View</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Upload Button */}
                                    <div>
                                        <input
                                            type="file"
                                            id="profile-upload"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                                const file = e.target.files[0];
                                                if (!file) return;

                                                // Optimistic UI
                                                const objectUrl = URL.createObjectURL(file);
                                                const previousPhoto = formData.profile_photo;
                                                handleChange('root', 'profile_photo', objectUrl);

                                                const uploadData = new FormData();
                                                uploadData.append('file', file);

                                                try {
                                                    const token = localStorage.getItem('token');
                                                    const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/upload`, uploadData, {
                                                        headers: {
                                                            'Content-Type': 'multipart/form-data',
                                                            Authorization: `Bearer ${token}`
                                                        }
                                                    });
                                                    handleChange('root', 'profile_photo', res.data.url);
                                                } catch (error) {
                                                    console.error('Upload failed', error);
                                                    alert('Failed to upload image');
                                                    handleChange('root', 'profile_photo', previousPhoto);
                                                }
                                            }}
                                        />
                                        <button
                                            onClick={() => document.getElementById('profile-upload').click()}
                                            className="text-primary font-semibold text-sm hover:text-primary-hover"
                                        >
                                            Change Profile Photo
                                        </button>
                                    </div>
                                </div>

                                {/* Full Image Modal */}
                                {showFullImage && formData.profile_photo && (
                                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 animate-in fade-in" onClick={() => setShowFullImage(false)}>
                                        <div className="relative max-w-4xl max-h-[90vh] p-4">
                                            <img
                                                src={formData.profile_photo}
                                                alt="Full Profile"
                                                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl"
                                            />
                                            <button
                                                className="absolute top-4 right-4 text-white hover:text-gray-300 bg-black/50 rounded-full p-2"
                                                onClick={() => setShowFullImage(false)}
                                            >
                                                <Trash2 size={24} className="rotate-45" /> {/* Using Trash2 as X icon for now or just text */}
                                            </button>
                                            <p className="text-center text-white/70 mt-4 text-sm">Click anywhere to close</p>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <label className="label">Full Name <span className="text-error">*</span></label>
                                        <input type="text" className="input opacity-60 cursor-not-allowed" value={formData.name} disabled />
                                        <p className="text-xs text-text-muted mt-1">Contact college coordinator to correct name.</p>
                                    </div>
                                    {/* Removed old profile photo input */}
                                    <div className="col-span-1">
                                        <label className="label">Date of Birth <span className="text-error">*</span></label>
                                        <div className="grid grid-cols-3 gap-2">
                                            <select
                                                className="input px-2"
                                                value={formData.personal_details.dob ? new Date(formData.personal_details.dob).getDate() : ''}
                                                onChange={(e) => {
                                                    const current = formData.personal_details.dob ? new Date(formData.personal_details.dob) : new Date(2000, 0, 1);
                                                    current.setDate(parseInt(e.target.value));
                                                    handleChange('personal_details', 'dob', current.toISOString().split('T')[0]);
                                                }}
                                                required
                                            >
                                                <option value="">Day</option>
                                                {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                            <select
                                                className="input px-2"
                                                value={formData.personal_details.dob ? new Date(formData.personal_details.dob).getMonth() : ''}
                                                onChange={(e) => {
                                                    const current = formData.personal_details.dob ? new Date(formData.personal_details.dob) : new Date(2000, 0, 1);
                                                    current.setMonth(parseInt(e.target.value));
                                                    handleChange('personal_details', 'dob', current.toISOString().split('T')[0]);
                                                }}
                                                required
                                            >
                                                <option value="">Month</option>
                                                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                                                    <option key={m} value={i}>{m}</option>
                                                ))}
                                            </select>
                                            <select
                                                className="input px-2"
                                                value={formData.personal_details.dob ? new Date(formData.personal_details.dob).getFullYear() : ''}
                                                onChange={(e) => {
                                                    const current = formData.personal_details.dob ? new Date(formData.personal_details.dob) : new Date(2000, 0, 1);
                                                    current.setFullYear(parseInt(e.target.value));
                                                    handleChange('personal_details', 'dob', current.toISOString().split('T')[0]);
                                                }}
                                                required
                                            >
                                                <option value="">Year</option>
                                                {Array.from({ length: 40 }, (_, i) => 2010 - i).map(y => (
                                                    <option key={y} value={y}>{y}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="label">Gender <span className="text-error">*</span></label>
                                        <select className="input" value={formData.personal_details.gender} onChange={(e) => handleChange('personal_details', 'gender', e.target.value)} required>
                                            <option value="">Select</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Nationality <span className="text-error">*</span></label>
                                        <input type="text" className="input" value={formData.personal_details.nationality} onChange={(e) => handleChange('personal_details', 'nationality', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label className="label">Mobile Number <span className="text-error">*</span></label>
                                        <input type="tel" className="input" value={formData.personal_details.mobile} onChange={(e) => handleChange('personal_details', 'mobile', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label className="label">Personal Email <span className="text-error">*</span></label>
                                        <input type="email" className="input" value={formData.personal_details.personal_email} onChange={(e) => handleChange('personal_details', 'personal_email', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label className="label">LinkedIn URL <span className="text-error">*</span></label>
                                        <input type="url" className="input" value={formData.personal_details.linkedin} onChange={(e) => handleChange('personal_details', 'linkedin', e.target.value)} required />
                                    </div>
                                    <div>
                                        <label className="label">GitHub/Portfolio URL</label>
                                        <input type="url" className="input" value={formData.personal_details.github} onChange={(e) => handleChange('personal_details', 'github', e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Academic Section */}
                        {activeTab === 'academic' && (
                            <div className="space-y-6 animate-fade-in">
                                <h2 className="text-xl font-semibold mb-4 border-b border-border pb-2">Academic Profile</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="label">Degree <span className="text-error">*</span></label>
                                        <select className="input opacity-60 cursor-not-allowed" value={formData.academic_details.degree} disabled>
                                            <option value="">Select Degree</option>
                                            <option value="B.Tech">B.Tech</option>
                                            <option value="B.E">B.E</option>
                                            <option value="M.Tech">M.Tech</option>
                                            <option value="MCA">MCA</option>
                                            <option value="MBA">MBA</option>
                                            <option value="BCA">BCA</option>
                                            <option value="BBA">BBA</option>
                                        </select>
                                        <p className="text-xs text-text-muted mt-1">Contact college coordinator to update.</p>
                                    </div>
                                    <div>
                                        <label className="label">University <span className="text-error">*</span></label>
                                        <select
                                            className="input"
                                            value={formData.academic_details.university || ''}
                                            onChange={(e) => handleChange('academic_details', 'university', e.target.value)}
                                        >
                                            {formData.academic_details.university && (
                                                <option value={formData.academic_details.university}>
                                                    {formData.academic_details.university}
                                                </option>
                                            )}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Course / Program <span className="text-error">*</span></label>
                                        <select className="input opacity-60 cursor-not-allowed" value={formData.academic_details.course} disabled>
                                            <option value="">Select Course</option>
                                            <option value="Engineering">Engineering</option>
                                            <option value="Arts & Science">Arts & Science</option>
                                            <option value="Management">Management</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Branch <span className="text-error">*</span></label>
                                        <select className="input opacity-60 cursor-not-allowed" value={formData.academic_details.branch} disabled>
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
                                        <label className="label">Specialization</label>
                                        <input type="text" className="input" value={formData.academic_details.specialization} onChange={(e) => handleChange('academic_details', 'specialization', e.target.value)} placeholder="Optional" />
                                    </div>
                                    <div>
                                        <label className="label">Current Year <span className="text-error">*</span></label>
                                        <select className="input" value={formData.academic_details.current_year} onChange={(e) => handleChange('academic_details', 'current_year', e.target.value)} required>
                                            <option value="">Select Year</option>
                                            <option value="1">1st Year</option>
                                            <option value="2">2nd Year</option>
                                            <option value="3">3rd Year</option>
                                            <option value="4">4th Year</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Current Semester <span className="text-error">*</span></label>
                                        <select className="input" value={formData.academic_details.current_semester} onChange={(e) => handleChange('academic_details', 'current_semester', e.target.value)} required>
                                            <option value="">Select Semester</option>
                                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                                <option key={sem} value={sem}>Semester {sem}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Expected Grad Year <span className="text-error">*</span></label>
                                        <select className="input" value={formData.academic_details.expected_grad_year} onChange={(e) => handleChange('academic_details', 'expected_grad_year', e.target.value)} required>
                                            <option value="">Select Year</option>
                                            {Array.from({ length: 11 }, (_, i) => 2020 + i).map(year => (
                                                <option key={year} value={year}>{year}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label">Current CGPA <span className="text-error">*</span></label>
                                        <input type="number" step="0.01" className="input opacity-60 cursor-not-allowed" value={formData.academic_details.current_cgpa} disabled />
                                    </div>
                                    <div>
                                        <label className="label">Backlogs <span className="text-error">*</span></label>
                                        <input type="number" min="0" className="input" value={formData.academic_details.backlogs} onChange={(e) => handleChange('academic_details', 'backlogs', e.target.value)} required />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Skills Section */}
                        {activeTab === 'skills' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex justify-between items-center border-b border-border pb-2">
                                    <h2 className="text-xl font-semibold">Skills Matrix</h2>
                                    <button type="button" onClick={() => addArrayItem('skills', { name: '', level: 'Beginner' })} className="text-primary hover:text-primary-hover flex items-center gap-1 text-sm">
                                        <Plus size={16} /> Add Skill
                                    </button>
                                </div>
                                {formData.skills.map((skill, index) => (
                                    <div key={index} className="flex gap-4 items-end bg-white/5 p-4 rounded-lg">
                                        <div className="flex-1">
                                            <label className="label">Skill Name <span className="text-error">*</span></label>
                                            <select
                                                className="input"
                                                value={skill.name}
                                                onChange={(e) => handleArrayChange('skills', index, 'name', e.target.value)}
                                                required
                                            >
                                                <option value="">Select Skill</option>
                                                {SKILL_OPTIONS.map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="w-40">
                                            <label className="label">Level</label>
                                            <select className="input" value={skill.level} onChange={(e) => handleArrayChange('skills', index, 'level', e.target.value)}>
                                                <option value="Beginner">Beginner</option>
                                                <option value="Intermediate">Intermediate</option>
                                                <option value="Advanced">Advanced</option>
                                            </select>
                                        </div>
                                        <button type="button" onClick={() => removeArrayItem('skills', index)} className="text-error hover:text-red-400 p-2">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Projects Section */}
                        {activeTab === 'projects' && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex justify-between items-center border-b border-border pb-2">
                                    <h2 className="text-xl font-semibold">Projects & Internships</h2>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => addArrayItem('projects', { title: '', description: '' })} className="text-primary hover:text-primary-hover flex items-center gap-1 text-sm">
                                            <Plus size={16} /> Add Project
                                        </button>
                                        <button type="button" onClick={() => addArrayItem('internships', { company: '', role: '' })} className="text-secondary hover:text-pink-400 flex items-center gap-1 text-sm">
                                            <Plus size={16} /> Add Internship
                                        </button>
                                    </div>
                                </div>

                                <h3 className="font-medium text-text-muted mt-4">Projects</h3>
                                {formData.projects.map((project, index) => (
                                    <div key={index} className="bg-white/5 p-4 rounded-lg space-y-4">
                                        <div className="flex justify-between">
                                            <h4 className="font-bold">Project #{index + 1}</h4>
                                            <button type="button" onClick={() => removeArrayItem('projects', index)} className="text-error"><Trash2 size={16} /></button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input type="text" className="input" placeholder="Project Title *" value={project.title} onChange={(e) => handleArrayChange('projects', index, 'title', e.target.value)} required />
                                            <input type="text" className="input" placeholder="Technologies Used" value={project.technologies} onChange={(e) => handleArrayChange('projects', index, 'technologies', e.target.value)} />
                                            <textarea className="input col-span-2" placeholder="Description" value={project.description} onChange={(e) => handleArrayChange('projects', index, 'description', e.target.value)} />
                                            <input type="url" className="input" placeholder="Link" value={project.link} onChange={(e) => handleArrayChange('projects', index, 'link', e.target.value)} />
                                        </div>
                                    </div>
                                ))}

                                <h3 className="font-medium text-text-muted mt-8">Internships</h3>
                                {formData.internships.map((intern, index) => (
                                    <div key={index} className="bg-white/5 p-4 rounded-lg space-y-4">
                                        <div className="flex justify-between">
                                            <h4 className="font-bold">Internship #{index + 1}</h4>
                                            <button type="button" onClick={() => removeArrayItem('internships', index)} className="text-error"><Trash2 size={16} /></button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input type="text" className="input" placeholder="Company Name *" value={intern.company} onChange={(e) => handleArrayChange('internships', index, 'company', e.target.value)} required />
                                            <input type="text" className="input" placeholder="Role *" value={intern.role} onChange={(e) => handleArrayChange('internships', index, 'role', e.target.value)} required />
                                            <input type="text" className="input" placeholder="Duration" value={intern.duration} onChange={(e) => handleArrayChange('internships', index, 'duration', e.target.value)} />
                                            <textarea className="input col-span-2" placeholder="Responsibilities" value={intern.responsibilities} onChange={(e) => handleArrayChange('internships', index, 'responsibilities', e.target.value)} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Documents Section */}
                        {activeTab === 'documents' && (
                            <div className="space-y-6 animate-fade-in">
                                <h2 className="text-xl font-semibold mb-4 border-b border-border pb-2">Documents & Attachments</h2>
                                <p className="text-sm text-text-muted">Provide Google Drive or Dropbox links for your documents. Ensure they are publicly accessible.</p>
                                <div className="grid grid-cols-1 gap-6">
                                    <div>
                                        <label className="label">Resume (PDF/DOCX) <span className="text-error">*</span></label>
                                        <div className="flex items-center gap-4">
                                            {formData.documents.resume_url && (
                                                <a
                                                    href={formData.documents.resume_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-primary hover:underline text-sm flex items-center gap-1"
                                                >
                                                    <FileText size={16} /> View Current Resume
                                                </a>
                                            )}
                                            <input
                                                type="file"
                                                id="resume-upload"
                                                accept=".pdf,.doc,.docx"
                                                className="hidden"
                                                onChange={async (e) => {
                                                    const file = e.target.files[0];
                                                    if (!file) return;

                                                    const uploadData = new FormData();
                                                    uploadData.append('file', file);

                                                    try {
                                                        const token = localStorage.getItem('token');
                                                        // Show loading state if needed, or just alert
                                                        const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/upload`, uploadData, {
                                                            headers: {
                                                                'Content-Type': 'multipart/form-data',
                                                                Authorization: `Bearer ${token}`
                                                            }
                                                        });
                                                        handleChange('documents', 'resume_url', res.data.url);
                                                        alert('Resume uploaded successfully!');
                                                    } catch (error) {
                                                        console.error('Upload failed', error);
                                                        alert('Failed to upload resume');
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById('resume-upload').click()}
                                                className="btn btn-secondary text-sm"
                                            >
                                                {formData.documents.resume_url ? 'Replace Resume' : 'Upload Resume'}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="label">All Semester Marksheets URL</label>
                                        <input type="url" className="input" value={formData.documents.marksheets_url} onChange={(e) => handleChange('documents', 'marksheets_url', e.target.value)} placeholder="Optional" />
                                    </div>
                                    <div>
                                        <label className="label">Degree Certificate URL</label>
                                        <input type="url" className="input" value={formData.documents.degree_cert_url} onChange={(e) => handleChange('documents', 'degree_cert_url', e.target.value)} placeholder="Optional" />
                                    </div>
                                    <div>
                                        <label className="label">Internship Certificates URL</label>
                                        <input type="url" className="input" value={formData.documents.internship_certs_url} onChange={(e) => handleChange('documents', 'internship_certs_url', e.target.value)} placeholder="Optional" />
                                    </div>
                                    <div>
                                        <label className="label">ID Proof URL</label>
                                        <input type="url" className="input" value={formData.documents.id_proof_url} onChange={(e) => handleChange('documents', 'id_proof_url', e.target.value)} placeholder="Optional" />
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfileEdit;
