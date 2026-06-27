/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { INITIAL_CATEGORIES } from '../data';
import { Product, Coupon, Banner, Order } from '../types';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

type AdminTab = 'analytics' | 'products' | 'orders' | 'customers' | 'coupons' | 'banners' | 'reviews';

export const AdminPanel: React.FC = () => {
  const { 
    currentUser, products, addProduct, updateProduct, deleteProduct,
    orders, updateOrderStatus, usersList, coupons, addCoupon, deleteCoupon,
    banners, addBanner, deleteBanner, reviews, updateReviewStatus, deleteReview,
    addSystemNotification
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<AdminTab>('analytics');

  // Product CRUD states
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState(100);
  const [prodOrigPrice, setProdOrigPrice] = useState(0);
  const [prodUnit, setProdUnit] = useState('1 Kg');
  const [prodStock, setProdStock] = useState(25);
  const [prodCategory, setProdCategory] = useState('rice-atta');
  const [prodImage, setProdImage] = useState('');
  const [prodBadge, setProdBadge] = useState('');

  // Coupon Form state
  const [couponFormOpen, setCouponFormOpen] = useState(false);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountPercentage: 10,
    minOrderAmount: 499,
    description: '',
    active: true
  });

  // Banner Form state
  const [bannerFormOpen, setBannerFormOpen] = useState(false);
  const [newBanner, setNewBanner] = useState({
    imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=60',
    title: '',
    subtitle: '',
    link: '#catalog',
    active: true,
    buttonText: 'Shop Now'
  });

  // Admin Announcements
  const [announcement, setAnnouncement] = useState('');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="py-20 text-center max-w-sm mx-auto space-y-4">
        <div className="p-3 bg-red-50 text-red-500 rounded-full w-fit mx-auto">
          <LucideIcon name="ShieldAlert" size={28} />
        </div>
        <h3 className="font-display font-bold text-slate-800 text-lg">Access Denied</h3>
        <p className="text-slate-500 text-xs leading-relaxed">
          The Store Administration Console is strictly secured. Please log out and sign in using the administrator email (admin@rajeshkirana.com).
        </p>
      </div>
    );
  }

  // Dashboard Analytics Calculations
  const stats = useMemo(() => {
    const totalUsers = usersList.filter(u => u.role !== 'admin').length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const processingOrders = orders.filter(o => o.status === 'processing').length;
    const revenue = orders
      .filter(o => o.status === 'delivered' || o.status === 'processing' || o.status === 'pending')
      .reduce((acc, curr) => acc + curr.finalAmount, 0);
    const activeCustomers = new Set(orders.map(o => o.userId)).size;

    return { totalUsers, totalOrders, pendingOrders, processingOrders, revenue, activeCustomers };
  }, [orders, usersList]);

  // Handle Product Save (Create or Update)
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      originalPrice: prodOrigPrice > 0 ? Number(prodOrigPrice) : undefined,
      unit: prodUnit,
      stock: Number(prodStock),
      category: prodCategory,
      image: prodImage || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=60',
      badge: prodBadge || undefined,
    };

    if (editingProductId) {
      updateProduct(editingProductId, payload);
    } else {
      addProduct(payload);
    }

    setProductFormOpen(false);
    resetProductForm();
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdDesc(p.description);
    setProdPrice(p.price);
    setProdOrigPrice(p.originalPrice || 0);
    setProdUnit(p.unit);
    setProdStock(p.stock);
    setProdCategory(p.category);
    setProdImage(p.image);
    setProdBadge(p.badge || '');
    setProductFormOpen(true);
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdDesc('');
    setProdPrice(100);
    setProdOrigPrice(0);
    setProdUnit('1 Kg');
    setProdStock(25);
    setProdCategory('rice-atta');
    setProdImage('');
    setProdBadge('');
  };

  // Create Coupon
  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addCoupon(newCoupon);
    setCouponFormOpen(false);
    setNewCoupon({ code: '', discountPercentage: 10, minOrderAmount: 499, description: '', active: true });
  };

  // Create Showcase Banner
  const handleBannerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBanner(newBanner);
    setBannerFormOpen(false);
    setNewBanner({ imageUrl: '', title: '', subtitle: '', link: '#catalog', active: true, buttonText: 'Shop Now' });
  };

  // Broadcast system notification
  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    addSystemNotification('Store Announcement', announcement.trim(), 'admin');
    setAnnouncement('');
    alert('Announcement broadcasted successfully to all local client dashboards!');
  };

  // Export MOCK data as CSV
  const handleExportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Order ID,Date,Amount,Status,Payment\n"
      + orders.map(o => `${o.id},${new Date(o.date).toLocaleDateString()},${o.finalAmount},${o.status},${o.paymentMethod}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Rajesh_Kirana_Ledger_Export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const tabsList = [
    { id: 'analytics', label: 'Analytics Panel', icon: 'BarChart3' },
    { id: 'products', label: 'Staples Shelf', icon: 'ShoppingBag' },
    { id: 'orders', label: 'Customer Orders', icon: 'FileText' },
    { id: 'customers', label: 'Family Ledger', icon: 'Users' },
    { id: 'coupons', label: 'Discounts & Codes', icon: 'Tag' },
    { id: 'banners', label: 'Showcase Banners', icon: 'Image' },
    { id: 'reviews', label: 'Reviews Moderation', icon: 'Star' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-2.5 pb-6 border-b border-slate-100 mb-8">
        <div className="p-2.5 bg-gradient-to-tr from-orange-500 to-amber-500 text-white rounded-2xl shadow shadow-orange-100">
          <LucideIcon name="Shield" size={24} />
        </div>
        <div>
          <h2 className="font-display font-extrabold text-2xl text-slate-900">Bhola Nath Administration Panel</h2>
          <p className="text-xs text-slate-400 mt-1">Supervise inventory, dispatch orders, analyze monthly revenue, and configure campaign offer parameters.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sub-Navigation Menu (Col 3) */}
        <div className="lg:col-span-3 bg-white border border-slate-100 rounded-3xl p-5 shadow-lg space-y-1.5 shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-2.5 mb-2">Controls Shelf</span>
          {tabsList.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as AdminTab)}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center gap-2.5 cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LucideIcon name={tab.icon} size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Content Sheet (Col 9) */}
        <div className="lg:col-span-9 bg-white border border-slate-100/80 rounded-3xl p-6 sm:p-8 shadow-xl min-h-[500px]">
          <AnimatePresence mode="wait">
            
            {/* ANALYTICS SUBVIEW */}
            {activeSubTab === 'analytics' && (
              <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
                
                {/* 2x3 Statistics grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                  
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Total Revenue</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">₹{stats.revenue}</h4>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Pending Orders</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">{stats.pendingOrders}</h4>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Total Orders</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">{stats.totalOrders}</h4>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Family Accounts</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">{stats.totalUsers}</h4>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Products in Catalog</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">{products.length}</h4>
                  </div>

                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/60 text-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Active Buyers</span>
                    <h4 className="font-mono font-extrabold text-2xl text-slate-800 mt-1">{stats.activeCustomers}</h4>
                  </div>

                </div>

                {/* Inline SVG Sales path chart */}
                <div className="border border-slate-100 p-5 rounded-3xl bg-slate-50/20 space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-display font-bold text-slate-800 text-sm">Monthly Revenue Progression (2026)</h4>
                    <span className="text-[10px] font-mono text-slate-400">Values in INR (₹)</span>
                  </div>
                  <div className="w-full h-44 flex items-end">
                    <svg className="w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
                      {/* Grid lines */}
                      <line x1="0" y1="20" x2="400" y2="20" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="60" x2="400" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                      <line x1="0" y1="100" x2="400" y2="100" stroke="#f1f5f9" strokeWidth="1" />
                      
                      {/* Chart Path Line */}
                      <path 
                        d="M 10,100 L 70,85 L 130,90 L 190,50 L 250,45 L 310,25 L 380,15" 
                        fill="none" 
                        stroke="url(#orange-gradient)" 
                        strokeWidth="3.5" 
                        strokeLinecap="round"
                      />
                      
                      {/* Gradient def */}
                      <defs>
                        <linearGradient id="orange-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#f97316" />
                          <stop offset="100%" stopColor="#eab308" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-100/40">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun (Active)</span>
                  </div>
                </div>

                {/* Broadcast Drawer Panel */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  
                  <div className="md:col-span-7 bg-slate-50/40 p-5 rounded-3xl border border-slate-100 space-y-4">
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Broadcast Global Notification</h5>
                    <form onSubmit={handleBroadcast} className="space-y-3">
                      <textarea
                        rows={3}
                        value={announcement}
                        onChange={(e) => setAnnouncement(e.target.value)}
                        placeholder="Type any active discount offer, dry fruits restock or delivery updates to announce to clients..."
                        className="block w-full p-3 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                        required
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <LucideIcon name="Send" size={12} />
                        Broadcast Now
                      </button>
                    </form>
                  </div>

                  <div className="md:col-span-5 bg-slate-50/40 p-5 rounded-3xl border border-slate-100 space-y-3.5 text-center">
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Store Inventory Reports</h5>
                    <p className="text-slate-400 text-xs">Prepare generated CSV balance sheet files mapping completed orders ledger.</p>
                    <button
                      onClick={handleExportData}
                      className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs transition-colors shadow flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LucideIcon name="Download" size={14} />
                      Export Invoices CSV
                    </button>
                  </div>

                </div>

              </motion.div>
            )}

            {/* STAPLES CRUD INVENTORY SHELF SUBVIEW */}
            {activeSubTab === 'products' && (
              <motion.div key="products" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">Inventory Catalog Shelf</h3>
                    <p className="text-xs text-slate-400 mt-1">Supervise stock levels, units, prices, and visual icons of staples.</p>
                  </div>
                  {!productFormOpen && (
                    <button
                      onClick={() => { resetProductForm(); setProductFormOpen(true); }}
                      className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <LucideIcon name="Plus" size={14} />
                      Restock New product
                    </button>
                  )}
                </div>

                {productFormOpen && (
                  <form onSubmit={handleProductSubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-widest">
                      {editingProductId ? 'Configure product properties' : 'Stock New grocery item'}
                    </h4>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Item Name</label>
                        <input
                          type="text"
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          placeholder="E.g., Ashirvaad Multigrain Atta"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Category</label>
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value)}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        >
                          {INITIAL_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500">Item Description</label>
                      <textarea
                        rows={2}
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Specify processing details, health values..."
                        className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Price (INR)</label>
                        <input
                          type="number"
                          value={prodPrice}
                          onChange={(e) => setProdPrice(Number(e.target.value))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Original Price (Strike)</label>
                        <input
                          type="number"
                          value={prodOrigPrice}
                          onChange={(e) => setProdOrigPrice(Number(e.target.value))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Unit Label</label>
                        <input
                          type="text"
                          value={prodUnit}
                          onChange={(e) => setProdUnit(e.target.value)}
                          placeholder="E.g., 500g, 5 Kg, 1 Litre"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Stock Count</label>
                        <input
                          type="number"
                          value={prodStock}
                          onChange={(e) => setProdStock(Number(e.target.value))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Image URL</label>
                        <input
                          type="url"
                          value={prodImage}
                          onChange={(e) => setProdImage(e.target.value)}
                          placeholder="https://unsplash.com/..."
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Badge Banner</label>
                        <input
                          type="text"
                          value={prodBadge}
                          onChange={(e) => setProdBadge(e.target.value)}
                          placeholder="E.g., Popular, New, 15% OFF"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => { setProductFormOpen(false); resetProductForm(); }}
                        className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow"
                      >
                        Save product
                      </button>
                    </div>
                  </form>
                )}

                {/* Stock shelf lists */}
                <div className="border border-slate-100 rounded-2xl overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                        <th className="p-3.5 pl-4">Product details</th>
                        <th className="p-3.5 text-center">Category</th>
                        <th className="p-3.5 text-center">Price</th>
                        <th className="p-3.5 text-center">Stock</th>
                        <th className="p-3.5 text-right pr-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td className="p-3.5 pl-4 flex gap-2.5 items-center">
                            <img src={p.image} className="w-8 h-8 rounded object-cover" alt="" referrerPolicy="no-referrer" />
                            <span className="font-semibold text-slate-800 line-clamp-1">{p.name} <strong className="text-slate-400 font-mono text-[10px]">({p.unit})</strong></span>
                          </td>
                          <td className="p-3.5 text-center text-[10px] font-semibold text-slate-500 capitalize">{p.category.replace('-', ' ')}</td>
                          <td className="p-3.5 text-center font-mono font-bold">₹{p.price}</td>
                          <td className="p-3.5 text-center">
                            <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold ${
                              p.stock === 0 ? 'bg-red-50 text-red-600' :
                              p.stock <= 3 ? 'bg-amber-50 text-amber-600' :
                              'bg-emerald-50 text-emerald-600'
                            }`}>
                              {p.stock === 0 ? 'Out' : p.stock} units
                            </span>
                          </td>
                          <td className="p-3.5 text-right pr-4 space-x-2">
                            <button
                              onClick={() => startEditProduct(p)}
                              className="p-1.5 hover:bg-slate-100 text-slate-500 rounded-lg transition-colors cursor-pointer"
                            >
                              <LucideIcon name="Edit" size={13} />
                            </button>
                            <button
                              onClick={() => deleteProduct(p.id)}
                              className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors cursor-pointer"
                            >
                              <LucideIcon name="Trash" size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </motion.div>
            )}

            {/* CUSTOMER ORDERS DISPATCH SUBVIEW */}
            {activeSubTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Store Order Logs & Dispatcher</h3>
                  <p className="text-xs text-slate-400 mt-1">Accept custom orders, transition dispatch states, and issue invoice receipts.</p>
                </div>

                {orders.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No customer orders recorded in memory ledger yet.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div key={ord.id} className="p-5 rounded-2xl border border-slate-100 bg-slate-50/40 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                          <span className="font-mono font-extrabold text-xs text-slate-800">{ord.id}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{new Date(ord.date).toLocaleDateString()}</span>
                          <span className="font-mono font-extrabold text-xs text-slate-800">₹{ord.finalAmount}</span>
                          
                          <select
                            value={ord.status}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value as any)}
                            className="bg-white border border-slate-100 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 font-semibold focus:outline-none"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        {/* Customer Address Card */}
                        <div className="text-xs text-slate-500 space-y-1">
                          <p>Customer: <strong className="text-slate-700 font-bold">{ord.address.fullName}</strong></p>
                          <p>Phone: <span className="font-mono font-semibold">{ord.address.phone}</span></p>
                          <p>Shipping Address: <span className="font-mono">{ord.address.streetAddress}, landmark: {ord.address.landmark}, pincode: {ord.address.pincode}</span></p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* FAMILY LEDGER (CUSTOMERS) VIEW */}
            {activeSubTab === 'customers' && (
              <motion.div key="customers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Goshainganj Family Ledger</h3>
                  <p className="text-xs text-slate-400 mt-1">List of registered neighborhood households using our Progressive Web App.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {usersList.map((user) => (
                    <div key={user.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 space-y-2">
                      <div className="flex gap-3 items-center">
                        <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-700 font-bold font-display flex items-center justify-center">
                          {user.fullName[0].toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm">{user.fullName}</h4>
                          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">{user.role}</span>
                        </div>
                      </div>

                      <div className="text-[11px] text-slate-500 font-mono space-y-0.5 pt-1 border-t border-slate-100/50">
                        <p>Email: {user.email}</p>
                        <p>Phone: {user.phone}</p>
                        <p>Saved Addresses: {user.addresses?.length || 0}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* DISCOUNTS & COUPON MANAGEMENT SUBVIEW */}
            {activeSubTab === 'coupons' && (
              <motion.div key="coupons" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">Coupon Configurations</h3>
                    <p className="text-xs text-slate-400 mt-1">Offer discount incentives to regular buying households.</p>
                  </div>
                  {!couponFormOpen && (
                    <button
                      onClick={() => setCouponFormOpen(true)}
                      className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <LucideIcon name="Plus" size={14} />
                      Add Coupon
                    </button>
                  )}
                </div>

                {couponFormOpen && (
                  <form onSubmit={handleCouponSubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-widest">Create Active Promo code</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Coupon Code</label>
                        <input
                          type="text"
                          value={newCoupon.code}
                          onChange={(e) => setNewCoupon(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                          placeholder="E.g., FESTIVE15"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Discount Percentage (%)</label>
                        <input
                          type="number"
                          value={newCoupon.discountPercentage}
                          onChange={(e) => setNewCoupon(prev => ({ ...prev, discountPercentage: Number(e.target.value) }))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Min Order Requirement (INR)</label>
                        <input
                          type="number"
                          value={newCoupon.minOrderAmount}
                          onChange={(e) => setNewCoupon(prev => ({ ...prev, minOrderAmount: Number(e.target.value) }))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Offer description</label>
                        <input
                          type="text"
                          value={newCoupon.description}
                          onChange={(e) => setNewCoupon(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Get flat ₹X off on pantry staples..."
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCouponFormOpen(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow"
                      >
                        Publish Coupon
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {coupons.map((c) => (
                    <div key={c.code} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/40 flex justify-between items-center gap-4">
                      <div>
                        <h4 className="font-mono font-extrabold text-orange-500 text-xs sm:text-sm">{c.code}</h4>
                        <p className="text-slate-500 text-xs mt-1 leading-normal">{c.description}</p>
                        <span className="text-[10px] text-slate-400 font-mono block mt-1.5">Min Order: ₹{c.minOrderAmount} • Active: {c.active ? 'Yes' : 'No'}</span>
                      </div>
                      <button
                        onClick={() => deleteCoupon(c.code)}
                        className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors cursor-pointer"
                      >
                        <LucideIcon name="Trash" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* SHOWCASE BANNERS SUBVIEW */}
            {activeSubTab === 'banners' && (
              <motion.div key="banners" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">Campaign Showcase Banners</h3>
                    <p className="text-xs text-slate-400 mt-1">Configure sliding visual banners promoting seasonal kitchen essentials.</p>
                  </div>
                  {!bannerFormOpen && (
                    <button
                      onClick={() => setBannerFormOpen(true)}
                      className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <LucideIcon name="Plus" size={14} />
                      Append Banner
                    </button>
                  )}
                </div>

                {bannerFormOpen && (
                  <form onSubmit={handleBannerSubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-widest">Append Sliding banner</h4>
                    
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500">Banner Title</label>
                      <input
                        type="text"
                        value={newBanner.title}
                        onChange={(e) => setNewBanner(prev => ({ ...prev, title: e.target.value }))}
                        className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500">Subtitle Announcement</label>
                      <input
                        type="text"
                        value={newBanner.subtitle}
                        onChange={(e) => setNewBanner(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Image URL</label>
                        <input
                          type="url"
                          value={newBanner.imageUrl}
                          onChange={(e) => setNewBanner(prev => ({ ...prev, imageUrl: e.target.value }))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Button Call-to-Action</label>
                        <input
                          type="text"
                          value={newBanner.buttonText}
                          onChange={(e) => setNewBanner(prev => ({ ...prev, buttonText: e.target.value }))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setBannerFormOpen(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow"
                      >
                        Publish Banner
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-4">
                  {banners.map((b) => (
                    <div key={b.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex gap-3 items-center">
                        <img src={b.imageUrl} alt="" className="w-16 h-12 rounded object-cover" referrerPolicy="no-referrer" />
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm">{b.title}</h4>
                          <p className="text-slate-500 text-xs line-clamp-1">{b.subtitle}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteBanner(b.id)}
                        className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors cursor-pointer self-end sm:self-auto"
                      >
                        <LucideIcon name="Trash" size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* REVIEWS MODERATION SUBVIEW */}
            {activeSubTab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Spasms & Reviews Moderation</h3>
                  <p className="text-xs text-slate-400 mt-1">Audit, Approve or Delete client purchase reviews submitted online.</p>
                </div>

                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No reviews recorded in memory catalog.</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/40 flex justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-xs">{rev.userName}</span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${rev.approved ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                              {rev.approved ? 'Approved' : 'Pending'}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Product ID: {rev.productId} • {rev.date}</span>
                          <p className="text-slate-500 text-xs mt-2 leading-relaxed italic">"{rev.comment}"</p>
                        </div>

                        <div className="flex gap-2 shrink-0">
                          {!rev.approved && (
                            <button
                              onClick={() => updateReviewStatus(rev.id, true)}
                              className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-colors cursor-pointer"
                            >
                              <LucideIcon name="Check" size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors cursor-pointer"
                          >
                            <LucideIcon name="Trash" size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
