const fs = require('fs');
let content = fs.readFileSync('src/pages/customer/ProfileEdit.jsx', 'utf8');

const targetStr = `        const fileRef = ref(storage, \`avatars/\${currentUser.uid}/\${file.name}\`);
        await uploadBytes(fileRef, file);
        const url = await getDownloadURL(fileRef);
        await updateProfileData({ photoURL: url });
        setPhotoURL(url);`;

const targetRegex = /const fileRef = ref\(storage, [\s\S]*?setPhotoURL\(url\);/m;

const replacement = `const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'alsultan_preset');

        const response = await fetch('https://api.cloudinary.com/v1_1/dwbrabkha/image/upload', {
            method: 'POST',
            body: formData,
        });
        
        if (!response.ok) {
            throw new Error('Failed to upload image to Cloudinary');
        }
        
        const data = await response.json();
        const url = data.secure_url;
        await updateProfileData({ photoURL: url });
        setPhotoURL(url);`;

content = content.replace(targetRegex, replacement);

fs.writeFileSync('src/pages/customer/ProfileEdit.jsx', content);
