import React, { useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

export const Footer = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    setEmail('');
  };

  return (
    <footer className="bg-neon-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">N</span>
              </div>
              NeonMart
            </h3>
            <p className="text-gray-400 text-sm">
              Your ultimate e-commerce partner for quality products and fast delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><a href="/" className="hover:text-neon-blue transition">Home</a></li>
              <li><a href="/products" className="hover:text-neon-blue transition">Products</a></li>
              <li><a href="/about" className="hover:text-neon-blue transition">About Us</a></li>
              <li><a href="/contact" className="hover:text-neon-blue transition">Contact</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><a href="#" className="hover:text-neon-blue transition">FAQ</a></li>
              <li><a href="#" className="hover:text-neon-blue transition">Shipping Info</a></li>
              <li><a href="#" className="hover:text-neon-blue transition">Returns</a></li>
              <li><a href="#" className="hover:text-neon-blue transition">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3 text-gray-400 text-sm">
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <span>NeonMart@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>+91 8211982304 (only whatsapp no.)</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                <span>123 Business St, Indore, India</span>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter */}
        {/* <div className="bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg p-6 mb-8">
          <h4 className="font-semibold mb-2">Subscribe to Our Newsletter</h4>
          <p className="text-gray-200 text-sm mb-4">Get the latest updates on new products and upcoming sales</p>
          <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="flex-1 px-4 py-2 rounded-lg text-neon-dark outline-none"
              required
            />
            <button
              type="submit"
              className="bg-white text-neon-blue px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
            >
              Subscribe
            </button>
          </form>
        </div> */}

        {/* Social Links & Copyright */}
        <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex gap-4 mb-4 md:mb-0">
            <a href="#" className="text-gray-400 hover:text-neon-blue transition">
              <Facebook size={20} />
            </a>
            <a href="#" className="text-gray-400 hover:text-neon-blue transition">
              <Instagram size={20} />
            </a>
            <a href="#" className="text-gray-400 hover:text-neon-blue transition">
              <Twitter size={20} />
            </a>
          </div>
          <p className="text-gray-400 text-sm">© 2025 NeonMart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
