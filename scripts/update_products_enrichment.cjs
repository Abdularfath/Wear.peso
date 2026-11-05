const fs = require('fs');
const envContent = fs.readFileSync('.env.local', 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.trim().split('=');
  if (parts[0] && parts.length > 1) {
    env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const { initializeApp } = require('firebase/app');
const { getFirestore, doc, updateDoc, getDocs, collection } = require('firebase/firestore');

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

// Curated high quality secondary angles
const defaultHoneyAngles = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g"
];

const defaultDatesAngles = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDqp2jiyQtF2-dVAl9ZtWX8lpQLn0At8AkR6CXY6hY2nr5jrUB0tLUXJR3i-WQhhlUfzEUePT2R3Sd_yntro0AIQaHK72cz4LOJ3aMh0B5GidLrYY_UjIgsI_-FRyKSxRVReuJV-HzGAF-TIqBFINhDC25gh7eav4wPgMTZRuQbl0kaitTOOCx7j_jWW9FjwpMEgI8N_PRPJlm57lnQwD0bHGvUjDiYRt3B8qNls5Iw5IdCPa0P5dkaKA",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAlE8BZrq9tIeMW_63M5Meq2U79Ecb6WKBAGs-vyBQTmqw4TlyzhqOeQylbUTn8lAqj3tOdqZvyekqdwj7P2n8zDCYkz5OcsVhfB2m8_abC6hWhSe40R05ZfqcqR6Bv2TMbdO2h-On35lWWPK36v65UUhi4hEumeDuKzbH09FMoAfljoH8KTxwfEMW6g8z_u2Z_eY15joX0AiRyAgzZyneGEugiQlA1XeOEjc96t2kvKqFZvcgv4F_ykA"
];

const defaultCoffretAngles = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCIJ-xkHU13iTXAL7EmS_a58SsLjws2xFav1QXQaS2YWu_STlAzuGmytrKOTuTZPXMLwdIGC-RyGgoOo_y8QM5Ge00owAF_JRCU89fXwem0ROyIg7pBXvATvWBogj8syPYY9x1JOW0f41kNB1fiiIHu2vgqVbpu9crhvDtNun4StFpZFaN_cmXzS_4CkSV-A7tu72GPJrYO0uNjTc21qZ4bc-fyIhCyF9f72EeJ93SDqNb1sTYe3573Ug",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw"
];

const defaultSweetsAngles = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBinCqu7LsTdzGunMx0aN-gAVIuRxfqgPjTIeq086RV4cV2CSd_OCqqYSf0odfAm2l8xJXaUFKaBCuwVGhiDdA22TfFxMDssBrZKkyn-ymRVNnaqEzQG6qSCXkbx1B4SBHNtD0AIjg6tsQYOrIEAd-OteQjeIBgcZgK2r1l9wLJPeH8iFcK8CFgKzVdgoKjtv3YGow0qUiER06K399ppFlENNhNw50dgHBGoJdMgjfKv2lSr7D9sp7rQA",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg"
];

const defaultGranolaAngles = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA"
];

async function run() {
  const snapshot = await getDocs(collection(db, 'products'));
  console.log(`Processing ${snapshot.size} products...`);

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
    const id = docSnap.id;
    const cat = (data.category || '').toLowerCase();
    const name = (data.name || '').toLowerCase();

    let updates = {};

    // 1. Assign galleryImages if missing or empty
    if (!data.galleryImages || !Array.isArray(data.galleryImages) || data.galleryImages.length === 0) {
      if (cat.includes('dates')) {
        updates.galleryImages = defaultDatesAngles;
      } else if (cat.includes('coffret') || cat.includes('gift') || name.includes('hamper') || name.includes('coffret')) {
        updates.galleryImages = defaultCoffretAngles;
      } else if (cat.includes('sweets') || cat.includes('baklava') || cat.includes('chocolate') || name.includes('sweet') || name.includes('baklava') || name.includes('chocolate')) {
        updates.galleryImages = defaultSweetsAngles;
      } else if (cat.includes('granola') || name.includes('granola')) {
        updates.galleryImages = defaultGranolaAngles;
      } else {
        updates.galleryImages = defaultHoneyAngles;
      }
    }

    // 2. Assign badge if missing or none
    if (!data.badge || data.badge === 'none' || data.badge === 'undefined') {
      if (id.includes('1') || name.includes('royal') || name.includes('vintage') || name.includes('sovereign')) {
        updates.badge = 'bestseller';
      } else if (id.includes('2') || name.includes('samar') || name.includes('ajwa') || name.includes('baklava')) {
        updates.badge = 'hot';
      } else if (id.includes('3') || name.includes('white') || name.includes('granola') || name.includes('chocolate')) {
        updates.badge = 'new';
      } else if (id.includes('5') || name.includes('anbara') || name.includes('dish')) {
        updates.badge = 'sale';
      } else {
        updates.badge = 'bestseller';
      }
    }

    // 3. Assign arabicName if missing
    if (!data.arabicName) {
      if (name.includes('emerald') && name.includes('sweet')) {
        updates.arabicName = 'طقم تذوق حلويات الزمرد الفاخر';
      } else if (name.includes('emerald') && name.includes('vip')) {
        updates.arabicName = 'طقم تذوق عسل الزمرد الملكي';
      } else if (name.includes('honey')) {
        updates.arabicName = 'عسل ملكي فاخر من السلطان';
      } else {
        updates.arabicName = data.name;
      }
    }

    // 4. Assign arabicDescription if missing
    if (!data.arabicDescription) {
      if (cat.includes('dates')) {
        updates.arabicDescription = 'تمور فاخرة منتقاة يدوياً من واحات الجزيرة العربية، محشوة بالمكسرات المحمصة وقشور البرتقال ومغلفة بعناية ملكية تليق بأرقى موائد الضيافة.';
      } else if (cat.includes('coffret') || cat.includes('gift') || name.includes('hamper') || name.includes('coffret')) {
        updates.arabicDescription = 'صندوق هدايا فاخر مكسو بالمخمل والجلد الملكي، يضم نخبة محاصيلنا من العسل والتمور الفاخرة مع بطاقة إهداء مذهبة بخط ديواني متقن.';
      } else if (cat.includes('sweets') || cat.includes('baklava') || cat.includes('chocolate')) {
        updates.arabicDescription = 'حلويات حرفية محضرة طازجة بالسمن البلدي والفستق الحلبي الفاخر والشوكولاتة النقية، معطرة بماء الورد والهيل الطبيعي.';
      } else {
        updates.arabicDescription = 'مستخرج بعناية ملكية فائقة ومفحوص مخبرياً بنقاوة 100%. معبأ في أوعية زجاجية فاخرة محكمة الإغلاق لحفظ النكهة والخواص العلاجية الطبيعية.';
      }
    }

    // 5. Assign arabicIngredients if missing
    if (!data.arabicIngredients) {
      updates.arabicIngredients = 'مكونات طبيعية نقية 100% بدون أي إضافات صناعية أو مواد حافظة.';
    }

    if (Object.keys(updates).length > 0) {
      console.log(`Updating ${id} (${data.name}) with:`, Object.keys(updates).join(', '));
      await updateDoc(doc(db, 'products', id), updates);
    }
  }

  console.log('Finished updating Firestore products successfully!');
  process.exit(0);
}

run().catch(err => {
  console.error('Migration error:', err);
  process.exit(1);
});
