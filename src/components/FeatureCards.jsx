import React from 'react';
import { Truck, Lock, TrendingDown, Award } from 'lucide-react';

export const FeatureCards = () => {
  const features = [
    {
      icon: Truck,
      title: 'Fast Delivery',
      description: 'Quick and reliable shipping to your doorstep',
      color: 'from-blue-50 to-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      icon: Lock,
      title: 'Secure Payment',
      description: '100% secure and encrypted transactions',
      color: 'from-green-50 to-green-100',
      iconColor: 'text-green-600',
    },
    {
      icon: TrendingDown,
      title: 'Best Prices',
      description: 'Unbeatable prices on premium products',
      color: 'from-purple-50 to-purple-100',
      iconColor: 'text-purple-600',
    },
    {
      icon: Award,
      title: 'Quality Assured',
      description: 'Premium quality products guaranteed',
      color: 'from-orange-50 to-orange-100',
      iconColor: 'text-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 py-8 md:py-12">
      {features.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <div
            key={index}
            className={`bg-gradient-to-br ${feature.color} rounded-lg p-6 md:p-8 text-center hover:shadow-lg transition duration-300`}
          >
            <div className="flex justify-center mb-4">
              <div className={`p-3 md:p-4 bg-white rounded-full ${feature.iconColor}`}>
                <Icon size={28} />
              </div>
            </div>
            <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">
              {feature.title}
            </h3>
            <p className="text-sm md:text-base text-gray-600">
              {feature.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default FeatureCards;
