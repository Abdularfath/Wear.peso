import { db } from './client';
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

const slugify = (text) => {
  return (text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
};

export const FirestoreCatalogRepository = {
  // ---------------- PRODUCTS ----------------
  async listProducts(category = null) {
    let q = collection(db, 'products');
    if (category) {
      q = query(q, where('category', '==', category));
    }
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  },

  async getProductById(id) {
    const docSnap = await getDoc(doc(db, 'products', id));
    return docSnap.exists() ? { ...docSnap.data(), id: docSnap.id } : null;
  },

  async checkSkuUnique(rawSku, currentProductId = null) {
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
  },

  async syncProductToCollections(productId, assignedCollections = []) {
    if (!productId) return;
    try {
      const assignedSlugs = new Set(
        (Array.isArray(assignedCollections) ? assignedCollections : [])
          .filter(Boolean)
          .map((c) => slugify(c))
          .filter(Boolean)
      );
      const colSnap = await getDocs(collection(db, 'collections'));
      const now = new Date().toISOString();
      const updates = [];

      colSnap.docs.forEach((colDoc) => {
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
              productIds: data.productIds.filter((pid) => pid !== productId),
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
  },

  async createProduct(newProduct) {
    const docRef = await addDoc(collection(db, 'products'), newProduct);
    return docRef.id;
  },

  async updateProduct(id, updateData) {
    await updateDoc(doc(db, 'products', id), updateData);
  },

  async deleteProduct(id) {
    await deleteDoc(doc(db, 'products', id));
  },

  // ---------------- CATEGORIES ----------------
  async listCategories() {
    const querySnapshot = await getDocs(collection(db, 'categories'));
    return querySnapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  },

  async addCategory(categoryData, defaultCategoriesList = []) {
    const rawSlug = categoryData.slug || categoryData.name || '';
    const cleanSlug = slugify(rawSlug);
    if (!cleanSlug) throw new Error('A valid category slug is required.');

    if (defaultCategoriesList.some((cat) => slugify(cat) === cleanSlug)) {
      const tombstoneSnap = await getDoc(doc(db, 'categories', `deleted_${cleanSlug}`));
      if (tombstoneSnap.exists()) {
        await deleteDoc(doc(db, 'categories', `deleted_${cleanSlug}`));
      }
    }

    const catSnapshot = await getDocs(collection(db, 'categories'));
    const isCatDuplicate = catSnapshot.docs.some((d) => {
      const data = d.data();
      if (data.isDeleted) return false;
      return slugify(data.slug || data.name || '') === cleanSlug;
    });
    if (isCatDuplicate) throw new Error('A category with this slug already exists.');

    const docRef = await addDoc(collection(db, 'categories'), {
      ...categoryData,
      slug: cleanSlug,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async updateCategory(catIdOrName, updatedData) {
    const rawSlug = updatedData.slug || updatedData.name || '';
    const cleanSlug = slugify(rawSlug);
    if (!cleanSlug) throw new Error('A valid category slug is required.');

    let targetDocId = null;
    if (catIdOrName && catIdOrName.length > 5 && !catIdOrName.startsWith('default-') && !catIdOrName.startsWith('product-')) {
      try {
        const docSnap = await getDoc(doc(db, 'categories', catIdOrName));
        if (docSnap.exists()) targetDocId = catIdOrName;
      } catch {
        // ignore
      }
    }

    if (!targetDocId) {
      const searchName = updatedData.oldName || updatedData.name;
      const searchSlug = updatedData.oldSlug || slugify(updatedData.oldName || '');
      const catSnapshot = await getDocs(collection(db, 'categories'));
      const matched = catSnapshot.docs.find((d) => {
        const dData = d.data();
        if (dData.isDeleted) return false;
        return (
          dData.name === searchName ||
          slugify(dData.name) === slugify(searchName) ||
          (searchSlug && dData.slug === searchSlug)
        );
      });
      if (matched) targetDocId = matched.id;
    }

    const payload = {
      name: updatedData.name,
      icon: updatedData.icon || 'category',
      subtitle: updatedData.subtitle || '',
      slug: cleanSlug,
      updatedAt: new Date().toISOString()
    };

    if (targetDocId) {
      await updateDoc(doc(db, 'categories', targetDocId), payload);
    } else {
      await addDoc(collection(db, 'categories'), { ...payload, createdAt: new Date().toISOString() });
    }

    if (updatedData.oldName && updatedData.oldName !== updatedData.name) {
      try {
        const prodQ = query(collection(db, 'products'), where('category', '==', updatedData.oldName));
        const prodSnap = await getDocs(prodQ);
        await Promise.all(
          prodSnap.docs.map((pDoc) => updateDoc(doc(db, 'products', pDoc.id), { category: updatedData.name }))
        );
      } catch (pErr) {
        console.warn('Could not sync products with new category name:', pErr);
      }
    }
    return true;
  },

  async deleteCategory(catIdOrName, catName, defaultCategoriesList = []) {
    const nameToMatch = catName || catIdOrName;
    let targetDocId = null;

    if (catIdOrName && catIdOrName.length > 5 && !catIdOrName.startsWith('default-') && !catIdOrName.startsWith('product-')) {
      try {
        const docSnap = await getDoc(doc(db, 'categories', catIdOrName));
        if (docSnap.exists()) targetDocId = catIdOrName;
      } catch {
        // ignore
      }
    }

    if (!targetDocId && nameToMatch) {
      const catSnapshot = await getDocs(collection(db, 'categories'));
      const matched = catSnapshot.docs.find((d) => {
        const dData = d.data();
        return dData.name === nameToMatch || slugify(dData.name) === slugify(nameToMatch);
      });
      if (matched) targetDocId = matched.id;
    }

    if (targetDocId) {
      await deleteDoc(doc(db, 'categories', targetDocId));
    }

    if (defaultCategoriesList.some((c) => c.toLowerCase() === nameToMatch.toLowerCase())) {
      await setDoc(doc(db, 'categories', `deleted_${slugify(nameToMatch)}`), {
        isDeleted: true,
        name: nameToMatch,
        deletedAt: new Date().toISOString()
      });
    }
    return true;
  },

  // ---------------- COLLECTIONS ----------------
  async listCollections() {
    const querySnapshot = await getDocs(collection(db, 'collections'));
    return querySnapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  },

  async addCollection(collectionData, defaultCollectionsList = []) {
    const rawSlug = collectionData.slug || collectionData.name || '';
    const cleanSlug = slugify(rawSlug);
    if (!cleanSlug) throw new Error('A valid collection slug is required.');

    if (defaultCollectionsList.some((col) => slugify(col) === cleanSlug)) {
      const tombstoneSnap = await getDoc(doc(db, 'collections', `deleted_${cleanSlug}`));
      if (tombstoneSnap.exists()) {
        await deleteDoc(doc(db, 'collections', `deleted_${cleanSlug}`));
      }
    }

    const colSnapshot = await getDocs(collection(db, 'collections'));
    const isColDuplicate = colSnapshot.docs.some((d) => {
      const data = d.data();
      if (data.isDeleted) return false;
      return slugify(data.slug || data.name || '') === cleanSlug;
    });
    if (isColDuplicate) throw new Error('A collection with this slug already exists.');

    const docRef = await addDoc(collection(db, 'collections'), {
      ...collectionData,
      slug: cleanSlug,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  },

  async updateCollection(colIdOrName, updatedData) {
    const rawSlug = updatedData.slug || updatedData.name || '';
    const cleanSlug = slugify(rawSlug);
    if (!cleanSlug) throw new Error('A valid collection slug is required.');

    let targetDocId = null;
    if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
      try {
        const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
        if (docSnap.exists()) targetDocId = colIdOrName;
      } catch {
        // ignore
      }
    }

    if (!targetDocId) {
      const searchName = updatedData.oldName || updatedData.name;
      const searchSlug = updatedData.oldSlug || slugify(updatedData.oldName || '');
      const colSnapshot = await getDocs(collection(db, 'collections'));
      const matched = colSnapshot.docs.find((d) => {
        const dData = d.data();
        if (dData.isDeleted) return false;
        return (
          dData.name === searchName ||
          slugify(dData.name) === slugify(searchName) ||
          (searchSlug && dData.slug === searchSlug)
        );
      });
      if (matched) targetDocId = matched.id;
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
      await addDoc(collection(db, 'collections'), { ...payload, createdAt: new Date().toISOString() });
    }

    if (updatedData.oldName && updatedData.oldName !== updatedData.name) {
      try {
        const prodQ = query(collection(db, 'products'), where('collection', '==', updatedData.oldName));
        const prodSnap = await getDocs(prodQ);
        await Promise.all(
          prodSnap.docs.map((pDoc) => updateDoc(doc(db, 'products', pDoc.id), { collection: updatedData.name }))
        );
      } catch (pErr) {
        console.warn('Could not sync products with new collection name:', pErr);
      }
    }
    return true;
  },

  async deleteCollection(colIdOrName, colName, defaultCollectionsList = []) {
    const nameToMatch = colName || colIdOrName;
    let targetDocId = null;

    if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
      try {
        const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
        if (docSnap.exists()) targetDocId = colIdOrName;
      } catch {
        // ignore
      }
    }

    if (!targetDocId && nameToMatch) {
      const colSnapshot = await getDocs(collection(db, 'collections'));
      const matched = colSnapshot.docs.find((d) => {
        const dData = d.data();
        return dData.name === nameToMatch || slugify(dData.name) === slugify(nameToMatch);
      });
      if (matched) targetDocId = matched.id;
    }

    if (targetDocId) {
      await deleteDoc(doc(db, 'collections', targetDocId));
    }

    if (defaultCollectionsList.some((c) => c.toLowerCase() === nameToMatch.toLowerCase())) {
      await setDoc(doc(db, 'collections', `deleted_${slugify(nameToMatch)}`), {
        isDeleted: true,
        name: nameToMatch,
        deletedAt: new Date().toISOString()
      });
    }
    return true;
  },

  async assignProductsToCollection(colIdOrName, colName, targetProductIds, allProducts = []) {
    const nameToMatch = colName || colIdOrName;
    const targetIdSet = new Set(targetProductIds || []);
    const cleanSlug = slugify(nameToMatch);

    let targetColDocId = null;
    if (colIdOrName && colIdOrName.length > 5 && !colIdOrName.startsWith('default-') && !colIdOrName.startsWith('product-')) {
      try {
        const docSnap = await getDoc(doc(db, 'collections', colIdOrName));
        if (docSnap.exists()) targetColDocId = colIdOrName;
      } catch {
        // ignore
      }
    }

    if (!targetColDocId) {
      const colSnapshot = await getDocs(collection(db, 'collections'));
      const matched = colSnapshot.docs.find((d) => {
        const dData = d.data();
        return !dData.isDeleted && (dData.name === nameToMatch || slugify(dData.name) === cleanSlug);
      });
      if (matched) targetColDocId = matched.id;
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
      await setDoc(doc(db, 'collections', cleanSlug), { ...colPayload, createdAt: new Date().toISOString() }, { merge: true });
    }

    const productUpdates = [];
    allProducts.forEach((prod) => {
      const currentCollections = Array.isArray(prod.collections)
        ? [...prod.collections]
        : (prod.collection ? [prod.collection] : []);

      const isCurrentlyInCol =
        currentCollections.some((c) => c && c.toLowerCase() === nameToMatch.toLowerCase()) ||
        (prod.collection && prod.collection.toLowerCase() === nameToMatch.toLowerCase()) ||
        (prod.category && prod.category.toLowerCase() === nameToMatch.toLowerCase());

      const shouldBeInCol = targetIdSet.has(prod.id);

      if (shouldBeInCol && !isCurrentlyInCol) {
        const updatedCols = Array.from(new Set([...currentCollections, nameToMatch]));
        productUpdates.push(
          setDoc(
            doc(db, 'products', prod.id),
            {
              ...prod,
              collection: prod.collection || nameToMatch,
              collections: updatedCols,
              updatedAt: new Date().toISOString()
            },
            { merge: true }
          )
        );
      } else if (!shouldBeInCol && isCurrentlyInCol) {
        const updatedCols = currentCollections.filter((c) => c && c.toLowerCase() !== nameToMatch.toLowerCase());
        const isCatMatch = prod.category && prod.category.toLowerCase() === nameToMatch.toLowerCase();
        const newPrimary =
          prod.collection && prod.collection.toLowerCase() === nameToMatch.toLowerCase()
            ? (updatedCols[0] || '')
            : (prod.collection || '');
        const updatePayload = {
          ...prod,
          collection: newPrimary,
          collections: updatedCols,
          updatedAt: new Date().toISOString()
        };
        if (isCatMatch) {
          updatePayload.category = updatedCols[0] || "Men's Watches";
        }
        productUpdates.push(setDoc(doc(db, 'products', prod.id), updatePayload, { merge: true }));
      }
    });

    if (productUpdates.length > 0) {
      await Promise.all(productUpdates);
    }
    return { success: true, count: targetIdSet.size };
  },

  async updateCollectionFields(colId, fields) {
    await updateDoc(doc(db, 'collections', colId), {
      ...fields,
      updatedAt: new Date().toISOString()
    });
  },

  // ---------------- REVIEWS ----------------
  async listProductReviews(productId) {
    const q = query(collection(db, 'reviews'), where('productId', '==', String(productId)));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      verified: d.data().verified ?? true
    }));
  },

  async listAllReviews() {
    const snapshot = await getDocs(collection(db, 'reviews'));
    return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  },

  async addReview(reviewData) {
    const docRef = await addDoc(collection(db, 'reviews'), reviewData);
    return { id: docRef.id, ...reviewData };
  },

  async updateReviewStatus(reviewId, status) {
    await updateDoc(doc(db, 'reviews', reviewId), { status });
  },

  async deleteReview(reviewId) {
    await deleteDoc(doc(db, 'reviews', reviewId));
  }
};
