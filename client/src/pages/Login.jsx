import { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowLeft } from 'lucide-react';

const Login = () => {
    const { role } = useParams();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [searchParams] = useSearchParams();
    const companyName = searchParams.get('companyName');
    const collegeName = searchParams.get('collegeName');

    const roleConfig = {
        student: { title: 'Student Login', api: '/api/auth/student/login', label: 'College Email or Roll Number' },
        college: { title: collegeName ? `Login to ${collegeName}` : 'College Login', api: '/api/auth/college/login', label: 'Coordinator Email' },
        recruiter: { title: companyName ? `Login to ${companyName}` : 'Recruiter Login', api: '/api/auth/company/login', label: 'Company Email' },
        admin: { title: 'Admin Login', api: '/api/auth/admin/login', label: 'Email' }
    };

    const config = roleConfig[role] || roleConfig.student;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Use username for college if needed, but UI asks for email. 
            // Controller expects 'username' for college, 'email' for others.
            // Let's adapt the payload.
            const payload = {
                password: formData.password,
                [role === 'college' ? 'username' : 'email']: formData.email,
                college_id: searchParams.get('collegeId'),
                company_id: searchParams.get('companyId')
            };

            const res = await axios.post(`${import.meta.env.VITE_API_URL}${config.api}`, payload);
            login(res.data.user, res.data.token);
            navigate(`/${role}/dashboard`);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="w-full max-w-md p-8 card animate-fade-in">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center text-text-muted hover:text-primary mb-6 transition-colors"
                >
                    <ArrowLeft size={20} className="mr-2" /> Back
                </button>

                <h2 className="text-3xl font-bold mb-2 text-center">{config.title}</h2>
                <p className="text-center text-text-muted mb-8">Welcome back to CampusHire</p>

                {error && (
                    <div className="bg-error/10 border border-error text-error p-3 rounded-lg mb-6 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="label">{config.label}</label>
                        <input
                            type="text"
                            className="input"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder={role === 'student' ? "Enter email or roll number" : "Enter your email"}
                            required
                        />
                    </div>
                    <div>
                        <label className="label">Password</label>
                        <input
                            type="password"
                            className="input"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full btn btn-primary mt-6"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
