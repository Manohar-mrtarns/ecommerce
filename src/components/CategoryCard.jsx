import React from 'react';
import { Link } from 'react-router-dom';

export const CategoryCard = ({ category }) => {
  return (
    <Link to={`/products?category=${category.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition overflow-hidden cursor-pointer">
        <div className="relative overflow-hidden bg-gray-100 h-40">
          <img
            src={category.image_url || 'https://via.placeholder.com/300x200'}
            alt={category.name}
            className="w-full h-full object-contain hover:scale-110 transition duration-300"
          />
        </div>
        <div className="p-4 text-center">
          <h3 className="font-semibold text-neon-dark">{category.name}</h3>
          {category.description && (
            <p className="text-xs text-gray-600 mt-1 line-clamp-2">{category.description}</p>
          )}
        </div>
      </div>
    </Link>
  );
};
