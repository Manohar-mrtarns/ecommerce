import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Download } from 'lucide-react';

export const OrdersAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      let query = supabase.from('orders').select('*').order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data } = await query;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
      fetchOrders();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleExportCSV = () => {
    const csv = [
      ['Order ID', 'Customer', 'Total', 'Status', 'Date'],
      ...orders.map((order) => [
        order.id.slice(0, 8),
        order.customer_name || 'N/A',
        `₹${order.total.toFixed(2)}`,
        order.status,
        new Date(order.created_at).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-neon-dark">Orders Management</h1>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          <Download size={20} />
          Export CSV
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="rto">RTO</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-300">
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Order ID</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Customer</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Total</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Status</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Date</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                <td className="py-4 px-6 text-neon-dark font-semibold">#{order.id.slice(0, 8)}</td>
                <td className="py-4 px-6 text-gray-600">{order.customer_name || 'N/A'}</td>
                <td className="py-4 px-6 text-neon-blue font-semibold">₹{order.total.toFixed(2)}</td>
                <td className="py-4 px-6">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className={`px-3 py-1 rounded-full text-sm font-semibold border-0 outline-none cursor-pointer ${
                      order.status === 'confirmed'
                        ? 'bg-green-100 text-green-700'
                        : order.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : order.status === 'cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="rto">RTO</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="py-4 px-6 text-gray-600">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
                <td className="py-4 px-6">
                  <button className="text-neon-blue hover:text-blue-700 font-semibold">
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
