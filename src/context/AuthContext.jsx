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

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user);
            setLoading(false);

            if (user) {
                const fetchRole = async () => {
                    try {
                        const docRef = doc(db, 'users', user.uid);
                        const docSnap = await getDoc(docRef);
                        
                        if (docSnap.exists()) {
                            let role = docSnap.data().role || 'customer';
                            // Hardcode the master admin to ensure they never get locked out
                            if (user.email === 'devadmin@example.com' && role !== 'admin') {
                                role = 'admin';
                                try {
                                    await setDoc(docRef, { role: 'admin' }, { merge: true });
                                } catch (e) {
            toast.error(e?.message || e || "An error occurred");
                                    console.warn("Could not elevate admin doc:", e.message);
                                }
                            }
                            setUserRole(role);
                        } else {
                            const isMasterAdmin = user.email === 'devadmin@example.com';
                            setUserRole(isMasterAdmin ? 'admin' : 'customer');
                            try {
                                await setDoc(docRef, {
                                    email: user.email,
                                    role: isMasterAdmin ? 'admin' : 'customer',
                                    createdAt: new Date().toISOString()
                                });
                            } catch (e) {
            toast.error(e?.message || e || "An error occurred");
                                console.warn("Could not save initial user doc:", e.message);
                            }
                        }
                    } catch (error) {
            toast.error(error?.message || error || "An error occurred");
                        console.error("Error fetching user role:", error.message || error);
                        setUserRole('customer');
                    }
                };
                fetchRole();
            } else {
                setUserRole(null);
            }
        });

        return unsubscribe;
    }, []);

    // Login function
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
    const logout = () => {
        return signOut(auth);
    };

    const value = {
        currentUser,
        userRole,
        login,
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
