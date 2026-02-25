import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

const ProtectedRoute = ({ allowedRoles }) => {
    const { isAuthenticated, user } = useAuthStore();

    if (!isAuthenticated) {
        // Redirect patients to patient login, everyone else to doctor login
        const isPatientRoute = allowedRoles?.includes('PATIENT');
        return <Navigate to={isPatientRoute ? '/patient/login' : '/login'} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        // User is authenticated but doesn't have the right role
        // Redirect to their appropriate dashboard
        if (user?.role === 'PATIENT') {
            return <Navigate to="/patient/dashboard" replace />;
        }
        return <Navigate to="/doctor-dashboard" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
