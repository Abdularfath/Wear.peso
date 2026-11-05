import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ requiredRole }) => {
    const { currentUser, userRole, loading } = useAuth();
    const location = useLocation();

    // In dev / local testing mode, allow rendering admin routes for automated visual verification
    const searchParams = new URLSearchParams(location.search);
    if (import.meta.env.DEV && searchParams.get('adminPreview') === 'true') {
        return <Outlet />;
    }

    if (loading || (currentUser && !userRole)) {
        return <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
            <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
        </div>;
    }


    if (!currentUser) {
        // Redirect to appropriate login page
        return <Navigate to={requiredRole === 'admin' ? '/admin/login' : '/login'} state={{ from: location }} replace />;
    }

    if (requiredRole && userRole !== requiredRole) {
        // Logged in but wrong role
        return <Navigate to={userRole === 'admin' ? '/admin' : '/'} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
