import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export const CategoryGrid = ({ categories = [] }) => {
  return (
    <div className="py-8 md:py-12">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-neon-dark">Shop by Category</h2>
        <Link to="/products" className="flex items-center gap-2 text-neon-blue hover:text-blue-700 transition">
          View All <ChevronRight size={20} />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/products?category=${category.id}`}
            className="group"
          >
            <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition duration-300 h-full">
              {/* Category Image */}
              <div className="relative w-full h-32 md:h-40 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neon-blue to-neon-purple">
                    <span className="text-5xl md:text-6xl">
                      {category.icon || '📦'}
                    </span>
                  </div>
                )}
              </div>

              {/* Category Info */}
              <div className="p-4 md:p-6 text-center">
                <h3 className="text-base md:text-lg font-bold text-neon-dark mb-1 group-hover:text-neon-blue transition">
                  {category.name}
                </h3>
                <p className="text-xs md:text-sm text-gray-600">
                  {category.product_count || 'Shop now'} →
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryGrid;
