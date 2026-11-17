import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { firebaseConfig } from "./firebase_config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function clearProducts() {
  console.log("Clearing all products in database...");
  const snapshot = await getDocs(collection(db, "products"));
  for (const document of snapshot.docs) {
    await deleteDoc(doc(db, "products", document.id));
    console.log(`Deleted product: ${document.id}`);
  }
  console.log(`Completed: Database now has 0 products.`);
}

clearProducts().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
