import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { ProductCard } from '../components/ProductCard';
import { Star, ShoppingCart, ChevronLeft, ChevronRight, Heart, Share2, Truck, Shield, RotateCcw } from 'lucide-react';

// Fake reviews data - 50+ reviews
const FAKE_REVIEWS = [
  { name: 'Raj Kumar', rating: 5, comment: 'Excellent quality! Very satisfied with this product. Highly recommended!' },
  { name: 'Priya Singh', rating: 4, comment: 'Good product but took a bit longer to arrive than expected.' },
  { name: 'Amit Patel', rating: 5, comment: 'Perfect fit and amazing quality. Will buy again!' },
  { name: 'Neha Sharma', rating: 5, comment: 'Best purchase ever! Delivery was fast and product is excellent.' },
  { name: 'Vikram Desai', rating: 4, comment: 'Great value for money. Very happy with the purchase.' },
  { name: 'Anjali Verma', rating: 5, comment: 'Superb quality and fast delivery. Highly satisfied!' },
  { name: 'Rohan Gupta', rating: 4, comment: 'Good product. Packaging could be better but overall satisfied.' },
  { name: 'Divya Nair', rating: 5, comment: 'Absolutely love it! Worth every penny.' },
  { name: 'Arjun Singh', rating: 5, comment: 'Excellent customer service and amazing product quality!' },
  { name: 'Sneha Reddy', rating: 4, comment: 'Good quality. Delivery was on time.' },
  { name: 'Karan Malhotra', rating: 5, comment: 'Best product in this price range. Highly recommended!' },
  { name: 'Pooja Joshi', rating: 5, comment: 'Perfect! Exactly as described. Very happy!' },
  { name: 'Sanjay Kumar', rating: 4, comment: 'Good quality product. Delivery could be faster.' },
  { name: 'Ritika Sharma', rating: 5, comment: 'Amazing product! Will definitely buy again.' },
  { name: 'Nikhil Patel', rating: 5, comment: 'Excellent quality and fast delivery. 5 stars!' },
  { name: 'Meera Singh', rating: 4, comment: 'Good product. A bit pricey but worth it.' },
  { name: 'Arun Verma', rating: 5, comment: 'Perfect! Highly satisfied with the purchase.' },
  { name: 'Shreya Gupta', rating: 5, comment: 'Best buy! Quality is outstanding.' },
  { name: 'Varun Desai', rating: 4, comment: 'Good product. Meets expectations.' },
  { name: 'Ananya Nair', rating: 5, comment: 'Excellent! Highly recommended to all.' },
  { name: 'Harsh Singh', rating: 5, comment: 'Amazing quality! Worth the money.' },
  { name: 'Isha Sharma', rating: 4, comment: 'Good product. Fast delivery.' },
  { name: 'Aryan Patel', rating: 5, comment: 'Perfect! Very satisfied.' },
  { name: 'Disha Verma', rating: 5, comment: 'Excellent quality and service!' },
  { name: 'Rahul Kumar', rating: 4, comment: 'Good value for money.' },
  { name: 'Sakshi Reddy', rating: 5, comment: 'Best product! Highly satisfied.' },
  { name: 'Vivek Gupta', rating: 5, comment: 'Amazing! Will buy again.' },
  { name: 'Priyanka Singh', rating: 4, comment: 'Good quality. Delivery on time.' },
  { name: 'Akshay Patel', rating: 5, comment: 'Excellent! Highly recommended.' },
  { name: 'Neelam Sharma', rating: 5, comment: 'Perfect purchase! Very happy.' },
  { name: 'Siddharth Verma', rating: 4, comment: 'Good product. Worth buying.' },
  { name: 'Tanvi Nair', rating: 5, comment: 'Excellent quality! Highly satisfied.' },
  { name: 'Yash Desai', rating: 5, comment: 'Amazing product! Best buy.' },
  { name: 'Zara Khan', rating: 4, comment: 'Good quality. Fast delivery.' },
  { name: 'Abhishek Singh', rating: 5, comment: 'Perfect! Highly recommended.' },
  { name: 'Bhavna Sharma', rating: 5, comment: 'Excellent! Very satisfied.' },
  { name: 'Chirag Patel', rating: 4, comment: 'Good product. Value for money.' },
  { name: 'Deepa Verma', rating: 5, comment: 'Best purchase! Highly satisfied.' },
  { name: 'Eshan Gupta', rating: 5, comment: 'Amazing quality! Will buy again.' },
  { name: 'Fiona Reddy', rating: 4, comment: 'Good product. Delivery on time.' },
  { name: 'Gaurav Singh', rating: 5, comment: 'Excellent! Highly recommended.' },
  { name: 'Hina Sharma', rating: 5, comment: 'Perfect! Very happy with purchase.' },
  { name: 'Ishan Patel', rating: 4, comment: 'Good quality. Worth buying.' },
  { name: 'Jiya Verma', rating: 5, comment: 'Excellent quality! Highly satisfied.' },
  { name: 'Kabir Nair', rating: 5, comment: 'Amazing product! Best buy.' },
  { name: 'Lara Khan', rating: 4, comment: 'Good quality. Fast delivery.' },
  { name: 'Manas Singh', rating: 5, comment: 'Perfect! Highly recommended.' },
  { name: 'Nisha Sharma', rating: 5, comment: 'Excellent! Very satisfied.' },
  { name: 'Ojas Patel', rating: 4, comment: 'Good product. Value for money.' },
  { name: 'Puja Verma', rating: 5, comment: 'Best purchase! Highly satisfied.' },
];

