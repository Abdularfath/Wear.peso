import { useState, useEffect } from 'react';
import { useBackend } from '../core/context/BackendContext';
import toast from 'react-hot-toast';

export const defaultCategoriesList = [
    "Men's Watches",
    "Women's Watches",
    "Chronographs",
    "Grand Complications",
    "Tourbillons",
    "Automatic & Mechanical",
    "Jewelry",
    "Handbags",
    "Watch Winders & Cases",
    "Straps & Accessories"
];

export const useCategories = () => {
    const { catalog } = useBackend();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const cats = await catalog.listCategories();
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
            const id = await catalog.addCategory(categoryData, defaultCategoriesList);
            await fetchCategories();
            return id;
        } catch (err) {
            console.error("Error adding category: ", err);
            throw err;
        }
    };

    const updateCategory = async (catIdOrName, updatedData) => {
        try {
            await catalog.updateCategory(catIdOrName, updatedData);
            await fetchCategories();
            return true;
        } catch (err) {
            console.error("Error updating category: ", err);
            throw err;
        }
    };

    const deleteCategory = async (catIdOrName, catName) => {
        try {
            await catalog.deleteCategory(catIdOrName, catName, defaultCategoriesList);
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
