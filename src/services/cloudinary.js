/**
 * Centralized Cloudinary Upload and Image Service
 * Reads configuration dynamically from store configuration and environment variables.
 */

import { DEFAULT_STORE_CONFIG } from '../config/store.config';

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
 * Automatically applies near-lossless high-fidelity delivery transformation (q_auto:best, dpr_auto)
 * to prevent blurry lossy compression on high-resolution and retina displays.
 * @param {string} url - Image source URL
 * @returns {string} Optimized URL with high-definition rendering parameters
 */
export const getOptimizedImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url || '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    if (url.includes('q_auto:best')) return url;
    if (url.includes('q_auto')) {
      return url.replace('q_auto', 'f_auto,q_auto:best,dpr_auto');
    }
    return url.replace('/upload/', '/upload/f_auto,q_auto:best,dpr_auto/');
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

