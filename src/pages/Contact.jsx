import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-neon-blue to-neon-purple text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Contact Us</h1>
          <p className="text-lg text-gray-100">
            We'd love to hear from you. Get in touch with us today!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h2 className="text-3xl font-bold text-neon-dark mb-8">Get In Touch</h2>

            <div className="space-y-8">
              {/* Email */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-neon-blue text-white rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-neon-dark mb-1">Email</h3>
                  <p className="text-gray-600">NeonMart@gmail.com</p>
                  <p className="text-gray-600 text-sm">We'll respond within 24 hours</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-neon-purple text-white rounded-lg flex items-center justify-center flex-shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-neon-dark mb-1">Phone</h3>
                  <p className="text-gray-600">+91 8211982304</p>
                  <p className="text-gray-600 text-sm">WhatsApp available</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex gap-4">
                <div className="w-12 h-12 bg-neon-pink text-white rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-neon-dark mb-1">Address</h3>
                  <p className="text-gray-600">123 Business St</p>
                  <p className="text-gray-600">Indore, India</p>
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="mt-12">
              <h3 className="text-2xl font-bold text-neon-dark mb-6">Frequently Asked Questions</h3>
              <div className="space-y-4">
                {[
                  {
                    q: 'What is your return policy?',
                    a: 'We offer 30-day returns on all products in original condition.',
                  },
                  {
                    q: 'How long does shipping take?',
                    a: 'Standard shipping takes 3-5 business days. Express shipping available.',
                  },
                  {
                    q: 'Do you offer international shipping?',
                    a: 'Currently, we ship within India. International shipping coming soon.',
                  },
                  {
                    q: 'What payment methods do you accept?',
                    a: 'We accept credit cards, debit cards, and digital wallets via Cashfree.',
                  },
                ].map((faq, index) => (
                  <details key={index} className="bg-white rounded-lg p-4 cursor-pointer">
                    <summary className="font-semibold text-neon-dark">
                      {faq.q}
                    </summary>
                    <p className="text-gray-600 mt-2">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-2xl font-bold text-neon-dark mb-6">Send us a Message</h2>

              {submitted && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
                  Thank you! Your message has been sent successfully.
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-neon-dark mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 transition"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-semibold text-neon-dark mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 transition"
                    required
                  />
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-semibold text-neon-dark mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="How can we help?"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 transition"
                    required
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-neon-dark mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Your message here..."
                    rows="5"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue focus:ring-opacity-20 transition resize-none"
                    required
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-neon-blue text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  <Send size={20} />
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
