/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number; // in INR
  originalPrice?: number; // for discount badges
  unit: string; // e.g., "1 Kg", "500g", "1 Litre"
  rating: number;
  image: string;
  stock: number;
  badge?: string; // e.g., "Best Seller", "New", "15% OFF"
  isPopular?: boolean;
  isFeatured?: boolean;
  reviews?: Review[];
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class (e.g. "bg-amber-100 text-amber-700")
  gradient: string; // Tailwind gradient for header
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  savedForLater?: boolean;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
  label: 'Home' | 'Work' | 'Other';
}

export interface PaymentMethod {
  id: string;
  cardType: string; // e.g., "Visa", "Mastercard", "UPI", "Net Banking", "Cash on Delivery"
  lastFour?: string;
  expiry?: string;
  holderName?: string;
  isDefault: boolean;
}

export interface OrderItem {
  product: Product;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: string;
  userId: string;
  date: string;
  items: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  deliveryCharges: number;
  finalAmount: number;
  status: 'pending' | 'processing' | 'delivered' | 'cancelled';
  paymentMethod: string;
  address: Address;
  trackingTimeline: {
    status: string;
    date: string;
    description: string;
    done: boolean;
  }[];
  cancellationReason?: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  profilePhoto?: string;
  role: 'user' | 'admin';
  addresses: Address[];
  paymentMethods: PaymentMethod[];
  wishlist: string[]; // Product IDs
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'order' | 'delivery' | 'offer' | 'account' | 'admin';
}

export interface Coupon {
  code: string;
  discountPercentage: number;
  minOrderAmount: number;
  description: string;
  active: boolean;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  link: string;
  active: boolean;
  buttonText?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  userEmail?: string;
}
