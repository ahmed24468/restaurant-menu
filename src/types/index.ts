export interface Category {
  id: string;
  name: string;
  name_he: string;
  name_ar: string;
  image_url: string;
  created_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  name_he: string;
  name_ar: string;
  description: string;
  description_he: string;
  description_ar: string;
  price: number;
  image_url: string;
  created_at: string;
}

export interface OperatingHours {
  id: string;
  day_of_week: number;
  opens_at: string | null;
  closes_at: string | null;
  is_closed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  id: string;
  logo_url: string | null;
  currency_code: string;
  currency_symbol: string;
  phone_number: string | null;
  created_at: string;
  updated_at: string;
}