import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);

    // Master Key verification session state (Option B: Dual Gate)
    const [isMasterKeyVerified, setIsMasterKeyVerified] = useState(() => {
        try {
            return sessionStorage.getItem('master_key_verified') === 'true';
        } catch (e) {
            return false;
        }
    });

    const verifyMasterKey = (providedKey) => {
        const expectedKey = import.meta.env.VITE_MASTER_SECURITY_KEY || 'MASTER_STUDIO_KEY_2026';
        if (providedKey && providedKey.trim() === expectedKey.trim()) {
            try {
                sessionStorage.setItem('master_key_verified', 'true');
            } catch (e) {}
            setIsMasterKeyVerified(true);
            return true;
        }
        return false;
    };

    const clearMasterKeyVerification = () => {
        try {
            sessionStorage.removeItem('master_key_verified');
        } catch (e) {}
        setIsMasterKeyVerified(false);
    };

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);

            if (user) {
                try {
                    const docRef = doc(db, 'users', user.uid);
                    const docSnap = await getDoc(docRef);
                    
                    if (docSnap.exists()) {
                        const role = docSnap.data().role || 'customer';
                        setUserRole(role);
                    } else {
                        // User exists in Auth but not Firestore users collection yet
                        setUserRole('customer');
                    }
                } catch (error) {
                    console.error("Error fetching user role:", error.message || error);
                    setUserRole('customer');
                }
            } else {
                setUserRole(null);
                clearMasterKeyVerification();
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    // Standard Login (for Customer and Store Admin)
    const login = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    // Master Login (Specifically for Master Template Portal - Option B)
    const loginMaster = async (email, password, masterKey) => {
        // 1. Verify Master Security Key first
        const isKeyValid = verifyMasterKey(masterKey);
        if (!isKeyValid) {
            throw new Error('Invalid Master Security Key. Access to Master Studio denied.');
        }

        // 2. Authenticate user
        const cred = await signInWithEmailAndPassword(auth, email, password);
        
        // 3. Verify user has master_admin role in Firestore
        const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
        const role = userDoc.exists() ? userDoc.data().role : null;

        if (role !== 'master_admin') {
            await signOut(auth);
            clearMasterKeyVerification();
            throw new Error('Access denied: This account does not possess Master Admin privileges.');
        }

        setUserRole('master_admin');
        return cred;
    };

    // Signup function (Customer only)
    const signup = async (email, password, displayName, additionalData = {}) => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName });
        
        // Add to firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            email: email,
            displayName: displayName,
            role: 'customer',
            createdAt: new Date().toISOString(),
            ...additionalData
        });
        
        return userCredential;
    };

    // Logout
    const logout = async () => {
        clearMasterKeyVerification();
        return signOut(auth);
    };

    const isMasterAdmin = userRole === 'master_admin';
    const isStoreAdmin = userRole === 'admin' || userRole === 'store_admin' || userRole === 'master_admin';

    const value = {
        currentUser,
        userRole,
        isMasterAdmin,
        isStoreAdmin,
        isMasterKeyVerified,
        verifyMasterKey,
        clearMasterKeyVerification,
        login,
        loginMaster,
        signup,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
