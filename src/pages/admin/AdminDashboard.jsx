import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, ShoppingCart, Users, DollarSign } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProfit: 0,
  });
  const [salesData, setSalesData] = useState([]);
  const [orderStatusData, setOrderStatusData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch orders
        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });

        // Calculate stats
        const totalOrders = ordersData?.length || 0;
        const totalSales = ordersData?.reduce((sum, order) => sum + order.total, 0) || 0;
        const totalProfit = totalSales * 0.3; // Assuming 30% profit margin

        // Fetch customers
        const { data: customersData } = await supabase
          .from('users')
          .select('*')
          .eq('role', 'user');

        const totalCustomers = customersData?.length || 0;

        setStats({
          totalSales,
          totalOrders,
          totalCustomers,
          totalProfit,
        });

        // Prepare sales data (last 7 days)
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          last7Days.push(date.toISOString().split('T')[0]);
        }

        const salesByDay = last7Days.map((day) => {
          const dayOrders = ordersData?.filter((order) =>
            order.created_at.startsWith(day)
          ) || [];
          return {
            date: new Date(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            sales: dayOrders.reduce((sum, order) => sum + order.total, 0),
          };
        });

        setSalesData(salesByDay);

        // Prepare order status data
        const statusCounts = {
          pending: ordersData?.filter((o) => o.status === 'pending').length || 0,
          confirmed: ordersData?.filter((o) => o.status === 'confirmed').length || 0,
          rto: ordersData?.filter((o) => o.status === 'rto').length || 0,
          cancelled: ordersData?.filter((o) => o.status === 'cancelled').length || 0,
        };

        setOrderStatusData([
          { name: 'Pending', value: statusCounts.pending, fill: '#FCD34D' },
          { name: 'Confirmed', value: statusCounts.confirmed, fill: '#10B981' },
          { name: 'RTO', value: statusCounts.rto, fill: '#F87171' },
          { name: 'Cancelled', value: statusCounts.cancelled, fill: '#6B7280' },
        ]);

        // Recent orders
        setRecentOrders((ordersData || []).slice(0, 10));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: 'Total Sales',
            value: `₹${stats.totalSales.toFixed(0)}`,
            icon: DollarSign,
            color: 'from-blue-500 to-blue-600',
          },
          {
            title: 'Total Orders',
            value: stats.totalOrders,
            icon: ShoppingCart,
            color: 'from-purple-500 to-purple-600',
          },
          {
            title: 'Total Customers',
            value: stats.totalCustomers,
            icon: Users,
            color: 'from-pink-500 to-pink-600',
          },
          {
            title: 'Total Profit',
            value: `₹${stats.totalProfit.toFixed(0)}`,
            icon: TrendingUp,
            color: 'from-green-500 to-green-600',
          },
        ].map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${stat.color} text-white rounded-lg shadow-md p-6`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-100 text-sm mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <Icon size={40} className="opacity-20" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-neon-dark mb-4">Sales Trend (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#0066FF"
                strokeWidth={2}
                dot={{ fill: '#0066FF', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-neon-dark mb-4">Order Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {orderStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-neon-dark mb-4">Recent Orders</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="text-left py-3 px-4 font-semibold text-neon-dark">Order ID</th>
                <th className="text-left py-3 px-4 font-semibold text-neon-dark">Customer</th>
                <th className="text-left py-3 px-4 font-semibold text-neon-dark">Total</th>
                <th className="text-left py-3 px-4 font-semibold text-neon-dark">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-neon-dark">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                  <td className="py-3 px-4 text-neon-dark font-semibold">#{order.id.slice(0, 8)}</td>
                  <td className="py-3 px-4 text-gray-600">{order.customer_name || 'N/A'}</td>
                  <td className="py-3 px-4 text-neon-blue font-semibold">₹{order.total.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        order.status === 'confirmed'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : order.status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
