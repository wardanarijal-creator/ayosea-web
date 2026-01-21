
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface Destination {
  id: string;
  name: string;
  type: 'Beach' | 'River' | 'Mangrove' | 'Camping' | 'Fishing';
  description: string;
  image: string;
  rating: number;
  location: string;
  mapUrl?: string; // Link to Google Maps
  status?: ApprovalStatus; // Optional for destinations as they are usually admin curated
}

export interface Activity {
  id: string;
  title: string;
  type: 'Adventure' | 'Relaxation' | 'Education' | 'Volunteering';
  duration: string;
  price: number;
  image: string;
}

export interface Rental {
  id: string;
  name: string;
  category: 'Equipment' | 'Vehicle' | 'Homestay' | 'Photograph';
  price: number;
  unit: string; // e.g., 'per night', 'per day', 'per item'
  image: string;
  description: string;
  status: ApprovalStatus;
  authorId: string;
  authorName?: string;
}

export interface Product {
  id: string;
  name: string;
  category: 'Food' | 'Souvenir' | 'Fashion' | 'Craft';
  price: number;
  image: string;
  stock: number;
  description: string;
  status: ApprovalStatus;
  authorId: string;
  authorName?: string;
}

export interface VideoContent {
  id: string;
  title: string;
  category: 'Fishing' | 'Tourism' | 'Vlog' | 'Tips';
  thumbnail: string;
  videoUrl: string;
  description: string;
}

export interface EcoStat {
  label: string;
  value: string;
  icon: any; // Lucide icon component type
}

export interface AppConfig {
  androidUrl: string;
  iosUrl: string;
  apkUrl: string;
  isApkEnabled: boolean;
  version: string;
  whatsappNumber: string;
}

export interface User {
  id: string;
  name: string;
  role: 'super_admin' | 'seller' | 'viewer';
  email: string;
  password?: string;
}

// --- Transaction Types ---

export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled';

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  type: 'product' | 'rental' | 'activity';
  sellerId?: string; // For splitting orders later if needed
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  date: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: 'transfer' | 'cod' | 'qris';
}

// --- Social Types ---

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  text: string;
  image?: string; // Base64 image
  date: string;
  likes: number; // Likes on the review itself
}
