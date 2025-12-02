import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { Search, Trash2 } from 'lucide-react';

export const CustomersAdmin = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'user')
        .order('created_at', { ascending: false });
      setCustomers(data || []);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this customer?')) {
      try {
        await supabase.from('users').update({ active: false }).eq('id', id);
        fetchCustomers();
      } catch (error) {
        console.error('Error deactivating customer:', error);
      }
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-3xl font-bold text-neon-dark">Customers Management</h1>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2">
          <Search size={20} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent outline-none flex-1"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-300">
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Name</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Email</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Phone</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">City</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Member Since</th>
              <th className="text-left py-4 px-6 font-semibold text-neon-dark">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                <td className="py-4 px-6 text-neon-dark font-semibold">{customer.full_name || 'N/A'}</td>
                <td className="py-4 px-6 text-gray-600">{customer.email}</td>
                <td className="py-4 px-6 text-gray-600">{customer.phone || 'N/A'}</td>
                <td className="py-4 px-6 text-gray-600">{customer.city || 'N/A'}</td>
                <td className="py-4 px-6 text-gray-600">
                  {new Date(customer.created_at).toLocaleDateString()}
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => handleDeactivate(customer.id)}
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

      {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">No customers found</p>
        </div>
      )}
    </div>
  );
};
