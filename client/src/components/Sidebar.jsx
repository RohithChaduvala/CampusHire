import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

const Sidebar = ({ title, subtitle, links }) => {
    const { logout } = useAuth();
    const location = useLocation();

    return (
        <div className="w-64 bg-surface border-r border-border h-screen fixed left-0 top-0 flex flex-col">
            <div className="p-6 border-b border-border">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-sm text-text-muted mt-1 font-medium">
                        {subtitle}
                    </p>
                )}
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`flex items-center p-3 rounded-lg transition-all ${isActive
                                ? 'bg-primary/10 text-primary'
                                : 'text-text-muted hover:bg-white/5 hover:text-text'
                                }`}
                        >
                            <Icon size={20} className="mr-3" />
                            {link.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-border">
                <button
                    onClick={logout}
                    className="flex items-center w-full p-3 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-all"
                >
                    <LogOut size={20} className="mr-3" />
                    Logout
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
