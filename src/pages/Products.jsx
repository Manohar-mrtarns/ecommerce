import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { ProductCard } from '../components/ProductCard';
import { Filter, X } from 'lucide-react';

export const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch categories
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('*')
          .eq('active', true);
        setCategories(categoriesData || []);

        // Build query
        let query = supabase
          .from('products')
          .select('*')
          .eq('active', true);

        if (selectedCategory) {
          query = query.eq('category_id', selectedCategory);
        }

        if (inStockOnly) {
          query = query.gt('stock', 0);
        }

        const { data: productsData } = await query;

        // Filter by price and rating on client side
        let filtered = (productsData || []).filter((product) => {
          const price = product.discount ? product.price - product.discount : product.price;
          return (
            price >= priceRange[0] &&
            price <= priceRange[1] &&
            (product.rating || 0) >= minRating
          );
        });

        setProducts(filtered);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCategory, priceRange, minRating, inStockOnly]);

  // Pagination
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = products.slice(startIndex, startIndex + itemsPerPage);

  const handleFilterReset = () => {
    setSelectedCategory('');
    setPriceRange([0, 100000]);
    setMinRating(0);
    setInStockOnly(false);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-neon-dark">Products</h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center gap-2 bg-neon-blue text-white px-4 py-2 rounded-lg"
          >
            <Filter size={20} />
            Filters
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div
            className={`md:col-span-1 ${
              showFilters ? 'block' : 'hidden md:block'
            } bg-white rounded-lg shadow-md p-6 h-fit sticky top-20`}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-neon-dark">Filters</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="md:hidden"
              >
                <X size={20} />
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <h4 className="font-semibold text-neon-dark mb-3">Category</h4>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-neon-blue"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range Filter */}
            <div className="mb-6">
              <h4 className="font-semibold text-neon-dark mb-3">Price Range</h4>
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="100000"
                  value={priceRange[1]}
                  onChange={(e) => {
                    setPriceRange([priceRange[0], parseInt(e.target.value)]);
                    setCurrentPage(1);
                  }}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>₹{priceRange[0]}</span>
                  <span>₹{priceRange[1]}</span>
                </div>
              </div>
            </div>

            {/* Rating Filter */}
            <div className="mb-6">
              <h4 className="font-semibold text-neon-dark mb-3">Minimum Rating</h4>
              <select
                value={minRating}
                onChange={(e) => {
                  setMinRating(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-neon-blue"
              >
                <option value="0">All Ratings</option>
                <option value="1">1★ & above</option>
                <option value="2">2★ & above</option>
                <option value="3">3★ & above</option>
                <option value="4">4★ & above</option>
                <option value="5">5★ only</option>
              </select>
            </div>

            {/* Stock Filter */}
            <div className="mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    setCurrentPage(1);
                  }}
                  className="w-4 h-4"
                />
                <span className="text-neon-dark">In Stock Only</span>
              </label>
            </div>

            {/* Reset Filters */}
            <button
              onClick={handleFilterReset}
              className="w-full bg-gray-200 text-neon-dark px-4 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
            >
              Reset Filters
            </button>
          </div>

          {/* Products Grid */}
          <div className="md:col-span-3">
            {paginatedProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {paginatedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${
                          currentPage === page
                            ? 'bg-neon-blue text-white'
                            : 'bg-white text-neon-dark border border-gray-300 hover:border-neon-blue'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No products found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
