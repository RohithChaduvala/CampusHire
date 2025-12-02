import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => {
            navigate('/roles');
        }, 4000); // Redirect after 4 seconds
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="h-screen w-full bg-black flex flex-col items-center justify-center overflow-hidden relative">
            {/* Background effects */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/20 via-black to-black opacity-50"></div>

            <div className="z-10 text-center">
                <h2 className="text-2xl md:text-3xl text-text-muted font-light mb-4 animate-fade-in opacity-0" style={{ animationDelay: '0.5s', animationFillMode: 'forwards' }}>
                    Welcome to
                </h2>
                <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient-x scale-0 opacity-0"
                    style={{
                        animation: 'scaleIn 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards 1.5s, gradientFlow 3s linear infinite'
                    }}>
                    CAMPUSHIRE
                </h1>
            </div>
        </div>
    );
};

export default Welcome;
