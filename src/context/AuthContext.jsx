import React, { createContext, useContext, useEffect, useState } from 'react';
import { useBackend } from '../core/context/BackendContext';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const { auth: authService, users: userRepo } = useBackend();
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = authService.onAuthStateChanged(async (user) => {
            setLoading(true);

            if (user) {
                try {
                    const { role, profileData } = await userRepo.resolveUserProfile(user);
                    setCurrentUser(user);
                    setUserRole(role);
                    setUserProfile(profileData || { uid: user.uid, email: user.email, role });
                } catch (error) {
                    console.error("Error fetching user role from database:", error.message || error);
                    setCurrentUser(user);
                    setUserRole("customer");
                    setUserProfile({ uid: user.uid, email: user.email, role: "customer" });
                } finally {
                    setLoading(false);
                }
            } else {
                setCurrentUser(null);
                setUserRole(null);
                setUserProfile(null);
                setLoading(false);
            }
        });

        return unsubscribe;
    }, [authService, userRepo]);

    const login = (email, password) => {
        return authService.signInWithEmail(email, password);
    };

    const signup = async (email, password, displayNameOrData, additionalData = {}) => {
        let nameToUse = '';
        let extraData = {};

        if (typeof displayNameOrData === 'object' && displayNameOrData !== null) {
            nameToUse = displayNameOrData.displayName || '';
            extraData = { ...displayNameOrData };
        } else {
            nameToUse = typeof displayNameOrData === 'string' ? displayNameOrData : '';
            extraData = typeof additionalData === 'object' && additionalData !== null ? { ...additionalData } : {};
        }

        const userCredential = await authService.signUpWithEmail(email, password, nameToUse);

        await userRepo.upsertUserDoc(userCredential.user.uid, {
            uid: userCredential.user.uid,
            email: email,
            displayName: nameToUse,
            role: 'customer',
            createdAt: new Date().toISOString(),
            ...extraData
        });

        return userCredential;
    };

    const logout = async () => {
        return authService.signOut();
    };

    const resetPassword = async (email) => {
        return authService.sendPasswordReset(email);
    };

    const isStoreAdmin = userRole === 'admin' || userRole === 'store_admin' || userRole === 'master_admin';

    const value = {
        currentUser,
        userRole,
        userProfile,
        isMasterAdmin: isStoreAdmin,
        isStoreAdmin,
        isMasterKeyVerified: true,
        verifyMasterKey: () => true,
        clearMasterKeyVerification: () => { },
        login,
        signup,
        logout,
        resetPassword,
        signOut: logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
