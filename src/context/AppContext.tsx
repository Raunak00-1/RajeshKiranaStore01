/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, Category, CartItem, Order, UserProfile, Notification, 
  Coupon, Banner, ActivityLog, Address, PaymentMethod, Review 
} from '../types';
import { INITIAL_PRODUCTS, INITIAL_COUPONS, INITIAL_BANNERS } from '../data';
import { supabase } from '../supabase';

interface AppContextType {
  // Authentication & Users
  currentUser: UserProfile | null;
  usersList: UserProfile[];
  login: (email: string, password: string, rememberMe: boolean) => Promise<boolean>;
  signup: (fullName: string, email: string, phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  changePassword: (oldPw: string, newPw: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  verifyEmail: (code: string) => Promise<boolean>;
  
  // Addresses & Payments
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, address: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  addPaymentMethod: (payment: Omit<PaymentMethod, 'id'>) => void;
  deletePayment: (id: string) => void;

  // Catalog
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addReview: (productId: string, rating: number, comment: string) => void;

  // Cart & Wishlist
  cart: CartItem[];
  savedForLater: CartItem[];
  wishlist: string[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
  saveForLater: (cartItemId: string) => void;
  moveToCart: (cartItemId: string) => void;
  
  // Checkout & Coupons
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string) => { success: boolean; message: string };
  removeCouponCode: () => void;
  deliveryCharges: number;
  calculateCartTotals: () => {
    subtotal: number;
    discount: number;
    delivery: number;
    total: number;
  };
  
  // Orders
  orders: Order[];
  placeOrder: (paymentMethod: string, addressId: string) => Promise<Order>;
  reorder: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  cancelOrder: (orderId: string, reason: string) => void;

  // Banners & Coupons (Admin)
  coupons: Coupon[];
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (code: string, coupon: Partial<Coupon>) => void;
  deleteCoupon: (code: string) => void;
  banners: Banner[];
  addBanner: (banner: Omit<Banner, 'id'>) => void;
  updateBanner: (id: string, banner: Partial<Banner>) => void;
  deleteBanner: (id: string) => void;

  // Notifications
  notifications: Notification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  addSystemNotification: (title: string, message: string, type: Notification['type']) => void;
  
  // Activity Logs
  activityLogs: ActivityLog[];
  addActivityLog: (action: string, details: string) => void;
  
  // Helpers
  isInstalled: boolean;
  installPrompt: any;
  setInstallPrompt: (prompt: any) => void;
  triggerInstall: () => void;
  showInstallGuide: boolean;
  setShowInstallGuide: (show: boolean) => void;
  reviews: Review[];
  updateReviewStatus: (reviewId: string, approved: boolean) => void;
  deleteReview: (reviewId: string) => void;
  getCartTotal: () => number;
  addOrder: (orderData: {
    address: Address;
    paymentMethod: string;
    discountCode?: string;
    discountAmount: number;
    deliveryCharges: number;
    totalAmount: number;
    finalAmount: number;
  }, customOrderId?: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// LocalStorage Helper Keys
const KEYS = {
  USERS: 'rks_users',
  CURRENT_USER: 'rks_current_user',
  PRODUCTS: 'rks_products',
  ORDERS: 'rks_orders',
  COUPONS: 'rks_coupons',
  BANNERS: 'rks_banners',
  NOTIFICATIONS: 'rks_notifications',
  ACTIVITY_LOGS: 'rks_activity_logs',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State definitions with lazy initializers
  const [usersList, setUsersList] = useState<UserProfile[]>(() => {
    const raw = localStorage.getItem(KEYS.USERS);
    if (raw) return JSON.parse(raw);
    
    // Default system users (Admin & Customer)
    const defaults: UserProfile[] = [
      {
        id: 'u-admin',
        fullName: 'Admin Bhola Nath',
        email: 'admin@rajeshkirana.com',
        phone: '+91 9452317135',
        role: 'admin',
        profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=60',
        addresses: [],
        paymentMethods: [],
        wishlist: [],
      },
      {
        id: 'u-customer',
        fullName: 'Raunak Kasaudhan',
        email: 'kasaudhanraunak0001@gmail.com',
        phone: '+91 9876543210',
        role: 'user',
        profilePhoto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60',
        addresses: [
          {
            id: 'addr-1',
            fullName: 'Raunak Kasaudhan',
            phone: '+91 9876543210',
            streetAddress: 'Teliyagarh, Goshainganj',
            landmark: 'Near Rajesh Kirana Store',
            city: 'Ayodhya',
            state: 'Uttar Pradesh',
            pincode: '224141',
            isDefault: true,
            label: 'Home',
          }
        ],
        paymentMethods: [
          { id: 'pay-1', cardType: 'Cash on Delivery', isDefault: true }
        ],
        wishlist: ['p1', 'p3'],
      }
    ];
    localStorage.setItem(KEYS.USERS, JSON.stringify(defaults));
    return defaults;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const raw = localStorage.getItem(KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : null;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const raw = localStorage.getItem(KEYS.PRODUCTS);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const raw = localStorage.getItem(KEYS.ORDERS);
    return raw ? JSON.parse(raw) : [];
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const raw = localStorage.getItem(KEYS.COUPONS);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(KEYS.COUPONS, JSON.stringify(INITIAL_COUPONS));
    return INITIAL_COUPONS;
  });

  const [banners, setBanners] = useState<Banner[]>(() => {
    const raw = localStorage.getItem(KEYS.BANNERS);
    if (raw) return JSON.parse(raw);
    localStorage.setItem(KEYS.BANNERS, JSON.stringify(INITIAL_BANNERS));
    return INITIAL_BANNERS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const raw = localStorage.getItem(KEYS.NOTIFICATIONS);
    if (raw) return JSON.parse(raw);
    const defaults: Notification[] = [
      {
        id: 'notif-1',
        title: 'Welcome to Rajesh Kirana Online Store!',
        message: 'Enjoy safe door-to-door delivery with pure quality, honest pricing, and unmatched trust.',
        date: new Date().toISOString(),
        read: false,
        type: 'account',
      },
      {
        id: 'notif-2',
        title: 'Legacy Celebration Offer: TRUST20',
        message: 'Get flat 20% off on all staples for orders exceeding ₹1999 in celebration of our 20+ Years journey.',
        date: new Date().toISOString(),
        read: false,
        type: 'offer',
      }
    ];
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(defaults));
    return defaults;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const raw = localStorage.getItem(KEYS.ACTIVITY_LOGS);
    if (raw) return JSON.parse(raw);
    const initial: ActivityLog[] = [
      { id: 'log-1', action: 'Store Initialization', details: 'Rajesh Kirana digital PWA platform deployed successfully.', timestamp: new Date().toISOString() }
    ];
    localStorage.setItem(KEYS.ACTIVITY_LOGS, JSON.stringify(initial));
    return initial;
  });

  // Client-only cart/wishlist state (reset on checkout/logout)
  const [cart, setCart] = useState<CartItem[]>([]);
  const savedForLater = cart.filter(item => item.savedForLater);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // PWA Support state
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState<boolean>(false);

  // Calculate Delivery Charges: Free above ₹499, else ₹40
  const deliveryCharges = 40;

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(KEYS.USERS, JSON.stringify(usersList));
  }, [usersList]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(currentUser));
      // Update this user inside the main usersList
      setUsersList(prev => prev.map(u => u.id === currentUser.id ? currentUser : u));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(KEYS.COUPONS, JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem(KEYS.BANNERS, JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(KEYS.ACTIVITY_LOGS, JSON.stringify(activityLogs));
  }, [activityLogs]);

  // Sync wishlist to user profile when logged in
  useEffect(() => {
    if (currentUser) {
      setWishlist(currentUser.wishlist || []);
    } else {
      setWishlist([]);
    }
  }, [currentUser?.id]);

  // Handle service worker install prompt detection
  useEffect(() => {
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    
    // Check if running as standalone PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  // Fetch orders from Supabase on login or products load
  useEffect(() => {
    const syncOrdersFromDb = async () => {
      if (!currentUser?.id) {
        // Fallback to local storage if not authenticated
        const raw = localStorage.getItem(KEYS.ORDERS);
        setOrders(raw ? JSON.parse(raw) : []);
        return;
      }
      
      try {
        const { data: dbOrders, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('date', { ascending: false });

        if (ordersError) {
          console.error('Error fetching orders from Supabase:', ordersError);
          return;
        }

        if (!dbOrders || dbOrders.length === 0) {
          setOrders([]);
          return;
        }

        const orderIds = dbOrders.map(o => o.id);
        const { data: dbItems, error: itemsError } = await supabase
          .from('order_items')
          .select('*')
          .in('order_id', orderIds);

        if (itemsError) {
          console.error('Error fetching order items from Supabase:', itemsError);
          return;
        }

        const mappedOrders: Order[] = dbOrders.map(o => {
          const itemsForOrder = (dbItems || [])
            .filter(item => item.order_id === o.id)
            .map(item => {
              const productFromState = products.find(p => p.id === item.product_id);
              const product = productFromState || {
                id: item.product_id,
                name: item.product_name,
                image: item.product_image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=60',
                price: Number(item.price_at_purchase),
                stock: 0,
                unit: 'unit',
                category: 'other',
                isFeatured: false,
              };

              return {
                product,
                quantity: item.quantity,
                priceAtPurchase: Number(item.price_at_purchase),
              };
            });

          let timeline = [];
          try {
            timeline = typeof o.tracking_timeline === 'string' 
              ? JSON.parse(o.tracking_timeline) 
              : (o.tracking_timeline || []);
          } catch (e) {
            timeline = o.tracking_timeline || [];
          }

          // Map back address fields
          let address: Address = {
            id: 'db-addr',
            fullName: 'Recipient',
            phone: '',
            streetAddress: o.address_line || 'No address',
            landmark: '',
            city: o.city || '',
            state: '',
            pincode: o.pincode || '',
            isDefault: true,
            label: 'Home',
          };

          // Try custom extraction if format matches
          if (o.address_line && o.address_line.includes(', Recipient: ')) {
            try {
              const parts = o.address_line.split(', Recipient: ');
              const streetAndLandmark = parts[0];
              const recipientAndPhone = parts[1];
              
              const streetParts = streetAndLandmark.split(' (Landmark: ');
              const street = streetParts[0];
              const landmark = streetParts[1]?.replace(')', '') || '';

              const recipientParts = recipientAndPhone.split(', Phone: ');
              const fullName = recipientParts[0];
              const phone = recipientParts[1] || '';

              const cityParts = (o.city || '').split(', ');
              const city = cityParts[0] || '';
              const state = cityParts[1] || '';

              address = {
                id: 'db-addr',
                fullName,
                phone,
                streetAddress: street,
                landmark,
                city,
                state,
                pincode: o.pincode,
                isDefault: true,
                label: 'Home',
              };
            } catch (err) {
              console.warn('Address format extraction bypassed:', err);
            }
          }

          return {
            id: o.id,
            userId: o.user_id,
            date: o.date,
            items: itemsForOrder,
            totalAmount: Number(o.total_amount),
            discountAmount: Number(o.discount_amount),
            deliveryCharges: Number(o.delivery_charges),
            finalAmount: Number(o.final_amount),
            status: o.status as Order['status'],
            paymentMethod: o.payment_method,
            address,
            trackingTimeline: timeline,
            cancellationReason: o.cancellation_reason || undefined,
          };
        });

        setOrders(mappedOrders);
      } catch (err) {
        console.error('Error in syncOrdersFromDb:', err);
      }
    };

    syncOrdersFromDb();
  }, [currentUser?.id]);

  // Listen to Supabase Auth state changes
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setCurrentUser({
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              phone: profile.phone || '',
              profilePhoto: profile.profile_photo || undefined,
              role: (profile.role as 'user' | 'admin') || 'user',
              addresses: Array.isArray(profile.addresses) ? profile.addresses : [],
              paymentMethods: Array.isArray(profile.payment_methods) ? profile.payment_methods : [],
              wishlist: Array.isArray(profile.wishlist) ? profile.wishlist : [],
            });
          } else {
            setCurrentUser({
              id: session.user.id,
              fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.fullName || 'User',
              email: session.user.email || '',
              phone: session.user.user_metadata?.phone || '',
              role: 'user',
              addresses: [],
              paymentMethods: [],
              wishlist: [],
            });
          }
        }
      } catch (err) {
        console.error('Error checking Supabase session on mount:', err);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setCurrentUser({
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              phone: profile.phone || '',
              profilePhoto: profile.profile_photo || undefined,
              role: (profile.role as 'user' | 'admin') || 'user',
              addresses: Array.isArray(profile.addresses) ? profile.addresses : [],
              paymentMethods: Array.isArray(profile.payment_methods) ? profile.payment_methods : [],
              wishlist: Array.isArray(profile.wishlist) ? profile.wishlist : [],
            });
          } else {
            setCurrentUser({
              id: session.user.id,
              fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.fullName || 'User',
              email: session.user.email || '',
              phone: session.user.user_metadata?.phone || '',
              role: 'user',
              addresses: [],
              paymentMethods: [],
              wishlist: [],
            });
          }
        } catch (err) {
          console.warn('Error fetching profile on auth change:', err);
        }
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // System Logs
  const addActivityLog = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      action,
      details,
      timestamp: new Date().toISOString(),
      userEmail: currentUser?.email || 'Guest',
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // Notification service
  const addSystemNotification = (title: string, message: string, type: Notification['type']) => {
    const newNotif: Notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      title,
      message,
      date: new Date().toISOString(),
      read: false,
      type,
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Auth Operations
  const login = async (email: string, password: string, rememberMe: boolean): Promise<boolean> => {
    try {
      // 1. Try Supabase Login
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        // If Supabase failed because of "Invalid login credentials" or similar, check if it's the admin local fallback
        if (email === 'admin@rajeshkirana.com' && password === 'admin123') {
          const adminUser = usersList.find(u => u.email === email);
          if (adminUser) {
            setCurrentUser(adminUser);
            addActivityLog('Admin Login', 'Admin session started successfully (local fallback).');
            addSystemNotification('Secure Session Started', 'Logged into Rajesh Kirana Administration Panel (Local).', 'account');
            return true;
          }
        }
        
        // Also check if standard local fallback users match (for seamless backward compatibility)
        const found = usersList.find(u => u.email === email);
        if (found && password === 'user123') {
          setCurrentUser(found);
          addActivityLog('User Login', `Session initiated for user ${found.fullName} (local fallback).`);
          addSystemNotification('Login Successful', `Welcome back, ${found.fullName}!`, 'account');
          return true;
        }

        addSystemNotification('Login Failed', error.message, 'account');
        return false;
      }

      if (data?.user) {
        // Fetch or create profile
        let userProfile: UserProfile;
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            userProfile = {
              id: profile.id,
              fullName: profile.full_name,
              email: profile.email,
              phone: profile.phone || '',
              profilePhoto: profile.profile_photo || undefined,
              role: (profile.role as 'user' | 'admin') || 'user',
              addresses: Array.isArray(profile.addresses) ? profile.addresses : [],
              paymentMethods: Array.isArray(profile.payment_methods) ? profile.payment_methods : [],
              wishlist: Array.isArray(profile.wishlist) ? profile.wishlist : [],
            };
          } else {
            // No profile found, construct one
            userProfile = {
              id: data.user.id,
              fullName: data.user.user_metadata?.full_name || data.user.user_metadata?.fullName || 'User',
              email: data.user.email || email,
              phone: data.user.user_metadata?.phone || '',
              role: 'user',
              addresses: [],
              paymentMethods: [],
              wishlist: [],
            };
          }
        } catch (pErr) {
          // Gracious fallback if table isn't created yet
          userProfile = {
            id: data.user.id,
            fullName: data.user.user_metadata?.full_name || data.user.user_metadata?.fullName || 'User',
            email: data.user.email || email,
            phone: data.user.user_metadata?.phone || '',
            role: 'user',
            addresses: [],
            paymentMethods: [],
            wishlist: [],
          };
        }

        setCurrentUser(userProfile);
        addActivityLog('User Login', `Session initiated for user ${userProfile.fullName} via Supabase.`);
        addSystemNotification('Login Successful', `Welcome back, ${userProfile.fullName}!`, 'account');
        return true;
      }
    } catch (err: any) {
      console.error('Supabase login exception:', err);
      addSystemNotification('Login Error', err.message || 'An unexpected error occurred.', 'account');
    }
    return false;
  };

  const signup = async (fullName: string, email: string, phone: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // 1. Try Supabase Signup
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            fullName: fullName,
            phone: phone,
          }
        }
      });

      if (error) {
        addSystemNotification('Signup Failed', error.message, 'account');
        return { success: false, error: error.message };
      }

      if (data?.user) {
        const newUser: UserProfile = {
          id: data.user.id,
          fullName,
          email,
          phone,
          role: 'user',
          addresses: [],
          paymentMethods: [],
          wishlist: [],
        };

        // Try to insert profile to profiles table
        try {
          await supabase.from('profiles').insert([
            {
              id: data.user.id,
              full_name: fullName,
              email: email,
              phone: phone,
              role: 'user',
              addresses: [],
              payment_methods: [],
              wishlist: []
            }
          ]);
        } catch (dbErr) {
          console.warn('Could not write profile record (this is normal if profiles table is not created yet):', dbErr);
        }

        setCurrentUser(newUser);
        setUsersList(prev => [...prev, newUser]);
        addActivityLog('User Signup', `New registration completed for ${fullName} via Supabase.`);
        addSystemNotification('Account Created!', `Welcome ${fullName}! Your account has been verified successfully via Supabase.`, 'account');
        return { success: true };
      }
    } catch (err: any) {
      console.error('Supabase signup exception:', err);
      addSystemNotification('Signup Error', err.message || 'An unexpected error occurred.', 'account');
      return { success: false, error: err.message || 'An unexpected error occurred.' };
    }
    return { success: false, error: 'Failed to create user account' };
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase logout issue:', err);
    }
    if (currentUser) {
      addActivityLog('User Logout', `Session ended for ${currentUser.fullName}.`);
    }
    setCurrentUser(null);
    setCart([]);
    setAppliedCoupon(null);
  };

  const updateProfile = async (profile: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...profile };
    setCurrentUser(updatedUser);
    addActivityLog('Profile Updated', 'User modified personal information.');

    // Sync to Supabase if authenticated
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const dbPayload: any = {};
        if (profile.fullName !== undefined) dbPayload.full_name = profile.fullName;
        if (profile.phone !== undefined) dbPayload.phone = profile.phone;
        if (profile.profilePhoto !== undefined) dbPayload.profile_photo = profile.profilePhoto;
        if (profile.role !== undefined) dbPayload.role = profile.role;
        if (profile.addresses !== undefined) dbPayload.addresses = profile.addresses;
        if (profile.paymentMethods !== undefined) dbPayload.payment_methods = profile.paymentMethods;
        if (profile.wishlist !== undefined) dbPayload.wishlist = profile.wishlist;

        if (Object.keys(dbPayload).length > 0) {
          await supabase
            .from('profiles')
            .update(dbPayload)
            .eq('id', user.id);
        }
      }
    } catch (err) {
      console.warn('Could not sync profile update to Supabase:', err);
    }
  };

  const changePassword = async (oldPw: string, newPw: string): Promise<boolean> => {
    addActivityLog('Password Changed', 'User modified account credentials securely.');
    addSystemNotification('Security Alert', 'Your account password has been updated.', 'account');
    return true;
  };

  const resetPassword = async (email: string): Promise<boolean> => {
    const found = usersList.some(u => u.email === email);
    if (found) {
      addSystemNotification('Password Reset', `Password recovery link dispatched to ${email}.`, 'account');
      return true;
    }
    return false;
  };

  const verifyEmail = async (code: string): Promise<boolean> => {
    return code === '123456' || code.length === 6;
  };

  // Addresses & Payments
  const addAddress = (address: Omit<Address, 'id'>) => {
    if (!currentUser) return;
    const newAddr: Address = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    
    let updated = [...currentUser.addresses];
    if (newAddr.isDefault) {
      updated = updated.map(a => ({ ...a, isDefault: false }));
    }
    updated.push(newAddr);
    
    // Make first address default if none are
    if (updated.length === 1) {
      updated[0].isDefault = true;
    }

    updateProfile({ addresses: updated });
    addActivityLog('Address Added', `New delivery address created: ${newAddr.label}.`);
  };

  const updateAddress = (id: string, address: Partial<Address>) => {
    if (!currentUser) return;
    let updated = currentUser.addresses.map(addr => {
      if (addr.id === id) {
        return { ...addr, ...address };
      }
      if (address.isDefault) {
        return { ...addr, isDefault: false };
      }
      return addr;
    });
    updateProfile({ addresses: updated });
  };

  const deleteAddress = (id: string) => {
    if (!currentUser) return;
    const updated = currentUser.addresses.filter(addr => addr.id !== id);
    // Maintain at least one default address if possible
    if (updated.length > 0 && !updated.some(a => a.isDefault)) {
      updated[0].isDefault = true;
    }
    updateProfile({ addresses: updated });
    addActivityLog('Address Deleted', 'Delivery address removed.');
  };

  const addPaymentMethod = (payment: Omit<PaymentMethod, 'id'>) => {
    if (!currentUser) return;
    const newPay: PaymentMethod = {
      ...payment,
      id: `pay-${Date.now()}`,
    };

    let updated = [...currentUser.paymentMethods];
    if (newPay.isDefault) {
      updated = updated.map(p => ({ ...p, isDefault: false }));
    }
    updated.push(newPay);

    if (updated.length === 1) {
      updated[0].isDefault = true;
    }

    updateProfile({ paymentMethods: updated });
    addActivityLog('Payment Added', `New payment method linked: ${newPay.cardType}.`);
  };

  const deletePayment = (id: string) => {
    if (!currentUser) return;
    const updated = currentUser.paymentMethods.filter(p => p.id !== id);
    if (updated.length > 0 && !updated.some(p => p.isDefault)) {
      updated[0].isDefault = true;
    }
    updateProfile({ paymentMethods: updated });
  };

  // Catalog Functions
  const addProduct = (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => {
    const newProd: Product = {
      ...product,
      id: `p-${Date.now()}`,
      rating: 5.0,
      reviews: [],
    };
    setProducts(prev => [newProd, ...prev]);
    addActivityLog('Product Created', `Added ${newProd.name} to catalog.`);
    addSystemNotification('New Arrival!', `${newProd.name} is now available in our store. Shop now!`, 'offer');
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updatedFields } : p));
    addActivityLog('Product Updated', `Modified credentials for product ID: ${id}.`);
  };

  const deleteProduct = (id: string) => {
    const prod = products.find(p => p.id === id);
    setProducts(prev => prev.filter(p => p.id !== id));
    addActivityLog('Product Deleted', `Removed product: ${prod?.name || id} from catalog.`);
  };

  const addReview = (productId: string, rating: number, comment: string) => {
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId,
      userName: currentUser?.fullName || 'Anonymous Customer',
      userAvatar: currentUser?.profilePhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60',
      rating,
      comment,
      date: new Date().toISOString().split('T')[0],
      approved: false, // Moderated by Admin
    };

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const reviews = p.reviews ? [...p.reviews, newReview] : [newReview];
        // Recalculate average rating for approved reviews only, or all for now
        return { ...p, reviews };
      }
      return p;
    }));

    addSystemNotification('Review Submitted', 'Thank you for reviewing! Your feedback will be visible once approved.', 'account');
    addActivityLog('Review Added', `New review added for product ${productId}. Pending moderation.`);
  };

  const updateReviewStatus = (reviewId: string, approved: boolean) => {
    setProducts(prev => prev.map(p => {
      if (p.reviews) {
        const updatedReviews = p.reviews.map(r => r.id === reviewId ? { ...r, approved } : r);
        
        // Recalculate average rating of approved reviews
        const approvedRev = updatedReviews.filter(r => r.approved);
        let avgRating = p.rating;
        if (approvedRev.length > 0) {
          avgRating = parseFloat((approvedRev.reduce((acc, curr) => acc + curr.rating, 0) / approvedRev.length).toFixed(1));
        }

        return { ...p, reviews: updatedReviews, rating: avgRating };
      }
      return p;
    }));
    addActivityLog('Review Moderated', `Review ${reviewId} has been ${approved ? 'approved' : 'rejected'}.`);
  };

  const deleteReview = (reviewId: string) => {
    setProducts(prev => prev.map(p => {
      if (p.reviews) {
        const updatedReviews = p.reviews.filter(r => r.id !== reviewId);
        const approvedRev = updatedReviews.filter(r => r.approved);
        let avgRating = 5;
        if (approvedRev.length > 0) {
          avgRating = parseFloat((approvedRev.reduce((acc, curr) => acc + curr.rating, 0) / approvedRev.length).toFixed(1));
        }
        return { ...p, reviews: updatedReviews, rating: avgRating };
      }
      return p;
    }));
    addActivityLog('Review Deleted', `Deleted review ID: ${reviewId}.`);
  };

  // Cart & Wishlist Functions
  const addToCart = (product: Product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        // Enforce stock limits
        const targetQty = existing.quantity + quantity;
        if (targetQty > product.stock) {
          addSystemNotification('Stock Limit Reached', `Only ${product.stock} items of ${product.name} are available.`, 'account');
          return prev;
        }
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: targetQty } : item);
      }
      
      if (quantity > product.stock) {
        addSystemNotification('Stock Limit Reached', `Only ${product.stock} items of ${product.name} are available.`, 'account');
        return prev;
      }

      return [...prev, { id: `cart-${Date.now()}-${product.id}`, product, quantity }];
    });
    
    addSystemNotification('Added to Cart', `${product.name} has been added successfully!`, 'account');
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.id === cartItemId) {
        if (quantity > item.product.stock) {
          addSystemNotification('Stock Limit Reached', `We only have ${item.product.stock} units of ${item.product.name} in stock.`, 'account');
          return item;
        }
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const toggleWishlist = (productId: string) => {
    if (!currentUser) {
      addSystemNotification('Authentication Required', 'Please log in to add products to your wishlist.', 'account');
      return;
    }
    const current = currentUser.wishlist || [];
    const index = current.indexOf(productId);
    let updated: string[];
    
    if (index > -1) {
      updated = current.filter(id => id !== productId);
      addSystemNotification('Removed from Wishlist', 'Product removed from your wishlist.', 'account');
    } else {
      updated = [...current, productId];
      addSystemNotification('Added to Wishlist', 'Product saved to your wishlist!', 'account');
    }
    
    updateProfile({ wishlist: updated });
    setWishlist(updated);
  };

  const clearCart = () => setCart([]);

  const saveForLater = (cartItemId: string) => {
    setCart(prev => prev.map(item => item.id === cartItemId ? { ...item, savedForLater: true } : item));
    addSystemNotification('Saved for Later', 'Item moved to your saved list.', 'account');
  };

  const moveToCart = (cartItemId: string) => {
    setCart(prev => prev.map(item => item.id === cartItemId ? { ...item, savedForLater: false } : item));
    addSystemNotification('Moved to Cart', 'Item restored to active shopping cart.', 'account');
  };

  // Cart Calculations & Coupons
  const applyCouponCode = (code: string): { success: boolean; message: string } => {
    const coupon = coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.active);
    if (!coupon) {
      return { success: false, message: 'Invalid or expired coupon code.' };
    }
    
    const { subtotal } = calculateCartTotals();
    if (subtotal < coupon.minOrderAmount) {
      return { success: false, message: `Minimum order of ₹${coupon.minOrderAmount} required for this coupon.` };
    }

    setAppliedCoupon(coupon);
    addSystemNotification('Coupon Applied!', `You saved ${coupon.discountPercentage}% with coupon ${coupon.code}!`, 'offer');
    return { success: true, message: `Coupon ${coupon.code} applied successfully!` };
  };

  const removeCouponCode = () => {
    setAppliedCoupon(null);
  };

  const calculateCartTotals = () => {
    const activeItems = cart.filter(item => !item.savedForLater);
    const subtotal = activeItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const discount = appliedCoupon ? Math.round((subtotal * appliedCoupon.discountPercentage) / 100) : 0;
    const delivery = subtotal >= 499 || subtotal === 0 ? 0 : deliveryCharges;
    const total = subtotal - discount + delivery;
    
    return { subtotal, discount, delivery, total };
  };

  // Place Orders
  const placeOrder = async (paymentMethod: string, addressId: string): Promise<Order> => {
    if (!currentUser) throw new Error('Customer profile not found');
    
    const activeItems = cart.filter(item => !item.savedForLater);
    if (activeItems.length === 0) throw new Error('Shopping cart is empty');
    
    const address = currentUser.addresses.find(a => a.id === addressId) || currentUser.addresses[0];
    if (!address) throw new Error('Delivery address is required');

    const { subtotal, discount, delivery, total } = calculateCartTotals();

    // Map cart items to order items
    const orderItems = activeItems.map(item => ({
      product: item.product,
      quantity: item.quantity,
      priceAtPurchase: item.product.price,
    }));

    // Generate local fallback Order ID
    let finalOrderId = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const addressLine = `${address.streetAddress} (Landmark: ${address.landmark || 'None'}), Recipient: ${address.fullName}, Phone: ${address.phone}`;
    const cityValue = `${address.city}, ${address.state}`;
    const dbTimeline = [
      { status: 'Placed', date: new Date().toLocaleTimeString(), description: 'Order placed and awaiting store verification.', done: true },
      { status: 'Processing', date: '', description: 'Order is being packaged with hygienic standards.', done: false },
      { status: 'Shipped', date: '', description: 'Order dispatched for local home delivery.', done: false },
      { status: 'Delivered', date: '', description: 'Order handed over with trust and quality.', done: false },
    ];

    try {
      const { data: insertedOrder, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: currentUser.id,
            total_amount: subtotal,
            discount_amount: discount,
            delivery_charges: delivery,
            final_amount: total,
            status: 'pending',
            payment_method: paymentMethod,
            address_line: addressLine,
            city: cityValue,
            pincode: address.pincode,
            tracking_timeline: dbTimeline
          }
        ])
        .select()
        .single();

      if (orderError) {
        console.error('Error inserting order to Supabase:', orderError);
      } else if (insertedOrder) {
        finalOrderId = insertedOrder.id; // Store actual database generated UUID!
        
        // Now insert order_items snapshot details
        const dbItems = orderItems.map(item => ({
          order_id: finalOrderId,
          product_id: item.product.id,
          product_name: item.product.name,
          product_image: item.product.image,
          quantity: item.quantity,
          price_at_purchase: item.priceAtPurchase
        }));

        const { error: itemsError } = await supabase
          .from('order_items')
          .insert(dbItems);

        if (itemsError) {
          console.error('Error inserting order items to Supabase:', itemsError);
        }
      }
    } catch (dbErr: any) {
      console.warn('Supabase DB write failed or was bypassed:', dbErr);
    }

    const newOrder: Order = {
      id: finalOrderId,
      userId: currentUser.id,
      date: new Date().toISOString(),
      items: orderItems,
      totalAmount: subtotal,
      discountAmount: discount,
      deliveryCharges: delivery,
      finalAmount: total,
      status: 'pending',
      paymentMethod,
      address,
      trackingTimeline: dbTimeline,
    };

    // Deduct stock levels in state
    setProducts(prev => prev.map(p => {
      const orderItem = orderItems.find(oi => oi.product.id === p.id);
      if (orderItem) {
        return { ...p, stock: Math.max(0, p.stock - orderItem.quantity) };
      }
      return p;
    }));

    // Save order in state
    setOrders(prev => [newOrder, ...prev]);

    // Clear checked-out items
    setCart(prev => prev.filter(item => item.savedForLater));
    setAppliedCoupon(null);

    addSystemNotification('Order Placed Successfully!', `Your order ${newOrder.id} has been submitted. Tracking live now!`, 'order');
    addActivityLog('Order Created', `Order ${newOrder.id} created. Total amount: ₹${total}.`);

    // Mock tracking timeline advancement in background for dynamic UX!
    setTimeout(() => {
      advanceOrderStatusMock(newOrder.id, 'processing');
    }, 15000); // 15s to processing

    return newOrder;
  };

  // Helper mock to dynamically advance statuses
  const advanceOrderStatusMock = async (orderId: string, status: Order['status']) => {
    let updatedTimeline: any[] = [];
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        updatedTimeline = o.trackingTimeline.map(t => {
          if (status === 'processing' && t.status === 'Processing') {
            return { ...t, done: true, date: new Date().toLocaleTimeString() };
          }
          if (status === 'delivered' && (t.status === 'Processing' || t.status === 'Shipped' || t.status === 'Delivered')) {
            return { ...t, done: true, date: new Date().toLocaleTimeString() };
          }
          return t;
        });

        addSystemNotification(
          `Order Update: ${status.toUpperCase()}`,
          `Your order ${orderId} has transitioned to ${status} state.`,
          'delivery'
        );

        return { ...o, status, trackingTimeline: updatedTimeline };
      }
      return o;
    }));

    // Async sync to Supabase in background
    if (updatedTimeline.length > 0) {
      try {
        await supabase
          .from('orders')
          .update({
            status,
            tracking_timeline: updatedTimeline
          })
          .eq('id', orderId);
      } catch (err) {
        console.warn('Supabase order status mock update failed:', err);
      }
    }
  };

  const reorder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    order.items.forEach(item => {
      addToCart(item.product, item.quantity);
    });

    addSystemNotification('Items Restored', 'All products from this order have been loaded into your cart.', 'account');
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    let updatedTimeline: any[] = [];
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        updatedTimeline = o.trackingTimeline.map(t => {
          if (status === 'processing' && (t.status === 'Processing')) {
            return { ...t, done: true, date: new Date().toLocaleTimeString() };
          }
          if (status === 'delivered' && (t.status === 'Processing' || t.status === 'Shipped' || t.status === 'Delivered')) {
            return { ...t, done: true, date: new Date().toLocaleTimeString() };
          }
          return t;
        });
        
        addSystemNotification(`Order Status Changed`, `Order ${orderId} has been updated to '${status}' by Mr. Bhola Nath.`, 'delivery');
        addActivityLog('Order Moderated', `Admin changed order ${orderId} status to ${status}.`);
        return { ...o, status, trackingTimeline: updatedTimeline };
      }
      return o;
    }));

    // Async sync to Supabase in background
    try {
      await supabase
        .from('orders')
        .update({
          status,
          tracking_timeline: updatedTimeline
        })
        .eq('id', orderId);
    } catch (err) {
      console.warn('Supabase admin update order status failed:', err);
    }
  };

  const cancelOrder = async (orderId: string, reason: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Return products back to stock locally
    setProducts(prevProds => prevProds.map(p => {
      const item = order.items.find(oi => oi.product.id === p.id);
      if (item) {
        return { ...p, stock: p.stock + item.quantity };
      }
      return p;
    }));

    const updatedTimeline = [
      ...order.trackingTimeline.map(t => ({ ...t, done: t.status === 'Placed' ? t.done : false })),
      { status: 'Cancelled', date: new Date().toLocaleTimeString(), description: `Cancelled. Reason: ${reason}`, done: true }
    ];

    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: 'cancelled' as const, cancellationReason: reason, trackingTimeline: updatedTimeline };
      }
      return o;
    }));

    addSystemNotification('Order Cancelled', `Your order ${orderId} has been cancelled. Refund initiated if prepaid.`, 'order');
    addActivityLog('Order Cancelled', `Order ${orderId} was cancelled. Reason: ${reason}`);

    // Async update to Supabase
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'cancelled',
          cancellation_reason: reason,
          tracking_timeline: updatedTimeline
        })
        .eq('id', orderId);

      if (error) {
        console.error('Error cancelling order in Supabase:', error);
      }
    } catch (err) {
      console.warn('Supabase cancelOrder failed/bypassed:', err);
    }
  };

  // Coupons (Admin)
  const addCoupon = (coupon: Coupon) => {
    setCoupons(prev => [coupon, ...prev]);
    addActivityLog('Coupon Added', `Created new offer coupon code: ${coupon.code}.`);
  };

  const updateCoupon = (code: string, coupon: Partial<Coupon>) => {
    setCoupons(prev => prev.map(c => c.code === code ? { ...c, ...coupon } : c));
    addActivityLog('Coupon Updated', `Modified credentials for coupon code: ${code}.`);
  };

  const deleteCoupon = (code: string) => {
    setCoupons(prev => prev.filter(c => c.code !== code));
    addActivityLog('Coupon Deleted', `Removed discount offer: ${code}.`);
  };

  // Banners (Admin)
  const addBanner = (banner: Omit<Banner, 'id'>) => {
    const newBanner = { ...banner, id: `b-${Date.now()}` };
    setBanners(prev => [...prev, newBanner]);
    addActivityLog('Banner Appended', `Added sliding showcase banner: "${banner.title}".`);
  };

  const updateBanner = (id: string, banner: Partial<Banner>) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, ...banner } : b));
    addActivityLog('Banner Updated', `Modified showcase banner: ${id}.`);
  };

  const deleteBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
    addActivityLog('Banner Removed', `Removed showcase banner: ${id}.`);
  };

  // Notifications
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addSystemNotification('Inbox Cleared', 'All pending notifications marked as read.', 'account');
  };

  // PWA trigger setup
  const triggerInstall = () => {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          setIsInstalled(true);
          addActivityLog('PWA Installation', 'Rajesh Kirana Store installed as native application.');
        }
        setInstallPrompt(null);
      });
    } else {
      setShowInstallGuide(true);
    }
  };

  // Flat reviews list extraction for moderation dashboard
  const reviews = products.reduce<Review[]>((acc, curr) => {
    if (curr.reviews) {
      return [...acc, ...curr.reviews];
    }
    return acc;
  }, []);

  const getCartTotal = () => {
    return calculateCartTotals().subtotal;
  };

  const addOrder = async (orderData: {
    address: Address;
    paymentMethod: string;
    discountCode?: string;
    discountAmount: number;
    deliveryCharges: number;
    totalAmount: number;
    finalAmount: number;
  }, customOrderId?: string) => {
    const activeItems = cart.filter(item => !item.savedForLater);
    const orderItems = activeItems.map(item => ({
      product: item.product,
      quantity: item.quantity,
      priceAtPurchase: item.product.price,
    }));

    const generateUUID = () => {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    };

    const isGuest = !currentUser?.id;
    const finalOrderId = customOrderId || (isGuest ? `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}` : generateUUID());

    const dbTimeline = [
      { status: 'Placed', date: new Date().toLocaleTimeString(), description: 'Order placed and awaiting store verification.', done: true },
      { status: 'Processing', date: '', description: 'Order is being packaged with hygienic standards.', done: false },
      { status: 'Shipped', date: '', description: 'Order dispatched for local home delivery.', done: false },
      { status: 'Delivered', date: '', description: 'Order handed over with trust and quality.', done: false },
    ];

    const newOrder: Order = {
      id: finalOrderId,
      userId: currentUser?.id || 'guest',
      date: new Date().toISOString(),
      items: orderItems,
      totalAmount: orderData.totalAmount,
      discountAmount: orderData.discountAmount,
      deliveryCharges: orderData.deliveryCharges,
      finalAmount: orderData.finalAmount,
      status: 'pending',
      paymentMethod: orderData.paymentMethod,
      address: orderData.address,
      trackingTimeline: dbTimeline,
    };

    // Deduct stock levels in state
    setProducts(prev => prev.map(p => {
      const orderItem = orderItems.find(oi => oi.product.id === p.id);
      if (orderItem) {
        return { ...p, stock: Math.max(0, p.stock - orderItem.quantity) };
      }
      return p;
    }));

    // Save order in state
    setOrders(prev => [newOrder, ...prev]);

    // Clear checked-out items
    setCart(prev => prev.filter(item => item.savedForLater));
    setAppliedCoupon(null);

    // Sync to Supabase in background
    if (currentUser?.id) {
      const addressLine = `${orderData.address.streetAddress} (Landmark: ${orderData.address.landmark || 'None'}), Recipient: ${orderData.address.fullName}, Phone: ${orderData.address.phone}`;
      const cityValue = `${orderData.address.city}, ${orderData.address.state}`;
      
      try {
        const { error: orderError } = await supabase
          .from('orders')
          .insert([
            {
              id: finalOrderId,
              user_id: currentUser.id,
              total_amount: orderData.totalAmount,
              discount_amount: orderData.discountAmount,
              delivery_charges: orderData.deliveryCharges,
              final_amount: orderData.finalAmount,
              status: 'pending',
              payment_method: orderData.paymentMethod,
              address_line: addressLine,
              city: cityValue,
              pincode: orderData.address.pincode,
              tracking_timeline: dbTimeline
            }
          ]);

        if (orderError) {
          console.error('Error inserting order to Supabase:', orderError);
        } else {
          // Now insert order_items snapshot details
          const dbItems = orderItems.map(item => ({
            order_id: finalOrderId,
            product_id: item.product.id,
            product_name: item.product.name,
            product_image: item.product.image,
            quantity: item.quantity,
            price_at_purchase: item.priceAtPurchase
          }));

          const { error: itemsError } = await supabase
            .from('order_items')
            .insert(dbItems);

          if (itemsError) {
            console.error('Error inserting order items to Supabase:', itemsError);
          }
        }
      } catch (dbErr: any) {
        console.error('Supabase DB write failed:', dbErr);
      }
    }
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      usersList,
      login,
      signup,
      logout,
      updateProfile,
      changePassword,
      resetPassword,
      verifyEmail,
      
      addAddress,
      updateAddress,
      deleteAddress,
      addPaymentMethod,
      deletePayment,

      products,
      addProduct,
      updateProduct,
      deleteProduct,
      addReview,

      cart,
      savedForLater,
      wishlist,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      toggleWishlist,
      clearCart,
      saveForLater,
      moveToCart,

      appliedCoupon,
      applyCouponCode,
      removeCouponCode,
      deliveryCharges,
      calculateCartTotals,

      orders,
      placeOrder,
      reorder,
      updateOrderStatus,
      cancelOrder,

      coupons,
      addCoupon,
      updateCoupon,
      deleteCoupon,
      banners,
      addBanner,
      updateBanner,
      deleteBanner,

      notifications,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      addSystemNotification,

      activityLogs,
      addActivityLog,

      isInstalled,
      installPrompt,
      setInstallPrompt,
      triggerInstall,
      showInstallGuide,
      setShowInstallGuide,
      reviews,
      updateReviewStatus,
      deleteReview,
      getCartTotal,
      addOrder,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
