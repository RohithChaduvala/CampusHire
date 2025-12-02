import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateJob = () => {
    const navigate = useNavigate();
    const [colleges, setColleges] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        college_ids: [],
        role: '',
        job_description: '',
        start_date: '',
        end_date: '',
        min_cgpa: '',
        max_backlogs: '',
        graduation_year: '',
        required_skills: '',
        custom_criteria: ''
    });
    const [selectedFields, setSelectedFields] = useState([]);
    const [selectedBranches, setSelectedBranches] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchColleges();
    }, []);

    const fetchColleges = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/recruiter/colleges`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setColleges(res.data);
        } catch (error) {
            console.error('Failed to fetch colleges');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const payload = {
                college_ids: formData.college_ids,
                role: formData.role,
                job_description: formData.job_description,
                start_date: formData.start_date,
                end_date: formData.end_date,
                eligibility: {
                    min_cgpa: formData.min_cgpa,
                    max_backlogs: formData.max_backlogs,
                    graduation_year: formData.graduation_year,
                    required_skills: formData.required_skills ? formData.required_skills.split(',').map(s => s.trim()) : [],
                    branches: selectedBranches,
                    custom: formData.custom_criteria
                },
                application_schema: selectedFields
            };

            await axios.post(`${import.meta.env.VITE_API_URL}/api/recruiter/jobs`, payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/recruiter/jobs');
        } catch (error) {
            alert('Failed to post job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Post New Job</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="label">Select Colleges</label>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search colleges..."
                            className="input mb-2"
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="border border-border rounded-lg p-2">
                            <div className="flex flex-wrap gap-2 mb-2">
                                {formData.college_ids.map(id => {
                                    const college = colleges.find(c => c.college_id === id);
                                    return college ? (
                                        <span key={id} className="bg-primary/20 text-primary px-2 py-1 rounded-full text-sm flex items-center gap-1">
                                            {college.college_name}
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, college_ids: formData.college_ids.filter(cid => cid !== id) })}
                                                className="hover:text-error"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ) : null;
                                })}
                            </div>

                            <div className="max-h-40 overflow-y-auto border-t border-border pt-2">
                                {colleges
                                    .filter(c => c.college_name.toLowerCase().includes(searchTerm.toLowerCase()) || c.college_code.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .map(c => (
                                        <label key={c.college_id} className="flex items-center gap-2 cursor-pointer p-1 hover:bg-white/5 rounded">
                                            <input
                                                type="checkbox"
                                                className="checkbox"
                                                checked={formData.college_ids.includes(c.college_id)}
                                                onChange={(e) => {
                                                    const id = c.college_id;
                                                    if (e.target.checked) {
                                                        setFormData({ ...formData, college_ids: [...formData.college_ids, id] });
                                                    } else {
                                                        setFormData({ ...formData, college_ids: formData.college_ids.filter(cid => cid !== id) });
                                                    }
                                                }}
                                            />
                                            <span className="text-sm">{c.college_name} ({c.college_code})</span>
                                        </label>
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="label">Job Role</label>
                    <input name="role" className="input" onChange={handleChange} required />
                </div>

                <div>
                    <label className="label">Job Description</label>
                    <textarea name="job_description" className="input" rows="4" onChange={handleChange} required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="label">Start Date</label>
                        <input name="start_date" type="date" className="input" onChange={handleChange} required />
                    </div>
                    <div>
                        <label className="label">End Date</label>
                        <input name="end_date" type="date" className="input" onChange={handleChange} required />
                    </div>
                </div>

                <div className="border-t border-border pt-4 mt-4">
                    <h3 className="text-lg font-bold mb-4">Eligibility Criteria</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="label">Min CGPA</label>
                            <input name="min_cgpa" type="number" step="0.1" className="input" onChange={handleChange} placeholder="e.g. 7.5" />
                        </div>
                        <div>
                            <label className="label">Max Backlogs</label>
                            <input name="max_backlogs" type="number" className="input" onChange={handleChange} placeholder="e.g. 0" />
                        </div>
                        <div>
                            <label className="label">Graduation Year</label>
                            <input name="graduation_year" type="number" className="input" onChange={handleChange} placeholder="e.g. 2025" />
                        </div>
                        <div>
                            <label className="label">Required Skills (Comma separated)</label>
                            <input name="required_skills" type="text" className="input" onChange={handleChange} placeholder="e.g. React, Node.js, Python" />
                        </div>
                    </div>

                    <div className="mt-4">
                        <label className="label">Allowed Branches</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                            {['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT', 'AI&DS'].map((branch) => (
                                <label key={branch} className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="checkbox"
                                        checked={selectedBranches.includes(branch)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedBranches([...selectedBranches, branch]);
                                            } else {
                                                setSelectedBranches(selectedBranches.filter(b => b !== branch));
                                            }
                                        }}
                                    />
                                    <span className="text-sm">{branch}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4">
                        <label className="label">Custom Criteria (Optional)</label>
                        <textarea name="custom_criteria" className="input" rows="2" onChange={handleChange} />
                    </div>
                </div>

                <div className="border-t border-border pt-4 mt-4">
                    <h3 className="text-lg font-bold mb-4">Application Form Builder</h3>
                    <p className="text-sm text-text-muted mb-4">Select the fields students must fill when applying.</p>

                    <div className="space-y-4">
                        {selectedFields.map((field, index) => (
                            <div key={index} className="flex gap-4 items-start bg-white/5 p-4 rounded-lg">
                                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="col-span-2">
                                        <label className="label">Question Label</label>
                                        <input
                                            type="text"
                                            className="input"
                                            value={field.label}
                                            onChange={(e) => {
                                                const newFields = [...selectedFields];
                                                newFields[index].label = e.target.value;
                                                setSelectedFields(newFields);
                                            }}
                                            placeholder="e.g. Do you have a valid passport?"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="label">Input Type</label>
                                        <select
                                            className="input"
                                            value={field.type}
                                            onChange={(e) => {
                                                const newFields = [...selectedFields];
                                                newFields[index].type = e.target.value;
                                                setSelectedFields(newFields);
                                            }}
                                        >
                                            <option value="text">Short Text</option>
                                            <option value="textarea">Long Text</option>
                                            <option value="number">Number</option>
                                            <option value="checkbox">Checkbox / Agreement</option>
                                            <option value="yes_no">Yes / No</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="flex flex-col items-center pt-6 gap-2">
                                    <label className="flex items-center gap-2 cursor-pointer text-sm">
                                        <input
                                            type="checkbox"
                                            className="checkbox"
                                            checked={field.required}
                                            onChange={(e) => {
                                                const newFields = [...selectedFields];
                                                newFields[index].required = e.target.checked;
                                                setSelectedFields(newFields);
                                            }}
                                        />
                                        Required
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newFields = [...selectedFields];
                                            newFields.splice(index, 1);
                                            setSelectedFields(newFields);
                                        }}
                                        className="text-error hover:text-red-400 text-sm"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => setSelectedFields([...selectedFields, { label: '', type: 'text', required: true }])}
                            className="btn btn-secondary w-full"
                        >
                            + Add Custom Question
                        </button>
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-8">
                    <button type="button" onClick={() => navigate('/recruiter/jobs')} className="btn hover:bg-white/5">
                        Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Posting...' : 'Post Job'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateJob;
