import { auth } from './client';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';

export const FirebaseAuthService = {
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback);
  },
  signInWithEmail(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  },
  async signUpWithEmail(email, password, displayName) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
    return userCredential;
  },
  signOut() {
    return signOut(auth);
  },
  sendPasswordReset(email) {
    return sendPasswordResetEmail(auth, email);
  },
  updateCurrentUserProfile(user, authUpdates) {
    return updateProfile(user, authUpdates);
  }
};
