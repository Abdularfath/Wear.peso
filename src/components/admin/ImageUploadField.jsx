import React, { useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { uploadImageToCloudinary } from '../../services/cloudinary';

const ImageUploadField = ({
  label,
  value,
  onChange,
  helperText = 'Upload from computer (PNG, JPG, WEBP, GIF, SVG • Max 10 MB)',
  previewClass = 'h-24 w-24 object-cover'
}) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      onChange(url);
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs uppercase tracking-wider text-[#555555]">
          {label}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-4">
        {value && (
          <div className="relative border border-[#E5E5E5] bg-[#F9F9F9] p-1">
            <img src={value} alt={label || 'Uploaded preview'} className={previewClass} />
            <button
              type="button"
              onClick={() => onChange('')}
              title="Remove image"
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-black text-white text-[11px] flex items-center justify-center cursor-pointer"
            >
              ×
            </button>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#111111] bg-white text-[#111111] text-xs font-medium uppercase tracking-[0.1em] hover:bg-black hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">upload</span>
            <span>{uploading ? 'Uploading...' : value ? 'Replace Image' : 'Upload from System'}</span>
          </button>
          <span className="text-[11px] text-[#757575]">{helperText}</span>
        </div>
      </div>
    </div>
  );
};

export default ImageUploadField;
