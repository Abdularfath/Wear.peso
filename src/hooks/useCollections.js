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
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCollections = async () => {
        setLoading(true);
        try {
            const q = collection(db, 'collections');
            const querySnapshot = await getDocs(q);
            const cols = querySnapshot.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));

            // Filter deleted tombstone collections
            const activeDocs = cols.filter(d => !d.isDeleted);

            // Normalize and enrich collections with slug, icon, image, subtitle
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
                // Graceful fallback to default luxury list if Firestore has no collection documents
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
            const rawSlug = collectionData.slug || collectionData.name || '';
            const cleanSlug = slugify(rawSlug);

            if (!cleanSlug) {
                throw new Error('A valid collection slug is required.');
            }

            // 1. Check default collections list
            const isDefaultDuplicate = defaultCollectionsList.some(col => slugify(col) === cleanSlug);
            if (isDefaultDuplicate) {
                const tombstoneSnap = await getDoc(doc(db, 'collections', `deleted_${cleanSlug}`));
                if (tombstoneSnap.exists()) {
                    await deleteDoc(doc(db, 'collections', `deleted_${cleanSlug}`));
                }
            }

            // 2. Check existing collections in Firestore
            const colSnapshot = await getDocs(collection(db, 'collections'));
            const isColDuplicate = colSnapshot.docs.some(d => {
                const data = d.data();
                if (data.isDeleted) return false;
                const s = slugify(data.slug || data.name || '');
                return s === cleanSlug;
            });
            if (isColDuplicate) {
                throw new Error('A collection with this slug already exists.');
            }

            const docRef = await addDoc(collection(db, 'collections'), {
                ...collectionData,
                slug: cleanSlug,
                createdAt: new Date().toISOString()
            });
            await fetchCollections();
            return docRef.id;
        } catch (err) {
            console.error("Error adding collection: ", err);
            throw err;
        }
    };

    const updateCollection = async (colIdOrName, updatedData) => {
        try {
            const rawSlug = updatedData.slug || updatedData.name || '';
            const cleanSlug = slugify(rawSlug);

            if (!cleanSlug) {
                throw new Error('A valid collection slug is required.');
            }

            let targetDocId = null;

            if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
                try {
                    const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
                    if (docSnap.exists()) {
                        targetDocId = colIdOrName;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!targetDocId) {
                const searchName = updatedData.oldName || updatedData.name;
                const searchSlug = updatedData.oldSlug || slugify(updatedData.oldName || '');
                const colSnapshot = await getDocs(collection(db, 'collections'));
                const matched = colSnapshot.docs.find(d => {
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
                icon: updatedData.icon || 'watch',
                subtitle: updatedData.subtitle || '',
                image: updatedData.image || '',
                slug: cleanSlug,
                showOnHome: Boolean(updatedData.showOnHome),
                updatedAt: new Date().toISOString()
            };
            if (typeof updatedData.homeOrder === 'number') {
                payload.homeOrder = updatedData.homeOrder;
            }

            if (targetDocId) {
                await updateDoc(doc(db, 'collections', targetDocId), payload);
            } else {
                await addDoc(collection(db, 'collections'), {
                    ...payload,
                    createdAt: new Date().toISOString()
                });
            }

            // Sync products if collection was renamed
            if (updatedData.oldName && updatedData.oldName !== updatedData.name) {
                try {
                    const prodQ = query(collection(db, 'products'), where('collection', '==', updatedData.oldName));
                    const prodSnap = await getDocs(prodQ);
                    const syncPromises = prodSnap.docs.map(pDoc => 
                        updateDoc(doc(db, 'products', pDoc.id), { collection: updatedData.name })
                    );
                    await Promise.all(syncPromises);
                } catch (pErr) {
                    console.warn('Could not sync products with new collection name:', pErr);
                }
            }

            await fetchCollections();
            return true;
        } catch (err) {
            console.error("Error updating collection: ", err);
            throw err;
        }
    };

    const deleteCollection = async (colIdOrName, colName) => {
        try {
            const nameToMatch = colName || colIdOrName;
            
            if (isPermanentCollection(colIdOrName) || isPermanentCollection(colName)) {
                const permErr = new Error('The "Available Now" collection is permanent and protected. It cannot be deleted.');
                toast.error(permErr.message);
                throw permErr;
            }

            let targetDocId = null;

            if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
                try {
                    const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
                    if (docSnap.exists()) {
                        targetDocId = colIdOrName;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!targetDocId && nameToMatch) {
                const colSnapshot = await getDocs(collection(db, 'collections'));
                const matched = colSnapshot.docs.find(d => {
                    const dData = d.data();
                    return dData.name === nameToMatch || slugify(dData.name) === slugify(nameToMatch);
                });
                if (matched) {
                    targetDocId = matched.id;
                }
            }

            if (targetDocId) {
                await deleteDoc(doc(db, 'collections', targetDocId));
            }

            if (defaultCollectionsList.some(c => c.toLowerCase() === nameToMatch.toLowerCase())) {
                const tombstoneRef = doc(db, 'collections', `deleted_${slugify(nameToMatch)}`);
                await setDoc(tombstoneRef, {
                    isDeleted: true,
                    name: nameToMatch,
                    deletedAt: new Date().toISOString()
                });
            }

            await fetchCollections();
            return true;
        } catch (err) {
            console.error("Error deleting collection: ", err);
            throw err;
        }
    };

    const assignProductsToCollection = async (colIdOrName, colName, targetProductIds, allProducts = []) => {
        try {
            const nameToMatch = colName || colIdOrName;
            const targetIdSet = new Set(targetProductIds || []);
            const cleanSlug = slugify(nameToMatch);

            // 1. Resolve or create collection doc in Firestore
            let targetColDocId = null;

            if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
                try {
                    const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
                    if (docSnap.exists()) {
                        targetColDocId = colIdOrName;
                    }
                } catch (e) {
                    // ignore
                }
            }

            if (!targetColDocId) {
                const colSnapshot = await getDocs(collection(db, 'collections'));
                const matched = colSnapshot.docs.find(d => {
                    const dData = d.data();
                    return !dData.isDeleted && (dData.name === nameToMatch || slugify(dData.name) === cleanSlug);
                });
                if (matched) {
                    targetColDocId = matched.id;
                }
            }

            const colPayload = {
                name: nameToMatch,
                slug: cleanSlug,
                productIds: Array.from(targetIdSet),
                updatedAt: new Date().toISOString()
            };

            if (targetColDocId) {
                await setDoc(doc(db, 'collections', targetColDocId), colPayload, { merge: true });
            } else {
                await setDoc(doc(db, 'collections', cleanSlug), {
                    ...colPayload,
                    createdAt: new Date().toISOString()
                }, { merge: true });
            }

            // 2. Synchronize affected product documents
            const productUpdates = [];

            allProducts.forEach(prod => {
                const currentCollections = Array.isArray(prod.collections)
                    ? [...prod.collections]
                    : (prod.collection ? [prod.collection] : []);

                const isCurrentlyInCol = currentCollections.some(c => c && c.toLowerCase() === nameToMatch.toLowerCase()) ||
                    (prod.collection && prod.collection.toLowerCase() === nameToMatch.toLowerCase()) ||
                    (prod.category && prod.category.toLowerCase() === nameToMatch.toLowerCase());

                const shouldBeInCol = targetIdSet.has(prod.id);

                if (shouldBeInCol && !isCurrentlyInCol) {
                    // Add collection tag
                    const updatedCols = Array.from(new Set([...currentCollections, nameToMatch]));
                    const docRef = doc(db, 'products', prod.id);
                    productUpdates.push(
                        setDoc(docRef, {
                            ...prod,
                            collection: prod.collection || nameToMatch,
                            collections: updatedCols,
                            updatedAt: new Date().toISOString()
                        }, { merge: true })
                    );
                } else if (!shouldBeInCol && isCurrentlyInCol) {
                    // Remove collection tag cleanly
                    const updatedCols = currentCollections.filter(c => c && c.toLowerCase() !== nameToMatch.toLowerCase());
                    const isCatMatch = prod.category && prod.category.toLowerCase() === nameToMatch.toLowerCase();
                    const newPrimary = (prod.collection && prod.collection.toLowerCase() === nameToMatch.toLowerCase())
                        ? (updatedCols[0] || '')
                        : (prod.collection || '');
                    const docRef = doc(db, 'products', prod.id);
                    const updatePayload = {
                        ...prod,
                        collection: newPrimary,
                        collections: updatedCols,
                        updatedAt: new Date().toISOString()
                    };
                    if (isCatMatch) {
                        updatePayload.category = updatedCols[0] || "Men's Watches";
                    }
                    productUpdates.push(
                        setDoc(docRef, updatePayload, { merge: true })
                    );
                }
            });

            if (productUpdates.length > 0) {
                await Promise.all(productUpdates);
            }

            await fetchCollections();
            return { success: true, count: targetIdSet.size };
        } catch (err) {
            console.error("Error assigning products to collection: ", err);
            toast.error(`Failed to assign products: ${err.message}`);
            throw err;
        }
    };

    const toggleShowOnHome = async (colId, currentVal) => {
        try {
            const nextVal = !currentVal;
            const docRef = doc(db, 'collections', colId);
            await updateDoc(docRef, {
                showOnHome: nextVal,
                updatedAt: new Date().toISOString()
            });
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
            const docRef = doc(db, 'collections', colId);
            await updateDoc(docRef, {
                image: cleanUrl,
                updatedAt: new Date().toISOString()
            });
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

