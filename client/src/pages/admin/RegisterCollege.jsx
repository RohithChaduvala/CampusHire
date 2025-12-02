import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const RegisterCollege = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        college_code: '',
        college_name: '',
        address: '',
        coordinator_name: '',
        coordinator_email: '',
        college_email: '',
        phone: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Submitting form data:', formData);
        setLoading(true);
        setError('');

        try {
            const token = localStorage.getItem('token');
            console.log('Token:', token);
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/admin/colleges`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Response:', res.data);
            navigate('/admin/colleges');
        } catch (err) {
            console.error('Registration Error:', err);
            setError(err.response?.data?.message || 'Failed to register college');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Register New College</h2>

            {error && (
                <div className="bg-error/10 border border-error text-error p-3 rounded-lg mb-6">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">College Code</label>
                        <input name="college_code" className="input" onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="label">College Name</label>
                        <input name="college_name" className="input" onChange={handleChange} required />
                    </div>
                </div>

                <div>
                    <label className="label">Address</label>
                    <textarea name="address" className="input" rows="3" onChange={handleChange} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">Coordinator Name</label>
                        <input name="coordinator_name" className="input" onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="label">Coordinator Email</label>
                        <input name="coordinator_email" type="email" className="input" onChange={handleChange} required />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">College Official Email</label>
                        <input name="college_email" type="email" className="input" onChange={handleChange} required />
                        <p className="text-xs text-text-muted mt-1">Used to verify student emails (e.g., info@anurag.edu.in)</p>
                    </div>
                    <div>
                        <label className="label">Phone</label>
                        <input name="phone" className="input" onChange={handleChange} />
                    </div>
                </div>

                <div>
                    <label className="label">Initial Password</label>
                    <input name="password" type="password" className="input" onChange={handleChange} required />
                </div>

                <div className="flex justify-end gap-4 mt-8">
                    <button type="button" onClick={() => navigate('/admin/colleges')} className="btn hover:bg-white/5">
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Registering...' : 'Register College'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RegisterCollege;
