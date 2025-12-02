import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Plus, Edit, Trash2 } from 'lucide-react';

export const CouponsAdmin = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    discount_percent: '',
    discount_amount: '',
    max_uses: '',
    active: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      setCoupons(data || []);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingCoupon) {
        await supabase
          .from('coupons')
          .update(formData)
          .eq('id', editingCoupon.id);
      } else {
        await supabase.from('coupons').insert([formData]);
      }

      fetchCoupons();
      setShowModal(false);
      setEditingCoupon(null);
      setFormData({
        code: '',
        discount_percent: '',
        discount_amount: '',
        max_uses: '',
        active: true,
      });
    } catch (error) {
      console.error('Error saving coupon:', error);
    }
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData(coupon);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      try {
        await supabase.from('coupons').delete().eq('id', id);
        fetchCoupons();
      } catch (error) {
        console.error('Error deleting coupon:', error);
      }
    }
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-neon-dark">Coupons Management</h1>
        <button
          onClick={() => {
            setEditingCoupon(null);
            setFormData({
              code: '',
              discount_percent: '',
              discount_amount: '',
              max_uses: '',
              active: true,
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-neon-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          <Plus size={20} />
          Add Coupon
        </button>
      </div>

      {/* Coupons Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-300">
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Code</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Discount</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Max Uses</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Used</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Status</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                <td className="py-4 px-6 text-neon-dark font-semibold">{coupon.code}</td>
                <td className="py-4 px-6 text-gray-600">
                  {coupon.discount_percent ? `${coupon.discount_percent}%` : `₹${coupon.discount_amount}`}
                </td>
                <td className="py-4 px-6 text-gray-600">{coupon.max_uses || 'Unlimited'}</td>
                <td className="py-4 px-6 text-gray-600">{coupon.current_uses || 0}</td>
                <td className="py-4 px-6">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      coupon.active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {coupon.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-4 px-6 flex gap-2">
                  <button
                    onClick={() => handleEdit(coupon)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-300 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-neon-dark">
                {editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-600 hover:text-neon-dark"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <input
                type="text"
                name="code"
                placeholder="Coupon Code"
                value={formData.code}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
                required
              />

              <input
                type="number"
                name="discount_percent"
                placeholder="Discount % (optional)"
                value={formData.discount_percent}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
              />

              <input
                type="number"
                name="discount_amount"
                placeholder="Discount Amount (optional)"
                value={formData.discount_amount}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
              />

              <input
                type="number"
                name="max_uses"
                placeholder="Max Uses (optional)"
                value={formData.max_uses}
                onChange={handleInputChange}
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
                  className="flex-1 bg-neon-blue text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  {editingCoupon ? 'Update' : 'Add'} Coupon
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-300 text-neon-dark py-2 rounded-lg font-semibold hover:bg-gray-400 transition"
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
