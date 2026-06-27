/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Catalog } from './components/Catalog';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { LucideIcon } from './components/LucideIcon';
import { Address, PaymentMethod } from './types';
import { motion, AnimatePresence } from 'motion/react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardSubTab, setDashboardSubTab] = useState('profile');

  const { 
    currentUser, cart, updateCartQuantity, removeFromCart,
    saveForLater, savedForLater, moveToCart, getCartTotal, coupons, addOrder,
    notifications, markAllNotificationsAsRead, triggerInstall, isInstalled,
    addSystemNotification, addActivityLog, showInstallGuide, setShowInstallGuide
  } = useApp();

  const [cartOpen, setCartOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);

  // Auto open cart drawer if activeTab changes to 'cart'
  useEffect(() => {
    if (activeTab === 'cart') {
      setCartOpen(true);
      setActiveTab('products');
    }
  }, [activeTab]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  // Checkout Form fields
  const [selectedAddrId, setSelectedAddrId] = useState('');
  const [selectedPayId, setSelectedPayId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [successOrder, setSuccessOrder] = useState<{ id: string; amount: number } | null>(null);

  // Address creation inside checkout
  const [newCheckoutAddr, setNewCheckoutAddr] = useState({
    fullName: '',
    phone: '',
    streetAddress: '',
    landmark: '',
    city: 'Ayodhya',
    state: 'Uttar Pradesh',
    pincode: '224141',
  });

  const cartTotal = getCartTotal();
  const deliveryCharges = cartTotal > 499 ? 0 : 40;
  
  const discountAmount = appliedCoupon 
    ? Math.round((cartTotal * appliedCoupon.discountPercentage) / 100)
    : 0;
  
  const finalAmount = cartTotal - discountAmount + deliveryCharges;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const found = coupons.find(c => c.code === couponCode.toUpperCase() && c.active);
    if (!found) {
      alert('Invalid or inactive coupon code!');
      return;
    }
    if (cartTotal < found.minOrderAmount) {
      alert(`Minimum order amount of ₹${found.minOrderAmount} required for this coupon!`);
      return;
    }
    setAppliedCoupon(found);
  };

  const handlePlaceOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setOrderLoading(true);

    // Fetch details
    const finalAddress = (currentUser?.addresses || []).find(a => a.id === selectedAddrId) || {
      id: 'temp-checkout',
      fullName: newCheckoutAddr.fullName || currentUser?.fullName || 'Customer',
      phone: newCheckoutAddr.phone || currentUser?.phone || '',
      streetAddress: newCheckoutAddr.streetAddress || 'Teliyagarh Goshainganj',
      landmark: newCheckoutAddr.landmark || 'Goshainganj',
      city: 'Ayodhya',
      state: 'Uttar Pradesh',
      pincode: '224141',
      isDefault: false,
      label: 'Home' as const
    };

    const finalPayment = (currentUser?.paymentMethods || []).find(p => p.id === selectedPayId)?.cardType || 'Cash on Delivery';

    setTimeout(async () => {
      // Generate standard order ID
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

      const orderId = currentUser?.id ? generateUUID() : `ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

      await addOrder({
        address: finalAddress,
        paymentMethod: finalPayment,
        discountCode: appliedCoupon?.code,
        discountAmount,
        deliveryCharges,
        totalAmount: cartTotal,
        finalAmount,
      }, orderId);

      setOrderLoading(false);
      setSuccessOrder({ id: orderId, amount: finalAmount });

      addSystemNotification(
        'Order Placed Successfully!',
        `Your dispatch of ₹${finalAmount} is locked in. Mr. Bhola Nath will pack your sorted staples now!`,
        'order'
      );

      addActivityLog(
        'Order Confirmed',
        `Staples order of value ₹${finalAmount} dispatched using ${finalPayment}.`
      );

      setCheckoutOpen(false);
      setCartOpen(false);
      setAppliedCoupon(null);
      setCouponCode('');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased scroll-smooth selection:bg-orange-500/10 selection:text-orange-600">
      
      {/* Sticky Navigation Bar */}
      <Navbar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        scrollToSection={scrollToSection}
        dashboardSubTab={dashboardSubTab}
        setDashboardSubTab={setDashboardSubTab}
      />

      {/* Main Dynamic Viewport Stage */}
      <main className="flex-grow pt-16 pb-20 lg:pb-0">
        <AnimatePresence mode="wait">
          
          {/* HOME VIEW */}
          {activeTab === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <Hero scrollToSection={scrollToSection} setActiveTab={setActiveTab} />
              
              {/* Featured products shelf placeholder redirects back to Catalog tab */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center bg-gradient-to-tr from-amber-500/5 to-orange-500/5 rounded-3xl border border-slate-100">
                <span className="text-xs font-mono font-bold text-orange-500 tracking-widest uppercase">✦ Curated list ✦</span>
                <h3 className="font-display font-extrabold text-2xl text-slate-900 mt-1 mb-4">Pure Grains & Spices Shelf</h3>
                <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto mb-6">Experience unadulterated flours, hand-sorted daily staples, and rich dry fruits selected directly by Mr. Bhola Nath.</p>
                <button
                  onClick={() => setActiveTab('products')}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
                >
                  Browse Full Catalog
                </button>
              </div>

              <About />
              <Contact />
            </motion.div>
          )}

          {/* PRODUCTS CATALOG VIEW */}
          {activeTab === 'products' && (
            <motion.div key="products" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Catalog 
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                setActiveTab={setActiveTab}
              />
            </motion.div>
          )}

          {/* HISTORIC BRAND ABOUT VIEW */}
          {activeTab === 'about' && (
            <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <About />
            </motion.div>
          )}

          {/* CONTACT & LOCATION VIEW */}
          {activeTab === 'contact' && (
            <motion.div key="contact" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Contact />
            </motion.div>
          )}

          {/* SECURITY & AUTHENTICATION VIEW */}
          {activeTab === 'auth' && (
            <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Auth setActiveTab={setActiveTab} />
            </motion.div>
          )}

          {/* CUSTOMER PORTAL VIEW */}
          {(activeTab === 'dashboard' || activeTab === 'profile') && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Dashboard activeSubTab={dashboardSubTab} setActiveSubTab={setDashboardSubTab} />
            </motion.div>
          )}

          {/* ADMINISTRATION CONSOLE */}
          {activeTab === 'admin' && (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AdminPanel />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Website Footer directory */}
      <Footer />

      {/* CART DRAWER SLIDEOUT OVERLAY */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            />
            
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col"
              >
                {/* Header */}
                <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LucideIcon name="ShoppingCart" className="text-orange-500" size={18} />
                    <h3 className="font-display font-extrabold text-slate-800 text-sm">Your Grocery Cart</h3>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 font-mono font-bold text-[10px] rounded-lg">{cart.length} items</span>
                  </div>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <LucideIcon name="X" size={18} />
                  </button>
                </div>

                {/* List items scroll */}
                <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
                  {cart.filter(item => !item.savedForLater).length === 0 ? (
                    <div className="py-20 text-center space-y-4 max-w-xs mx-auto">
                      <div className="p-3 bg-slate-50 text-slate-300 rounded-full w-fit mx-auto animate-bounce">
                        <LucideIcon name="ShoppingCart" size={32} />
                      </div>
                      <h4 className="font-bold text-slate-700 text-sm">Cart is Empty</h4>
                      <p className="text-slate-500 text-xs leading-normal">Browse through Mr. Bhola Nath's unpolished grains, spices, and flours to stock your kitchen.</p>
                      <button
                        onClick={() => { setCartOpen(false); setActiveTab('products'); }}
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
                      >
                        Explore Catalog
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.filter(item => !item.savedForLater).map((item) => (
                        <div key={item.id} className="p-3 bg-slate-50/40 rounded-2xl border border-slate-100 flex gap-3 relative">
                          <img src={item.product.image} className="w-14 h-14 rounded-xl object-cover border border-slate-100/50 shrink-0" alt="" referrerPolicy="no-referrer" />
                          <div className="flex-grow min-w-0">
                            <h4 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1">{item.product.name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Unit: {item.product.unit} • ₹{item.product.price}</span>
                            
                            {/* Quantity Adjuster */}
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                className="p-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-lg transition-colors"
                              >
                                <LucideIcon name="Minus" size={11} />
                              </button>
                              <span className="font-mono text-xs font-bold w-6 text-center">{item.quantity}</span>
                              <button
                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                className="p-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-lg transition-colors"
                              >
                                <LucideIcon name="Plus" size={11} />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-col items-end justify-between text-right">
                            <span className="font-mono font-extrabold text-xs text-slate-800">₹{item.product.price * item.quantity}</span>
                            <div className="flex gap-1.5 pt-1">
                              <button
                                onClick={() => saveForLater(item.id)}
                                className="p-1 hover:bg-orange-50 text-slate-400 hover:text-orange-500 rounded-lg transition-colors cursor-pointer"
                                title="Save for later"
                              >
                                <LucideIcon name="Bookmark" size={13} />
                              </button>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                                title="Remove"
                              >
                                <LucideIcon name="Trash" size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Saved for Later shelf */}
                      {savedForLater && savedForLater.length > 0 && (
                        <div className="pt-6 border-t border-slate-100">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Saved For Later</h4>
                          <div className="space-y-2">
                            {savedForLater.map((it) => (
                              <div key={it.id} className="flex items-center justify-between bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 gap-3">
                                <span className="text-xs font-semibold text-slate-700 line-clamp-1">{it.product.name}</span>
                                <button
                                  onClick={() => moveToCart(it.id)}
                                  className="text-[10px] text-orange-500 hover:text-orange-600 font-bold flex items-center gap-0.5 cursor-pointer"
                                >
                                  Move to Cart
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Sub-Total summary */}
                {cart.length > 0 && (
                  <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-4">
                    <div className="space-y-1.5 text-xs text-slate-500">
                      <div className="flex justify-between">
                        <span>Cart Total:</span>
                        <span className="font-mono text-slate-800 font-bold">₹{cartTotal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery charges:</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {deliveryCharges === 0 ? <strong className="text-emerald-600 font-bold">FREE</strong> : `₹${deliveryCharges}`}
                        </span>
                      </div>
                      {deliveryCharges > 0 && (
                        <p className="text-[10px] text-orange-500 font-semibold italic text-right">Add items worth ₹{500 - cartTotal} more to qualify for Free local delivery!</p>
                      )}
                    </div>

                    <div className="border-t border-slate-200/50 pt-3 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-700">Estimated Total:</span>
                      <span className="font-mono font-extrabold text-lg text-slate-900">₹{cartTotal + deliveryCharges}</span>
                    </div>

                    <button
                      onClick={() => {
                        if (!currentUser) {
                          alert('Please log in or register to complete checkout!');
                          setCartOpen(false);
                          setActiveTab('auth');
                          return;
                        }
                        setCheckoutOpen(true);
                      }}
                      className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/15 transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LucideIcon name="Check" size={16} />
                      Proceed to Checkout
                    </button>
                  </div>
                )}

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* CHECKOUT MODAL OVERLAY */}
      <AnimatePresence>
        {checkoutOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 py-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setCheckoutOpen(false)}
                className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl overflow-hidden max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 z-10 space-y-6 relative"
              >
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <h3 className="font-display font-extrabold text-lg text-slate-800 flex items-center gap-2">
                    <LucideIcon name="Package" className="text-orange-500" size={20} />
                    Secure Pantry Checkout
                  </h3>
                  <button
                    onClick={() => setCheckoutOpen(false)}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <LucideIcon name="X" size={18} />
                  </button>
                </div>

                <form onSubmit={handlePlaceOrderSubmit} className="space-y-5">
                  
                  {/* Delivery Address Option */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">1. Select Shipping Endpoint</label>
                    {(!currentUser?.addresses || currentUser.addresses.length === 0) ? (
                      <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                        <p className="text-slate-500 italic">No saved addresses. Please enter shipment details:</p>
                        <input
                          type="text"
                          placeholder="Full Name"
                          value={newCheckoutAddr.fullName}
                          onChange={(e) => setNewCheckoutAddr(prev => ({ ...prev, fullName: e.target.value }))}
                          className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none"
                          required
                        />
                        <input
                          type="tel"
                          placeholder="Phone Number"
                          value={newCheckoutAddr.phone}
                          onChange={(e) => setNewCheckoutAddr(prev => ({ ...prev, phone: e.target.value }))}
                          className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Street Address, Town, Village"
                          value={newCheckoutAddr.streetAddress}
                          onChange={(e) => setNewCheckoutAddr(prev => ({ ...prev, streetAddress: e.target.value }))}
                          className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Landmark (Hanuman Temple, Bazar)"
                          value={newCheckoutAddr.landmark}
                          onChange={(e) => setNewCheckoutAddr(prev => ({ ...prev, landmark: e.target.value }))}
                          className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none"
                          required
                        />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 max-h-36 overflow-y-auto pr-1">
                        {(currentUser?.addresses || []).map(addr => (
                          <label
                            key={addr.id}
                            onClick={() => setSelectedAddrId(addr.id)}
                            className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                              selectedAddrId === addr.id ? 'bg-orange-50/50 border-orange-500/80 text-orange-950' : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div>
                              <span>{addr.fullName} ({addr.label})</span>
                              <p className="text-[10px] text-slate-400 font-mono font-medium truncate max-w-xs">{addr.streetAddress}, {addr.landmark}</p>
                            </div>
                            <input
                              type="radio"
                              name="checkoutAddress"
                              checked={selectedAddrId === addr.id}
                              onChange={() => setSelectedAddrId(addr.id)}
                              className="text-orange-500 focus:ring-orange-500"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Payment Instrument Option */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">2. Select Payment Wallet</label>
                    {(!currentUser?.paymentMethods || currentUser.paymentMethods.length === 0) ? (
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 font-medium flex gap-2">
                        <LucideIcon name="CreditCard" className="text-orange-500 mt-0.5 shrink-0" size={14} />
                        <span>No custom wallets linked. Defaulted securely to <strong>Cash on Delivery (COD)</strong> at your doorstep.</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 max-h-28 overflow-y-auto pr-1">
                        {(currentUser?.paymentMethods || []).map(pay => (
                          <label
                            key={pay.id}
                            onClick={() => setSelectedPayId(pay.id)}
                            className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer transition-all ${
                              selectedPayId === pay.id ? 'bg-indigo-50/50 border-indigo-500/80 text-indigo-950' : 'bg-slate-50 border-slate-100 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <span>{pay.cardType} (•••• {pay.lastFour || 'Wallet'})</span>
                            <input
                              type="radio"
                              name="checkoutPay"
                              checked={selectedPayId === pay.id}
                              onChange={() => setSelectedPayId(pay.id)}
                              className="text-indigo-600 focus:ring-indigo-500"
                            />
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Discount Coupon code box */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">3. Apply active Promo code</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="E.g., WELCOME10, STAPLES50"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                    {appliedCoupon && (
                      <p className="text-[10px] text-emerald-600 font-bold mt-1">✓ Promo code {appliedCoupon.code} applied! Saved ₹{discountAmount} ({appliedCoupon.discountPercentage}% off).</p>
                    )}
                  </div>

                  {/* Final Pricing breakdown */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1.5 text-xs text-slate-500 font-semibold">
                    <div className="flex justify-between">
                      <span>Staples Subtotal:</span>
                      <span className="font-mono text-slate-800">₹{cartTotal}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span>Campaign Discount:</span>
                        <span className="font-mono font-bold">- ₹{discountAmount}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Doorstep Delivery:</span>
                      <span className="font-mono text-slate-800">{deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}</span>
                    </div>
                    <hr className="border-slate-200/50" />
                    <div className="flex justify-between text-slate-950 font-extrabold text-sm">
                      <span>Total Amount Payable:</span>
                      <span className="font-mono text-orange-500">₹{finalAmount}</span>
                    </div>
                  </div>

                  {/* Place Order submit */}
                  <button
                    type="submit"
                    disabled={orderLoading}
                    className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {orderLoading ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Locking dispatch...
                      </>
                    ) : (
                      <>
                        <LucideIcon name="Lock" size={14} />
                        Confirm Dispatch (₹{finalAmount})
                      </>
                    )}
                  </button>

                </form>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* NOTIFICATION CENTER SLIDEOUT OVERLAY */}
      <AnimatePresence>
        {notifOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotifOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            />
            
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="w-screen max-w-md bg-white shadow-2xl flex flex-col"
              >
                {/* Header */}
                <div className="px-5 py-5 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LucideIcon name="Bell" className="text-orange-500 animate-pulse" size={18} />
                    <h3 className="font-display font-extrabold text-slate-800 text-sm">Alerts & Direct Bulletins</h3>
                  </div>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <LucideIcon name="X" size={18} />
                  </button>
                </div>

                {/* Notifications scroll */}
                <div className="flex-1 overflow-y-auto px-5 py-5 divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 italic text-center py-10">No new alerts received.</p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="py-4 flex gap-3.5 first:pt-0">
                        <div className={`p-2 rounded-lg h-fit text-xs ${
                          n.type === 'order' ? 'bg-blue-50 text-blue-600' :
                          n.type === 'delivery' ? 'bg-emerald-50 text-emerald-600' :
                          n.type === 'offer' ? 'bg-orange-50 text-orange-600' : 'bg-indigo-50 text-indigo-600'
                        }`}>
                          <LucideIcon name={n.type === 'order' ? 'FileText' : n.type === 'delivery' ? 'Compass' : 'Tag'} size={15} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-800 leading-tight">{n.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-1 leading-normal">{n.message}</p>
                          <span className="text-[9px] text-slate-400 font-mono block mt-1">{new Date(n.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ORDER SUCCESS POPUP MODAL */}
      <AnimatePresence>
        {successOrder && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSuccessOrder(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', duration: 0.4 }}
              className="bg-white rounded-3xl overflow-hidden max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 z-10 text-center space-y-6 relative"
            >
              {/* Animated Success Icon Badge */}
              <div className="flex justify-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.15, stiffness: 200, damping: 10 }}
                  className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center shadow-inner"
                >
                  <LucideIcon name="CheckCircle2" size={44} className="stroke-[2.5]" />
                </motion.div>
              </div>

              {/* Success Message Header */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-emerald-600 tracking-widest uppercase bg-emerald-50 px-2.5 py-1 rounded-full">
                  ✦ Transaction Confirmed ✦
                </span>
                <h3 className="font-display font-extrabold text-2xl text-slate-800">
                  Order Placed Successfully!
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                  Your order has been saved and synchronized with your personal profile. Mr. Bhola Nath has received the dispatch confirmation!
                </p>
              </div>

              {/* Order Info Panel */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left space-y-2 font-semibold text-xs text-slate-500">
                <div className="flex justify-between">
                  <span>Order Identifier:</span>
                  <span className="font-mono text-slate-800 font-extrabold break-all">{successOrder.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Paid (COD):</span>
                  <span className="font-mono text-orange-500 font-extrabold">₹{successOrder.amount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Delivery:</span>
                  <span className="text-slate-800">Within 45 Minutes (Express)</span>
                </div>
              </div>

              {/* Navigation Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => {
                    setSuccessOrder(null);
                    setDashboardSubTab('orders');
                    setActiveTab('dashboard');
                  }}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LucideIcon name="FileText" size={14} />
                  Track in Dashboard
                </button>
                <button
                  onClick={() => {
                    setSuccessOrder(null);
                    setActiveTab('products');
                  }}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all border border-slate-200/50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LucideIcon name="ShoppingBag" size={14} />
                  Continue Pantry
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PWA INSTALLATION GUIDE MODAL */}
      <AnimatePresence>
        {showInstallGuide && (() => {
          const isIframe = typeof window !== 'undefined' && window.self !== window.top;
          const isIOS = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
          const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
          const rawUrl = typeof window !== 'undefined' ? window.location.href : '';
          // Clean the url if running inside an iframe to give the proper parent url or current direct url
          const directUrl = rawUrl.includes('?iframe') ? rawUrl.split('?')[0] : rawUrl;

          const handleCopyLink = () => {
            navigator.clipboard.writeText(directUrl);
            setInstallCopied(true);
            setTimeout(() => setInstallCopied(false), 2000);
          };

          return (
            <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowInstallGuide(false)}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: 'spring', duration: 0.4 }}
                className="bg-white rounded-3xl overflow-hidden max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 z-10 space-y-6 relative text-slate-800"
              >
                {/* Header with Close button */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                      <LucideIcon name="Download" size={20} className="stroke-[2.5]" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-lg text-slate-900">Install Rajesh Kirana</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Progressive Web Application (PWA)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowInstallGuide(false)}
                    className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <LucideIcon name="X" size={18} />
                  </button>
                </div>

                {isIframe ? (
                  /* IFRAME WORKSPACE WARNING */
                  <div className="space-y-5">
                    <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-100 flex gap-3 text-left">
                      <div className="text-amber-500 shrink-0 mt-0.5">
                        <LucideIcon name="AlertTriangle" size={18} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-amber-800">Preview Window Restrictions</h4>
                        <p className="text-[11px] text-amber-700/95 leading-relaxed">
                          Modern web browsers block direct PWA installation inside development iframes due to standard security policies. To install this app on your device, please open it in a direct standalone browser tab first.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Direct Installation Link</label>
                      <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                        <span className="font-mono text-slate-600 truncate flex-1 pl-2 select-all">{directUrl}</span>
                        <button
                          onClick={handleCopyLink}
                          className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                        >
                          <LucideIcon name={installCopied ? "Check" : "Copy"} size={13} className={installCopied ? "text-emerald-500" : "text-slate-500"} />
                          {installCopied ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <a
                        href={directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LucideIcon name="ExternalLink" size={14} />
                        Launch Standalone Browser Tab
                      </a>
                    </div>
                  </div>
                ) : isIOS ? (
                  /* IOS APPLE SAFARI INSTALL GUIDE */
                  <div className="space-y-5 text-left">
                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
                      <div className="text-blue-500 shrink-0 mt-0.5">
                        <LucideIcon name="Apple" size={18} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-blue-800">iOS Apple Safari Guide</h4>
                        <p className="text-[11px] text-blue-700/90 leading-relaxed">
                          Apple devices require installing PWAs manually through the native Share drawer in Safari. Follow these three quick steps:
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-1">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">1</div>
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">Open Safari Share Menu</p>
                          <p className="text-slate-500 text-[11px]">Tap the <strong className="text-slate-800">Share</strong> icon (<LucideIcon name="Share" size={12} className="inline mx-0.5 text-blue-500" />) in Safari's bottom or top navigation bar.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">2</div>
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">Select "Add to Home Screen"</p>
                          <p className="text-slate-500 text-[11px]">Scroll down the list of options and tap <strong className="text-slate-800">"Add to Home Screen"</strong> (<LucideIcon name="PlusSquare" size={12} className="inline mx-0.5 text-slate-700" />).</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">3</div>
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">Confirm & Save App</p>
                          <p className="text-slate-500 text-[11px]">Give it a name or keep <strong className="text-slate-800">"Rajesh Kirana"</strong> and tap <strong className="text-slate-800">"Add"</strong> in the top-right corner.</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => setShowInstallGuide(false)}
                        className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center cursor-pointer"
                      >
                        Got It
                      </button>
                    </div>
                  </div>
                ) : (
                  /* CHROME ANDROID / DESKTOP MANUAL GUIDE */
                  <div className="space-y-5 text-left">
                    <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex gap-3">
                      <div className="text-indigo-500 shrink-0 mt-0.5">
                        <LucideIcon name="Compass" size={18} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-indigo-800">Universal Browser Installer</h4>
                        <p className="text-[11px] text-indigo-700/90 leading-relaxed">
                          Your browser supports automatic installation! If the prompt did not trigger automatically, you can install manual-style:
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4 pt-1">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">A</div>
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">Desktop (Chrome / Edge)</p>
                          <p className="text-slate-500 text-[11px]">Look for the <strong className="text-slate-800">Install icon</strong> (<LucideIcon name="Download" size={12} className="inline text-indigo-500 mx-0.5" />) on the right side of the URL bar at the top, and click it.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-extrabold text-[11px] flex items-center justify-center shrink-0">B</div>
                        <div className="text-xs">
                          <p className="font-bold text-slate-800">Android (Google Chrome)</p>
                          <p className="text-slate-500 text-[11px]">Tap the three-dot menu (<strong className="text-slate-800">⋮</strong>) at the top-right and choose <strong className="text-slate-800">"Install app"</strong> or <strong className="text-slate-800">"Add to Home screen"</strong>.</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => setShowInstallGuide(false)}
                        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
