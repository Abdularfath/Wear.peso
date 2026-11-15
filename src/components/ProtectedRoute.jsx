import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProtectedRoute = ({ requiredRole, requireMasterKey = false }) => {
    const { currentUser, userRole, loading, isMasterKeyVerified } = useAuth();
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

    const normalizedUserEmail = (currentUser?.email || '').toLowerCase().trim();
    const isMasterAdminEmailPreCheck = 
        normalizedUserEmail === 'devadmin@example.com' ||
        normalizedUserEmail === 'dev.beeyen@gmail.com' ||
        normalizedUserEmail.startsWith('devadmin');

    const isStoreAdminEmailPreCheck = 
        normalizedUserEmail === 'storeadmin@example.com' ||
        normalizedUserEmail === 'admin@the1916company.com' ||
        normalizedUserEmail.startsWith('storeadmin') ||
        normalizedUserEmail.startsWith('admin@');

    // If currentUser is loaded and matches a known admin email, treat as resolved immediately without infinite spinner
    const resolvedRole = userRole || (isMasterAdminEmailPreCheck ? 'master_admin' : (isStoreAdminEmailPreCheck ? 'store_admin' : null));

    if (loading || (currentUser && !resolvedRole)) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#F8F8F7]">
                <div className="w-8 h-8 rounded-full bg-[#111827] animate-pulse"></div>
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
        
        const normalizedEmail = (currentUser.email || '').toLowerCase().trim();
        const isMasterAdminEmail = 
            normalizedEmail === 'devadmin@example.com' ||
            normalizedEmail === 'dev.beeyen@gmail.com' ||
            normalizedEmail.startsWith('devadmin');

        const isStoreAdminEmail = 
            normalizedEmail === 'storeadmin@example.com' ||
            normalizedEmail === 'admin@the1916company.com' ||
            normalizedEmail.startsWith('storeadmin') ||
            normalizedEmail.startsWith('admin@');

        let isAuthorized = false;

        // Dedicated check for Master Studio
        if (requireMasterKey || allowedRoles.includes('master_admin') && allowedRoles.length === 1) {
            isAuthorized = (userRole === 'master_admin' || isMasterAdminEmail) && isMasterKeyVerified;
        } else {
            // General Store Admin and Customer routes
            isAuthorized = 
                allowedRoles.includes(userRole) || 
                (userRole === 'master_admin' && !allowedRoles.includes('customer')) ||
                ((isMasterAdminEmail || isStoreAdminEmail) && allowedRoles.some(r => ['admin', 'store_admin', 'master_admin'].includes(r)));
        }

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
