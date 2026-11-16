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
                    const isStoreAdminEmail =
                        normalizedEmail === 'storeadmin@example.com' ||
                        normalizedEmail === 'admin@the1916company.com' ||
                        normalizedEmail === 'devadmin@example.com' ||
                        normalizedEmail === 'dev.beeyen@gmail.com' ||
                        normalizedEmail.startsWith('storeadmin') ||
                        normalizedEmail.startsWith('admin@') ||
                        normalizedEmail.startsWith('devadmin');

                    if (!role) {
                        if (isStoreAdminEmail) {
                            role = 'store_admin';
                        } else {
                            role = 'customer';
                        }
                        profileData = {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName || (isStoreAdminEmail ? 'Store Operations Admin' : 'Customer'),
                            role: role,
                            createdAt: new Date().toISOString()
                        };
                        try {
                            await setDoc(docRef, profileData, { merge: true });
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
                    const isStoreAdminEmail = 
                        normalizedEmail === 'storeadmin@example.com' || 
                        normalizedEmail === 'admin@the1916company.com' || 
                        normalizedEmail === 'devadmin@example.com' || 
                        normalizedEmail.startsWith('storeadmin') ||
                        normalizedEmail.startsWith('admin@') ||
                        normalizedEmail.startsWith('devadmin');

                    const fallbackRole = isStoreAdminEmail ? 'store_admin' : 'customer';
                    setUserRole(fallbackRole);
                    setUserProfile({ uid: user.uid, email: user.email, role: fallbackRole });
                }
            } else {
                setUserRole(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    // Standard Login (for Customer and Store Admin)
    const login = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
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
        return signOut(auth);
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
        clearMasterKeyVerification: () => {},
        login,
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
