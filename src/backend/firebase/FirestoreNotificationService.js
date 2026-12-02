import { db } from './client';
import { collection, addDoc } from 'firebase/firestore';

export const FirestoreNotificationService = {
  async queueEmail(mailDoc) {
    const docRef = await addDoc(collection(db, 'mail'), mailDoc);
    return docRef.id;
  },

  async createNotification(notifDoc) {
    const docRef = await addDoc(collection(db, 'notifications'), notifDoc);
    return docRef.id;
  },

  async subscribeNewsletter(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const docRef = await addDoc(collection(db, 'notifications'), {
      type: 'newsletter_subscription',
      email: cleanEmail,
      message: `New Newsletter Subscriber: ${cleanEmail}`,
      read: false,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  }
};
