import { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, AlertCircle } from 'lucide-react';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/student/profile`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
        } catch (error) {
            console.error('Failed to fetch profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/student/profile`, profile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile updated successfully!');
        } catch (error) {
            alert('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const calculateProgress = () => {
        if (!profile) return 0;
        const fields = [
            profile.name,
            profile.college_email,
            profile.academic_details?.branch,
            profile.academic_details?.cgpa,
            profile.resume_link,
            profile.github,
            profile.linkedin
        ];
        const filled = fields.filter(f => f && f.toString().trim() !== '').length;
        return Math.round((filled / fields.length) * 100);
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    if (!profile) return (
        <div className="p-8 text-center text-error">
            <h2 className="text-xl font-bold">Failed to load profile</h2>
            <p>Please try refreshing the page or contact support.</p>
        </div>
    );

    const isApproved = profile.profile_status === 'APPROVED';

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">My Profile</h2>
                <span className={`px-4 py-2 rounded-full font-bold ${isApproved ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                    }`}>
                    Status: {profile.profile_status}
                </span>
            </div>

            {!isApproved && (
                <div className="bg-warning/10 border border-warning text-warning p-4 rounded-lg mb-6 flex items-center gap-3">
                    <AlertCircle size={20} />
                    <span>Your profile is pending approval. You cannot apply for jobs yet.</span>
                </div>
            )}

            <div className="mb-8">
                <div className="flex justify-between text-sm mb-2">
                    <span className="text-text-muted">Profile Completion</span>
                    <span className="font-bold">{calculateProgress()}%</span>
                </div>
                <div className="h-2 bg-surface rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-500"
                        style={{ width: `${calculateProgress()}%` }}
                    />
                </div>
            </div>

            <div className="card max-w-4xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-bold mb-2">{profile.name}</h3>
                        <p className="text-text-muted">{profile.college_email}</p>
                    </div>
                    <button
                        onClick={() => window.location.href = '/student/profile/edit'}
                        className="btn btn-primary flex items-center gap-2"
                    >
                        <Save size={18} /> Edit Full Profile
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h4 className="font-semibold mb-4 text-primary">Academic Details</h4>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-text-muted">Degree</span>
                                <span>{profile.academic_details?.degree || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-text-muted">Branch</span>
                                <span>{profile.academic_details?.branch || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-text-muted">CGPA</span>
                                <span>{profile.academic_details?.current_cgpa || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/10 pb-2">
                                <span className="text-text-muted">Backlogs</span>
                                <span>{profile.academic_details?.backlogs || '0'}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-4 text-primary">Professional Links</h4>
                        <div className="space-y-3 text-sm">
                            <div className="flex flex-col gap-1 border-b border-white/10 pb-2">
                                <span className="text-text-muted">Resume</span>
                                <a href={profile.documents?.resume_url || profile.resume_link} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate">
                                    {profile.documents?.resume_url || profile.resume_link || '-'}
                                </a>
                            </div>
                            <div className="flex flex-col gap-1 border-b border-white/10 pb-2">
                                <span className="text-text-muted">LinkedIn</span>
                                <a href={profile.personal_details?.linkedin || profile.linkedin} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate">
                                    {profile.personal_details?.linkedin || profile.linkedin || '-'}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8">
                    <h4 className="font-semibold mb-4 text-primary">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {profile.skills && Array.isArray(profile.skills) && profile.skills.length > 0 ? (
                            profile.skills.map((skill, idx) => (
                                <span key={idx} className="px-3 py-1 rounded-full bg-white/10 text-sm">
                                    {skill.name} <span className="text-text-muted text-xs">({skill.level})</span>
                                </span>
                            ))
                        ) : (
                            <span className="text-text-muted italic">No skills added yet.</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Approval Request Section */}
            {!isApproved && profile.profile_status !== 'PENDING' && (
                <div className="mt-8 border-t border-border pt-6">
                    <h4 className="text-lg font-bold mb-4">Profile Approval</h4>
                    <p className="text-text-muted mb-4">
                        You must request approval from your college coordinator before applying to jobs.
                        Ensure all mandatory fields are filled.
                    </p>

                    {(() => {
                        const missingFields = [];
                        if (!profile.personal_details?.mobile) missingFields.push("Mobile Number");
                        if (!profile.academic_details?.degree) missingFields.push("Degree");
                        if (!profile.academic_details?.branch) missingFields.push("Branch");
                        if (!profile.academic_details?.current_cgpa) missingFields.push("CGPA");
                        if (!profile.documents?.resume_url && !profile.resume_link) missingFields.push("Resume");
                        if (!profile.skills || profile.skills.length === 0) missingFields.push("At least one Skill");

                        if (missingFields.length > 0) {
                            return (
                                <div className="bg-error/10 border border-error/20 p-4 rounded-lg mb-4">
                                    <p className="text-error font-semibold mb-2">Please complete the following fields to request approval:</p>
                                    <ul className="list-disc list-inside text-error/80 text-sm">
                                        {missingFields.map(field => <li key={field}>{field}</li>)}
                                    </ul>
                                    <button disabled className="btn bg-white/5 text-text-muted cursor-not-allowed mt-4">
                                        Request Approval
                                    </button>
                                </div>
                            );
                        }

                        return (
                            <button
                                onClick={async () => {
                                    try {
                                        const token = localStorage.getItem('token');
                                        await axios.post(`${import.meta.env.VITE_API_URL}/api/student/request-approval`, {}, {
                                            headers: { Authorization: `Bearer ${token}` }
                                        });
                                        alert('Approval requested successfully!');
                                        fetchProfile();
                                    } catch (error) {
                                        alert('Failed to request approval');
                                    }
                                }}
                                className="btn btn-primary"
                            >
                                Request Approval
                            </button>
                        );
                    })()}
                </div>
            )}

            {profile.profile_status === 'PENDING' && (
                <div className="mt-8 bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg">
                    <h4 className="text-blue-400 font-bold flex items-center gap-2">
                        <AlertCircle size={20} /> Approval Pending
                    </h4>
                    <p className="text-blue-300/80 mt-1">
                        Your profile is currently under review by the college coordinator. You will be notified once approved.
                    </p>
                </div>
            )}
        </div>
    );
};

export default Profile;
