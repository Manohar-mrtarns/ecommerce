import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { uploadImage, deleteImage } from '../../lib/supabaseStorage';
import { Plus, Edit, Trash2, Upload, Loader, CheckCircle, AlertCircle } from 'lucide-react';

export const BannersAdmin = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    link: '',
    display_order: '',
    active: true,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.from('banners').select('*').order('created_at', { ascending: false });
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseInt(value) : value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const url = await uploadImage(file, 'banners');
      if (!url) throw new Error('Failed to upload image');

      setFormData((prev) => ({
        ...prev,
        image_url: url,
      }));

      setMessage({ type: 'success', text: 'Image uploaded successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage({ type: 'error', text: 'Failed to upload image' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.image_url) {
      setMessage({ type: 'error', text: 'Please upload an image' });
      return;
    }

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      if (editingBanner) {
        // If image changed, delete old image
        if (editingBanner.image_url !== formData.image_url) {
          await deleteImage(editingBanner.image_url, 'banners');
        }

        await supabase
          .from('banners')
          .update(formData)
          .eq('id', editingBanner.id);
      } else {
        await supabase.from('banners').insert([formData]);
      }

      fetchBanners();
      setShowModal(false);
      setEditingBanner(null);
      setFormData({
        title: '',
        description: '',
        image_url: '',
        link: '',
        display_order: '',
        active: true,
      });
      setMessage({ type: 'success', text: 'Banner saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error saving banner:', error);
      setMessage({ type: 'error', text: 'Failed to save banner' });
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || '',
      description: banner.description || '',
      image_url: banner.image_url || '',
      link: banner.link || '',
      display_order: banner.display_order || '',
      active: banner.active !== undefined ? banner.active : true,
    });
    setShowModal(true);
  };

  const handleDelete = async (id, imageUrl) => {
    if (window.confirm('Are you sure you want to delete this banner?')) {
      try {
        // Delete image from storage
        if (imageUrl) {
          await deleteImage(imageUrl, 'banners');
        }

        // Delete from database
        await supabase.from('banners').delete().eq('id', id);
        fetchBanners();
        setMessage({ type: 'success', text: 'Banner deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      } catch (error) {
        console.error('Error deleting banner:', error);
        setMessage({ type: 'error', text: 'Failed to delete banner' });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading banners...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-neon-dark">Banners & Sliders Management</h1>
        <button
          onClick={() => {
            setEditingBanner(null);
            setFormData({
              title: '',
              description: '',
              image_url: '',
              link: '',
              active: true,
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-neon-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Add Banner
        </button>
      </div>

      {/* Banners List */}
      <div className="space-y-4">
        {banners.map((banner) => (
          <div key={banner.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
            <div className="flex gap-6 p-6">
              <div className="w-40 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={banner.image_url || 'https://via.placeholder.com/300x200'}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-neon-dark mb-2">{banner.title}</h3>
                <p className="text-gray-600 text-sm mb-2">{banner.description}</p>
                {banner.link && (
                  <p className="text-neon-blue text-sm mb-2">Link: {banner.link}</p>
                )}
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      banner.active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {banner.active ? 'Active' : 'Inactive'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(banner)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id, banner.image_url)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-300 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-2xl font-bold text-neon-dark">
                {editingBanner ? 'Edit Banner' : 'Add New Banner'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-600 hover:text-neon-dark"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {message.text && (
                <div
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${
                    message.type === 'success'
                      ? 'bg-green-50 border-green-200 text-green-700'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {message.type === 'success' ? (
                    <CheckCircle size={18} />
                  ) : (
                    <AlertCircle size={18} />
                  )}
                  {message.text}
                </div>
              )}

              <input
                type="text"
                name="title"
                placeholder="Banner Title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
                required
              />

              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
                rows="2"
              />

              {/* Image Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neon-dark">
                  Banner Image
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-neon-blue transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="banner-image"
                  />
                  <label htmlFor="banner-image" className="cursor-pointer">
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={20} className="animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={24} className="text-neon-blue" />
                        <span className="text-sm text-gray-600">Click to upload image</span>
                      </div>
                    )}
                  </label>
                </div>
                {formData.image_url && (
                  <div className="mt-2">
                    <img
                      src={formData.image_url}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  </div>
                )}
              </div>

              <input
                type="url"
                name="link"
                placeholder="Link (optional)"
                value={formData.link}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
              />

              <input
                type="number"
                name="display_order"
                placeholder="Display Order"
                value={formData.display_order || 0}
                onChange={handleInputChange}
                min="0"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
              />

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <span className="text-neon-dark">Active</span>
              </label>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {uploading ? 'Saving...' : editingBanner ? 'Update' : 'Add'} Banner
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={uploading}
                  className="flex-1 bg-gray-300 text-neon-dark py-2 rounded-lg font-semibold hover:bg-gray-400 transition disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
