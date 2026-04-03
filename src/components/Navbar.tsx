import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, Globe, LogOut, X, Phone, LogIn } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import type { Settings } from '../types';

const languages = [
  { 
    code: 'en',
    name: 'English',
    flag: 'https://flagcdn.com/w40/gb.png'
  },
  { 
    code: 'he',
    name: 'עברית',
    flag: 'https://flagcdn.com/w40/il.png'
  },
  { 
    code: 'ar',
    name: 'العربية',
    flag: 'https://flagcdn.com/w40/sa.png'
  }
];

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [settings, setSettings] = React.useState<Settings | null>(null);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    fetchSettings();

    return () => subscription.unsubscribe();
  }, []);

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

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setIsMenuOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await supabase.auth.signOut();
      }
      setUser(null);
      navigate('/');
      setIsMobileMenuOpen(false);
    } catch (error) {
      console.error('Error during logout:', error);
      setUser(null);
      navigate('/');
      setIsMobileMenuOpen(false);
    }
  };

  const currentLanguage = languages.find(lang => lang.code === i18n.language);

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Left section */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt="Restaurant Logo"
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Link>
            <Link to="/" className="hidden md:block ml-4 text-gray-700 hover:text-gray-900">
              {t('nav.home')}
            </Link>
            {user && (
              <Link to="/admin" className="hidden md:block ml-4 text-gray-700 hover:text-gray-900">
                {t('nav.admin')}
              </Link>
            )}
          </div>

          {/* Center section - Phone number */}
          {settings?.phone_number && (
            <a
              href={`tel:${settings.phone_number}`}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <Phone className="h-5 w-5" />
              <span className="font-medium">{settings.phone_number}</span>
            </a>
          )}

          {/* Right section */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center text-gray-700 hover:text-gray-900 space-x-2"
                >
                  {currentLanguage && (
                    <img
                      src={currentLanguage.flag}
                      alt={currentLanguage.name}
                      className="w-5 h-5 rounded-sm object-cover"
                    />
                  )}
                  <span>{currentLanguage?.name}</span>
                </button>
                
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-md shadow-xl z-20">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <img
                          src={lang.flag}
                          alt={lang.name}
                          className="w-5 h-5 rounded-sm object-cover"
                        />
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center text-gray-700 hover:text-gray-900"
                >
                  <LogOut className="w-5 h-5 mr-1" />
                  {t('nav.logout')}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center text-gray-700 hover:text-gray-900"
                >
                  <LogIn className="w-5 h-5 mr-1" />
                  {t('nav.login')}
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-gray-700 hover:text-gray-900 px-4 py-2 hover:bg-gray-100 rounded-md"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('nav.home')}
              </Link>
              {user && (
                <Link
                  to="/admin"
                  className="text-gray-700 hover:text-gray-900 px-4 py-2 hover:bg-gray-100 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.admin')}
                </Link>
              )}

              {/* Phone number for mobile */}
              {settings?.phone_number && (
                <a
                  href={`tel:${settings.phone_number}`}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-4 py-2"
                >
                  <Phone className="h-5 w-5" />
                  <span className="font-medium">{settings.phone_number}</span>
                </a>
              )}

              {/* Mobile Language Switcher */}
              <div className="px-4 py-2">
                <div className="text-sm font-medium text-gray-500 mb-2">
                  {t('nav.selectLanguage')}
                </div>
                <div className="space-y-2">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`flex items-center space-x-3 w-full px-3 py-2 rounded-md ${
                        lang.code === i18n.language
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <img
                        src={lang.flag}
                        alt={lang.name}
                        className="w-5 h-5 rounded-sm object-cover"
                      />
                      <span>{lang.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center text-gray-700 hover:text-gray-900 px-4 py-2 hover:bg-gray-100 rounded-md"
                >
                  <LogOut className="w-5 h-5 mr-2" />
                  {t('nav.logout')}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center text-gray-700 hover:text-gray-900 px-4 py-2 hover:bg-gray-100 rounded-md"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <LogIn className="w-5 h-5 mr-2" />
                  {t('nav.login')}
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;