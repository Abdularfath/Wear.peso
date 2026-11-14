import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { 
    collection, 
    getDocs, 
    getDoc,
    addDoc, 
    updateDoc, 
    deleteDoc, 
    setDoc, 
    doc, 
    query, 
    where 
} from 'firebase/firestore';
import toast from 'react-hot-toast';

const slugify = (text) => {
    return (text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
};

export const defaultCategoriesList = [
    "Men's Watches",
    "Women's Watches",
    "Chronographs",
    "Grand Complications",
    "Tourbillons",
    "Automatic & Mechanical",
    "Watch Winders & Cases",
    "Straps & Accessories"
];

export const useCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const q = collection(db, 'categories');
            const querySnapshot = await getDocs(q);
            const cats = querySnapshot.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));
            setCategories(cats);
            setError(null);
        } catch (err) {
            console.error("Error fetching categories: ", err);
            setError(err.message);
            toast.error(`Error fetching categories: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const addCategory = async (categoryData) => {
        try {
            const rawSlug = categoryData.slug || categoryData.name || '';
            const cleanSlug = slugify(rawSlug);

            if (!cleanSlug) {
                throw new Error('A valid category slug is required.');
            }

            // 1. Check default categories list
            const isDefaultDuplicate = defaultCategoriesList.some(cat => slugify(cat) === cleanSlug);
            if (isDefaultDuplicate) {
                const tombstoneSnap = await getDoc(doc(db, 'categories', `deleted_${cleanSlug}`));
                if (tombstoneSnap.exists()) {
                    await deleteDoc(doc(db, 'categories', `deleted_${cleanSlug}`));
                }
            }

            // 2. Check existing categories in Firestore
            const catSnapshot = await getDocs(collection(db, 'categories'));
            const isCatDuplicate = catSnapshot.docs.some(d => {
                const data = d.data();
                if (data.isDeleted) return false;
                const s = slugify(data.slug || data.name || '');
                return s === cleanSlug;
            });
            if (isCatDuplicate) {
                throw new Error('A category with this slug already exists.');
            }

            const docRef = await addDoc(collection(db, 'categories'), {
                ...categoryData,
                slug: cleanSlug,
                createdAt: new Date().toISOString()
            });
            await fetchCategories();
            return docRef.id;
        } catch (err) {
            console.error("Error adding category: ", err);
            throw err;
        }
    };

    const updateCategory = async (catIdOrName, updatedData) => {
        try {
            const rawSlug = updatedData.slug || updatedData.name || '';
            const cleanSlug = slugify(rawSlug);

            if (!cleanSlug) {
                throw new Error('A valid category slug is required.');
            }

            let targetDocId = null;

            if (catIdOrName && catIdOrName.length > 5 && !catIdOrName.startsWith('default-') && !catIdOrName.startsWith('product-')) {
                try {
                    const docSnap = await getDoc(doc(db, 'categories', catIdOrName));
                    if (docSnap.exists()) {
                        targetDocId = catIdOrName;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!targetDocId) {
                const searchName = updatedData.oldName || updatedData.name;
                const searchSlug = updatedData.oldSlug || slugify(updatedData.oldName || '');
                const catSnapshot = await getDocs(collection(db, 'categories'));
                const matched = catSnapshot.docs.find(d => {
                    const dData = d.data();
                    if (dData.isDeleted) return false;
                    return dData.name === searchName || 
                           slugify(dData.name) === slugify(searchName) ||
                           (searchSlug && dData.slug === searchSlug);
                });
                if (matched) {
                    targetDocId = matched.id;
                }
            }

            const payload = {
                name: updatedData.name,
                arabicName: updatedData.arabicName || '',
                icon: updatedData.icon || 'category',
                subtitle: updatedData.subtitle || '',
                slug: cleanSlug,
                updatedAt: new Date().toISOString()
            };

            if (targetDocId) {
                await updateDoc(doc(db, 'categories', targetDocId), payload);
            } else {
                await addDoc(collection(db, 'categories'), {
                    ...payload,
                    createdAt: new Date().toISOString()
                });
            }

            // Sync products if category name changed
            if (updatedData.oldName && updatedData.oldName !== updatedData.name) {
                try {
                    const prodQ = query(collection(db, 'products'), where('category', '==', updatedData.oldName));
                    const prodSnap = await getDocs(prodQ);
                    const syncPromises = prodSnap.docs.map(pDoc => 
                        updateDoc(doc(db, 'products', pDoc.id), { category: updatedData.name })
                    );
                    await Promise.all(syncPromises);
                } catch (pErr) {
                    console.warn('Could not sync products with new category name:', pErr);
                }
            }

            await fetchCategories();
            return true;
        } catch (err) {
            console.error("Error updating category: ", err);
            throw err;
        }
    };

    const deleteCategory = async (catIdOrName, catName) => {
        try {
            const nameToMatch = catName || catIdOrName;
            let targetDocId = null;

            if (catIdOrName && catIdOrName.length > 5 && !catIdOrName.startsWith('default-') && !catIdOrName.startsWith('product-')) {
                try {
                    const docSnap = await getDoc(doc(db, 'categories', catIdOrName));
                    if (docSnap.exists()) {
                        targetDocId = catIdOrName;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!targetDocId && nameToMatch) {
                const catSnapshot = await getDocs(collection(db, 'categories'));
                const matched = catSnapshot.docs.find(d => {
                    const dData = d.data();
                    return dData.name === nameToMatch || slugify(dData.name) === slugify(nameToMatch);
                });
                if (matched) {
                    targetDocId = matched.id;
                }
            }

            if (targetDocId) {
                await deleteDoc(doc(db, 'categories', targetDocId));
            }

            if (defaultCategoriesList.some(c => c.toLowerCase() === nameToMatch.toLowerCase())) {
                const tombstoneRef = doc(db, 'categories', `deleted_${slugify(nameToMatch)}`);
                await setDoc(tombstoneRef, {
                    isDeleted: true,
                    name: nameToMatch,
                    deletedAt: new Date().toISOString()
                });
            }

            await fetchCategories();
            return true;
        } catch (err) {
            console.error("Error deleting category: ", err);
            throw err;
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    return {
        categories,
        loading,
        error,
        fetchCategories,
        addCategory,
        updateCategory,
        deleteCategory
    };
};
