import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { Building2, Briefcase, PlusCircle, List } from 'lucide-react';
import RegisterCollege from './RegisterCollege';
import ManageColleges from './ManageColleges';
import RegisterCompany from './RegisterCompany';
import ManageCompanies from './ManageCompanies';

const AdminDashboard = () => {
    const links = [
        { path: '/admin/colleges', label: 'Manage Colleges', icon: Building2 },
        { path: '/admin/colleges/new', label: 'Register College', icon: PlusCircle },
        { path: '/admin/companies', label: 'Manage Companies', icon: Briefcase },
        { path: '/admin/companies/new', label: 'Register Company', icon: PlusCircle },
    ];

    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar title="Admin Portal" links={links} />
            <div className="flex-1 ml-64 p-8">
                <div className="max-w-6xl mx-auto animate-fade-in">
                    <Routes>
                        <Route path="/" element={<Navigate to="/admin/colleges" />} />
                        <Route path="/colleges" element={<ManageColleges />} />
                        <Route path="/colleges/new" element={<RegisterCollege />} />
                        <Route path="/companies" element={<ManageCompanies />} />
                        <Route path="/companies/new" element={<RegisterCompany />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
