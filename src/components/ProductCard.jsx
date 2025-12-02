import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, Zap } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    addToCart(product);
    navigate('/checkout');
  };

  const discountedPrice = product.discount
    ? product.price - product.discount
    : product.price;

  return (
    <Link to={`/product/${product.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition overflow-hidden h-full">
        {/* Image Container */}
        <div className="relative overflow-hidden bg-gray-100 h-48">
          <img
            src={product.image_url || product.main_image_url || 'https://via.placeholder.com/300x200'}
            alt={product.name}
            className="w-full h-full object-cover hover:scale-110 transition duration-300"
          />
          
          {/* Discount Badges */}
          <div className="absolute top-2 right-2 space-y-2">
            {product.discount_buy2 > 0 && (
              <div className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                Buy 2 Get ₹{product.discount_buy2} Off
              </div>
            )}
            {product.discount_online > 0 && (
              <div className="bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                Online ₹{product.discount_online} Off
              </div>
            )}
          </div>

          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <span className="text-white font-bold">Out of Stock</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-neon-dark truncate">{product.name}</h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.floor(product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                />
              ))}
            </div>
            <span className="text-xs text-gray-600">({product.rating || 0})</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-2 mt-3">
            <span className="text-lg font-bold text-neon-blue">₹{discountedPrice.toFixed(2)}</span>
            {product.discount > 0 && (
              <span className="text-sm text-gray-500 line-through">₹{product.price.toFixed(2)}</span>
            )}
          </div>

          {/* Stock Status */}
          <p className="text-xs text-gray-600 mt-2">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-1 transition text-sm ${
                product.stock === 0
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-neon-blue text-white hover:bg-blue-700'
              }`}
            >
              <ShoppingCart size={16} />
              Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className={`flex-1 py-2 rounded-lg font-semibold flex items-center justify-center gap-1 transition text-sm ${
                product.stock === 0
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-red-500 text-white hover:bg-red-600'
              }`}
            >
              <Zap size={16} />
              Buy
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};
