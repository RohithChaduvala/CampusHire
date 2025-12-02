import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { Users, Briefcase, BarChart2, UserPlus } from 'lucide-react';
import StudentProfiles from './StudentProfiles';
import CreateStudent from './CreateStudent';
import JobRequests from './JobRequests';
import ApproveStudents from './ApproveStudents';
import CollegeStats from './CollegeStats';

const CollegeDashboard = () => {
    const { user } = useAuth();
    const links = [
        { path: '/college/students', label: 'Student Profiles', icon: Users },
        { path: '/college/students/create', label: 'Create Student', icon: UserPlus },
        { path: '/college/jobs', label: 'Job Applications', icon: Briefcase },
        { path: '/college/stats', label: 'College Statistics', icon: BarChart2 },
    ];

    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar title="College Portal" subtitle={user?.name} links={links} />
            <div className="flex-1 ml-64 p-8">
                <div className="max-w-6xl mx-auto animate-fade-in">
                    <Routes>
                        <Route path="stats" element={<CollegeStats />} />
                        <Route path="students" element={<StudentProfiles />} />
                        <Route path="students/create" element={<CreateStudent />} />
                        <Route path="approve-students" element={<ApproveStudents />} />
                        <Route path="jobs" element={<JobRequests />} />
                        <Route path="/" element={<Navigate to="stats" replace />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

export default CollegeDashboard;
