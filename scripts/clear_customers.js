import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import fs from "fs";
import { firebaseConfig } from "./firebase_config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function clearCustomers() {
  console.log("Backing up and clearing customers in database...");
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
