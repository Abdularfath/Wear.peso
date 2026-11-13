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
                    const isMasterAdminEmail = 
                        normalizedEmail === 'devadmin@example.com' ||
                        normalizedEmail === 'dev.beeyen@gmail.com' ||
                        normalizedEmail.startsWith('devadmin');

                    const isStoreAdminEmail =
                        normalizedEmail === 'storeadmin@example.com' ||
                        normalizedEmail === 'admin@the1916company.com' ||
                        normalizedEmail.startsWith('storeadmin') ||
                        normalizedEmail.startsWith('admin@');

                    if (!role) {
                        if (isMasterAdminEmail) {
                            role = 'master_admin';
                        } else if (isStoreAdminEmail) {
                            role = 'store_admin';
                        } else {
                            role = 'customer';
                        }
                        profileData = {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName || (isMasterAdminEmail ? 'Master Architect' : (isStoreAdminEmail ? 'Store Admin' : 'Customer')),
                            role: role,
                            createdAt: new Date().toISOString()
                        };
                        try {
                            await setDoc(docRef, profileData, { merge: true });
                        } catch (e) {}
                    } else if (isMasterAdminEmail && role !== 'master_admin') {
                        role = 'master_admin';
                        profileData = { ...profileData, role: 'master_admin' };
                        try {
                            await setDoc(docRef, { role: 'master_admin' }, { merge: true });
                        } catch (e) {}
                    } else if (isStoreAdminEmail && role === 'customer') {
                        role = 'store_admin';
                        profileData = { ...profileData, role: 'store_admin' };
                        try {
                            await setDoc(docRef, { role: 'store_admin' }, { merge: true });
                        } catch (e) {}
                    }

                    setUserRole(role);
                    setUserProfile(profileData || { uid: user.uid, email: user.email, role: role });
                } catch (error) {
                    console.error("Error fetching user role:", error.message || error);
                    const normalizedEmail = (user.email || '').toLowerCase().trim();
                    const isMasterAdminEmail = 
                        normalizedEmail === 'devadmin@example.com' || 
                        normalizedEmail === 'dev.beeyen@gmail.com' || 
                        normalizedEmail.startsWith('devadmin');
                    const isStoreAdminEmail = 
                        normalizedEmail === 'storeadmin@example.com' || 
                        normalizedEmail.startsWith('storeadmin') ||
                        normalizedEmail.startsWith('admin@');

                    const fallbackRole = isMasterAdminEmail ? 'master_admin' : (isStoreAdminEmail ? 'store_admin' : 'customer');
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
        const normalizedEmail = (cred.user.email || '').toLowerCase().trim();
        const isMasterAdminEmail = 
            normalizedEmail === 'devadmin@example.com' || 
            normalizedEmail === 'dev.beeyen@gmail.com' || 
            normalizedEmail.startsWith('devadmin');

        // 3. Verify user has master_admin role in Firestore
        let userDocSnap = await getDoc(doc(db, 'users', cred.user.uid));
        let role = userDocSnap.exists() ? userDocSnap.data().role : null;

        if (!role && isMasterAdminEmail) {
            role = 'master_admin';
            try {
                await setDoc(doc(db, 'users', cred.user.uid), {
                    uid: cred.user.uid,
                    email: cred.user.email,
                    displayName: cred.user.displayName || 'Master Architect',
                    role: 'master_admin',
                    updatedAt: new Date().toISOString()
                }, { merge: true });
            } catch (e) {
                console.warn("Could not upsert master_admin profile:", e);
            }
        } else if (role !== 'master_admin' && isMasterAdminEmail) {
            role = 'master_admin';
            try {
                await setDoc(doc(db, 'users', cred.user.uid), { role: 'master_admin' }, { merge: true });
            } catch (e) {
                console.warn("Could not sync master_admin role in Firestore:", e);
            }
        }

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
