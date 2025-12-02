import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Package, Truck, MapPin, Calendar } from 'lucide-react';

export const OrderConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showAnimation, setShowAnimation] = useState(true);
  const [order, setOrder] = useState(null);

  // Get order from location state
  useEffect(() => {
    const state = location.state;
    if (state && state.order) {
      setOrder(state.order);
      // Auto-redirect after 5 seconds
      const timer = setTimeout(() => {
        navigate('/my-orders');
      }, 5000);
      return () => clearTimeout(timer);
    } else {
      // If no order data, redirect to home
      navigate('/');
    }
  }, [location, navigate]);

  if (!order) {
    return null;
  }

  // Calculate estimated delivery date (5-7 days from now)
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 5);
  const formattedDeliveryDate = deliveryDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Success Animation */}
        {showAnimation && (
          <div className="mb-8 flex justify-center">
            <div className="relative w-32 h-32">
              {/* Outer circle animation */}
              <div className="absolute inset-0 border-4 border-green-300 rounded-full animate-pulse"></div>
              
              {/* Middle circle animation */}
              <div className="absolute inset-2 border-4 border-green-200 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
              
              {/* Checkmark */}
              <div className="absolute inset-0 flex items-center justify-center">
                <CheckCircle size={80} className="text-green-500 animate-bounce" />
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-2xl p-8 md:p-12">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-green-600 mb-4">
              Order Confirmed! 🎉
            </h1>
            <p className="text-gray-600 text-lg">
              Thank you for your order. We're preparing your items for shipment.
            </p>
          </div>

          {/* Order Details Card */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6 mb-8 border-2 border-green-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Order ID */}
              <div className="flex items-center gap-4">
                <div className="bg-green-500 text-white p-3 rounded-full">
                  <Package size={24} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Order ID</p>
                  <p className="text-2xl font-bold text-neon-dark">
                    {order.id?.slice(0, 8).toUpperCase()}
                  </p>
                </div>
              </div>

              {/* Total Amount */}
              <div className="flex items-center gap-4">
                <div className="bg-blue-500 text-white p-3 rounded-full">
                  <span className="text-2xl font-bold">₹</span>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total Amount</p>
                  <p className="text-2xl font-bold text-neon-blue">
                    ₹{order.total?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>

              {/* Delivery Date */}
              <div className="flex items-center gap-4">
                <div className="bg-purple-500 text-white p-3 rounded-full">
                  <Calendar size={24} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Estimated Delivery</p>
                  <p className="text-lg font-bold text-neon-dark">
                    {formattedDeliveryDate}
                  </p>
                </div>
              </div>

              {/* Payment Method */}
              <div className="flex items-center gap-4">
                <div className="bg-orange-500 text-white p-3 rounded-full">
                  <Truck size={24} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Payment Method</p>
                  <p className="text-lg font-bold text-neon-dark">
                    {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          {order.customer_address && (
            <div className="bg-gray-50 rounded-lg p-6 mb-8 border-l-4 border-neon-blue">
              <div className="flex items-start gap-4">
                <MapPin size={24} className="text-neon-blue mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-bold text-neon-dark mb-2">Delivery Address</h3>
                  <p className="text-gray-700">
                    {order.customer_address.fullName}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {order.customer_address.address}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {order.customer_address.city}, {order.customer_address.state} {order.customer_address.postalCode}
                  </p>
                  <p className="text-gray-600 text-sm mt-2">
                    📞 {order.customer_address.phone}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8">
            <h3 className="font-bold text-neon-dark mb-4">Order Summary</h3>
            <div className="space-y-3">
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
                <span>Tax (18% GST)</span>
                <span>₹{(order.tax || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span className={order.shipping === 0 ? 'text-green-600 font-semibold' : ''}>
                  {order.shipping === 0 ? 'FREE' : `₹${order.shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="border-t-2 border-gray-300 pt-3 flex justify-between text-xl font-bold text-neon-dark">
                <span>Total</span>
                <span>₹{order.total?.toFixed(2) || '0.00'}</span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 border-l-4 border-neon-blue rounded-lg p-6 mb-8">
            <h3 className="font-bold text-neon-dark mb-3">What's Next?</h3>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-center gap-2">
                <span className="text-neon-blue font-bold">✓</span>
                We'll send you a confirmation email shortly
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-blue font-bold">✓</span>
                Your order will be packed and shipped within 24 hours
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-blue font-bold">✓</span>
                You'll receive tracking information via SMS and email
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-blue font-bold">✓</span>
                Expected delivery in 5-7 business days
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col md:flex-row gap-4">
            <button
              onClick={() => navigate('/my-orders')}
              className="flex-1 bg-neon-blue text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition"
            >
              View My Orders
            </button>
            <button
              onClick={() => navigate('/products')}
              className="flex-1 bg-gray-300 text-neon-dark py-3 rounded-lg font-bold hover:bg-gray-400 transition"
            >
              Continue Shopping
            </button>
          </div>

          {/* Auto-redirect message */}
          <p className="text-center text-gray-600 text-sm mt-6">
            Redirecting to My Orders in 5 seconds...
          </p>
        </div>
      </div>
    </div>
  );
};
