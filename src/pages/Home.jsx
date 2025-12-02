import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ProductCard } from '../components/ProductCard';
import { CategoryCard } from '../components/CategoryCard';
import { FeatureCards } from '../components/FeatureCards';
import { CategoryGrid } from '../components/CategoryGrid';
import { ChevronRight } from 'lucide-react';

export const Home = () => {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch banners
        const { data: bannersData } = await supabase
          .from('banners')
          .select('*')
          .eq('active', true)
          .order('created_at', { ascending: false });
        setBanners(bannersData || []);

        // Fetch categories
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('*')
          .eq('active', true)
          .limit(6);
        setCategories(categoriesData || []);

        // Fetch featured products
        const { data: productsData } = await supabase
          .from('products')
          .select('*')
          .eq('active', true)
          .order('created_at', { ascending: false })
          .limit(8);
        setFeaturedProducts(productsData || []);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Auto-rotate banners
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner Slider */}
      {banners.length > 0 && (
        <div className="relative h-52 bg-gray-200 overflow-hidden">
          <div className="relative h-full">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  index === currentBannerIndex ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={banner.image_url}
                  alt={banner.title}
                  className="w-full h-full object-fit"
                />
                <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                  <div className="text-center text-white">
                   
                    {banner.link && (
                      <a
                        href={banner.link}
                        className="inline-block bg-neon-blue px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                      >
                        Shop Now
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Banner Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBannerIndex(index)}
                className={`w-3 h-3 rounded-full transition ${
                  index === currentBannerIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Feature Cards Section */}
        <FeatureCards />

        {/* Categories Section */}
        {categories.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-neon-dark">Shop by Category</h2>
              <a href="/products" className="text-neon-blue hover:text-blue-700 flex items-center gap-1">
                View All <ChevronRight size={20} />
              </a>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </section>
        )}

        {/* Featured Products Section */}
        {featuredProducts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-neon-dark">Featured Products</h2>
              <a href="/products" className="text-neon-blue hover:text-blue-700 flex items-center gap-1">
                View All <ChevronRight size={20} />
              </a>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="mt-16 bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Shop?</h2>
          <p className="text-lg mb-6">Discover thousands of quality products at unbeatable prices</p>
          <a
            href="/products"
            className="inline-block bg-white text-neon-blue px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            Start Shopping
          </a>
        </section>
      </div>
    </div>
  );
};
