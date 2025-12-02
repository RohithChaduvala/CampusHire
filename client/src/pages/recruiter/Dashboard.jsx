import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { PlusCircle, List, Users } from 'lucide-react';
import CreateJob from './CreateJob';
import MyJobs from './MyJobs';
import JobApplicants from './JobApplicants';

const RecruiterDashboard = () => {
    const { user } = useAuth();
    const links = [
        { path: '/recruiter/jobs', label: 'My Jobs', icon: List },
        { path: '/recruiter/jobs/new', label: 'Post New Job', icon: PlusCircle },
    ];

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            <Sidebar title="Recruiter Portal" subtitle={user?.name} links={links} />
            <div className="flex-1 ml-64 h-full overflow-y-auto p-8">
                <div className="max-w-6xl mx-auto animate-fade-in">
                    <Routes>
                        <Route path="/" element={<Navigate to="/recruiter/jobs" />} />
                        <Route path="/jobs" element={<MyJobs />} />
                        <Route path="/jobs/new" element={<CreateJob />} />
                        <Route path="/jobs/:jobId/applicants" element={<JobApplicants />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

export default RecruiterDashboard;
