import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { uploadImage, deleteImage } from '../../lib/supabaseStorage';
import { Plus, Edit, Trash2, Upload, Loader, CheckCircle, AlertCircle } from 'lucide-react';

export const SlidersAdmin = () => {
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSlider, setEditingSlider] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    image_url: '',
    link: '',
    display_order: 0,
    animation_type: 'fade',
    active: true,
  });

  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('sliders')
        .select('*')
        .order('display_order', { ascending: true });
      setSliders(data || []);
    } catch (error) {
      console.error('Error fetching sliders:', error);
      setMessage({ type: 'error', text: 'Failed to load sliders' });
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

      const url = await uploadImage(file, 'sliders');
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

      if (editingSlider) {
        // If image changed, delete old image
        if (editingSlider.image_url !== formData.image_url) {
          await deleteImage(editingSlider.image_url, 'sliders');
        }

        await supabase
          .from('sliders')
          .update(formData)
          .eq('id', editingSlider.id);
      } else {
        await supabase.from('sliders').insert([formData]);
      }

      fetchSliders();
      setShowModal(false);
      setEditingSlider(null);
      setFormData({
        title: '',
        description: '',
        image_url: '',
        link: '',
        display_order: 0,
        animation_type: 'fade',
        active: true,
      });
      setMessage({ type: 'success', text: 'Slider saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error saving slider:', error);
      setMessage({ type: 'error', text: 'Failed to save slider' });
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (slider) => {
    setEditingSlider(slider);
    setFormData(slider);
    setShowModal(true);
  };

  const handleDelete = async (id, imageUrl) => {
    if (window.confirm('Are you sure you want to delete this slider?')) {
      try {
        // Delete image from storage
        if (imageUrl) {
          await deleteImage(imageUrl, 'sliders');
        }

        // Delete from database
        await supabase.from('sliders').delete().eq('id', id);
        fetchSliders();
        setMessage({ type: 'success', text: 'Slider deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      } catch (error) {
        console.error('Error deleting slider:', error);
        setMessage({ type: 'error', text: 'Failed to delete slider' });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading sliders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-neon-dark">Sliders Management</h1>
        <button
          onClick={() => {
            setEditingSlider(null);
            setFormData({
              title: '',
              description: '',
              image_url: '',
              link: '',
              display_order: 0,
              animation_type: 'fade',
              active: true,
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-neon-blue text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-blue-700 transition w-full md:w-auto justify-center md:justify-start"
        >
          <Plus size={20} />
          Add Slider
        </button>
      </div>

      {/* Message */}
      {message.text && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          {message.text}
        </div>
      )}

      {/* Sliders List */}
      <div className="space-y-4">
        {sliders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No sliders yet. Create one to get started!</p>
          </div>
        ) : (
          sliders.map((slider) => (
            <div key={slider.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 p-4 md:p-6">
                <div className="w-full md:w-40 h-32 md:h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={slider.image_url || 'https://via.placeholder.com/300x200'}
                    alt={slider.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-neon-dark mb-2">{slider.title}</h3>
                  <p className="text-gray-600 text-sm mb-2">{slider.description}</p>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {slider.animation_type}
                    </span>
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      Order: {slider.display_order}
                    </span>
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold w-fit ${
                        slider.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {slider.active ? 'Active' : 'Inactive'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(slider)}
                        className="flex-1 md:flex-none p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(slider.id, slider.image_url)}
                        className="flex-1 md:flex-none p-2 text-red-600 hover:bg-red-50 rounded transition"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-300 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl md:text-2xl font-bold text-neon-dark">
                {editingSlider ? 'Edit Slider' : 'Add New Slider'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-600 hover:text-neon-dark text-2xl"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-4">
              {message.text && (
                <div
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg border text-sm ${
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
                placeholder="Slider Title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                required
              />

              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                rows="2"
              />

              {/* Image Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neon-dark">
                  Slider Image
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-neon-blue transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="slider-image"
                  />
                  <label htmlFor="slider-image" className="cursor-pointer">
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={20} className="animate-spin" />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={24} className="text-neon-blue" />
                        <span className="text-xs md:text-sm text-gray-600">Click to upload image</span>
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

              <select
                name="animation_type"
                value={formData.animation_type}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
              >
                <option value="fade">Fade</option>
                <option value="slide">Slide</option>
                <option value="zoom">Zoom</option>
              </select>

              <input
                type="url"
                name="link"
                placeholder="Link (optional)"
                value={formData.link}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
              />

              <input
                type="number"
                name="display_order"
                placeholder="Display Order"
                value={formData.display_order}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
              />

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="active"
                  checked={formData.active}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <span className="text-sm text-neon-dark">Active</span>
              </label>

              <div className="flex flex-col md:flex-row gap-3 pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 text-sm"
                >
                  {uploading ? 'Saving...' : editingSlider ? 'Update' : 'Add'} Slider
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={uploading}
                  className="flex-1 bg-gray-300 text-neon-dark py-2 rounded-lg font-semibold hover:bg-gray-400 transition disabled:opacity-50 text-sm"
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

export default SlidersAdmin;
