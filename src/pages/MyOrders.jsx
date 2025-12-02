import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { AuthContext } from '../context/AuthContext';
import { ChevronDown, Package, Truck, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';

export const MyOrders = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check if return is eligible (6 days after delivery)
  const canReturn = (order) => {
    if (order.status !== 'delivered') return false;
    
    const deliveryDate = new Date(order.delivery_date);
    const now = new Date();
    const daysDiff = Math.floor((now - deliveryDate) / (1000 * 60 * 60 * 24));
    
    return daysDiff <= 6 && daysDiff >= 0;
  };

  // Get status color and icon
  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle, label: 'Pending' },
      confirmed: { color: 'bg-blue-100 text-blue-800', icon: Package, label: 'Confirmed' },
      shipped: { color: 'bg-purple-100 text-purple-800', icon: Truck, label: 'Shipped' },
      delivered: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Delivered' },
      cancelled: { color: 'bg-red-100 text-red-800', icon: AlertCircle, label: 'Cancelled' },
      rto: { color: 'bg-orange-100 text-orange-800', icon: RotateCcw, label: 'Return in Progress' },
    };
    return statusMap[status] || statusMap.pending;
  };

  // Order Timeline Component
  const OrderTimeline = ({ status }) => {
    const steps = ['pending', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = steps.indexOf(status);

    return (
      <div className="flex items-center gap-2 my-4">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                index <= currentIndex
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-300 text-gray-600'
              }`}
            >
              {index + 1}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-12 h-1 mx-1 ${
                  index < currentIndex ? 'bg-green-500' : 'bg-gray-300'
                }`}
              ></div>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-3xl font-bold text-neon-dark mb-8">My Orders</h1>
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Package size={64} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg mb-6">You haven't placed any orders yet.</p>
            <button
              onClick={() => navigate('/products')}
              className="inline-block bg-neon-blue text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Start Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-neon-dark mb-8">My Orders</h1>

        <div className="space-y-4">
          {orders.map((order) => {
            const statusInfo = getStatusInfo(order.status);
            const StatusIcon = statusInfo.icon;
            const isExpanded = expandedOrder === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
              >
                {/* Order Header */}
                <div
                  onClick={() =>
                    setExpandedOrder(isExpanded ? null : order.id)
                  }
                  className="p-6 cursor-pointer hover:bg-gray-50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h3 className="font-bold text-neon-dark">
                          Order #{order.id?.slice(0, 8).toUpperCase()}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 ${statusInfo.color}`}
                        >
                          <StatusIcon size={16} />
                          {statusInfo.label}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        Ordered on {new Date(order.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-neon-blue">
                        ₹{order.total?.toFixed(2) || '0.00'}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                      </p>
                    </div>
                    <ChevronDown
                      size={24}
                      className={`text-gray-600 ml-4 transition ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </div>

                {/* Order Timeline */}
                {isExpanded && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <OrderTimeline status={order.status} />
                  </div>
                )}

                {/* Order Details */}
                {isExpanded && (
                  <div className="px-6 py-6 border-t border-gray-200 space-y-6">
                    {/* Items */}
                    <div>
                      <h4 className="font-bold text-neon-dark mb-3">Order Items</h4>
                      <div className="space-y-2">
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between text-sm text-gray-700 bg-gray-50 p-3 rounded"
                            >
                              <span>
                                {item.name} × {item.quantity}
                              </span>
                              <span className="font-semibold">
                                ₹{((item.price - (item.discount || 0)) * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-600 text-sm">No items information available</p>
                        )}
                      </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-bold text-neon-dark mb-3">Price Breakdown</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-700">
                          <span>Subtotal</span>
                          <span>₹{(order.subtotal || 0).toFixed(2)}</span>
                        </div>
                        {order.discount > 0 && (
                          <div className="flex justify-between text-green-600 font-semibold">
                            <span>Discount</span>
                            <span>-₹{order.discount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-gray-700">
                          <span>Tax (18%)</span>
                          <span>₹{(order.tax || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-700">
                          <span>Shipping</span>
                          <span>
                            {order.shipping === 0 ? (
                              <span className="text-green-600 font-semibold">FREE</span>
                            ) : (
                              `₹${order.shipping.toFixed(2)}`
                            )}
                          </span>
                        </div>
                        <div className="border-t border-gray-300 pt-2 flex justify-between font-bold text-neon-dark">
                          <span>Total</span>
                          <span>₹{order.total?.toFixed(2) || '0.00'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Address */}
                    {order.customer_address && (
                      <div>
                        <h4 className="font-bold text-neon-dark mb-3">Delivery Address</h4>
                        <div className="bg-gray-50 p-4 rounded-lg text-sm text-gray-700">
                          <p className="font-semibold">{order.customer_address.fullName}</p>
                          <p>{order.customer_address.address}</p>
                          <p>
                            {order.customer_address.city}, {order.customer_address.state}{' '}
                            {order.customer_address.postalCode}
                          </p>
                          <p className="mt-2">📞 {order.customer_address.phone}</p>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => navigate(`/product/${order.items?.[0]?.id}`)}
                        className="flex-1 bg-gray-300 text-neon-dark py-2 rounded-lg font-semibold hover:bg-gray-400 transition"
                      >
                        View Items
                      </button>
                      {canReturn(order) && (
                        <button
                          onClick={() =>
                            navigate('/return-order', { state: { order } })
                          }
                          className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2"
                        >
                          <RotateCcw size={18} />
                          Return Order
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
