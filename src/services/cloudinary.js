/**
 * Centralized Cloudinary Upload and Image Service
 * Reads configuration dynamically from store configuration and environment variables.
 */

import { DEFAULT_STORE_CONFIG } from '../config/store.config';
import { get1916Asset } from '../data/cloudinaryAssets';

export const getCloudinaryConfig = () => {
  try {
    const saved = localStorage.getItem('master_store_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.cloudinary?.cloudName && parsed?.cloudinary?.uploadPreset) {
        return parsed.cloudinary;
      }
    }
  } catch (e) {
    // fallback
  }

  return {
    cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || DEFAULT_STORE_CONFIG.cloudinary.cloudName,
    uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || DEFAULT_STORE_CONFIG.cloudinary.uploadPreset
  };
};

/**
 * Upload an image file to Cloudinary using unsigned upload preset
 * @param {File} file - Browser File object
 * @param {string} [customPreset] - Optional custom preset override
 * @param {string} [customCloudName] - Optional custom cloud name override
 * @returns {Promise<string>} Secure URL of uploaded image
 */
export const uploadImageToCloudinary = async (file, customPreset = null, customCloudName = null) => {
  if (!file) throw new Error('No image file provided for upload.');

  // Validate type
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file must be an image (PNG, JPG, WEBP, GIF, SVG).');
  }

  // 10MB sanity check
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image exceeds 10 MB limit. Please optimize image before uploading.');
  }

  const { cloudName: defaultCloud, uploadPreset: defaultPreset } = getCloudinaryConfig();
  const cloudName = customCloudName || defaultCloud;
  const uploadPreset = customPreset || defaultPreset;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary Cloud Name or Upload Preset is missing in Store Settings.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    let errorDetail = 'Cloudinary upload failed';
    try {
      const errJson = await response.json();
      errorDetail = errJson.error?.message || errorDetail;
    } catch (_) {}
    throw new Error(`Upload failed (${response.status}): ${errorDetail}`);
  }

  const data = await response.json();
  return getOptimizedImageUrl(data.secure_url);
};

/**
 * Automatically applies near-lossless high-fidelity delivery transformation (q_auto:best, dpr_auto, 2x retina)
 * to prevent blurry lossy compression across Cloudinary, Unsplash, and local placeholder assets.
 * @param {string} url - Image source URL
 * @returns {string} Optimized URL with high-definition rendering parameters
 */
export const getOptimizedImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url || '';

  // 0. Upgrade legacy 416px Cloudinary uploads to master CDN resolutions
  if (url.includes('djsl8lyjx0rfaq0y4c7b')) {
    return get1916Asset('Brand_Feature_Blocks_1546_x_1546_d17a568fb0.png');
  }
  if (url.includes('sw25i7ylzcsasd3zgd2b')) {
    return get1916Asset('Calatrava-Blog-Header-Image.jpg');
  }

  // 1. Intercept local /1916_files/ links and resolve to master 2000px/4K CDN
  if (url.includes('/1916_files/')) {
    const parts = url.split('/1916_files/');
    const fileName = parts[1]?.split('?')[0];
    if (fileName) {
      const master = get1916Asset(fileName);
      if (master && master !== url) return master;
    }
  }

  // 2. Cloudinary URLs: apply q_auto:best and dpr_auto
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    if (url.includes('q_auto:best')) return url;
    if (url.includes('q_auto')) {
      return url.replace('q_auto', 'f_auto,q_auto:best,dpr_auto');
    }
    return url.replace('/upload/', '/upload/f_auto,q_auto:best,dpr_auto/');
  }

  // 3. Unsplash URLs: force high-res Retina 2x & q=90
  if (url.includes('images.unsplash.com')) {
    let clean = url.replace(/w=\d+/, 'w=1200').replace(/q=\d+/, 'q=90');
    if (!clean.includes('dpr=')) clean += '&dpr=2';
    return clean;
  }

  return url;
};

/**
 * Test Cloudinary connectivity with a tiny 1x1 transparent PNG data URI
 */
export const testCloudinaryConnection = async (cloudName, uploadPreset) => {
  const tinyPixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAAElFTkSuQmCC';
  const formData = new FormData();
  formData.append('file', tinyPixel);
  formData.append('upload_preset', uploadPreset);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${res.status}`);
  }

  const result = await res.json();
  return { success: true, url: result.secure_url };
};

