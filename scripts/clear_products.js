import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC2elKIL4Iv1puOuNNNrlCnMkpJtepFdPc",
  authDomain: "al-sultan-webstore-57ede.firebaseapp.com",
  projectId: "al-sultan-webstore-57ede",
  storageBucket: "al-sultan-webstore-57ede.firebasestorage.app",
  messagingSenderId: "285257192663",
  appId: "1:285257192663:web:bc57d311c399ec08658c92"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function clearProducts() {
  console.log("Clearing all products in test database...");
  const snapshot = await getDocs(collection(db, "products"));
  for (const document of snapshot.docs) {
    await deleteDoc(doc(db, "products", document.id));
    console.log(`Deleted product: ${document.id}`);
  }
  console.log(`Completed: Database now has 0 products.`);
}

clearProducts().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
