import { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
    collection,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    where,
    orderBy
} from 'firebase/firestore';
import { uploadImageToCloudinary } from '../services/cloudinary';
import toast from 'react-hot-toast';

export const isProductOutOfStock = (product) => {
    if (!product) return false;
    if (product.stockStatus === 'outofstock' || product.stockStatus === 'out_of_stock') {
        return true;
    }
    if (product.stock !== undefined && product.stock !== null && product.stock !== '') {
        return Number(product.stock) <= 0;
    }
    return false;
};

export const useProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = async (category = null) => {
        setLoading(true);
        try {
            let q = collection(db, 'products');
            if (category) {
                q = query(q, where("category", "==", category));
            }
            // Add ordering later if needed: q = query(q, orderBy("createdAt", "desc"));

            const querySnapshot = await getDocs(q);
            const productsList = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setProducts(productsList);
            setError(null);
        } catch (err) {
            console.error("Error fetching products: ", err);
            setError(err.message);
            toast.error(`Error fetching products: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const getProductById = async (id) => {

        try {
            const docRef = doc(db, 'products', id);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            }
            return null;
        } catch (err) {
            console.error("Error fetching product: ", err);
            toast.error(`Error fetching product: ${err.message}`);
            throw err;
        }
    };

    const checkSkuUnique = async (rawSku, currentProductId = null) => {
        if (!rawSku) return true;
        const sku = rawSku.trim().toUpperCase();
        const q = query(collection(db, 'products'), where('sku', '==', sku));
        const snapshot = await getDocs(q);
        if (snapshot.empty) return true;

        if (currentProductId) {
            const docs = snapshot.docs;
            if (docs.length === 1 && docs[0].id === currentProductId) {
                return true;
            }
        }
        return false;
    };

    const addProduct = async (productData, imageFile) => {
        try {
            const finalSku = productData.sku ? productData.sku.trim().toUpperCase() : '';
            if (finalSku) {
                const isUnique = await checkSkuUnique(finalSku);
                if (!isUnique) throw new Error('SKU must be unique. This SKU already exists.');
            }

            let imageUrl = productData.imageUrl || '';
            if (imageFile) {
                imageUrl = await uploadImageToCloudinary(imageFile);
            }

            const newProduct = {
                ...productData,
                sku: finalSku,
                imageUrl,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            const docRef = await addDoc(collection(db, 'products'), newProduct);
            await fetchProducts(); // Refresh list
            return docRef.id;
        } catch (err) {
            console.error("Error adding product: ", err);
            toast.error(`Error adding product: ${err.message}`);
            throw err;
        }
    };

    const updateProduct = async (id, productData, newImageFile) => {
        try {
            const finalSku = productData.sku ? productData.sku.trim().toUpperCase() : '';
            if (finalSku) {
                const isUnique = await checkSkuUnique(finalSku, id);
                if (!isUnique) throw new Error('SKU must be unique. This SKU already exists.');
            }

            let updateData = {
                ...productData,
                sku: finalSku,
                updatedAt: new Date().toISOString()
            };

            if (newImageFile) {
                updateData.imageUrl = await uploadImageToCloudinary(newImageFile);
            }

            const docRef = doc(db, 'products', id);
            await updateDoc(docRef, updateData);
            await fetchProducts(); // Refresh list
        } catch (err) {
            console.error("Error updating product: ", err);
            toast.error(`Error updating product: ${err.message}`);
            throw err;
        }
    };

    const deleteProduct = async (id, imageUrl) => {
        try {
            // Cloudinary images are not deleted on the frontend for security reasons with unsigned uploads
            // Only the firestore document is deleted.
            await deleteDoc(doc(db, 'products', id));
            setProducts(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            console.error("Error deleting product: ", err);
            toast.error(`Error deleting product: ${err.message}`);
            throw err;
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return {
        products,
        loading,
        error,
        fetchProducts,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct
    };
};
