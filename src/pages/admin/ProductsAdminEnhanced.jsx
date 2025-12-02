import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { uploadImage, deleteImage } from '../../lib/supabaseStorage';
import { Plus, Edit, Trash2, Upload, Loader, CheckCircle, AlertCircle, Eye, X } from 'lucide-react';

export const ProductsAdmin = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    cost: '',
    sku: '',
    stock: '',
    category_id: '',
    main_image_url: '',
    images: [],
    active: true,
    show_on_home: false,
    payment_methods: 'both',
    discount_buy2: '',
    discount_online: '',
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setMessage({ type: 'error', text: 'Failed to load products' });
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await supabase.from('categories').select('*');
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value,
    }));
  };

  const handleMainImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const url = await uploadImage(file, 'products');
      if (!url) throw new Error('Failed to upload image');

      setFormData((prev) => ({
        ...prev,
        main_image_url: url,
      }));

      setMessage({ type: 'success', text: 'Main image uploaded!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage({ type: 'error', text: 'Failed to upload image' });
    } finally {
      setUploading(false);
    }
  };

  const handleGalleryImageUpload = async (e) => {
    const files = e.target.files;
    if (!files) return;

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const newImages = [...(formData.images || [])];
      
      for (let file of files) {
        if (newImages.length >= 3) {
          setMessage({ type: 'error', text: 'Maximum 3 gallery images allowed' });
          break;
        }

        const url = await uploadImage(file, 'products');
        if (url) {
          newImages.push(url);
        }
      }

      setFormData((prev) => ({
        ...prev,
        images: newImages,
      }));

      setMessage({ type: 'success', text: `${newImages.length} gallery images uploaded!` });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error uploading images:', error);
      setMessage({ type: 'error', text: 'Failed to upload images' });
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.main_image_url) {
      setMessage({ type: 'error', text: 'Please upload a main image' });
      return;
    }

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        cost: parseFloat(formData.cost) || 0,
        sku: formData.sku,
        stock: parseInt(formData.stock),
        category_id: formData.category_id || null,
        main_image_url: formData.main_image_url,
        images: formData.images || [],
        active: formData.active,
        show_on_home: formData.show_on_home,
      };

      if (editingProduct) {
        await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
      } else {
        await supabase.from('products').insert([productData]);
      }

      fetchProducts();
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      setMessage({ type: 'success', text: 'Product saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error saving product:', error);
      setMessage({ type: 'error', text: 'Failed to save product' });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      cost: '',
      sku: '',
      stock: '',
      category_id: '',
      main_image_url: '',
      images: [],
      active: true,
      show_on_home: false,
    });
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setShowModal(true);
  };

  const handleDelete = async (id, mainImage, galleryImages) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        // Delete images from storage
        if (mainImage) await deleteImage(mainImage, 'products');
        if (galleryImages && galleryImages.length > 0) {
          for (let img of galleryImages) {
            await deleteImage(img, 'products');
          }
        }

        // Delete from database
        await supabase.from('products').delete().eq('id', id);
        fetchProducts();
        setMessage({ type: 'success', text: 'Product deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      } catch (error) {
        console.error('Error deleting product:', error);
        setMessage({ type: 'error', text: 'Failed to delete product' });
      }
    }
  };

  const handleViewAnalytics = (product) => {
    setSelectedProduct(product);
    setShowAnalytics(true);
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-neon-dark">Products Management</h1>
        <button
          onClick={() => {
            setEditingProduct(null);
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-neon-blue text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-blue-700 transition w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          Add Product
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

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue pl-10"
        />
      </div>

      {/* Products List */}
      <div className="space-y-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No products found</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="flex flex-col md:flex-row gap-4 md:gap-6 p-4 md:p-6">
                <div className="w-full md:w-32 h-32 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={product.main_image_url || 'https://via.placeholder.com/300x300'}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-neon-dark mb-1">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      ₹{product.price}
                    </span>
                    <span className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded">
                      Stock: {product.stock}
                    </span>
                    {product.images && product.images.length > 0 && (
                      <span className="text-sm bg-purple-100 text-purple-700 px-2 py-1 rounded">
                        {product.images.length} Gallery Images
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold w-fit ${
                        product.active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {product.active ? 'Active' : 'Inactive'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewAnalytics(product)}
                        className="flex-1 md:flex-none p-2 text-purple-600 hover:bg-purple-50 rounded transition"
                        title="View Analytics"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleEdit(product)}
                        className="flex-1 md:flex-none p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id, product.main_image_url, product.images)}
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

      {/* Analytics Modal */}
      {showAnalytics && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-300 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl md:text-2xl font-bold text-neon-dark">Product Analytics</h2>
              <button
                onClick={() => setShowAnalytics(false)}
                className="text-gray-600 hover:text-neon-dark"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-4 md:p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-600">Product Name</p>
                <p className="text-lg font-bold text-neon-dark">{selectedProduct.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Total Sold</p>
                  <p className="text-2xl font-bold text-green-700">{selectedProduct.total_sold || 0}</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-blue-700">{selectedProduct.total_views || 0}</p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Price</p>
                  <p className="text-2xl font-bold text-purple-700">₹{selectedProduct.price}</p>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Cost</p>
                  <p className="text-2xl font-bold text-orange-700">₹{selectedProduct.cost || 0}</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-gray-600">Total Profit</p>
                <p className="text-3xl font-bold text-green-700">
                  ₹{((selectedProduct.price - (selectedProduct.cost || 0)) * (selectedProduct.total_sold || 0)).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  ({selectedProduct.total_sold || 0} units × ₹{(selectedProduct.price - (selectedProduct.cost || 0)).toFixed(2)} profit per unit)
                </p>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">Stock Status</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-neon-blue h-2 rounded-full"
                      style={{ width: `${Math.min((selectedProduct.stock / 100) * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="font-bold text-neon-dark">{selectedProduct.stock}</span>
                </div>
              </div>

              <button
                onClick={() => setShowAnalytics(false)}
                className="w-full bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[95vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-300 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl md:text-2xl font-bold text-neon-dark">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-600 hover:text-neon-dark"
              >
                <X size={24} />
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="name"
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  required
                />

                <input
                  type="text"
                  name="sku"
                  placeholder="SKU"
                  value={formData.sku}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  required
                />

                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  required
                />

                <input
                  type="number"
                  name="cost"
                  placeholder="Cost"
                  value={formData.cost}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                />

                <input
                  type="number"
                  name="stock"
                  placeholder="Stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  required
                />

                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                rows="3"
              />

              {/* Main Image */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neon-dark">Main Image (Required)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-neon-blue transition">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMainImageUpload}
                    disabled={uploading}
                    className="hidden"
                    id="main-image"
                  />
                  <label htmlFor="main-image" className="cursor-pointer">
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={20} className="animate-spin" />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={24} className="text-neon-blue" />
                        <span className="text-xs md:text-sm text-gray-600">Click to upload main image</span>
                      </div>
                    )}
                  </label>
                </div>
                {formData.main_image_url && (
                  <img
                    src={formData.main_image_url}
                    alt="Main"
                    className="w-full h-40 object-cover rounded-lg"
                  />
                )}
              </div>

              {/* Gallery Images */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-neon-dark">Gallery Images (Optional - Max 3)</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-neon-blue transition">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryImageUpload}
                    disabled={uploading || (formData.images && formData.images.length >= 3)}
                    className="hidden"
                    id="gallery-images"
                  />
                  <label htmlFor="gallery-images" className="cursor-pointer">
                    {uploading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader size={20} className="animate-spin" />
                        <span className="text-sm">Uploading...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload size={24} className="text-neon-blue" />
                        <span className="text-xs md:text-sm text-gray-600">
                          Click to upload gallery images ({formData.images?.length || 0}/3)
                        </span>
                      </div>
                    )}
                  </label>
                </div>
                {formData.images && formData.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative">
                        <img
                          src={img}
                          alt={`Gallery ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Methods */}
              <div>
                <label className="block text-sm font-semibold text-neon-dark mb-2">Payment Methods</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment_methods"
                      value="cod"
                      checked={formData.payment_methods === 'cod'}
                      onChange={handleInputChange}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Cash on Delivery Only</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment_methods"
                      value="online"
                      checked={formData.payment_methods === 'online'}
                      onChange={handleInputChange}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Online Payment Only</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment_methods"
                      value="both"
                      checked={formData.payment_methods === 'both'}
                      onChange={handleInputChange}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Both COD & Online</span>
                  </label>
                </div>
              </div>

              {/* Discounts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="number"
                  name="discount_buy2"
                  placeholder="Discount for Buy 2 (e.g., 100)"
                  value={formData.discount_buy2}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                />

                <input
                  type="number"
                  name="discount_online"
                  placeholder="Discount for Online Payment (e.g., 50)"
                  value={formData.discount_online}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <label className="flex items-center gap-2 flex-1">
                  <input
                    type="checkbox"
                    name="active"
                    checked={formData.active}
                    onChange={handleInputChange}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-neon-dark">Active</span>
                </label>

                <label className="flex items-center gap-2 flex-1">
                  <input
                    type="checkbox"
                    name="show_on_home"
                    checked={formData.show_on_home}
                    onChange={handleInputChange}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-neon-dark">Show on Home</span>
                </label>
              </div>

              <div className="flex flex-col md:flex-row gap-3 pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 text-sm"
                >
                  {uploading ? 'Saving...' : editingProduct ? 'Update' : 'Add'} Product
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

export default ProductsAdmin;
