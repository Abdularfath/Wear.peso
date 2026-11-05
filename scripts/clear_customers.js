import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import fs from "fs";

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

async function clearCustomers() {
  console.log("Backing up and clearing customers in test database...");
  const snapshot = await getDocs(collection(db, "users"));
  const users = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  fs.writeFileSync("scripts/customers_backup.json", JSON.stringify(users, null, 2));
  console.log(`Backed up ${users.length} users to scripts/customers_backup.json`);

  for (const document of snapshot.docs) {
    await deleteDoc(doc(db, "users", document.id));
    console.log(`Deleted user: ${document.id}`);
  }
  console.log("Completed: Database now has 0 users/customers.");
}

clearCustomers().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
