import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import toast from 'react-hot-toast';

export const useProfile = () => {
    const { currentUser } = useAuth();
    const storageKey = currentUser ? `al_sultan_profile_${currentUser.uid}` : 'al_sultan_profile_guest';

    const getStoredProfile = () => {
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    };

    const [profile, setProfile] = useState(() => getStoredProfile());
    const [loading, setLoading] = useState(!profile);
    const [error, setError] = useState(null);

    const fetchProfile = async () => {
        const cached = getStoredProfile();
        if (cached) {
            setProfile(cached);
            setLoading(false);
        }

        if (!currentUser) {
            setLoading(false);
            return;
        }

        try {
            const docRef = doc(db, 'users', currentUser.uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = { id: docSnap.id, ...docSnap.data() };
                const merged = { ...(cached || {}), ...data };
                setProfile(merged);
                localStorage.setItem(storageKey, JSON.stringify(merged));
            } else if (cached) {
                setProfile(cached);
            } else {
                setProfile(null);
            }
        } catch (err) {
            console.warn("Could not fetch remote profile (using cached/offline state):", err.message);
            if (!cached) {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const stored = getStoredProfile();
        if (stored) {
            setProfile(stored);
            setLoading(false);
        }
        fetchProfile();
    }, [currentUser]);

    const updateProfileData = async (updates) => {
        if (!currentUser) throw new Error("No authenticated user found. Please sign in to save changes.");
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            throw new Error("Failed to save patron dossier: Network connection is offline.");
        }
        try {
            const docRef = doc(db, 'users', currentUser.uid);
            // Protect with a 4-second timeout so Firestore writes never hang when offline
            const savePromise = setDoc(docRef, updates, { merge: true });
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Network timeout: Failed to connect to server. Please check your connection.")), 4000)
            );
            await Promise.race([savePromise, timeoutPromise]);

            // If displayName or photoURL is updated, also update Firebase Auth profile
            const authUpdates = {};
            if (updates.displayName && updates.displayName !== currentUser.displayName) authUpdates.displayName = updates.displayName;
            if (updates.photoURL && updates.photoURL !== currentUser.photoURL) authUpdates.photoURL = updates.photoURL;
            if (Object.keys(authUpdates).length > 0) {
                try {
                    await updateAuthProfile(currentUser, authUpdates);
                } catch (authErr) {
                    console.warn("Auth profile update notice:", authErr.message);
                }
            }

            // Update local state and localStorage on success
            const current = getStoredProfile() || profile || {};
            const updated = { ...current, ...updates };
            setProfile(updated);
            localStorage.setItem(storageKey, JSON.stringify(updated));
            return true;
        } catch (err) {
            console.error("Profile update error:", err);
            setError(err.message);
            throw err;
        }
    };

    return { profile, loading, error, updateProfileData, refreshProfile: fetchProfile };
};
