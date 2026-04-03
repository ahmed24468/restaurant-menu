import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit, Trash, LayoutGrid, Menu as MenuIcon, Clock, Phone, Settings as SettingsIcon, LogOut, Wifi, WifiOff } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import type { Category, MenuItem, OperatingHours, Settings as AdminSettings } from '../types';
import HoursManager from '../components/HoursManager';
import { useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

const Admin: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const [settings, setSettings] = React.useState<AdminSettings | null>(null);
  const [hours, setHours] = React.useState<OperatingHours[]>([]);
  const [isAddingCategory, setIsAddingCategory] = React.useState(false);
  const [isAddingMenuItem, setIsAddingMenuItem] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<Category | null>(null);
  const [editingMenuItem, setEditingMenuItem] = React.useState<MenuItem | null>(null);
  const [activeTab, setActiveTab] = React.useState<'categories' | 'menu-items' | 'settings' | 'hours'>('categories');
  const [error, setError] = React.useState<string | null>(null);
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const [isSupabaseConnected, setIsSupabaseConnected] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    fetchCategories();
    fetchMenuItems();
    fetchSettings();
    fetchHours();
    checkSupabaseConnection();

    // Get current user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkSupabaseConnection = async () => {
    try {
      const { error } = await supabase.from('settings').select('id').limit(1);
      setIsSupabaseConnected(!error);
    } catch {
      setIsSupabaseConnected(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const fetchHours = async () => {
    const { data, error } = await supabase
      .from('operating_hours')
      .select('*')
      .order('day_of_week');
    
    if (error) {
      console.error('Error fetching hours:', error);
      return;
    }
    
    setHours(data);
  };

  const fetchSettings = async () => {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .single();
    
    if (error) {
      console.error('Error fetching settings:', error);
      return;
    }
    
    setSettings(data);
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to fetch categories');
      return;
    }
    
    setCategories(data);
  };

  const fetchMenuItems = async () => {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('created_at');
    
    if (error) {
      console.error('Error fetching menu items:', error);
      setError('Failed to fetch menu items');
      return;
    }
    
    setMenuItems(data);
  };

  const handleImageUpload = async (file: File): Promise<string | null> => {
    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase();
      const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
      
      if (!fileExt || !validExtensions.includes(fileExt)) {
        throw new Error('Invalid file type. Please upload an image file.');
      }

      const fileName = `${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('images')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload image');
      return null;
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imageUrl = await handleImageUpload(file);
      if (!imageUrl) return;

      const { error } = await supabase
        .from('settings')
        .update({ logo_url: imageUrl, updated_at: new Date().toISOString() })
        .eq('id', settings?.id);

      if (error) throw error;

      await fetchSettings();
      setError(null);
    } catch (err) {
      console.error('Error updating logo:', err);
      setError(err instanceof Error ? err.message : 'Failed to update logo');
    }
  };

  const handleLogoDelete = async () => {
    if (!settings?.logo_url || !confirm('Are you sure you want to delete the logo?')) return;

    try {
      const { error } = await supabase
        .from('settings')
        .update({ 
          logo_url: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', settings.id);

      if (error) throw error;

      await fetchSettings();
      setError(null);
    } catch (err) {
      console.error('Error deleting logo:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete logo');
    }
  };

  const handlePhoneUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const { error } = await supabase
        .from('settings')
        .update({
          phone_number: formData.get('phone_number'),
          updated_at: new Date().toISOString()
        })
        .eq('id', settings?.id);

      if (error) throw error;

      await fetchSettings();
      setError(null);
    } catch (err) {
      console.error('Error updating phone number:', err);
      setError(err instanceof Error ? err.message : 'Failed to update phone number');
    }
  };

  const handleCurrencyUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const { error } = await supabase
        .from('settings')
        .update({
          currency_code: formData.get('currency_code'),
          currency_symbol: formData.get('currency_symbol'),
          updated_at: new Date().toISOString()
        })
        .eq('id', settings?.id);

      if (error) throw error;

      await fetchSettings();
      setError(null);
    } catch (err) {
      console.error('Error updating currency settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to update currency settings');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const imageFile = formData.get('image') as File;
    let imageUrl = null;
    
    if (imageFile && imageFile.size > 0) {
      imageUrl = await handleImageUpload(imageFile);
      if (!imageUrl) return;
    }

    const categoryData = {
      name: formData.get('name'),
      name_he: formData.get('nameHe'),
      name_ar: formData.get('nameAr'),
      image_url: imageUrl || editingCategory?.image_url
    };

    try {
      if (editingCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', editingCategory.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('categories')
          .insert([categoryData]);

        if (error) throw error;
      }

      await fetchCategories();
      setIsAddingCategory(false);
      setEditingCategory(null);
      form.reset();
    } catch (err) {
      console.error('Error saving category:', err);
      setError(err instanceof Error ? err.message : 'Failed to save category');
    }
  };

  const handleMenuItemSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const imageFile = formData.get('image') as File;
    let imageUrl = null;
    
    if (imageFile && imageFile.size > 0) {
      imageUrl = await handleImageUpload(imageFile);
      if (!imageUrl) return;
    }

    const menuItemData = {
      category_id: formData.get('category'),
      name: formData.get('name'),
      name_he: formData.get('nameHe'),
      name_ar: formData.get('nameAr'),
      description: formData.get('description'),
      description_he: formData.get('descriptionHe'),
      description_ar: formData.get('descriptionAr'),
      price: parseFloat(formData.get('price') as string),
      image_url: imageUrl || editingMenuItem?.image_url
    };

    try {
      if (editingMenuItem) {
        const { error } = await supabase
          .from('menu_items')
          .update(menuItemData)
          .eq('id', editingMenuItem.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('menu_items')
          .insert([menuItemData]);

        if (error) throw error;
      }

      await fetchMenuItems();
      setIsAddingMenuItem(false);
      setEditingMenuItem(null);
      form.reset();
    } catch (err) {
      console.error('Error saving menu item:', err);
      setError(err instanceof Error ? err.message : 'Failed to save menu item');
    }
  };

  const renderSettings = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Restaurant Settings</h2>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {/* Phone Number Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
          <form onSubmit={handlePhoneUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="tel"
                  name="phone_number"
                  defaultValue={settings?.phone_number}
                  placeholder="+1 (555) 123-4567"
                  className="pl-10 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Enter the restaurant's contact phone number
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Save Phone Number
              </button>
            </div>
          </form>
        </div>

        {/* Logo Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Restaurant Logo</h3>
          
          {settings?.logo_url && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">Current logo:</p>
              <div className="relative w-32 h-32">
                <img
                  src={settings.logo_url}
                  alt="Restaurant Logo"
                  className="w-full h-full object-contain"
                />
                <button
                  onClick={handleLogoDelete}
                  className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  title="Delete logo"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload New Logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-full file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100"
            />
            <p className="mt-2 text-sm text-gray-500">
              Recommended size: 200x200 pixels. Supported formats: PNG, JPG, GIF, WebP
            </p>
          </div>
        </div>

        {/* Currency Settings */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Currency Settings</h3>
          <form onSubmit={handleCurrencyUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency Code
              </label>
              <input
                type="text"
                name="currency_code"
                defaultValue={settings?.currency_code}
                placeholder="USD"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Three-letter currency code (e.g., USD, EUR, GBP)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Currency Symbol
              </label>
              <input
                type="text"
                name="currency_symbol"
                defaultValue={settings?.currency_symbol}
                placeholder="$"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
              <p className="mt-1 text-sm text-gray-500">
                Symbol to display before prices (e.g., $, €, £)
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                Save Currency Settings
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const renderCategories = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{t('admin.categories')}</h2>
        <button
          onClick={() => setIsAddingCategory(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          {t('admin.addCategory')}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {(isAddingCategory || editingCategory) && (
        <form onSubmit={handleCategorySubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.name')}</label>
              <input
                type="text"
                name="name"
                defaultValue={editingCategory?.name}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.nameHe')}</label>
              <input
                type="text"
                name="nameHe"
                defaultValue={editingCategory?.name_he}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.nameAr')}</label>
              <input
                type="text"
                name="nameAr"
                defaultValue={editingCategory?.name_ar}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.image')}</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                className="mt-1 block w-full"
              />
              {editingCategory?.image_url && (
                <div className="mt-2">
                  <p className="text-sm text-gray-500 mb-2">Current image:</p>
                  <img
                    src={editingCategory.image_url}
                    alt={editingCategory.name}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => {
                setIsAddingCategory(false);
                setEditingCategory(null);
                setError(null);
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              {t('admin.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              {t('admin.save')}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category) => (
          <div key={category.id} className="bg-white p-4 rounded-lg shadow">
            {category.image_url && (
              <div className="relative h-48 mb-4">
                <img
                  src={category.image_url}
                  alt={category.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            )}
            <h3 className="text-lg font-semibold mb-2">{category.name}</h3>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setEditingCategory(category)}
                className="p-2 text-blue-500 hover:bg-blue-50 rounded-full"
              >
                <Edit className="w-5 h-5" />
              </button>
              <button
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this category?')) {
                    const { error } = await supabase
                      .from('categories')
                      .delete()
                      .eq('id', category.id);
                    
                    if (error) {
                      console.error('Error deleting category:', error);
                      setError('Failed to delete category');
                      return;
                    }
                    
                    fetchCategories();
                  }
                }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-full"
              >
                <Trash className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMenuItems = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{t('admin.items')}</h2>
        <button
          onClick={() => setIsAddingMenuItem(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          {t('admin.addItem')}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {(isAddingMenuItem || editingMenuItem) && (
        <form onSubmit={handleMenuItemSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.category')}</label>
              <select
                name="category"
                defaultValue={editingMenuItem?.category_id}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.name')}</label>
              <input
                type="text"
                name="name"
                defaultValue={editingMenuItem?.name}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.nameHe')}</label>
              <input
                type="text"
                name="nameHe"
                defaultValue={editingMenuItem?.name_he}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.nameAr')}</label>
              <input
                type="text"
                name="nameAr"
                defaultValue={editingMenuItem?.name_ar}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.description')}</label>
              <textarea
                name="description"
                defaultValue={editingMenuItem?.description}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.descriptionHe')}</label>
              <textarea
                name="descriptionHe"
                defaultValue={editingMenuItem?.description_he}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.descriptionAr')}</label>
              <textarea
                name="descriptionAr"
                defaultValue={editingMenuItem?.description_ar}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.price')}</label>
              <input
                type="number"
                name="price"
                defaultValue={editingMenuItem?.price}
                step="0.01"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">{t('form.image')}</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                className="mt-1 block w-full"
              />
              {editingMenuItem?.image_url && (
                <div className="mt-2">
                  <p className="text-sm text-gray-500 mb-2">Current image:</p>
                  <img
                    src={editingMenuItem.image_url}
                    alt={editingMenuItem.name}
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => {
                setIsAddingMenuItem(false);
                setEditingMenuItem(null);
                setError(null);
              }}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              {t('admin.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              {t('admin.save')}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuItems.map((item) => (
          <div key={item.id} className="bg-white p-4 rounded-lg shadow">
            {item.image_url && (
              
              <div className="relative h-48 mb-4">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            )}
            <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
            <p className="text-gray-600 mb-2">{item.description}</p>
            <p className="text-lg font-bold text-blue-600 mb-4">
              {settings?.currency_symbol || '$'}{item.price.toFixed(2)}
            </p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setEditingMenuItem(item)}
                className="p-2 text-blue-500 hover:bg-blue-50 rounded-full"
              >
                <Edit className="w-5 h-5" />
              </button>
              <button
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this item?')) {
                    const { error } = await supabase
                      .from('menu_items')
                      .delete()
                      .eq('id', item.id);
                    
                    if (error) {
                      console.error('Error deleting menu item:', error);
                      setError('Failed to delete menu item');
                      return;
                    }
                    
                    fetchMenuItems();
                  }
                }}
                className="p-2 text-red-500 hover:bg-red-50 rounded-full"
              >
                <Trash className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderHours = () => (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{t('admin.hours')}</h2>
      </div>

      <HoursManager hours={hours} onUpdate={fetchHours} />
    
    </div>
  );

  return (
    <div className="flex">
      {/* Sidebar */}
      <div className="w-64 min-h-screen bg-white shadow-lg flex flex-col">
        <div className="p-4 flex-1">
          <h2 className="text-xl font-bold mb-4">Admin Dashboard</h2>

          {/* Supabase Connection Status */}
          <div className={`flex items-center space-x-2 mb-3 px-3 py-2 rounded-lg text-sm font-medium ${
            isSupabaseConnected === null
              ? 'bg-gray-100 text-gray-500'
              : isSupabaseConnected
              ? 'bg-green-50 text-green-700'
              : 'bg-red-50 text-red-700'
          }`}>
            {isSupabaseConnected === null ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
            ) : isSupabaseConnected ? (
              <Wifi className="w-4 h-4 flex-shrink-0" />
            ) : (
              <WifiOff className="w-4 h-4 flex-shrink-0" />
            )}
            <span>
              {isSupabaseConnected === null
                ? 'Checking...'
                : isSupabaseConnected
                ? 'Supabase Connected'
                : 'Not Connected'}
            </span>
          </div>

          {/* Logged in user email */}
          {currentUser && (
            <div className="mb-4 px-3 py-2 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-500 font-medium mb-0.5">Logged in as:</p>
              <p className="text-sm text-blue-800 font-semibold truncate" title={currentUser.email}>
                {currentUser.email}
              </p>
            </div>
          )}

          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('categories')}
              className={`flex items-center space-x-2 w-full px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'categories'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
              <span>{t('admin.categories')}</span>
            </button>
            <button
              onClick={() => setActiveTab('menu-items')}
              className={`flex items-center space-x-2 w-full px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'menu-items'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <MenuIcon className="w-5 h-5" />
              <span>{t('admin.items')}</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center space-x-2 w-full px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'settings'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <SettingsIcon className="w-5 h-5" />
              <span>{t('admin.settings')}</span>
            </button>
            <button
              onClick={() => setActiveTab('hours')}
              className={`flex items-center space-x-2 w-full px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'hours'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span>{t('admin.hours')}</span>
            </button>
          </nav>
        </div>

        {/* Logout button at bottom of sidebar */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 w-full px-4 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {activeTab === 'categories' && renderCategories()}
        {activeTab === 'menu-items' && renderMenuItems()}
        {activeTab === 'settings' && renderSettings()}
        {activeTab === 'hours' && renderHours()}
      </div>
    </div>
  );
};

export default Admin;