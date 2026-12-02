import { useState, useEffect } from 'react';
import { uploadImageToCloudinary } from '../services/cloudinary';
import { useBackend } from '../core/context/BackendContext';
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
    const { catalog } = useBackend();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = async (category = null) => {
        try {
            const fetched = await catalog.listProducts(category);
            setProducts(fetched || []);
            setError(null);
        } catch (err) {
            console.warn("Notice: Failed to load Firestore catalog:", err.message);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const getProductById = async (id) => {
        try {
            return await catalog.getProductById(id);
        } catch (err) {
            console.warn("Error fetching product by ID:", id, err.message);
        }
        return null;
    };

    const addProduct = async (productData, imageFile) => {
        try {
            const finalSku = productData.sku ? productData.sku.trim().toUpperCase() : '';
            if (finalSku) {
                const isUnique = await catalog.checkSkuUnique(finalSku);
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

            const newId = await catalog.createProduct(newProduct);
            const assignedCols = Array.from(new Set([
                newProduct.collection,
                ...(Array.isArray(newProduct.collections) ? newProduct.collections : [])
            ])).filter(Boolean);
            await catalog.syncProductToCollections(newId, assignedCols);
            await fetchProducts();
            return newId;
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
                const isUnique = await catalog.checkSkuUnique(finalSku, id);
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

            await catalog.updateProduct(id, updateData);
            if (updateData.collection !== undefined || Array.isArray(updateData.collections)) {
                const assignedCols = Array.from(new Set([
                    updateData.collection,
                    ...(Array.isArray(updateData.collections) ? updateData.collections : [])
                ])).filter(Boolean);
                await catalog.syncProductToCollections(id, assignedCols);
            }
            await fetchProducts();
        } catch (err) {
            console.error("Error updating product: ", err);
            toast.error(`Error updating product: ${err.message}`);
            throw err;
        }
    };

    const deleteProduct = async (id) => {
        try {
            await catalog.deleteProduct(id);
            await catalog.syncProductToCollections(id, []);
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
