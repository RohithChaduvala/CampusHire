import { useAuth } from '../../context/AuthContext';

const Dashboard = ({ title }) => {
    const { logout, user } = useAuth();
    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">{title}</h1>
                <div className="flex items-center gap-4">
                    <span>{user?.name}</span>
                    <button onClick={logout} className="btn bg-surface hover:bg-border">Logout</button>
                </div>
            </div>
            <div className="card">
                <p>Welcome to the {title}. Features coming soon.</p>
            </div>
        </div>
    );
};

export default Dashboard;
