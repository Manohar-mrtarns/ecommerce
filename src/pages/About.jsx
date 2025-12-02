import React from 'react';
import { Heart, Zap, Shield, Users } from 'lucide-react';

export const About = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-neon-blue to-neon-purple text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">About NeonMart</h1>
          <p className="text-lg text-gray-100">
            Your trusted e-commerce partner for quality products and exceptional service
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Who We Are */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-neon-dark mb-6">Who We Are</h2>
          <p className="text-gray-700 text-lg leading-relaxed mb-4">
            NeonMart is a leading e-commerce platform dedicated to providing customers with a
            seamless shopping experience. Founded with a vision to revolutionize online retail, we
            pride ourselves on offering quality products at competitive prices with exceptional
            customer service.
          </p>
          <p className="text-gray-700 text-lg leading-relaxed">
            Our mission is to make shopping convenient, affordable, and enjoyable for everyone.
            With a wide range of products and a commitment to excellence, we strive to be your
            preferred online shopping destination.
          </p>
        </section>

        {/* Our Values */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-neon-dark mb-8">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Customer First',
                description: 'Your satisfaction is our priority',
              },
              {
                icon: Zap,
                title: 'Innovation',
                description: 'Constantly improving our services',
              },
              {
                icon: Shield,
                title: 'Trust & Security',
                description: 'Your data is safe with us',
              },
              {
                icon: Users,
                title: 'Community',
                description: 'Building relationships with customers',
              },
            ].map((value, index) => {
              const Icon = value.icon;
              return (
                <div
                  key={index}
                  className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg transition"
                >
                  <Icon className="w-12 h-12 text-neon-blue mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-neon-dark mb-2">{value.title}</h3>
                  <p className="text-gray-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* By The Numbers */}
        <section className="mb-16 bg-white rounded-lg shadow-md p-12">
          <h2 className="text-3xl font-bold text-neon-dark mb-8 text-center">By The Numbers</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '100k+', label: 'Happy Customers' },
              { number: '50k+', label: 'Products' },
              { number: '24/7', label: 'Customer Support' },
              { number: '99%', label: 'Satisfaction Rate' },
            ].map((stat, index) => (
              <div key={index}>
                <p className="text-4xl font-bold text-neon-blue mb-2">{stat.number}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section>
          <h2 className="text-3xl font-bold text-neon-dark mb-8">Why Choose NeonMart?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                title: 'Wide Selection',
                description: 'Browse through thousands of products across multiple categories',
              },
              {
                title: 'Competitive Prices',
                description: 'Get the best deals and regular discounts on your favorite items',
              },
              {
                title: 'Fast Delivery',
                description: 'Quick and reliable shipping to your doorstep',
              },
              {
                title: 'Secure Payment',
                description: 'Multiple payment options with secure transactions',
              },
              {
                title: 'Easy Returns',
                description: 'Hassle-free returns and refunds within 30 days',
              },
              {
                title: 'Expert Support',
                description: 'Dedicated customer support team ready to help',
              },
            ].map((reason, index) => (
              <div key={index} className="flex gap-4">
                <div className="w-8 h-8 bg-neon-blue text-white rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  ✓
                </div>
                <div>
                  <h3 className="font-semibold text-neon-dark mb-2">{reason.title}</h3>
                  <p className="text-gray-600">{reason.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
