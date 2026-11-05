import { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy
} from 'firebase/firestore';
import toast from 'react-hot-toast';

export const useConciergeInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const q = query(
        collection(db, 'concierge_inquiries'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const list = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
          }));
          setInquiries(list);
          setLoading(false);
        },
        (error) => {
          console.warn('Firestore concierge_inquiries listener error:', error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.warn('Error setting up concierge inquiries subscription:', err);
      setLoading(false);
    }
  }, []);

  const submitInquiry = async (formData) => {
    try {
      const docData = {
        fullName: formData.fullName || '',
        phone: formData.phone || '',
        email: formData.email || '',
        guestCount: Number(formData.guestCount) || 2,
        preferredDate: formData.preferredDate || '',
        locationType: formData.locationType || 'villa', // 'villa' | 'vitrine' | 'majlis' | 'other'
        addressDetails: formData.addressDetails || '',
        specialRequests: formData.specialRequests || '',
        serviceType: formData.serviceType || 'Private Villa Tasting Flight',
        status: 'new', // 'new' | 'contacted' | 'confirmed' | 'completed' | 'cancelled'
        createdAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'concierge_inquiries'), docData);
      toast.success('Your VIP Concierge reservation request has been received.');
      return { id: docRef.id, ...docData };
    } catch (err) {
      console.error('Error submitting concierge inquiry:', err);
      toast.error('Failed to submit reservation: ' + err.message);
      throw err;
    }
  };

  const updateInquiryStatus = async (id, status) => {
    try {
      const docRef = doc(db, 'concierge_inquiries', id);
      await updateDoc(docRef, { status, updatedAt: new Date().toISOString() });
      toast.success(`Inquiry status updated to "${status}"`);
      return true;
    } catch (err) {
      console.error('Error updating inquiry status:', err);
      toast.error('Failed to update status: ' + err.message);
      throw err;
    }
  };

  const deleteInquiry = async (id) => {
    try {
      const docRef = doc(db, 'concierge_inquiries', id);
      await deleteDoc(docRef);
      toast.success('Inquiry record removed');
      return true;
    } catch (err) {
      console.error('Error deleting inquiry:', err);
      toast.error('Failed to delete inquiry: ' + err.message);
      throw err;
    }
  };

  return {
    inquiries,
    loading,
    submitInquiry,
    updateInquiryStatus,
    deleteInquiry
  };
};
