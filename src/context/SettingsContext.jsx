import React, { createContext, useContext, useEffect, useState } from 'react';
import supabase from '../lib/supabase';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch settings from Supabase
  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('settings')
        .select('*')
        .limit(1)
        .single();

      if (fetchError) {
        // If no settings exist, create default ones
        if (fetchError.code === 'PGRST116') {
          const { data: newSettings, error: createError } = await supabase
            .from('settings')
            .insert([
              {
                app_name: 'NeonMart',
                app_description: 'Premium eCommerce Platform',
                currency: 'INR',
                tax_percentage: 18,
                shipping_cost: 50,
              },
            ])
            .select()
            .single();

          if (createError) throw createError;
          setSettings(newSettings);
        } else {
          throw fetchError;
        }
      } else {
        setSettings(data);
      }
      setError(null);
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Update settings
  const updateSettings = async (updates) => {
    try {
      setLoading(true);
      const { data, error: updateError } = await supabase
        .from('settings')
        .update({
          ...updates,
          updated_at: new Date(),
        })
        .eq('id', settings.id)
        .select()
        .single();

      if (updateError) throw updateError;

      setSettings(data);
      setError(null);
      return data;
    } catch (err) {
      console.error('Error updating settings:', err);
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Subscribe to real-time changes
  useEffect(() => {
    fetchSettings();

    const subscription = supabase
      .channel('settings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'settings',
        },
        (payload) => {
          if (payload.new) {
            setSettings(payload.new);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const value = {
    settings,
    loading,
    error,
    updateSettings,
    refetch: fetchSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
};

export default SettingsContext;
