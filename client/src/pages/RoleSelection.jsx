import { Link } from 'react-router-dom';
import { GraduationCap, Building2, Briefcase, Shield } from 'lucide-react';

const RoleCard = ({ to, icon: Icon, label, color }) => (
    <Link
        to={to}
        className="group flex flex-col items-center gap-6 transition-all duration-300"
    >
        <div className={`w-40 h-40 md:w-56 md:h-56 rounded-md flex items-center justify-center bg-surface border-2 border-transparent group-hover:border-white group-hover:bg-white/10 transition-all duration-300 ${color}`}>
            <Icon size={80} className="text-text-muted group-hover:text-white transition-colors" />
        </div>
        <span className="text-xl text-text-muted group-hover:text-white font-medium transition-colors">{label}</span>
    </Link>
);

const RoleSelection = () => {
    return (
        <div className="h-screen w-full bg-black flex flex-col items-center justify-center relative overflow-hidden animate-fade-in">
            <h1 className="text-3xl md:text-5xl font-medium text-white mb-20 tracking-wide text-center z-10">
                Who's logging in?
            </h1>

            <div className="flex flex-row flex-wrap gap-8 md:gap-24 justify-center items-center w-full max-w-7xl px-4 z-10">
                <RoleCard
                    to="/select-college?role=student"
                    icon={GraduationCap}
                    label="Student"
                    color="group-hover:bg-blue-600/20"
                />
                <RoleCard
                    to="/select-college"
                    icon={Building2}
                    label="College"
                    color="group-hover:bg-purple-600/20"
                />
                <RoleCard
                    to="/select-company"
                    icon={Briefcase}
                    label="Recruiter"
                    color="group-hover:bg-pink-600/20"
                />
            </div>

            <Link
                to="/login/admin"
                className="flex items-center gap-3 px-6 py-3 border border-white/10 text-text-muted hover:text-white hover:border-primary/50 hover:bg-primary/10 transition-all duration-300 uppercase tracking-widest text-xs bg-surface/50 backdrop-blur-md rounded-full shadow-lg hover:shadow-primary/20 group"
                style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999 }}
            >
                <Shield size={16} className="text-primary/70 group-hover:text-primary transition-colors" />
                <span className="font-medium">Admin</span>
            </Link>

            {/* Background Gradient for depth */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black pointer-events-none"></div>
        </div>
    );

};

export default RoleSelection;
