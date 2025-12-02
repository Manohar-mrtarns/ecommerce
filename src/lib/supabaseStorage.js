import { supabase } from './supabaseClient';

/**
 * Upload a single image to Supabase Storage
 * @param {File} file - The image file to upload
 * @param {string} bucket - Bucket name (products, banners, sliders, avatars)
 * @returns {Promise<string|null>} - Public URL of uploaded image or null if error
 */
export const uploadImage = async (file, bucket) => {
  if (!file) return null;

  try {
    // Validate file is an image
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('File size must be less than 5MB');
    }

    const fileExt = file.name.split('.').pop().toLowerCase();
    const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error, data } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (error) {
      console.error('Upload error:', error);
      throw error;
    }

    const { data: publicUrl } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return publicUrl.publicUrl;
  } catch (error) {
    console.error('Upload failed:', error.message);
    return null;
  }
};

/**
 * Upload multiple images to Supabase Storage
 * @param {File[]} files - Array of image files
 * @param {string} bucket - Bucket name
 * @returns {Promise<string[]>} - Array of public URLs
 */
export const uploadMultipleImages = async (files, bucket) => {
  if (!files || files.length === 0) return [];

  try {
    const uploadPromises = files.map(file => uploadImage(file, bucket));
    const urls = await Promise.all(uploadPromises);
    return urls.filter(url => url !== null);
  } catch (error) {
    console.error('Multiple upload failed:', error.message);
    return [];
  }
};

/**
 * Delete a single image from Supabase Storage
 * @param {string} imageUrl - Public URL of the image
 * @param {string} bucket - Bucket name
 * @returns {Promise<boolean>} - True if deleted, false if error
 */
export const deleteImage = async (imageUrl, bucket) => {
  if (!imageUrl) return true;

  try {
    // Extract file name from URL
    const urlParts = imageUrl.split('/');
    const fileName = urlParts[urlParts.length - 1];

    const { error } = await supabase.storage
      .from(bucket)
      .remove([fileName]);

    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Delete failed:', error.message);
    return false;
  }
};

/**
 * Delete multiple images from Supabase Storage
 * @param {string[]} imageUrls - Array of public URLs
 * @param {string} bucket - Bucket name
 * @returns {Promise<boolean>} - True if all deleted, false if any error
 */
export const deleteMultipleImages = async (imageUrls, bucket) => {
  if (!imageUrls || imageUrls.length === 0) return true;

  try {
    const deletePromises = imageUrls.map(url => deleteImage(url, bucket));
    const results = await Promise.all(deletePromises);
    return results.every(result => result === true);
  } catch (error) {
    console.error('Multiple delete failed:', error.message);
    return false;
  }
};

/**
 * Get public URL for an image
 * @param {string} fileName - File name in storage
 * @param {string} bucket - Bucket name
 * @returns {string} - Public URL
 */
export const getPublicUrl = (fileName, bucket) => {
  if (!fileName) return null;

  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);

  return data?.publicUrl || null;
};

/**
 * List all images in a bucket
 * @param {string} bucket - Bucket name
 * @param {string} path - Optional path prefix
 * @returns {Promise<Array>} - Array of file objects
 */
export const listImages = async (bucket, path = '') => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(path);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('List error:', error.message);
    return [];
  }
};

/**
 * Replace an image (delete old, upload new)
 * @param {string} oldImageUrl - URL of image to delete
 * @param {File} newFile - New image file
 * @param {string} bucket - Bucket name
 * @returns {Promise<string|null>} - URL of new image or null if error
 */
export const replaceImage = async (oldImageUrl, newFile, bucket) => {
  try {
    // Delete old image
    if (oldImageUrl) {
      await deleteImage(oldImageUrl, bucket);
    }

    // Upload new image
    const newUrl = await uploadImage(newFile, bucket);
    return newUrl;
  } catch (error) {
    console.error('Replace failed:', error.message);
    return null;
  }
};

export default supabase;
