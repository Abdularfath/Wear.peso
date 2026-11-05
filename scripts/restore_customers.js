import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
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

async function restoreCustomers() {
  if (!fs.existsSync("scripts/customers_backup.json")) {
    console.error("Backup file scripts/customers_backup.json does not exist.");
    process.exit(1);
  }
  const raw = fs.readFileSync("scripts/customers_backup.json", "utf-8");
  const users = JSON.parse(raw);
  console.log(`Restoring ${users.length} users to database...`);
  for (const user of users) {
    const { id, ...data } = user;
    await setDoc(doc(db, "users", id), data);
    console.log(`Restored user: ${id} (${data.email})`);
  }
  console.log("Successfully restored all customers.");
}

restoreCustomers().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
