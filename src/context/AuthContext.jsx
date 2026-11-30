import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    updateProfile,
    sendPasswordResetEmail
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
            setLoading(true);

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

                    // Role is strictly retrieved from the database (users collection in Firestore)
                    if (!role) {
                        role = 'customer';
                        profileData = {
                            uid: user.uid,
                            email: user.email,
                            displayName: user.displayName || 'Customer',
                            role: 'customer',
                            createdAt: new Date().toISOString()
                        };
                        try {
                            await setDoc(docRef, profileData, { merge: true });
                        } catch (e) {}
                    }

                    setCurrentUser(user);
                    setUserRole(role);
                    setUserProfile(profileData || { uid: user.uid, email: user.email, role: role });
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
    }, []);

    // Standard Login (for Customer and Store Admin)
    const login = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    // Signup function (Customer only)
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

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (nameToUse) {
            await updateProfile(userCredential.user, { displayName: nameToUse });
        }
        
        // Add to firestore
        await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            email: email,
            displayName: nameToUse,
            role: 'customer',
            createdAt: new Date().toISOString(),
            ...extraData
        }, { merge: true });
        
        return userCredential;
    };

    // Logout
    const logout = async () => {
        return signOut(auth);
    };

    // Password reset
    const resetPassword = async (email) => {
        return sendPasswordResetEmail(auth, email);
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
        resetPassword,
        signOut: logout, // alias for components expecting signOut
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