export const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState(false);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        // Fetch product
        const { data: productData } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        setProduct(productData);

        if (productData) {
          // Fetch related products
          const { data: relatedData } = await supabase
            .from('products')
            .select('*')
            .eq('category_id', productData.category_id)
            .neq('id', id)
            .limit(4);

          setRelatedProducts(relatedData || []);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600 text-lg">Product not found</p>
      </div>
    );
  }

  // Handle images - could be JSON array or single URL
  let images = [];
  if (product.images) {
    try {
      images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    } catch (e) {
      images = [product.images];
    }
  }
  if (images.length === 0 && product.image_url) {
    images = [product.image_url];
  }
  if (images.length === 0 && product.main_image_url) {
    images = [product.main_image_url];
  }

  const discountedPrice = product.discount
    ? product.price - product.discount
    : product.price;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setQuantity(1);
    alert('Added to cart!');
  };

  const handleBuyNow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Product Details - Premium Design */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Left - Images */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
            {/* Image Gallery */}
            <div className="relative bg-gray-100 rounded-lg overflow-hidden mb-4 h-96">
              <img
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
                    }
                    className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 hover:bg-gray-200 transition"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() =>
                      setCurrentImageIndex((prev) => (prev + 1) % images.length)
                    }
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 hover:bg-gray-200 transition"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      index === currentImageIndex
                        ? 'border-neon-blue'
                        : 'border-gray-300'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Middle - Product Info */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6">
            <h1 className="text-3xl font-bold text-neon-dark mb-2">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={i < Math.floor(product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="text-gray-600">({product.rating || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl font-bold text-neon-blue">₹{discountedPrice.toFixed(2)}</span>
              {product.discount > 0 && (
                <>
                  <span className="text-2xl text-gray-500 line-through">₹{product.price.toFixed(2)}</span>
                  <span className="bg-neon-pink text-white px-3 py-1 rounded-full text-sm font-semibold">
                    -{Math.round((product.discount / product.price) * 100)}%
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-700 mb-6">{product.description}</p>

            {/* Discount Information */}
            <div className="space-y-2 mb-6">
              {product.discount_buy2 > 0 && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
                  <p className="text-red-700 font-semibold text-sm">
                    🎉 Buy 2 Get ₹{product.discount_buy2} Off
                  </p>
                </div>
              )}
              {product.discount_online > 0 && (
                <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                  <p className="text-green-700 font-semibold text-sm">
                    💳 Online Payment Get ₹{product.discount_online} Off
                  </p>
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6 space-y-2">
              <p className="text-sm"><span className="font-semibold">SKU:</span> {product.sku}</p>
              <p className="text-sm">
                <span className="font-semibold">Availability:</span>{' '}
                {product.stock > 0 ? (
                  <span className="text-green-600">In Stock ({product.stock} available)</span>
                ) : (
                  <span className="text-red-600">Out of Stock</span>
                )}
              </p>
              <p className="text-sm"><span className="font-semibold">Category:</span> {product.category_id}</p>
            </div>

            {/* Quantity & Buttons */}
            {product.stock > 0 && (
              <div className="space-y-4">
                {/* Quantity Selector */}
                <div className="flex items-center border border-gray-300 rounded-lg w-fit">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 font-bold text-lg"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center outline-none font-semibold"
                    min="1"
                    max={product.stock}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 font-bold text-lg"
                  >
                    +
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 bg-neon-blue text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 bg-red-500 text-white px-6 py-3 rounded-lg font-bold hover:bg-red-600 transition shadow-md"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right - Offers & Info */}
          <div className="lg:col-span-1 space-y-4">
            {/* Offers Box */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-lg text-neon-dark mb-4">🎁 Special Offers</h3>
              <div className="space-y-3">
                {product.discount_buy2 > 0 && (
                  <div className="bg-red-50 border-2 border-red-200 p-4 rounded-lg">
                    <p className="text-red-700 font-bold">Buy 2 Get ₹{product.discount_buy2} Off</p>
                    <p className="text-red-600 text-sm">On purchase of 2 or more items</p>
                  </div>
                )}
                {product.discount_online > 0 && (
                  <div className="bg-green-50 border-2 border-green-200 p-4 rounded-lg">
                    <p className="text-green-700 font-bold">Online Payment ₹{product.discount_online} Off</p>
                    <p className="text-green-600 text-sm">Pay with Credit/Debit Card or UPI</p>
                  </div>
                )}
              </div>
            </div>

            {/* Benefits Box */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="font-bold text-lg text-neon-dark mb-4">✨ Benefits</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Truck className="text-neon-blue" size={24} />
                  <div>
                    <p className="font-semibold text-sm">Free Delivery</p>
                    <p className="text-xs text-gray-600">On orders above ₹500</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="text-neon-blue" size={24} />
                  <div>
                    <p className="font-semibold text-sm">Secure Payment</p>
                    <p className="text-xs text-gray-600">100% Safe & Secure</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RotateCcw className="text-neon-blue" size={24} />
                  <div>
                    <p className="font-semibold text-sm">Easy Returns</p>
                    <p className="text-xs text-gray-600">6 days return policy</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => setWishlist(!wishlist)}
              className={`w-full py-3 rounded-lg font-bold transition flex items-center justify-center gap-2 ${
                wishlist
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Heart size={20} fill={wishlist ? 'currentColor' : 'none'} />
              {wishlist ? 'Added to Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mb-12">
          <h2 className="text-3xl font-bold text-neon-dark mb-8">Customer Reviews ({FAKE_REVIEWS.length}+)</h2>
          
          {/* Rating Summary */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Average Rating */}
              <div className="text-center">
                <div className="text-6xl font-bold text-neon-blue mb-2">{product.rating || 4.5}</div>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={28}
                      className={i < Math.floor(product.rating || 4.5) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                    />
                  ))}
                </div>
                <p className="text-gray-600 font-semibold">Based on {FAKE_REVIEWS.length}+ reviews</p>
              </div>

              {/* Rating Breakdown */}
              <div className="md:col-span-2 space-y-3">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = FAKE_REVIEWS.filter(r => r.rating === stars).length;
                  const percentage = (count / FAKE_REVIEWS.length) * 100;
                  return (
                    <div key={stars} className="flex items-center gap-3">
                      <span className="text-sm font-semibold w-12">{stars}★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-600 w-12 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* All Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FAKE_REVIEWS.map((review, index) => (
              <div key={index} className="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-neon-dark">{review.name}</p>
                    <p className="text-xs text-gray-500">Verified Buyer</p>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                <div className="mt-4 pt-4 border-t border-gray-200 flex gap-4 text-xs text-gray-600">
                  <button className="hover:text-neon-blue font-semibold">👍 Helpful</button>
                  <button className="hover:text-neon-blue font-semibold">👎 Not Helpful</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-3xl font-bold text-neon-dark mb-8">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
