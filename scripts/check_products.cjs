const fs = require('fs');
const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.trim().split('=');
  if (parts[0] && parts.length > 1) {
    const k = parts[0].trim();
    const v = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
    env[k] = v;
  }
});

const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

getDocs(collection(db, 'products')).then(snap => {
  console.log('Total products in firestore:', snap.size);
  snap.docs.forEach(d => {
    const data = d.data();
    console.log(JSON.stringify({
      id: d.id,
      name: data.name,
      arabicName: data.arabicName,
      badge: data.badge,
      imageUrl: data.imageUrl,
      galleryImages: data.galleryImages
    }, null, 2));
  });
  process.exit(0);
}).catch(e => {
  console.error('Error:', e);
  process.exit(1);
});
