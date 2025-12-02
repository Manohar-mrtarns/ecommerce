import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Generate simple UUID
  const generateId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  // Check if user exists in localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setIsAdmin(userData.role === 'admin');
    }
    setLoading(false);
  }, []);

  // Signup - Just write to users table
  const signup = async (email, password, fullName) => {
    try {
      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email)
        .single();

      if (existingUser) {
        throw new Error('Email already registered. Please login instead.');
      }

      const userId = generateId();
      
      // Create user in users table (no auth)
      const { data, error } = await supabase.from('users').insert({
        id: userId,
        email,
        full_name: fullName,
        role: 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }).select().single();

      if (error) {
        console.error('Signup error:', error);
        if (error.message?.includes('duplicate')) {
          throw new Error('Email already registered. Please login instead.');
        }
        throw error;
      }

      // Store in localStorage
      const userData = {
        id: data.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
      };
      localStorage.setItem('currentUser', JSON.stringify(userData));
      setUser(userData);
      setIsAdmin(data.role === 'admin');

      console.log('Signup successful:', userData);
      return data;
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  };

  // Login - Just read from users table
  const login = async (email, password) => {
    try {
      // Read user from users table
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !data) {
        throw new Error('User not found. Please signup first.');
      }

      // Store in localStorage
      const userData = {
        id: data.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
      };
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // Update state
      setUser(userData);
      const isAdminUser = data.role === 'admin';
      setIsAdmin(isAdminUser);
      
      console.log('Login successful:', userData);
      console.log('Is Admin:', isAdminUser);

      return { user: userData, isAdmin: isAdminUser };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  // Logout - Just clear localStorage
  const logout = async () => {
    localStorage.removeItem('currentUser');
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
