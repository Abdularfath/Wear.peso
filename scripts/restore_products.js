import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { firebaseConfig } from "./firebase_config.js";
import { DEFAULT_PRODUCTS } from "../src/data/storeProducts.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function restoreProducts() {
  console.log(`Restoring ${DEFAULT_PRODUCTS.length} authentic horological timepieces to Firestore...`);
  for (const product of DEFAULT_PRODUCTS) {
    const { id, ...data } = product;
    await setDoc(doc(db, "products", id), {
      id,
      ...data,
      updatedAt: new Date().toISOString()
    });
    console.log(`Restored product: ${id} (${product.brand} - ${product.name})`);
  }
  console.log("Successfully restored all timepieces to database.");
}

restoreProducts().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
