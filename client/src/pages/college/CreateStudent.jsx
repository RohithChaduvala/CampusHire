import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertCircle, User, Mail, Hash, BookOpen, UserPlus } from 'lucide-react'; // Assuming lucide-react is installed

const CreateStudent = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        college_email: '',
        roll_number: '',
        degree: '',
        branch: '',
        current_year: '',
        current_semester: '',
        password: ''
    });
    const [createdStudent, setCreatedStudent] = useState(null);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        console.log("Submitting form data:", formData); // Debug log
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/college/students`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCreatedStudent(res.data.student);
            setFormData({ name: '', college_email: '', roll_number: '', degree: '', branch: '', current_year: '', current_semester: '', password: '' });
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create student');
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-8">Create Student Profile</h2>

            {createdStudent && (
                <div className="mb-8 p-6 bg-success/10 border border-success/20 rounded-xl animate-in fade-in slide-in-from-top-4">
                    <div className="flex items-center gap-3 text-success mb-4">
                        <CheckCircle size={24} />
                        <h3 className="text-xl font-bold">Student Profile Created Successfully!</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                        <p><span className="text-text-muted">Name:</span> <span className="font-medium">{createdStudent.name}</span></p>
                        <p><span className="text-text-muted">Email:</span> <span className="font-medium">{createdStudent.email}</span></p>
                        <p><span className="text-text-muted">Roll Number:</span> <span className="font-medium">{createdStudent.roll_number || 'N/A'}</span></p>

                        <div className="mt-4 p-4 bg-black/30 rounded-lg border border-white/5">
                            <p className="text-text-muted mb-1">Temporary Password:</p>
                            <p className="text-xl font-mono font-bold text-primary tracking-wider">{createdStudent.tempPassword}</p>
                            <p className="text-xs text-text-muted mt-2">Please share this password with the student.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setCreatedStudent(null)}
                        className="mt-6 btn bg-success/20 text-success hover:bg-success/30 w-full"
                    >
                        Create Another Student
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 bg-surface p-8 rounded-xl border border-border shadow-lg">
                {error && (
                    <div className="p-4 bg-error/10 border border-error/20 rounded-lg flex items-center gap-3 text-error">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className="label">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="text"
                                className="input pl-10"
                                placeholder="e.g. John Doe"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="label">College Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="email"
                                className="input pl-10"
                                placeholder="student@college.edu"
                                value={formData.college_email}
                                onChange={e => setFormData({ ...formData, college_email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="label">Roll Number</label>
                        <div className="relative">
                            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <input
                                type="text"
                                className="input pl-10"
                                placeholder="e.g. 21CSE101"
                                value={formData.roll_number}
                                onChange={e => setFormData({ ...formData, roll_number: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="label">Degree</label>
                        <div className="relative">
                            <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <select
                                className="input pl-10"
                                value={formData.degree}
                                onChange={e => setFormData({ ...formData, degree: e.target.value })}
                                required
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
                    </div>

                    <div>
                        <label className="label">Branch</label>
                        <div className="relative">
                            <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                            <select
                                className="input pl-10"
                                value={formData.branch}
                                onChange={e => setFormData({ ...formData, branch: e.target.value })}
                                required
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
                    </div>

                    <div>
                        <label className="label">Current Year</label>
                        <select
                            className="input"
                            value={formData.current_year}
                            onChange={e => setFormData({ ...formData, current_year: e.target.value })}
                            required
                        >
                            <option value="">Select Year</option>
                            <option value="1">1st Year</option>
                            <option value="2">2nd Year</option>
                            <option value="3">3rd Year</option>
                            <option value="4">4th Year</option>
                        </select>
                    </div>

                    <div>
                        <label className="label">Current Semester</label>
                        <select
                            className="input"
                            value={formData.current_semester}
                            onChange={e => setFormData({ ...formData, current_semester: e.target.value })}
                            required
                        >
                            <option value="">Select Semester</option>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                                <option key={sem} value={sem}>Semester {sem}</option>
                            ))}
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <label className="label">Temporary Password</label>
                        <div className="relative">
                            <input
                                type="text"
                                className="input pl-4"
                                placeholder="Enter temporary password (optional)"
                                value={formData.password || ''}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                            />
                            <p className="text-xs text-text-muted mt-1">If left blank, a random password will be generated.</p>
                        </div>
                    </div>
                </div>

                <button type="submit" className="btn btn-primary w-full py-3 text-lg font-bold flex items-center justify-center gap-2">
                    <UserPlus size={20} />
                    Create Student Profile
                </button>
            </form>
        </div>
    );
};

export default CreateStudent;
