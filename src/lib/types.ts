export interface AgeGroup {
  id: string;
  name: string;
  slug: string;
  minimum_age: number;
  maximum_age: number | null;
  display_order: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  age_group_id: string | null;
  image: string | null;
  display_order: number;
  is_active: boolean;
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  display_order: number;
  show_on_homepage: boolean;
}

export interface BookPreview {
  id: string;
  book_id: string;
  image_path: string;
  caption: string | null;
  display_order: number;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author_name: string;
  description: string | null;
  synopsis: string | null;
  cover_image: string | null;
  pdf_storage_path?: string | null;
  epub_storage_path?: string | null;
  has_pdf: boolean;
  has_epub: boolean;
  age_group_id: string | null;
  category_id: string | null;
  language: string;
  page_count: number | null;
  price: number;
  sale_price: number | null;
  currency: string;
  gumroad_url: string | null;
  gumroad_product_id?: string | null;
  whats_included: string[];
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
  is_bestseller: boolean;
  is_free?: boolean;
  free_read_url?: string | null;
  free_content?: string | null;
  is_sample: boolean;
  seo_title: string | null;
  meta_description: string | null;
  og_image: string | null;
  click_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  // Derived / joined client fields
  genre_ids?: string[];
  average_rating?: number | null;
  review_count?: number;
}

export interface Bundle {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  price: number;
  sale_price: number | null;
  currency: string;
  gumroad_url: string | null;
  status: 'draft' | 'published' | 'archived';
  is_sample: boolean;
  display_order: number;
  book_ids?: string[];
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  role: 'customer' | 'admin';
  newsletter_opt_in: boolean;
  created_at: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  book_id: string | null;
  bundle_id: string | null;
  product_title_snapshot: string;
  unit_price: number;
  quantity: number;
  book?: Book | null;
}

export interface Order {
  id: string;
  user_id: string | null;
  order_number: string;
  customer_email: string;
  customer_name: string | null;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  payment_provider: string;
  payment_status: 'pending' | 'paid' | 'refunded' | 'partially_refunded' | 'failed' | 'disputed';
  payment_reference: string;
  coupon_code: string | null;
  is_sample: boolean;
  created_at: string;
  order_items?: OrderItem[];
}

export interface Review {
  id: string;
  user_id: string | null;
  book_id: string;
  reviewer_name: string | null;
  rating: number;
  review_text: string | null;
  approval_status: 'pending' | 'approved' | 'rejected';
  is_sample: boolean;
  created_at: string;
  book?: { title: string; slug: string } | null;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  expiry_date: string | null;
  usage_limit: number | null;
  times_used: number;
  show_on_site: boolean;
  active: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_location: string | null;
  quote: string;
  rating: number;
  is_sample: boolean;
  active: boolean;
  display_order: number;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image: string | null;
  link_url: string | null;
  link_label: string | null;
  placement: 'home_promo' | 'home_secondary' | 'shop_top';
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  display_order: number;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  subscription_status: 'subscribed' | 'unsubscribed';
  source: string | null;
  created_at: string;
}

export interface SiteSettings {
  announcement?: {
    enabled: boolean;
    text: string;
    link?: string;
    code?: string;
  };
  hero?: {
    eyebrow?: string;
    headline: string;
    subheadline: string;
    cta_label: string;
    cta_url: string;
    secondary_label?: string;
    secondary_url?: string;
    image: string;
  };
  store?: {
    brand_name: string;
    tagline: string;
    gumroad_store_url: string;
    support_email: string;
    ga_measurement_id?: string;
    social_instagram?: string;
    social_facebook?: string;
    social_tiktok?: string;
    social_pinterest?: string;
    social_youtube?: string;
  };
}

export interface DashboardStats {
  total_revenue: number;
  total_orders: number;
  total_customers: number;
  published_books: number;
  sample_orders: number;
  subscribers: number;
  pending_reviews: number;
  clicks_30d: number;
  sales_over_time: { date: string; revenue: number; orders: number }[];
  revenue_by_category: { category: string; revenue: number }[];
  bestselling_books: { book_id: string; title: string; units: number; revenue: number }[];
  top_clicked: { title: string; clicks: number }[];
}
