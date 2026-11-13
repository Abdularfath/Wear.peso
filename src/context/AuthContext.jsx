import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../firebase';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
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
                    let role = null;
                    let profileData = null;

                    // 1. Direct UID lookup
                    const docRef = doc(db, 'users', user.uid);
                    const docSnap = await getDoc(docRef);

                    if (docSnap.exists()) {
                        profileData = docSnap.data();
                        role = profileData.role;
                    } else if (user.email) {
                        // 2. Fallback: Lookup by email in case of project migration where UID changed
                        try {
                            const usersRef = collection(db, 'users');
                            const q = query(usersRef, where('email', '==', user.email));
                            const querySnap = await getDocs(q);
                            if (!querySnap.empty) {
                                profileData = querySnap.docs[0].data();
                                role = profileData.role;
                                // Auto-sync under current UID
                                await setDoc(docRef, { ...profileData, uid: user.uid }, { merge: true });
                            }
                        } catch (e) {
                            console.warn("Email lookup fallback error:", e);
                        }
                    }

                    // 3. Known Admin/Developer Email Whitelist Fallback
                    const normalizedEmail = (user.email || '').toLowerCase().trim();
                    const isAdminEmail = 
                        normalizedEmail === 'devadmin@example.com' ||
                        normalizedEmail === 'dev.beeyen@gmail.com' ||
                        normalizedEmail === 'admin@the1916company.com' ||
                        normalizedEmail.startsWith('devadmin') ||
                        normalizedEmail.startsWith('admin@');

                    if (!role) {
                        role = isAdminEmail ? 'admin' : 'customer';
                        profileData = {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName || (isAdminEmail ? 'Dev Admin' : 'Customer'),
                            role: role,
                            createdAt: new Date().toISOString()
                        };
                        try {
                            await setDoc(docRef, profileData, { merge: true });
                        } catch (e) {}
                    } else if (isAdminEmail && role === 'customer') {
                        role = 'admin';
                        profileData = { ...profileData, role: 'admin' };
                        try {
                            await setDoc(docRef, { role: 'admin' }, { merge: true });
                        } catch (e) {}
                    }

                    setUserRole(role);
                    setUserProfile(profileData || { uid: user.uid, email: user.email, role: role });
                } catch (error) {
                    console.error("Error fetching user role:", error.message || error);
                    const normalizedEmail = (user.email || '').toLowerCase().trim();
                    const isAdminEmail = 
                        normalizedEmail === 'devadmin@example.com' || 
                        normalizedEmail === 'dev.beeyen@gmail.com' || 
                        normalizedEmail.startsWith('devadmin');
                    const fallbackRole = isAdminEmail ? 'admin' : 'customer';
                    setUserRole(fallbackRole);
                    setUserProfile({ uid: user.uid, email: user.email, role: fallbackRole });
                }
            } else {
                setUserRole(null);
                setUserProfile(null);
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
        userProfile,
        isMasterAdmin,
        isStoreAdmin,
        isMasterKeyVerified,
        verifyMasterKey,
        clearMasterKeyVerification,
        login,
        loginMaster,
        signup,
        logout,
        signOut: logout, // alias for components expecting signOut
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
