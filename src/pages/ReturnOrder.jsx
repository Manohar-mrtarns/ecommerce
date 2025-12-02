import React, { useState, useContext, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { AuthContext } from '../context/AuthContext';
import { RotateCcw, Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react';

export const ReturnOrder = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [comments, setComments] = useState('');
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [returnId, setReturnId] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const state = location.state;
    if (state && state.order) {
      setOrder(state.order);
    } else {
      navigate('/my-orders');
    }
  }, [location, navigate]);

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    setPhotos([...photos, ...files]);
  };

  const removePhoto = (index) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (!returnReason) {
        setMessage({ type: 'error', text: 'Please select a return reason' });
        setLoading(false);
        return;
      }

      // Create return record in database
      const { data: returnData, error: returnError } = await supabase
        .from('returns')
        .insert([
          {
            order_id: order.id,
            user_id: user.id,
            reason: returnReason,
            comments: comments,
            status: 'initiated',
          },
        ])
        .select()
        .single();

      if (returnError) throw returnError;

      // Upload photos if any
      if (photos.length > 0) {
        for (let i = 0; i < photos.length; i++) {
          const file = photos[i];
          const fileName = `${returnData.id}-${i}-${Date.now()}.jpg`;

          const { error: uploadError } = await supabase.storage
            .from('returns')
            .upload(fileName, file);

          if (uploadError) {
            console.error('Photo upload error:', uploadError);
          }
        }
      }

      // Update order status to RTO (Return To Origin)
      await supabase
        .from('orders')
        .update({ status: 'rto' })
        .eq('id', order.id);

      setReturnId(returnData.id);
      setSubmitted(true);
      setMessage({ type: 'success', text: 'Return initiated successfully!' });

      // Auto-redirect after 4 seconds
      setTimeout(() => {
        navigate('/my-orders');
      }, 4000);
    } catch (error) {
      console.error('Error submitting return:', error);
      setMessage({ type: 'error', text: 'Failed to submit return. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-neon-dark mb-8">Return Order</h1>

        {/* Success Animation */}
        {submitted && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-8 text-center max-w-md w-full animate-bounce">
              <div className="mb-4 flex justify-center">
                <div className="relative w-24 h-24">
                  {/* Outer circle animation */}
                  <div className="absolute inset-0 border-4 border-red-300 rounded-full animate-pulse"></div>
                  
                  {/* Checkmark */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <CheckCircle size={80} className="text-red-500" />
                  </div>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-neon-dark mb-2">Return Initiated!</h2>
              <p className="text-gray-600 mb-4">
                Your return request has been submitted successfully.
              </p>
              <p className="text-lg font-bold text-neon-blue mb-4">
                Return ID: {returnId?.slice(0, 8).toUpperCase()}
              </p>
              <p className="text-gray-600 text-sm">
                We'll process your return shortly. Redirecting to My Orders...
              </p>
            </div>
          </div>
        )}

        {/* Return Form */}
        {!submitted && (
          <form onSubmit={handleSubmitReturn} className="space-y-6">
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-neon-dark mb-4">Order Details</h2>
              <div className="space-y-2 text-gray-700">
                <p>
                  <span className="font-semibold">Order ID:</span> {order.id?.slice(0, 8).toUpperCase()}
                </p>
                <p>
                  <span className="font-semibold">Amount:</span> ₹{order.total?.toFixed(2) || '0.00'}
                </p>
                <p>
                  <span className="font-semibold">Status:</span> {order.status.toUpperCase()}
                </p>
              </div>
            </div>

            {/* Message Display */}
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

            {/* Return Reason */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <label className="block text-sm font-semibold text-neon-dark mb-3">
                Reason for Return *
              </label>
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20"
                required
              >
                <option value="">Select a reason</option>
                <option value="defective">Defective Product</option>
                <option value="wrong_item">Wrong Item Received</option>
                <option value="not_as_described">Not as Described</option>
                <option value="damaged">Damaged in Shipping</option>
                <option value="changed_mind">Changed My Mind</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Comments */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <label className="block text-sm font-semibold text-neon-dark mb-3">
                Additional Comments
              </label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Please describe the issue in detail..."
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 h-32 resize-none"
              />
              <p className="text-xs text-gray-600 mt-2">
                Provide as much detail as possible to help us process your return faster.
              </p>
            </div>

            {/* Photo Upload */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <label className="block text-sm font-semibold text-neon-dark mb-3">
                Upload Photos (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-neon-blue transition">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center gap-2">
                    <Upload size={32} className="text-neon-blue" />
                    <span className="text-sm text-gray-600">
                      Click to upload photos of the product/damage
                    </span>
                  </div>
                </label>
              </div>

              {/* Photo Preview */}
              {photos.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-neon-dark mb-2">
                    Uploaded Photos ({photos.length})
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(photo)}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/my-orders')}
                className="flex-1 bg-gray-300 text-neon-dark py-3 rounded-lg font-bold hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-red-500 text-white py-3 rounded-lg font-bold hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader size={20} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <RotateCcw size={20} />
                    Submit Return Request
                  </>
                )}
              </button>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border-l-4 border-neon-blue rounded-lg p-4">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Note:</span> You can return items within 6 days of delivery.
                Once submitted, our team will review your return request and contact you within 24 hours.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
