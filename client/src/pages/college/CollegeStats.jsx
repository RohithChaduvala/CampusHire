import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus } from 'lucide-react';

const CollegeStats = () => {
    const [stats, setStats] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: '', description: '' });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/college/stats`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(res.data);
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_URL}/api/college/stats`, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowForm(false);
            setFormData({ title: '', description: '' });
            fetchStats();
        } catch (error) {
            alert('Failed to post stat');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">College Statistics & Updates</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <Plus size={18} /> Post Update
                </button>
            </div>

            {showForm && (
                <div className="card mb-8 animate-fade-in">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            placeholder="Title (e.g., 90% Placed!)"
                            className="input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                        <textarea
                            placeholder="Description..."
                            className="input"
                            rows="3"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setShowForm(false)} className="btn">Cancel</button>
                            <button type="submit" className="btn btn-primary">Post</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {stats.map((stat) => (
                    <div key={stat.stats_id} className="card bg-gradient-to-br from-surface to-surface/50 border-primary/20">
                        <h3 className="text-xl font-bold mb-2 text-primary">{stat.title}</h3>
                        <p className="text-text-muted">{stat.description}</p>
                        <div className="mt-4 text-xs text-text-muted text-right">
                            {new Date(stat.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CollegeStats;
