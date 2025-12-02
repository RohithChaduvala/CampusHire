import { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';

const ApproveStudents = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fullImage, setFullImage] = useState(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/college/approval-requests`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setRequests(res.data);
        } catch (error) {
            console.error('Failed to fetch requests');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${import.meta.env.VITE_API_URL}/api/college/students/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Remove from list locally
            setRequests(prev => prev.filter(req => req.student_id !== id));
            alert(`Student ${status === 'APPROVED' ? 'approved' : 'rejected'} successfully`);
        } catch (error) {
            alert('Action failed');
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Pending Approval Requests</h2>

            <div className="grid gap-4">
                {requests.map((req) => (
                    <div key={req.student_id} className="card flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <div
                                className="relative cursor-pointer shrink-0"
                                onClick={(e) => {
                                    if (req.profile_photo) {
                                        e.stopPropagation();
                                        setFullImage(req.profile_photo);
                                    }
                                }}
                            >
                                {req.profile_photo ? (
                                    <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-surface ring-2 ring-primary/20 group-hover:ring-primary transition-all shadow-sm" style={{ width: '56px', height: '56px' }}>
                                        <img
                                            src={req.profile_photo}
                                            alt={req.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-700 to-gray-600 flex items-center justify-center border-2 border-surface ring-2 ring-white/5 group-hover:ring-white/20 transition-all shadow-sm">
                                        <User size={24} className="text-white/90" />
                                    </div>
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{req.name}</h3>
                                <p className="text-text-muted text-sm">{req.college_email}</p>
                                <div className="flex gap-4 text-xs text-text-muted mt-1">
                                    <span>Branch: {req.academic_details?.branch || 'N/A'}</span>
                                    <span>CGPA: {req.academic_details?.current_cgpa || req.academic_details?.cgpa || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                            <div className="text-right">
                                <div className="flex items-center gap-1 text-xs text-warning mb-1">
                                    <Clock size={12} />
                                    Requested: {new Date(req.approval_requested_at).toLocaleDateString()}
                                </div>
                                <p className="text-xs text-text-muted">
                                    {new Date(req.approval_requested_at).toLocaleTimeString()}
                                </p>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleAction(req.student_id, 'REJECTED')}
                                    className="btn bg-error/10 text-error hover:bg-error/20 p-2 rounded-full"
                                    title="Reject"
                                >
                                    <XCircle size={20} />
                                </button>
                                <button
                                    onClick={() => handleAction(req.student_id, 'APPROVED')}
                                    className="btn btn-primary p-2 rounded-full"
                                    title="Approve"
                                >
                                    <CheckCircle size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {requests.length === 0 && (
                    <div className="text-center p-12 text-text-muted">
                        No pending approval requests.
                    </div>
                )}
            </div>

            {/* Full Image Modal */}
            {fullImage && (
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
            )}
        </div>
    );
};

export default ApproveStudents;
