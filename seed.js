import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC2elKIL4Iv1puOuNNNrlCnMkpJtepFdPc",
  authDomain: "al-sultan-webstore-57ede.firebaseapp.com",
  projectId: "al-sultan-webstore-57ede",
  storageBucket: "al-sultan-webstore-57ede.firebasestorage.app",
  messagingSenderId: "285257192663",
  appId: "1:285257192663:web:bc57d311c399ec08658c92"
};

if (!firebaseConfig.projectId.includes("57ede")) {
    console.error("Safety check failed: This script targets development only. Project ID must match the dev project.");
    process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const dummyProducts = [
    {
        id: "prod-honey-1",
        name: "Royal Yemeni Sidr Honey",
        arabicName: "عسل السدر اليمني الملكي",
        description: "Harvested from the remote mountains of Wadi Do'an, this ultra-premium grade Sidr honey features a rich, buttery texture with deep caramel notes.",
        price: 450,
        category: "Honey",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDAZa2CBO-J-BGYe90TimA3y47yMXXiZkWei9TS-yIa9rZCKpGe08Krc2w0EliCxvNxRQdlQ5SsPbyzimVDzGuXLVYAPROhZmhUiqU9N2PwSo2iTV5zkUUPdTMN2W6XAsJOd4sHxyFXsmWaFvG9AmFTtPSiwfFxUgz8TfSgDmn33f61Ba6NGfZoKSXi33bzRrdT8l5EiVX2LHcWXy0SVu0m_fcDOSpPn5ANUzPP-4z2txH7rHe-sHyilw",
        status: "active",
        isVip: true
    },
    {
        id: "prod-honey-2",
        name: "Raw White Mountain Honey",
        arabicName: "عسل الجبل الأبيض الخام",
        description: "A rare, crystalline white honey from the high altitude wildflowers of the Caucasus. Delicate floral aroma with a velvety finish.",
        price: 280,
        category: "Honey",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBheDpRotK77Qi68fz8_2RO6XGMZ9rl1z7GusIvDbY5cFyBdlf7SOzxmjZGKnjrEdbXCTvr1e0t906FKejzmRZndWlAR4Extra2S8eDacSrg0MbtKLLKFgJ4mFNWxmUKDNB5RzbT36f9PeN7d62WTGQHNA8UPFvycpJWVT71ooV3hgTzP5WxQ2i4c6uuksZUR0BdVyAjowhXgQnJY69V2ahzkatNl_QKJIklkX_zBYr-Wql7X_wBEqSSg",
        status: "active",
        isVip: false
    },
    {
        id: "prod-dates-1",
        name: "Imperial Medjool Dates Stuffed with Pecan",
        arabicName: "تمر المجدول بالبيكان",
        description: "Jumbo organic Medjool dates, hand-pitted and generously stuffed with roasted pecans and a dusting of 24k edible gold.",
        price: 195,
        category: "Dates & Sweets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDqp2jiyQtF2-dVAl9ZtWX8lpQLn0At8AkR6CXY6hY2nr5jrUB0tLUXJR3i-WQhhlUfzEUePT2R3Sd_yntro0AIQaHK72cz4LOJ3aMh0B5GidLrYY_UjIgsI_-FRyKSxRVReuJV-HzGAF-TIqBFINhDC25gh7eav4wPgMTZRuQbl0kaitTOOCx7j_jWW9FjwpMEgI8N_PRPJlm57lnQwD0bHGvUjDiYRt3B8qNls5Iw5IdCPa0P5dkaKA",
        status: "active",
        isVip: false
    },
    {
        id: "prod-dates-2",
        name: "Ajwa Al-Madinah VIP Selection",
        arabicName: "عجوة المدينة الفاخرة",
        description: "Authentic Ajwa dates from the blessed city of Al-Madinah, known for their dark color, soft texture and health benefits.",
        price: 150,
        category: "Dates & Sweets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCaD3laezcD6HBK471xcUqHGQwfp78NLfF151W5WBfLlf7J_Sr3sksxbXJ_nDznKgs3bo4_ZqsiwsxumMLSCZFBPcC7FvPWnphXXUgsCLBFjpdlZ0Q3m3dXDEotz3YRybVTyCooeNvhJd1YhTmr5YGOI6P9tAvNZMLPS5oZJGTCxcQvce9e1Bxdq_MYW8Y39mBfr6kx6zbl9u8MxPKgPzK-pvdHw61Jd3SZNy6ez3t7WRgWvh4TY3qipQ",
        status: "active",
        isVip: false
    },
    {
        id: "prod-baklava-1",
        name: "Damascus Hand-Rolled Pistachio Baklava",
        arabicName: "بقلاوة دمشقية بالفستق الحلبي",
        description: "Artisanal crisp filo pastry leaves layered with crushed emerald Turkish pistachios, infused with orange blossom nectar and mountain honey syrup.",
        price: 185,
        category: "Dates & Sweets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAlE8BZrq9tIeMW_63M5Meq2U79Ecb6WKBAGs-vyBQTmqw4TlyzhqOeQylbUTn8lAqj3tOdqZvyekqdwj7P2n8zDCYkz5OcsVhfB2m8_abC6hWhSe40R05ZfqcqR6Bv2TMbdO2h-On35lWWPK36v65UUhi4hEumeDuKzbH09FMoAfljoH8KTxwfEMW6g8z_u2Z_eY15joX0AiRyAgzZyneGEugiQlA1XeOEjc96t2kvKqFZvcgv4F_ykA",
        status: "active",
        isVip: false,
        stock: 45,
        sku: "BAK-PIST-01"
    },
    {
        id: "prod-chocolate-1",
        name: "Grand Cru Honey & Cardamom Chocolates",
        arabicName: "شوكولاتة جراند كرو بالعسل والهيل",
        description: "Single-origin 72% dark chocolate pralines and golden truffles infused with Yemeni Do'ani Sidr honey, roasted cardamom, and Iranian saffron.",
        price: 220,
        category: "Dates & Sweets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBinCqu7LsTdzGunMx0aN-gAVIuRxfqgPjTIeq086RV4cV2CSd_OCqqYSf0odfAm2l8xJXaUFKaBCuwVGhiDdA22TfFxMDssBrZKkyn-ymRVNnaqEzQG6qSCXkbx1B4SBHNtD0AIjg6tsQYOrIEAd-OteQjeIBgcZgK2r1l9wLJPeH8iFcK8CFgKzVdgoKjtv3YGow0qUiER06K399ppFlENNhNw50dgHBGoJdMgjfKv2lSr7D9sp7rQA",
        status: "active",
        isVip: false,
        stock: 60,
        sku: "CHOC-CRU-01"
    },
    {
        id: "prod-coffret-1",
        name: "The Royal Burgundy Leatherette Coffret",
        arabicName: "صندوق الهدايا الجلدي الفاخر",
        description: "A masterful presentation of our finest offerings: Sidr Honey, stuffed dates, and baklava in a custom atelier box.",
        price: 620,
        category: "Gift Coffrets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDBOIypwyyq-CAJ339_MyE9NL1bEw8NFJEXmAdZiLOyiCmLTQg5hbhEw6opf7vrO54wbqoew2FFfjW-hXGyOSQGHZAJbf6gNx0kSyjbhmMiu1T1DTDqlYd0UqyhqOk9yBin6faN6Y3J3MoTUtBo3re198nyMS414FdYiZhbdjBdC-JvinIcjN6KHQKbpy5vW6pRj3Gm9Yo3W8enY0RIXlzKTB-fvp5QvoaqWn3ltWbT0c1FHeH36SbSQg",
        status: "active",
        isVip: true
    },
    {
        id: "prod-coffret-2",
        name: "Emerald VIP Honey Tasting Set",
        arabicName: "مجموعة تذوق العسل",
        description: "Three miniature jars of our most exclusive honeys, paired with a gold-plated tasting spoon.",
        price: 320,
        category: "Gift Coffrets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCNSI8P4l-BGpVYX6ZnDuDBbuP4QnpWVtySedlzEwVns7OYLWHNJTNhaqmRaoKcs45Y00A8_Knf1boA_eMBsOTEziN35Cv9YaOEX-VhQ6EbEvpE0HKDGtLN6OsiRO-2xH112zfSvtJMzgi5NaxnG5NuBDE9S1Z3ngzV-ivkOmxuKTTPDxqUotDUe08_XvU1nQPUrD_4BddTZ3UgcrJckcGoVF-ziiIz9G2J3ySgIwgowlJMbxWC3P01LA",
        status: "active",
        isVip: false
    },
    {
        id: "prod-spices-1",
        name: "Super Negin Saffron Threads",
        arabicName: "زعفران سوبر نقين",
        description: "The highest grade of Persian saffron, hand-harvested to ensure only the fully red stigmas are selected.",
        price: 210,
        category: "Spices",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuC486oDF2f0cnFVF6LRV7SAWOXw2AX0cAzJtul8Q1pgw6W5HzywqHk80sBqBBP_k69iRKhmWA2t8AB1ONz3vBFeZLLbrQ2IZkzbo8rZuxngBu_d4lfoqJw4DB5AVBbEYlgjwKhETHl4ss5dE_6DmvT6tau3zVqtU8mUmXM4iwz8gOmGBjhWlTURoKTDVMxm3wAqpL1tMk9OosOMokJJPfMDe-rMJdfjY7o6j6EdMXgaQiMeW7bL9pOa6Q",
        status: "active",
        isVip: false
    },
    {
        id: "prod-granola-1",
        name: "Artisanal Honey & Pecan Granola",
        arabicName: "جرانولا بالعسل والبيكان",
        description: "Slow-roasted organic oats tossed with Yemeni Sidr honey, chunks of premium dark chocolate, and toasted pecans.",
        price: 85,
        category: "Granola",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCNSI8P4l-BGpVYX6ZnDuDBbuP4QnpWVtySedlzEwVns7OYLWHNJTNhaqmRaoKcs45Y00A8_Knf1boA_eMBsOTEziN35Cv9YaOEX-VhQ6EbEvpE0HKDGtLN6OsiRO-2xH112zfSvtJMzgi5NaxnG5NuBDE9S1Z3ngzV-ivkOmxuKTTPDxqUotDUe08_XvU1nQPUrD_4BddTZ3UgcrJckcGoVF-ziiIz9G2J3ySgIwgowlJMbxWC3P01LA",
        status: "inactive",
        isVip: false
    },
    {
        id: "home-1",
        name: "Royal Do'ani Sidr Honey",
        arabicName: "عسل السدر دوعني الملكي",
        description: "Rich notes of dry butterscotch & herbs",
        price: 420,
        category: "Honey",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAvpEqUrl0sHaa3alVAavez7_loYkF7PE7NRWOkKYFjKocAHGrYytSVRFgF7F23teZymrIn9XO4fB7T3wLjjbJIREh6Tg5InaBIRl1mNVF-aUSmXj0deQ8VMg0n3wtF1PPMYRdlfYQYB_tovjngn0hWf_QOp-YoZK8Bz5IAjCWMvYB29mNMmPdW48M6z6cnzxTAxLYqEyjZT4fAFN-6giV9ZELxl40uh5bNJQd6PHN8IScQBczkjjeNOg",
        status: "active",
        isVip: false
    },
    {
        id: "home-2",
        name: "Emirati Samar Nectar",
        arabicName: "عسل السمر الإماراتي",
        description: "Robust, smoky floral with deep mineral profile",
        price: 280,
        category: "Honey",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDjOmhbrqZ2SumTvgWGmvocc3q9zsBYQ0bpHehobIUWIdcYNW01peftk-vHDoXMr3cmhvo6StS1lJA8uNKcVeOtSs7jgkBHFWYY6Fb_wv1Tb9jVt6LMFY_00dhLhc1qs9eAoOHrVjFE4t0hma1cIu3_oeqBi5mKZGgCKRcqmL2uBmjgYmNY6Fcc1sAM6edGHAgBj6gsH9841tK7yvlUXmlOzi2vkPG8mYgZB00Z1_JpTYQ9RX954knKHA",
        status: "active",
        isVip: false
    },
    {
        id: "home-3",
        name: "White Mountain Honey",
        arabicName: "عسل الجبل الأبيض",
        description: "Silky whipped texture with delicate alpine flora",
        price: 310,
        category: "Honey",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCkvwOpYye1euzKHF1CQmHWOrVVbg6EAmSxj0o8dc994NRyNwE83KUsf0fuivbnSYuhLYPVFPU11bVCZyWF8aVJX68Llq9btYjQwiFrwlf4MZFlEn_gyUY8yLefcc8AS2oNQd9Dd4jiNGQ4bGRbEh9tK-oAqpH3IFaBvw9_NH1-iJKIYKVBlAMqs4bDrvgJfouY4UnerYzoGCIcsSBYudZtCqk7MhqsC5YfNE5zBXu1JKIo-NolN9qEeg",
        status: "active",
        isVip: false
    },
    {
        id: "home-4",
        name: "Honey & Date Hamper",
        arabicName: "سلة العسل والتمر",
        description: "Curated duo with artisanal stuffed dates",
        price: 650,
        category: "Hamper",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCi1uqtzLkhzEXLTYTaBNJFTazDqmSy9gO7K4ahIAHd1bgqqJeMLoLsvoGUJUhhgQkqQKOkFw8GUM98kS9SZ4h20lF2Xg3eTy3TJymrj8aGTp9yCQZO7eQzl5_tqPvkO6auIFwcje7gF86j8P29p0d3RnyQwRRSNwCFOxwPXjgrtZT1fTqzM_eWmx_B9ZNUF8lsM0sqqh6UR0Jftg0BPzKLpSECZYpNVSZyRdRshcgmfVmtfP1QSvOmfw",
        status: "active",
        isVip: true
    },
    {
        id: "home-5",
        name: "Crystal Honeycomb Dish",
        arabicName: "طبق قرص العسل البلوري",
        description: "Intact pristine beeswax with pure virgin nectar",
        price: 240,
        category: "Honeycomb",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBz2GvkmM4kdKO6HRLvDbEr9bN0up91DwYY7iLlS4GQcvObLqXcAmfKBtchR3KxxyZIV2pDdU7p9LzxvQulTSlLGcFumQd-cChf4LHtguyW6W78tZHG30P9SB950NlRWDI3sG8gjGDswHv0VhgUHjSRLog2gfk6WriAdHzVwF1k_Jc-Ow3gSP7xrqiHgYgrH8XgONTdelPijb3V4Gn6BHpro7PryTpKNYJBj_lkGBkqaWhV9_5ObcHKMQ",
        status: "active",
        isVip: false
    },
    {
        id: "home-6",
        name: "Black Seed Nectar",
        arabicName: "رحيق حبة البركة",
        description: "Habbatus Sauda infusion with deep warming spice",
        price: 350,
        category: "Wellness",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_VIBkOADKtuSaog5V1qT39_SSXw06aF3p-qaYMzSacl8FM6784luhcwX3n76z5sEeQtnlRN7WpHtGL3mgLu3kqh9dfeM8IWT8E6VXs1_IdCmLt5sPT1A9GlxKA1IrL4FTxQZt4KtyoiuT45OxZc8DQA1o3xePR1lGZSxiaGsLYh7KLo_4IyO_1QggvFdN2xc3kZuiz9BxVnDocmjJzNBwaGH7VisKMO3GW_Hl5-yTb3VHfE_cI_00g",
        status: "active",
        isVip: false
    },
    {
        id: "tasting-trio-1",
        name: "Sample Tasting Trio",
        arabicName: "مجموعة تذوق العينات الثلاثية",
        description: "Experience our flagship selection with three miniature jars of our most popular honey varietals: Royal Sidr, Emirati Samar, and White Mountain.",
        price: 145,
        category: "Gift Coffrets",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCNSI8P4l-BGpVYX6ZnDuDBbuP4QnpWVtySedlzEwVns7OYLWHNJTNhaqmRaoKcs45Y00A8_Knf1boA_eMBsOTEziN35Cv9YaOEX-VhQ6EbEvpE0HKDGtLN6OsiRO-2xH112zfSvtJMzgi5NaxnG5NuBDE9S1Z3ngzV-ivkOmxuKTTPDxqUotDUe08_XvU1nQPUrD_4BddTZ3UgcrJckcGoVF-ziiIz9G2J3ySgIwgowlJMbxWC3P01LA",
        status: "active",
        isVip: false
    }
];

async function seedData() {
    console.log("Starting seed process...");

    // 1. Create or login users
    const testAccounts = [
        { email: 'devcustomer@example.com', password: 'Password123!', role: 'customer', name: 'Test Customer' },
        { email: 'devadmin@example.com', password: 'Password123!', role: 'admin', name: 'Test Admin' }
    ];

    const userUids = {};

    for (const acc of testAccounts) {
        let user;
        try {
            console.log(`Attempting to create user: ${acc.email}`);
            const cred = await createUserWithEmailAndPassword(auth, acc.email, acc.password);
            user = cred.user;
            console.log(`Created user ${acc.email} with UID: ${user.uid}`);
        } catch (error) {
            if (error.code === 'auth/email-already-in-use') {
                console.log(`User ${acc.email} already exists. Logging in...`);
                const cred = await signInWithEmailAndPassword(auth, acc.email, acc.password);
                user = cred.user;
                console.log(`Logged in as ${acc.email} with UID: ${user.uid}`);
            } else {
                console.error(`Error creating/logging in user ${acc.email}:`, error);
                throw error;
            }
        }
        
        userUids[acc.role] = user.uid;

        // Ensure user document exists in 'users' collection
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: acc.email,
            displayName: acc.name,
            role: acc.role,
            createdAt: new Date().toISOString()
        }, { merge: true });
        console.log(`User document set for ${acc.email}`);
    }

    // 2. Seed Products
    console.log("Seeding products...");
    for (const prod of dummyProducts) {
        const prodData = { ...prod, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        const docId = prod.id;
        delete prodData.id;
        
        await setDoc(doc(db, 'products', docId), prodData, { merge: true });
        console.log(`Upserted product: ${prodData.name}`);
    }

    // 3. Seed Orders
    console.log("Seeding orders for customer...");
    const customerUid = userUids['customer'];
    
    const dummyOrders = [
        {
            id: "order-1",
            userId: customerUid,
            items: [
                { id: "prod-honey-1", name: "Royal Yemeni Sidr Honey", price: 450, quantity: 1 },
                { id: "prod-dates-1", name: "Imperial Medjool Dates Stuffed with Pecan", price: 195, quantity: 2 }
            ],
            total: 840,
            status: "delivered",
            shippingAddress: {
                fullName: "Test Customer",
                addressLine1: "123 Fictional St",
                city: "Dubai",
                country: "UAE"
            },
            createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: "order-2",
            userId: customerUid,
            items: [
                { id: "prod-coffret-1", name: "The Royal Burgundy Leatherette Coffret", price: 620, quantity: 1 }
            ],
            total: 620,
            status: "processing",
            shippingAddress: {
                fullName: "Test Customer",
                addressLine1: "123 Fictional St",
                city: "Dubai",
                country: "UAE"
            },
            createdAt: new Date().toISOString()
        }
    ];

    for (const order of dummyOrders) {
        const orderData = { ...order };
        const docId = order.id;
        delete orderData.id;
        
        await setDoc(doc(db, 'orders', docId), orderData, { merge: true });
        console.log(`Upserted order: ${docId}`);
    }

    console.log("Seed process completed successfully.");
    process.exit(0);
}

seedData().catch(err => {
    console.error("Seed failed:", err);
    process.exit(1);
});
