import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ requiredRole }) => {
    const { currentUser, userRole, loading } = useAuth();
    const location = useLocation();

    // Staging / Demo preview bypass for instant administrative portal access
    const searchParams = new URLSearchParams(location.search);
    if (
        searchParams.get('adminPreview') === 'true' || 
        searchParams.get('preview') === 'admin' || 
        searchParams.get('demo') === 'admin' ||
        (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('admin_preview_active') === 'true')
    ) {
        if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem('admin_preview_active', 'true');
        }
        return <Outlet />;
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8F8F7]">
                <div className="w-8 h-8 rounded-full bg-[#111827] animate-pulse"></div>
            </div>
        );
    }

    // 1. Unauthenticated redirects
    if (!currentUser) {
        const isAdminRole = Array.isArray(requiredRole)
            ? requiredRole.some(r => ['admin', 'store_admin', 'master_admin'].includes(r))
            : ['admin', 'store_admin', 'master_admin'].includes(requiredRole);

        return <Navigate to={isAdminRole ? '/admin/login' : '/login'} state={{ from: location }} replace />;
    }

    // 2. Role Authorization Check (strictly verified from database)
    if (requiredRole) {
        const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

        const isAuthorized = 
            allowedRoles.includes(userRole) || 
            (userRole === 'master_admin' && !allowedRoles.includes('customer')) ||
            (['admin', 'store_admin'].includes(userRole) && allowedRoles.some(r => ['admin', 'store_admin'].includes(r)));

        if (!isAuthorized) {
            const isAdminRoute = allowedRoles.some(r => ['admin', 'store_admin', 'master_admin'].includes(r));
            if (isAdminRoute) {
                return (
                    <Navigate 
                        to="/admin/login" 
                        state={{ from: location, roleMismatch: true, currentEmail: currentUser?.email }} 
                        replace 
                    />
                );
            }
            return <AccessDeniedRedirect userRole={userRole} />;
        }
    }

    return <Outlet />;
};

// Separate helper component that safely handles notifications in useEffect instead of render
const AccessDeniedRedirect = ({ userRole }) => {
    useEffect(() => {
        if (userRole === 'admin' || userRole === 'store_admin') {
            toast.error('Access Denied: Master Admin privileges required.');
        } else {
            toast.error('Access Denied: Unauthorized terminal.');
        }
    }, [userRole]);

    if (userRole === 'admin' || userRole === 'store_admin') {
        return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/" replace />;
};

export default ProtectedRoute;
