import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { Loader2 } from 'lucide-react';

const Dashboard = () => {
    const { user, isAuthenticated } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        if (user?.role === 'DOCTOR' || user?.role === 'ADMIN') {
            navigate('/doctor-dashboard');
        } else if (user?.role === 'PATIENT') {
            navigate('/patient/dashboard');
        } else {
            // Default or fallback
            navigate('/');
        }
    }, [user, isAuthenticated, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-700">Redirecting to your dashboard...</h2>
            </div>
        </div>
    );
};

export default Dashboard;
