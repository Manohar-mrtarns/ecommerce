import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Edit, Trash2, CheckCircle, AlertCircle, X, Loader } from 'lucide-react';

export const CouponsAdmin = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percent',
    discount_percent: '',
    discount_amount: '',
    max_uses: '',
    min_order_amount: '',
    valid_from: '',
    valid_until: '',
    active: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      setCoupons(data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      setMessage({ type: 'error', text: 'Failed to load coupons' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || '' : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.code) {
      setMessage({ type: 'error', text: 'Coupon code is required' });
      return;
    }

    if (formData.discount_type === 'percent' && !formData.discount_percent) {
      setMessage({ type: 'error', text: 'Discount percentage is required' });
      return;
    }

    if (formData.discount_type === 'amount' && !formData.discount_amount) {
      setMessage({ type: 'error', text: 'Discount amount is required' });
      return;
    }

    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      const couponData = {
        code: formData.code.toUpperCase(),
        description: formData.description,
        discount_percent: formData.discount_type === 'percent' ? parseFloat(formData.discount_percent) : null,
        discount_amount: formData.discount_type === 'amount' ? parseFloat(formData.discount_amount) : null,
        max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
        min_order_amount: formData.min_order_amount ? parseFloat(formData.min_order_amount) : null,
        valid_from: formData.valid_from || null,
        valid_until: formData.valid_until || null,
        active: formData.active,
      };

      if (editingCoupon) {
        await supabase
          .from('coupons')
          .update(couponData)
          .eq('id', editingCoupon.id);
      } else {
        await supabase.from('coupons').insert([couponData]);
      }

      fetchCoupons();
      setShowModal(false);
      setEditingCoupon(null);
      resetForm();
      setMessage({ type: 'success', text: 'Coupon saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (error) {
      console.error('Error saving coupon:', error);
      setMessage({ type: 'error', text: 'Failed to save coupon' });
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discount_type: 'percent',
      discount_percent: '',
      discount_amount: '',
      max_uses: '',
      min_order_amount: '',
      valid_from: '',
      valid_until: '',
      active: true,
    });
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discount_type: coupon.discount_percent ? 'percent' : 'amount',
      discount_percent: coupon.discount_percent || '',
      discount_amount: coupon.discount_amount || '',
      max_uses: coupon.max_uses || '',
      min_order_amount: coupon.min_order_amount || '',
      valid_from: coupon.valid_from || '',
      valid_until: coupon.valid_until || '',
      active: coupon.active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      try {
        await supabase.from('coupons').delete().eq('id', id);
        fetchCoupons();
        setMessage({ type: 'success', text: 'Coupon deleted successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 2000);
      } catch (error) {
        console.error('Error deleting coupon:', error);
        setMessage({ type: 'error', text: 'Failed to delete coupon' });
      }
    }
  };

  const isExpired = (validUntil) => {
    if (!validUntil) return false;
    return new Date(validUntil) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading coupons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-neon-dark">Coupons Management</h1>
        <button
          onClick={() => {
            setEditingCoupon(null);
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-neon-blue text-white px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold hover:bg-blue-700 transition w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          Add Coupon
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

      {/* Coupons List */}
      <div className="space-y-4">
        {coupons.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No coupons yet. Create one to get started!</p>
          </div>
        ) : (
          coupons.map((coupon) => (
            <div key={coupon.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg md:text-xl font-bold text-neon-dark font-mono">{coupon.code}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          isExpired(coupon.valid_until)
                            ? 'bg-red-100 text-red-700'
                            : coupon.active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {isExpired(coupon.valid_until) ? 'Expired' : coupon.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm mb-3">{coupon.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="text-gray-600">Discount</p>
                        <p className="font-semibold text-neon-dark">
                          {coupon.discount_percent ? `${coupon.discount_percent}%` : `₹${coupon.discount_amount}`}
                        </p>
                      </div>

                      {coupon.max_uses && (
                        <div>
                          <p className="text-gray-600">Uses</p>
                          <p className="font-semibold text-neon-dark">
                            {coupon.current_uses || 0} / {coupon.max_uses}
                          </p>
                        </div>
                      )}

                      {coupon.min_order_amount && (
                        <div>
                          <p className="text-gray-600">Min Order</p>
                          <p className="font-semibold text-neon-dark">₹{coupon.min_order_amount}</p>
                        </div>
                      )}

                      {coupon.valid_until && (
                        <div>
                          <p className="text-gray-600">Expires</p>
                          <p className="font-semibold text-neon-dark">
                            {new Date(coupon.valid_until).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(coupon)}
                      className="flex-1 md:flex-none p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(coupon.id)}
                      className="flex-1 md:flex-none p-2 text-red-600 hover:bg-red-50 rounded transition"
                    >
                      <Trash2 size={18} />
                    </button>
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
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[95vh] overflow-y-auto">
            <div className="p-4 md:p-6 border-b border-gray-300 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl md:text-2xl font-bold text-neon-dark">
                {editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}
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

              <input
                type="text"
                name="code"
                placeholder="Coupon Code (e.g., SAVE20)"
                value={formData.code}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm uppercase"
                required
                disabled={editingCoupon}
              />

              <textarea
                name="description"
                placeholder="Description (optional)"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                rows="2"
              />

              <div>
                <label className="block text-sm font-semibold text-neon-dark mb-2">Discount Type</label>
                <select
                  name="discount_type"
                  value={formData.discount_type}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="amount">Fixed Amount (₹)</option>
                </select>
              </div>

              {formData.discount_type === 'percent' ? (
                <input
                  type="number"
                  name="discount_percent"
                  placeholder="Discount Percentage"
                  value={formData.discount_percent}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                />
              ) : (
                <input
                  type="number"
                  name="discount_amount"
                  placeholder="Discount Amount"
                  value={formData.discount_amount}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                  min="0"
                  step="0.01"
                  required
                />
              )}

              <input
                type="number"
                name="min_order_amount"
                placeholder="Minimum Order Amount (optional)"
                value={formData.min_order_amount}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                min="0"
                step="0.01"
              />

              <input
                type="number"
                name="max_uses"
                placeholder="Maximum Uses (optional)"
                value={formData.max_uses}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                min="1"
              />

              <div>
                <label className="block text-sm font-semibold text-neon-dark mb-2">Valid From</label>
                <input
                  type="datetime-local"
                  name="valid_from"
                  value={formData.valid_from}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-neon-dark mb-2">Valid Until</label>
                <input
                  type="datetime-local"
                  name="valid_until"
                  value={formData.valid_until}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue text-sm"
                />
              </div>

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
                  disabled={saving}
                  className="flex-1 bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 text-sm flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <Loader size={18} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    editingCoupon ? 'Update' : 'Add'
                  )}{' '}
                  Coupon
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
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

export default CouponsAdmin;
