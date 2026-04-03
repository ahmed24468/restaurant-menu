import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import type { Category, MenuItem, OperatingHours } from '../types';
import RestaurantStatus from '../components/RestaurantStatus';

interface Settings {
  currency_code: string;
  currency_symbol: string;
}

const Home: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>([]);
  const [settings, setSettings] = React.useState<Settings | null>(null);
  const [hours, setHours] = React.useState<OperatingHours[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchCategories();
    fetchMenuItems();
    fetchSettings();
    fetchHours();
  }, []);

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
      .select('currency_code, currency_symbol')
      .single();
    
    if (error) {
      console.error('Error fetching settings:', error);
      return;
    }
    
    setSettings(data);
  };

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('created_at');
      
      if (error) {
        console.error('Error fetching categories:', error);
        return;
      }
      
      setCategories(data);
      if (data.length > 0) {
        setSelectedCategory(data[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('created_at');
      
      if (error) {
        console.error('Error fetching menu items:', error);
        return;
      }
      
      setMenuItems(data);
    } finally {
      setLoading(false);
    }
  };

  const getLocalizedName = (item: Category | MenuItem) => {
    switch (i18n.language) {
      case 'he':
        return item.name_he;
      case 'ar':
        return item.name_ar;
      default:
        return item.name;
    }
  };

  const getLocalizedDescription = (item: MenuItem) => {
    switch (i18n.language) {
      case 'he':
        return item.description_he;
      case 'ar':
        return item.description_ar;
      default:
        return item.description;
    }
  };

  const formatPrice = (price: number) => {
    if (!settings) return `$${price.toFixed(2)}`;
    return `${settings.currency_symbol}${price.toFixed(2)}`;
  };

  const filteredMenuItems = menuItems
    .filter(item => selectedCategory ? item.category_id === selectedCategory : true)
    .filter(item => {
      if (!searchQuery) return true;
      const search = searchQuery.toLowerCase();
      return (
        getLocalizedName(item).toLowerCase().includes(search) ||
        getLocalizedDescription(item)?.toLowerCase().includes(search)
      );
    });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
      {/* Restaurant Status */}
      <div className="mb-4 sm:mb-8">
        <RestaurantStatus hours={hours} />
      </div>

      {/* Search Bar */}
      <div className="relative mb-4 sm:mb-6">
        <input
          type="text"
          placeholder={t('search')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
      </div>

      {/* Categories */}
      <div className="overflow-x-auto mb-4 sm:mb-8 -mx-2 px-2 sm:mx-0 sm:px-0">
        <div className="flex space-x-2 sm:space-x-4 pb-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex flex-col items-center min-w-[80px] sm:min-w-[100px] p-2 sm:p-4 rounded-lg transition-all ${
                selectedCategory === category.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {category.image_url && (
                <div className="w-8 h-8 sm:w-12 sm:h-12 mb-1 sm:mb-2 rounded-full overflow-hidden">
                  <img
                    src={category.image_url}
                    alt={getLocalizedName(category)}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
              <span className="text-xs sm:text-sm font-medium text-center">
                {getLocalizedName(category)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-4">
        {filteredMenuItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            {item.image_url && (
              <div className="aspect-square w-full">
                <img
                  src={item.image_url}
                  alt={getLocalizedName(item)}
                  className="w-full h-full object-cover rounded-t-xl"
                  loading="lazy"
                />
              </div>
            )}
            <div className="p-2 sm:p-3">
              <div className="flex justify-between items-start gap-2">
                <h3 className="text-sm font-medium line-clamp-1">
                  {getLocalizedName(item)}
                </h3>
                <span className="text-sm font-bold text-blue-600 whitespace-nowrap">
                  {formatPrice(item.price)}
                </span>
              </div>
              {getLocalizedDescription(item) && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {getLocalizedDescription(item)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;