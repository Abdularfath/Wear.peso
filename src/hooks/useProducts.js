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
import { DEFAULT_PRODUCTS, THE_1916_PRODUCTS } from '../data/storeProducts';
import { slugify } from './useCollections';
import toast from 'react-hot-toast';

const syncProductToCollections = async (productId, assignedCollections = []) => {
    if (!productId) return;
    try {
        const assignedSlugs = new Set(
            (Array.isArray(assignedCollections) ? assignedCollections : [])
                .filter(Boolean)
                .map(c => slugify(c))
                .filter(Boolean)
        );
        const colSnap = await getDocs(collection(db, 'collections'));
        const now = new Date().toISOString();
        const updates = [];

        colSnap.docs.forEach(colDoc => {
            const data = colDoc.data();
            if (!data || data.isDeleted || !Array.isArray(data.productIds)) return;

            const colSlug = slugify(data.slug || data.name || '');
            if (!colSlug) return;

            const shouldInclude = assignedSlugs.has(colSlug);
            const currentlyIncludes = data.productIds.includes(productId);

            if (shouldInclude && !currentlyIncludes) {
                updates.push(
                    updateDoc(doc(db, 'collections', colDoc.id), {
                        productIds: [...data.productIds, productId],
                        updatedAt: now
                    })
                );
            } else if (!shouldInclude && currentlyIncludes) {
                updates.push(
                    updateDoc(doc(db, 'collections', colDoc.id), {
                        productIds: data.productIds.filter(pid => pid !== productId),
                        updatedAt: now
                    })
                );
            }
        });

        if (updates.length > 0) {
            await Promise.all(updates);
        }
    } catch (err) {
        console.warn('Collection productIds sync skipped:', err?.message || err);
    }
};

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
    const [products, setProducts] = useState(DEFAULT_PRODUCTS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProducts = async (category = null) => {
        try {
            let q = collection(db, 'products');
            if (category) {
                q = query(q, where("category", "==", category));
            }

            const querySnapshot = await getDocs(q);
            const fetched = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            if (fetched && fetched.length > 0) {
                // If category was specified, filter defaults as well
                const relevantDefaults = category 
                    ? DEFAULT_PRODUCTS.filter(p => p.category?.toLowerCase() === category.toLowerCase())
                    : DEFAULT_PRODUCTS;
                
                // Merge without duplicate IDs
                const existingIds = new Set(fetched.map(p => p.id));
                const merged = [...fetched, ...relevantDefaults.filter(p => !existingIds.has(p.id))];
                setProducts(merged);
            } else {
                setProducts(category ? DEFAULT_PRODUCTS.filter(p => p.category?.toLowerCase() === category.toLowerCase()) : DEFAULT_PRODUCTS);
            }
            setError(null);
        } catch (err) {
            console.warn("Notice: Operating with local catalog cache:", err.message);
            // Fallback cleanly to our curated collection
            setProducts(category ? DEFAULT_PRODUCTS.filter(p => p.category?.toLowerCase() === category.toLowerCase()) : DEFAULT_PRODUCTS);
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
        } catch (err) {
            console.warn("Falling back to local catalog for ID:", id);
        }
        
        // Search in master curated collection
        const localMatch = DEFAULT_PRODUCTS.find(p => p.id === id || p.sku === id);
        if (localMatch) return localMatch;
        return null;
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
            const assignedCols = Array.from(new Set([
                newProduct.collection,
                ...(Array.isArray(newProduct.collections) ? newProduct.collections : [])
            ])).filter(Boolean);
            await syncProductToCollections(docRef.id, assignedCols);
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
            if (updateData.collection !== undefined || Array.isArray(updateData.collections)) {
                const assignedCols = Array.from(new Set([
                    updateData.collection,
                    ...(Array.isArray(updateData.collections) ? updateData.collections : [])
                ])).filter(Boolean);
                await syncProductToCollections(id, assignedCols);
            }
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
            await syncProductToCollections(id, []);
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
