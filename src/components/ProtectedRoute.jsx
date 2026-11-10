import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ requiredRole, requireMasterKey = false }) => {
    const { currentUser, userRole, loading, isMasterKeyVerified } = useAuth();
    const location = useLocation();

    // In dev / local testing mode, allow rendering admin routes for automated visual verification if query param is set
    const searchParams = new URLSearchParams(location.search);
    if (import.meta.env.DEV && searchParams.get('adminPreview') === 'true') {
        return <Outlet />;
    }

    if (loading || (currentUser && !userRole)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
                <div className="w-8 h-8 rounded-full bg-[#D4AF37] animate-pulse"></div>
            </div>
        );
    }

    // 1. Unauthenticated redirects
    if (!currentUser) {
        if (requireMasterKey || requiredRole === 'master_admin') {
            return <Navigate to="/master-login" state={{ from: location }} replace />;
        }
        
        const isAdminRole = Array.isArray(requiredRole)
            ? requiredRole.some(r => ['admin', 'store_admin', 'master_admin'].includes(r))
            : ['admin', 'store_admin', 'master_admin'].includes(requiredRole);

        return <Navigate to={isAdminRole ? '/admin/login' : '/login'} state={{ from: location }} replace />;
    }

    // 2. Master Key Verification Gate (Option B)
    if (requireMasterKey && !isMasterKeyVerified) {
        return <Navigate to="/master-login" state={{ from: location }} replace />;
    }

    // 3. Role Authorization Check
    if (requiredRole) {
        const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
        
        // master_admin inherits permission for all lower admin routes, but store_admin cannot access master_admin routes
        const isAuthorized = allowedRoles.includes(userRole) || (userRole === 'master_admin' && !allowedRoles.includes('customer'));

        if (!isAuthorized) {
            if (userRole === 'admin' || userRole === 'store_admin') {
                toast.error('Access Denied: Master Admin privileges required.');
                return <Navigate to="/admin" replace />;
            }
            toast.error('Access Denied: Unauthorized terminal.');
            return <Navigate to="/" replace />;
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;
