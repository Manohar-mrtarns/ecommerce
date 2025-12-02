import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Search, ShoppingCart, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { user, isAdmin, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();
  const cartCount = getCartCount();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setIsProfileOpen(false);
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-r from-neon-blue to-neon-purple rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <span className="text-xl font-bold text-neon-dark hidden sm:inline">NeonMart</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8">
            <Link to="/" className="text-neon-dark hover:text-neon-blue transition">Home</Link>
            <Link to="/products" className="text-neon-dark hover:text-neon-blue transition">Products</Link>
            <Link to="/about" className="text-neon-dark hover:text-neon-blue transition">About</Link>
            <Link to="/contact" className="text-neon-dark hover:text-neon-blue transition">Contact</Link>
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <div className="hidden sm:flex items-center bg-gray-100 rounded-lg px-3 py-2">
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent outline-none text-sm w-32"
              />
              <Search size={18} className="text-gray-500" />
            </div>

            {/* Cart Icon */}
            <Link to="/cart" className="relative">
              <ShoppingCart size={24} className="text-neon-dark hover:text-neon-blue transition" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-neon-pink text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <User size={24} className="text-neon-dark" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b">
                        <p className="text-sm font-semibold text-neon-dark">{user.email}</p>
                      </div>
                      {isAdmin ? (
                        <Link
                          to="/admin"
                          className="block px-4 py-2 text-neon-dark hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          Admin Dashboard
                        </Link>
                      ) : (
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-neon-dark hover:bg-gray-100"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          My Profile
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-neon-dark hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="block px-4 py-2 text-neon-dark hover:bg-gray-100"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Login
                      </Link>
                      <Link
                        to="/signup"
                        className="block px-4 py-2 text-neon-dark hover:bg-gray-100"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        Sign Up
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 flex flex-col gap-4">
            <Link to="/" className="text-neon-dark hover:text-neon-blue" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/products" className="text-neon-dark hover:text-neon-blue" onClick={() => setIsMenuOpen(false)}>Products</Link>
            <Link to="/about" className="text-neon-dark hover:text-neon-blue" onClick={() => setIsMenuOpen(false)}>About</Link>
            <Link to="/contact" className="text-neon-dark hover:text-neon-blue" onClick={() => setIsMenuOpen(false)}>Contact</Link>
          </nav>
        )}
      </div>
    </header>
  );
};
