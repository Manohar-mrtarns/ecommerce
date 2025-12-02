import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { CreditCard, Loader } from 'lucide-react';

export const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [formData, setFormData] = useState({
    fullName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  });

  // Calculate discounts
  const calculateDiscounts = () => {
    let buy2Discount = 0;
    let onlineDiscount = 0;

    cart.forEach(item => {
      if (item.quantity >= 2 && item.discount_buy2) {
        buy2Discount += item.discount_buy2;
      }
      if (paymentMethod === 'online' && item.discount_online) {
        onlineDiscount += item.discount_online;
      }
    });

    return { buy2Discount, onlineDiscount };
  };

  const taxRate = 0.18;
  const subtotal = getCartTotal();
  const { buy2Discount, onlineDiscount } = calculateDiscounts();
  const totalDiscount = buy2Discount + onlineDiscount;
  const taxableAmount = subtotal - totalDiscount;
  const tax = taxableAmount * taxRate;
  const shipping = taxableAmount > 500 ? 0 : 50;
  const total = taxableAmount + tax + shipping;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Create order in database
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user.id,
            customer_name: formData.fullName,
            total: total,
            status: 'pending',
            items: cart,
            payment_method: paymentMethod,
            customer_address: {
              fullName: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              address: formData.address,
              city: formData.city,
              state: formData.state,
              postalCode: formData.postalCode,
            },
            subtotal: subtotal,
            discount: totalDiscount,
            tax: tax,
            shipping: shipping,
          },
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      // Update order status to confirmed
      await supabase
        .from('orders')
        .update({ status: 'confirmed' })
        .eq('id', orderData.id);

      // Clear cart
      clearCart();

      // Redirect to order confirmation page with order data
      navigate('/order-confirmation', {
        state: { order: orderData },
      });
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-600 text-lg mb-6">Your cart is empty</p>
            <button
              onClick={() => navigate('/products')}
              className="inline-block bg-neon-blue text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-neon-dark mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handlePayment} className="space-y-6">
              {/* Shipping Information */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-neon-dark mb-6">Shipping Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                  <input
                    type="text"
                    name="postalCode"
                    placeholder="Postal Code"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                </div>

                <textarea
                  name="address"
                  placeholder="Street Address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 mt-4"
                  rows="3"
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <input
                    type="text"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                  <input
                    type="text"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                    required
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-neon-dark mb-6">Payment Method</h2>

                <div className="space-y-4">
                  <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    paymentMethod === 'cod' ? 'border-neon-blue bg-blue-50' : 'border-gray-300 bg-gray-50'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="cod" 
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4" 
                    />
                    <div className="ml-4">
                      <p className="font-semibold text-neon-dark">Cash on Delivery</p>
                      <p className="text-sm text-gray-600">Pay when you receive your order</p>
                    </div>
                  </label>

                  <label className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                    paymentMethod === 'online' ? 'border-neon-blue bg-blue-50' : 'border-gray-300 bg-gray-50'
                  }`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="online" 
                      checked={paymentMethod === 'online'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4" 
                    />
                    <div className="ml-4 flex items-center gap-2">
                      <CreditCard size={24} className="text-neon-blue" />
                      <div>
                        <p className="font-semibold text-neon-dark">Online Payment</p>
                        <p className="text-sm text-gray-600">Credit/Debit Card, UPI, Wallet</p>
                        {onlineDiscount > 0 && (
                          <p className="text-sm text-green-600 font-semibold">Get ₹{onlineDiscount} off!</p>
                        )}
                      </div>
                    </div>
                  </label>

                  {paymentMethod === 'online' && (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        💡 <strong>Note:</strong> This is a demo checkout. Actual payment processing will be handled by Cashfree.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-neon-blue text-white py-4 rounded-lg font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard size={20} />
                    Pay ₹{total.toFixed(2)}
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-xl font-bold text-neon-dark mb-6">Order Summary</h2>

              {/* Items */}
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {cart.map((item) => {
                  const itemPrice = item.discount ? item.price - item.discount : item.price;
                  return (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div>
                        <p className="font-semibold text-neon-dark">{item.name}</p>
                        <p className="text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-semibold text-neon-blue">
                        ₹{(itemPrice * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Totals */}
              <div className="border-t border-gray-300 pt-4 space-y-3">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                {buy2Discount > 0 && (
                  <div className="flex justify-between text-red-600 font-semibold">
                    <span>Buy 2 Discount</span>
                    <span>-₹{buy2Discount.toFixed(2)}</span>
                  </div>
                )}

                {onlineDiscount > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span>Online Discount</span>
                    <span>-₹{onlineDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-700">
                  <span>Tax (18% GST)</span>
                  <span>₹{tax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-semibold' : ''}>
                    {shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>

                <div className="border-t border-gray-300 pt-3 flex justify-between text-lg font-bold text-neon-dark">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Security Badge */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-600">
                <p>🔒 Secure checkout powered by Cashfree</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
