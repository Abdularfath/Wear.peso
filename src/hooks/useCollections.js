import { useState, useEffect } from 'react';
import { useBackend } from '../core/context/BackendContext';
import toast from 'react-hot-toast';
import { get1916Asset } from '../data/cloudinaryAssets';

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
    'Rolex CPO',
    'Cartier',
    'Wrapped in Gold',
    'Roberto Coin',
    'Chanel',
    'Grand Complications',
    'Tourbillons',
    'Chronographs',
    'Collector Vault',
    'Limited Editions',
    'Watch Accessories'
];

export const defaultCollectionMeta = {
    'Available Now': {
        icon: 'bolt',
        subtitle: 'Curated In-Stock Timepieces Ready for Immediate Express Dispatch',
        image: get1916Asset('TOCC_FESTIVE_banner_5000x2500px_01_5000x2500_1_0fbb7abfd6.jpg'),
        isPermanent: true
    },
    'Rolex CPO': {
        icon: 'verified',
        subtitle: 'Official Rolex Certified Pre-Owned Guarantee with 2-Year International Warranty',
        image: 'https://the1916company.imgix.net/CPOV7/landing/rolex-cpo-datejust-cover-m16220_2403ac_006-portrait.jpg?auto=format,compress&w=1200'
    },
    'Cartier': {
        icon: 'watch',
        subtitle: 'From the Roadster to the Santos, Iconic Cartier Shapes Now Available Online',
        image: get1916Asset('Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png')
    },
    'Wrapped in Gold': {
        icon: 'stars',
        subtitle: 'Pre-Owned 18k Yellow, Rose & Pink Gold Timepieces from Coveted Maisons',
        image: get1916Asset('Featured_Collection_Images_Gold_9131d48492.jpg')
    },
    'Roberto Coin': {
        icon: 'diamond',
        subtitle: 'Italian Haute Joaillerie Craftsmanship with a Signature Secret Ruby',
        image: get1916Asset('Featured_Collection_Images_Roberto_Coin_e7682c9f7f.jpg')
    },
    'Chanel': {
        icon: 'lock',
        subtitle: 'Authenticated Pre-Owned Chanel Handbags in Timeless Silhouettes',
        image: get1916Asset('Featured_Collection_Images_Handbags_84cac033dc.jpg')
    },
    'Grand Complications': {
        icon: 'timelapse',
        subtitle: 'Perpetual Calendars, Minute Repeaters, Split-Seconds Chronographs & Celestial',
        image: 'https://watchbox-blog.imgix.net/wp-content/uploads/2022/05/Calatrava-Blog-Header-Image.jpg?w=1600&auto=format%2Ccompress'
    },
    'Tourbillons': {
        icon: 'timelapse',
        subtitle: 'Exposed Flying & Multi-Axis Escapements from Haute Horlogerie Ateliers',
        image: get1916Asset('hero_B02_B09_Breitling-scaled.jpg')
    },
    'Chronographs': {
        icon: 'timer',
        subtitle: 'Motorsport & Precision Timing Heritage',
        image: get1916Asset('202606_Desktop_Homepage_Hero_RCP_Ov2_b3fe1c84b9.png')
    },
    'Collector Vault': {
        icon: 'lock',
        subtitle: 'Historical References, Numbered Editions & Discontinued Holy Grails',
        image: get1916Asset('Featured_Collection_Images_Gold_9131d48492.jpg')
    },
    'Limited Editions': {
        icon: 'stars',
        subtitle: 'Numbered Rare Pieces & Atelier Commissioned References',
        image: get1916Asset('202506_Walnut_5_3d4ebfef5a.png')
    },
    'Watch Accessories': {
        icon: 'diamond',
        subtitle: 'Automated Multi-Watch Winders, Sovereign Leather Pouches & Straps',
        image: get1916Asset('Category_Tiles_Jewelry_d8297b961c.jpg')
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
                    icon: c.icon || meta.icon || 'watch',
                    subtitle: c.subtitle || meta.subtitle || 'Curated luxury timepiece collection',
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
                        icon: meta.icon || 'watch',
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

