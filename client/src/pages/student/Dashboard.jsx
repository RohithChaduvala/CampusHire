import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { User, Briefcase, FileText } from 'lucide-react';
import Profile from './Profile';
import StudentProfileEdit from './ProfileEdit';
import JobFeed from './JobFeed';
import MyApplications from './MyApplications';

const StudentDashboard = () => {
    const links = [
        { path: '/student/profile', label: 'My Profile', icon: User },
        { path: '/student/jobs', label: 'Job Openings', icon: Briefcase },
        { path: '/student/applications', label: 'My Applications', icon: FileText },
    ];

    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar title="Student Portal" links={links} />
            <div className="flex-1 ml-64 p-8">
                <div className="max-w-6xl mx-auto animate-fade-in">
                    <Routes>
                        <Route path="/" element={<Navigate to="/student/profile" />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/profile/edit" element={<StudentProfileEdit />} />
                        <Route path="/jobs" element={<JobFeed />} />
                        <Route path="/applications" element={<MyApplications />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
