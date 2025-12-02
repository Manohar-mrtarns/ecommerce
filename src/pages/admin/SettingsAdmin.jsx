import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

export const SettingsAdmin = () => {
  const [settings, setSettings] = useState({
    app_name: 'NeonMart',
    app_description: '',
    app_logo_url: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    cashfree_api_key: '',
    cashfree_secret_key: '',
    facebook_url: '',
    instagram_url: '',
    twitter_url: '',
    linkedin_url: '',
    youtube_url: '',
    whatsapp_number: '',
    currency: 'INR',
    tax_percentage: 18,
    shipping_cost: 50,
    free_shipping_above: 500,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch settings from Supabase
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data, error } = await supabase
          .from('settings')
          .select('*')
          .limit(1)
          .single();

        if (error && error.code !== 'PGRST116') throw error;

        if (data) {
          setSettings(data);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setMessage({ type: 'error', text: 'Failed to load settings' });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage({ type: '', text: '' });

      // If no ID exists, insert instead of update
      if (!settings.id) {
        const { data, error } = await supabase
          .from('settings')
          .insert([{
            app_name: settings.app_name,
            app_description: settings.app_description,
            app_logo_url: settings.app_logo_url,
            email: settings.email,
            phone: settings.phone,
            address: settings.address,
            city: settings.city,
            state: settings.state,
            postal_code: settings.postal_code,
            country: settings.country,
            cashfree_api_key: settings.cashfree_api_key,
            cashfree_secret_key: settings.cashfree_secret_key,
            facebook_url: settings.facebook_url,
            instagram_url: settings.instagram_url,
            twitter_url: settings.twitter_url,
            linkedin_url: settings.linkedin_url,
            youtube_url: settings.youtube_url,
            whatsapp_number: settings.whatsapp_number,
            currency: settings.currency,
            tax_percentage: settings.tax_percentage,
            shipping_cost: settings.shipping_cost,
            free_shipping_above: settings.free_shipping_above,
          }])
          .select()
          .single();

        if (error) throw error;
        if (data) setSettings(data);
      } else {
        const { error } = await supabase
          .from('settings')
          .update({
            app_name: settings.app_name,
            app_description: settings.app_description,
            app_logo_url: settings.app_logo_url,
            email: settings.email,
            phone: settings.phone,
            address: settings.address,
            city: settings.city,
            state: settings.state,
            postal_code: settings.postal_code,
            country: settings.country,
            cashfree_api_key: settings.cashfree_api_key,
            cashfree_secret_key: settings.cashfree_secret_key,
            facebook_url: settings.facebook_url,
            instagram_url: settings.instagram_url,
            twitter_url: settings.twitter_url,
            linkedin_url: settings.linkedin_url,
            youtube_url: settings.youtube_url,
            whatsapp_number: settings.whatsapp_number,
            currency: settings.currency,
            tax_percentage: settings.tax_percentage,
            shipping_cost: settings.shipping_cost,
            free_shipping_above: settings.free_shipping_above,
            updated_at: new Date(),
          })
          .eq('id', settings.id);

        if (error) throw error;
      }

      setMessage({ type: 'success', text: 'Settings saved successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin text-neon-blue" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-neon-dark">Settings</h1>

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

      {/* Site Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-neon-dark mb-6">Site Information</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              App Name
            </label>
            <input
              type="text"
              name="app_name"
              value={settings.app_name}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={settings.email}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Phone
            </label>
            <input
              type="tel"
              name="phone"
              value={settings.phone}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              WhatsApp Number
            </label>
            <input
              type="tel"
              name="whatsapp_number"
              value={settings.whatsapp_number}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Description
            </label>
            <textarea
              name="app_description"
              value={settings.app_description}
              onChange={handleInputChange}
              rows="3"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Address
            </label>
            <input
              type="text"
              name="address"
              value={settings.address}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              City
            </label>
            <input
              type="text"
              name="city"
              value={settings.city}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              State
            </label>
            <input
              type="text"
              name="state"
              value={settings.state}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Postal Code
            </label>
            <input
              type="text"
              name="postal_code"
              value={settings.postal_code}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Country
            </label>
            <input
              type="text"
              name="country"
              value={settings.country}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>
        </div>
      </div>

      {/* Payment Gateway */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-neon-dark mb-6">Payment Gateway (Cashfree)</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Cashfree API Key
            </label>
            <input
              type="password"
              name="cashfree_api_key"
              value={settings.cashfree_api_key}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Cashfree Secret Key
            </label>
            <input
              type="password"
              name="cashfree_secret_key"
              value={settings.cashfree_secret_key}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>
        </div>

        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            ⚠️ <strong>Security Note:</strong> Keep your API keys secure. Never share them publicly.
          </p>
        </div>
      </div>

      {/* Shipping & Tax */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-neon-dark mb-6">Shipping & Tax</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Currency
            </label>
            <select
              name="currency"
              value={settings.currency}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Tax Percentage (%)
            </label>
            <input
              type="number"
              name="tax_percentage"
              value={settings.tax_percentage}
              onChange={handleInputChange}
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Shipping Cost
            </label>
            <input
              type="number"
              name="shipping_cost"
              value={settings.shipping_cost}
              onChange={handleInputChange}
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Free Shipping Above
            </label>
            <input
              type="number"
              name="free_shipping_above"
              value={settings.free_shipping_above}
              onChange={handleInputChange}
              step="0.01"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-neon-dark mb-6">Social Media Links</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Facebook
            </label>
            <input
              type="url"
              name="facebook_url"
              value={settings.facebook_url}
              onChange={handleInputChange}
              placeholder="https://facebook.com/..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Instagram
            </label>
            <input
              type="url"
              name="instagram_url"
              value={settings.instagram_url}
              onChange={handleInputChange}
              placeholder="https://instagram.com/..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              Twitter
            </label>
            <input
              type="url"
              name="twitter_url"
              value={settings.twitter_url}
              onChange={handleInputChange}
              placeholder="https://twitter.com/..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              LinkedIn
            </label>
            <input
              type="url"
              name="linkedin_url"
              value={settings.linkedin_url}
              onChange={handleInputChange}
              placeholder="https://linkedin.com/..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-neon-dark mb-2">
              YouTube
            </label>
            <input
              type="url"
              name="youtube_url"
              value={settings.youtube_url}
              onChange={handleInputChange}
              placeholder="https://youtube.com/..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2 outline-none focus:border-neon-blue"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-neon-blue text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <Loader size={20} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={20} />
              Save Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default SettingsAdmin;
