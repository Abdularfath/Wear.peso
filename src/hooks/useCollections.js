import { useState, useEffect } from 'react';
import { useBackend } from '../core/context/BackendContext';
import toast from 'react-hot-toast';

export const slugify = (text) => {
    return (text || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
};

export const isPermanentCollection = (nameOrSlug) => {
    const s = slugify(nameOrSlug || '');
    return s === 'available-now' || (nameOrSlug || '').trim().toLowerCase() === 'available now';
};

export const defaultCollectionsList = [
    'Available Now',
    'Casual Shirts',
    'Casual Trousers',
    'Jackets',
    'Sweaters',
    'Sweatshirts',
    'T-Shirts',
    'Overshirts',
    'Hoodies',
    'Accessories'
];

export const defaultCollectionMeta = {
    'Available Now': {
        icon: 'bolt',
        subtitle: 'In-stock apparel and everyday essentials ready for immediate dispatch',
        image: '',
        isPermanent: true
    },
    'Casual Shirts': {
        icon: 'checkroom',
        subtitle: 'Relaxed button-downs, oxfords, and textured cotton shirts for daily wear',
        image: ''
    },
    'Casual Trousers': {
        icon: 'styler',
        subtitle: 'Tailored chinos, relaxed fits, and versatile everyday trousers',
        image: ''
    },
    'Jackets': {
        icon: 'dry_cleaning',
        subtitle: 'Structured outerwear, utility jackets, and layering essentials',
        image: ''
    },
    'Sweaters': {
        icon: 'layers',
        subtitle: 'Soft knitwear and mid-weight sweaters designed for effortless layering',
        image: ''
    },
    'Sweatshirts': {
        icon: 'checkroom',
        subtitle: 'Heavyweight fleece crewnecks and relaxed everyday sweatshirts',
        image: ''
    },
    'T-Shirts': {
        icon: 'checkroom',
        subtitle: 'Combed heavyweight cotton tees with clean silhouettes and lasting fit',
        image: ''
    },
    'Overshirts': {
        icon: 'dry_cleaning',
        subtitle: 'Brushed flannels and structured overshirts built for transitional weather',
        image: ''
    },
    'Hoodies': {
        icon: 'layers',
        subtitle: 'Relaxed heavyweight hoodies crafted for comfort and durability',
        image: ''
    },
    'Accessories': {
        icon: 'inventory_2',
        subtitle: 'Curated caps, belts, bags, and finishing staples',
        image: ''
    }
};

export const useCollections = () => {
    const { catalog } = useBackend();
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCollections = async () => {
        setLoading(true);
        try {
            const cols = await catalog.listCollections();
            const activeDocs = cols.filter(d => !d.isDeleted);

            const enriched = activeDocs.map(c => {
                const meta = defaultCollectionMeta[c.name] || defaultCollectionMeta[c.slug] || {};
                const s = slugify(c.slug || c.name);
                return {
                    ...c,
                    slug: s,
                    icon: c.icon === 'watch' ? 'checkroom' : (c.icon || meta.icon || 'checkroom'),
                    subtitle: !c.subtitle || c.subtitle === 'Curated luxury timepiece collection'
                        ? (meta.subtitle || 'Curated clothing & essentials collection')
                        : c.subtitle,
                    image: c.image || meta.image || '',
                    isPermanent: Boolean(c.isPermanent) || isPermanentCollection(c.name || c.slug),
                    showOnHome: Boolean(c.showOnHome),
                    homeOrder: typeof c.homeOrder === 'number' ? c.homeOrder : 99,
                    productIds: Array.isArray(c.productIds) ? c.productIds : []
                };
            });

            if (enriched.length > 0) {
                setCollections(enriched);
            } else {
                const fallbackCols = defaultCollectionsList.map(name => {
                    const meta = defaultCollectionMeta[name] || {};
                    return {
                        id: slugify(name),
                        name,
                        slug: slugify(name),
                        icon: meta.icon || 'checkroom',
                        subtitle: meta.subtitle || '',
                        image: meta.image || '',
                        isPermanent: name === 'Available Now',
                        productIds: []
                    };
                });
                setCollections(fallbackCols);
            }
            setError(null);
        } catch (err) {
            console.error("Error fetching collections: ", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addCollection = async (collectionData) => {
        try {
            const id = await catalog.addCollection(collectionData, defaultCollectionsList);
            await fetchCollections();
            return id;
        } catch (err) {
            console.error("Error adding collection: ", err);
            throw err;
        }
    };

    const updateCollection = async (colIdOrName, updatedData) => {
        try {
            await catalog.updateCollection(colIdOrName, updatedData);
            await fetchCollections();
            return true;
        } catch (err) {
            console.error("Error updating collection: ", err);
            throw err;
        }
    };

    const deleteCollection = async (colIdOrName, colName) => {
        try {
            if (isPermanentCollection(colIdOrName) || isPermanentCollection(colName)) {
                const permErr = new Error('The "Available Now" collection is permanent and protected. It cannot be deleted.');
                toast.error(permErr.message);
                throw permErr;
            }
            await catalog.deleteCollection(colIdOrName, colName, defaultCollectionsList);
            await fetchCollections();
            return true;
        } catch (err) {
            console.error("Error deleting collection: ", err);
            throw err;
        }
    };

    const assignProductsToCollection = async (colIdOrName, colName, targetProductIds, allProducts = []) => {
        try {
            const res = await catalog.assignProductsToCollection(colIdOrName, colName, targetProductIds, allProducts);
            await fetchCollections();
            return res;
        } catch (err) {
            console.error("Error assigning products to collection: ", err);
            toast.error(`Failed to assign products: ${err.message}`);
            throw err;
        }
    };

    const toggleShowOnHome = async (colId, currentVal) => {
        try {
            const nextVal = !currentVal;
            await catalog.updateCollectionFields(colId, { showOnHome: nextVal });
            setCollections(prev => prev.map(c => c.id === colId ? { ...c, showOnHome: nextVal } : c));
            toast.success(nextVal ? 'Collection set to display on Home Page' : 'Collection removed from Home Page');
            return nextVal;
        } catch (err) {
            console.error("Error toggling showOnHome:", err);
            toast.error("Failed to update Home Page display status");
            throw err;
        }
    };

    const updateCollectionImage = async (colId, imageUrl) => {
        try {
            const cleanUrl = (imageUrl || '').trim();
            await catalog.updateCollectionFields(colId, { image: cleanUrl });
            setCollections(prev => prev.map(c => c.id === colId ? { ...c, image: cleanUrl } : c));
            toast.success(cleanUrl ? 'Collection image updated successfully' : 'Collection image removed');
            return true;
        } catch (err) {
            console.error("Error updating collection image:", err);
            toast.error("Failed to update collection image: " + err.message);
            throw err;
        }
    };

    useEffect(() => {
        fetchCollections();
    }, []);

    return {
        collections,
        loading,
        error,
        fetchCollections,
        addCollection,
        updateCollection,
        deleteCollection,
        assignProductsToCollection,
        toggleShowOnHome,
        updateCollectionImage
    };
};

