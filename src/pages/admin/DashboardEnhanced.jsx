import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Loader, AlertCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();

    // Subscribe to real-time updates
    const ordersSubscription = supabase
      .channel('orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    const productsSubscription = supabase
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    return () => {
      ordersSubscription.unsubscribe();
      productsSubscription.unsubscribe();
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch orders
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      // Fetch products
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .order('total_sold', { ascending: false });

      setOrders(ordersData || []);
      setProducts(productsData || []);

      // Calculate statistics
      calculateStats(ordersData || [], productsData || []);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersData, productsData) => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const thisMonthOrders = ordersData.filter((o) => {
      const orderDate = new Date(o.created_at);
      return orderDate >= monthStart && orderDate <= monthEnd;
    });

    const statusCounts = {
      pending: ordersData.filter((o) => o.status === 'pending').length,
      confirmed: ordersData.filter((o) => o.status === 'confirmed').length,
      shipped: ordersData.filter((o) => o.status === 'shipped').length,
      delivered: ordersData.filter((o) => o.status === 'delivered').length,
      cancelled: ordersData.filter((o) => o.status === 'cancelled').length,
      rto: ordersData.filter((o) => o.status === 'rto').length,
    };

    const totalRevenue = thisMonthOrders.reduce((sum, o) => sum + o.total, 0);
    const totalProfit = thisMonthOrders.reduce((sum, o) => sum + (o.total_profit || 0), 0);
    const avgOrderValue = thisMonthOrders.length > 0 ? totalRevenue / thisMonthOrders.length : 0;

    const topProducts = productsData
      .filter((p) => p.total_sold > 0)
      .sort((a, b) => b.total_sold - a.total_sold)
      .slice(0, 5);

    setStats({
      totalOrders: ordersData.length,
      thisMonthOrders: thisMonthOrders.length,
      totalRevenue,
      totalProfit,
      avgOrderValue,
      totalCustomers: new Set(ordersData.map((o) => o.user_id)).size,
      statusCounts,
      topProducts,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-600 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  const statusData = stats
    ? [
        { name: 'Pending', value: stats.statusCounts.pending, fill: '#FBBF24' },
        { name: 'Confirmed', value: stats.statusCounts.confirmed, fill: '#3B82F6' },
        { name: 'Shipped', value: stats.statusCounts.shipped, fill: '#A855F7' },
        { name: 'Delivered', value: stats.statusCounts.delivered, fill: '#10B981' },
        { name: 'Cancelled', value: stats.statusCounts.cancelled, fill: '#EF4444' },
        { name: 'RTO', value: stats.statusCounts.rto, fill: '#F97316' },
      ]
    : [];

  const barChartData = statusData.filter((item) => item.value > 0);

  const topProductsData = stats?.topProducts.map((p) => ({
    name: p.name.substring(0, 15),
    sold: p.total_sold,
    profit: ((p.price - (p.cost || 0)) * p.total_sold).toFixed(2),
  })) || [];

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <h1 className="text-2xl md:text-3xl font-bold text-neon-dark">Dashboard</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total Orders</p>
          <p className="text-3xl md:text-4xl font-bold text-blue-700 mt-2">{stats?.totalOrders || 0}</p>
          <p className="text-xs text-gray-500 mt-2">{stats?.thisMonthOrders || 0} this month</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total Revenue</p>
          <p className="text-3xl md:text-4xl font-bold text-green-700 mt-2">₹{(stats?.totalRevenue || 0).toFixed(0)}</p>
          <p className="text-xs text-gray-500 mt-2">This month</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total Profit</p>
          <p className="text-3xl md:text-4xl font-bold text-purple-700 mt-2">₹{(stats?.totalProfit || 0).toFixed(0)}</p>
          <p className="text-xs text-gray-500 mt-2">This month</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Total Customers</p>
          <p className="text-3xl md:text-4xl font-bold text-orange-700 mt-2">{stats?.totalCustomers || 0}</p>
          <p className="text-xs text-gray-500 mt-2">Unique customers</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Bar Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-neon-dark mb-4">Order Status Distribution</h2>
          {barChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0066ff" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No order data available</p>
          )}
        </div>

        {/* Order Status Pie Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-neon-dark mb-4">Order Status Breakdown</h2>
          {statusData.filter((item) => item.value > 0).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData.filter((item) => item.value > 0)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No order data available</p>
          )}
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold text-neon-dark mb-4">Top Selling Products</h2>
        {topProductsData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topProductsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip />
              <Legend />
              <Bar dataKey="sold" fill="#10B981" name="Units Sold" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-center py-12">No product data available</p>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-bold text-neon-dark mb-4">Recent Orders</h2>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-neon-dark">Order ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-neon-dark">Customer</th>
                  <th className="text-left py-3 px-4 font-semibold text-neon-dark">Amount</th>
                  <th className="text-left py-3 px-4 font-semibold text-neon-dark">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-neon-dark">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs">{order.id.slice(0, 8)}</td>
                    <td className="py-3 px-4">{order.customer_name}</td>
                    <td className="py-3 px-4 font-semibold">₹{order.total.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : order.status === 'confirmed'
                            ? 'bg-blue-100 text-blue-700'
                            : order.status === 'shipped'
                            ? 'bg-purple-100 text-purple-700'
                            : order.status === 'delivered'
                            ? 'bg-green-100 text-green-700'
                            : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-12">No recent orders</p>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Average Order Value</p>
          <p className="text-3xl font-bold text-blue-700 mt-2">₹{(stats?.avgOrderValue || 0).toFixed(0)}</p>
        </div>

        <div className="bg-green-50 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Delivered Orders</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{stats?.statusCounts.delivered || 0}</p>
        </div>

        <div className="bg-red-50 rounded-lg shadow p-6">
          <p className="text-gray-600 text-sm">Cancelled Orders</p>
          <p className="text-3xl font-bold text-red-700 mt-2">{stats?.statusCounts.cancelled || 0}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
