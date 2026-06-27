/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Address, PaymentMethod, Order } from '../types';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

type DashTab = 
  | 'profile' 
  | 'orders' 
  | 'wishlist' 
  | 'addresses' 
  | 'payments' 
  | 'notifications' 
  | 'timeline' 
  | 'install';

interface DashboardProps {
  activeSubTab?: string;
  setActiveSubTab?: (tab: any) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ activeSubTab, setActiveSubTab }) => {
  const { 
    currentUser, updateProfile, orders, products, toggleWishlist, wishlist,
    addAddress, deleteAddress, addPaymentMethod, deletePayment,
    notifications, activityLogs, cancelOrder, reorder, triggerInstall, isInstalled,
    addSystemNotification
  } = useApp();

  const [localActiveTab, setLocalActiveTab] = useState<DashTab>('profile');
  const activeTab = (activeSubTab as DashTab) || localActiveTab;
  const setActiveTab = (setActiveSubTab as any) || setLocalActiveTab;

  // Profile Edit fields
  const [name, setName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [photo, setPhoto] = useState(currentUser?.profilePhoto || '');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        addSystemNotification('Invalid File Type', 'Please upload an image file.', 'account');
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        addSystemNotification('File Too Large', 'Please select an image smaller than 2MB.', 'account');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhoto(reader.result);
          addSystemNotification('Photo Uploaded', 'Your profile photo has been successfully loaded. Click Save Changes to store.', 'account');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        addSystemNotification('File Too Large', 'Please select an image smaller than 2MB.', 'account');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhoto(reader.result);
          addSystemNotification('Photo Uploaded', 'Your profile photo has been successfully loaded. Click Save Changes to store.', 'account');
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Address Form State
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: '',
    phone: '',
    streetAddress: '',
    landmark: '',
    city: 'Ayodhya',
    state: 'Uttar Pradesh',
    pincode: '224141',
    isDefault: false,
    label: 'Home' as Address['label']
  });

  // Payment Form State
  const [payFormOpen, setPayFormOpen] = useState(false);
  const [newPay, setNewPay] = useState({
    cardType: 'UPI',
    lastFour: '',
    expiry: '',
    holderName: '',
    isDefault: false
  });

  // Invoice view state
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);

  // Cancellation modal state
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancellationReason, setCancellationReason] = useState<string>('Changed my mind');
  const [customReason, setCustomReason] = useState<string>('');

  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingOrderId) return;
    const finalReason = cancellationReason === 'Other' ? (customReason.trim() || 'No specific reason provided') : cancellationReason;
    cancelOrder(cancellingOrderId, finalReason);
    setCancellingOrderId(null);
  };

  if (!currentUser) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName: name, email, phone, profilePhoto: photo });
    alert('Profile updated successfully!');
  };

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress(newAddr);
    setAddrFormOpen(false);
    setNewAddr({
      fullName: '',
      phone: '',
      streetAddress: '',
      landmark: '',
      city: 'Ayodhya',
      state: 'Uttar Pradesh',
      pincode: '224141',
      isDefault: false,
      label: 'Home'
    });
  };

  const handleAddPaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPaymentMethod({
      ...newPay,
      lastFour: newPay.cardType === 'UPI' ? undefined : newPay.lastFour,
      expiry: newPay.cardType === 'UPI' ? undefined : newPay.expiry,
      holderName: newPay.cardType === 'UPI' ? undefined : newPay.holderName,
    });
    setPayFormOpen(false);
    setNewPay({
      cardType: 'UPI',
      lastFour: '',
      expiry: '',
      holderName: '',
      isDefault: false
    });
  };

  // Filter products in user's wishlist using the reactive global wishlist state
  const wishlistedItems = products.filter(p => wishlist.includes(p.id));

  const sidebarItems = [
    { id: 'profile', label: 'My Profile', icon: 'User', color: 'text-orange-500 bg-orange-50' },
    { id: 'orders', label: 'My Orders', icon: 'FileText', color: 'text-blue-500 bg-blue-50' },
    { id: 'wishlist', label: 'Wishlist & Saved', icon: 'Heart', color: 'text-red-500 bg-red-50' },
    { id: 'addresses', label: 'Saved Addresses', icon: 'MapPin', color: 'text-emerald-500 bg-emerald-50' },
    { id: 'payments', label: 'Payment Wallets', icon: 'CreditCard', color: 'text-indigo-500 bg-indigo-50' },
    { id: 'notifications', label: 'Alert Center', icon: 'Bell', color: 'text-amber-500 bg-amber-50' },
    { id: 'timeline', label: 'Activity Logs', icon: 'Clock', color: 'text-purple-500 bg-purple-50' },
    { id: 'install', label: 'Download App PWA', icon: 'Download', color: 'text-pink-500 bg-pink-50' },
  ];

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar Tabs Selector (Col 3) */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-slate-100 shadow-xl space-y-2 shrink-0">
          <div className="flex items-center gap-3.5 pb-5 border-b border-slate-100 mb-4 px-2">
            <div className="h-12 w-12 rounded-full overflow-hidden border border-slate-200">
              {currentUser.profilePhoto ? (
                <img src={currentUser.profilePhoto} alt={currentUser.fullName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="h-full w-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold font-display text-lg">
                  {currentUser.fullName[0].toUpperCase()}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-display font-bold text-slate-800 text-sm leading-tight">{currentUser.fullName}</h3>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5 leading-none">{currentUser.email}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as DashTab); setActiveInvoice(null); }}
                className={`w-full text-left px-4 py-3 rounded-xl text-xs sm:text-sm font-bold tracking-wide transition-all flex items-center gap-3 cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-slate-800 text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 ${activeTab === item.id ? 'bg-white/10 text-white' : item.color}`}>
                  <LucideIcon name={item.icon} size={15} />
                </div>
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Dynamic Display Panel (Col 9) */}
        <div className="lg:col-span-9 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100/80 min-h-[500px]">
          <AnimatePresence mode="wait">
            
            {/* PROFILE DETAILS SUBVIEW */}
            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Personal Credentials</h3>
                  <p className="text-xs text-slate-400 mt-1">Keep your contact information updated to receive delivery updates.</p>
                </div>

                <form onSubmit={handleProfileSave} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        disabled
                        className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 text-xs sm:text-sm focus:outline-none cursor-not-allowed"
                      />
                      <p className="text-[9px] text-slate-400 font-mono">Email addresses are tied to authentication security and cannot be changed.</p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Profile Photo</label>
                      <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all flex flex-col sm:flex-row items-center gap-4 ${
                          dragActive 
                            ? 'border-orange-500 bg-orange-50/20' 
                            : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                        }`}
                      >
                        <div className="h-16 w-16 rounded-full overflow-hidden border-2 border-slate-200/80 bg-white shrink-0 flex items-center justify-center shadow-inner relative group">
                          {photo ? (
                            <>
                              <img src={photo} alt="Preview" className="h-full w-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setPhoto('')}
                                className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold"
                              >
                                Remove
                              </button>
                            </>
                          ) : (
                            <div className="text-slate-400">
                              <LucideIcon name="User" size={24} />
                            </div>
                          )}
                        </div>
                        <div className="flex-grow text-left space-y-1">
                          <p className="text-xs font-bold text-slate-700">Drag & drop your picture here, or browse files</p>
                          <p className="text-[10px] text-slate-400 font-medium">Supports image files up to 2MB.</p>
                          <div className="pt-1 flex gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer">
                              <LucideIcon name="Upload" size={12} className="text-orange-500" />
                              <span>Choose File</span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handlePhotoUpload} 
                                className="hidden" 
                              />
                            </label>
                            {photo && (
                              <button
                                type="button"
                                onClick={() => setPhoto('')}
                                className="px-3 py-1.5 bg-red-50 hover:bg-red-100/70 border border-red-100 rounded-lg text-[11px] font-bold text-red-600 transition-colors cursor-pointer"
                              >
                                Clear Photo
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors shadow cursor-pointer"
                  >
                    Save Changes
                  </button>
                </form>
              </motion.div>
            )}

            {/* ORDERS LEDGER SUBVIEW */}
            {activeTab === 'orders' && !activeInvoice && (
              <motion.div key="orders" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Purchase History</h3>
                  <p className="text-xs text-slate-400 mt-1">Trace statuses and view invoices of your past kitchen grocery dispatches.</p>
                </div>

                {orders.length === 0 ? (
                  <div className="py-12 border border-slate-100 rounded-2xl text-center flex flex-col items-center gap-2 max-w-sm mx-auto">
                    <LucideIcon name="FileText" size={32} className="text-slate-300 animate-bounce" />
                    <h4 className="font-bold text-slate-700 text-sm">No Orders Placed Yet</h4>
                    <p className="text-slate-500 text-xs leading-normal">Your grocery order history is empty. Load some staples and shop now!</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((ord) => (
                      <div key={ord.id} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100/80 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono block">ORDER NUMBER</span>
                            <span className="text-sm font-extrabold text-slate-800 font-mono">{ord.id}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono block">DISPATCH DATE</span>
                            <span className="text-xs font-semibold text-slate-600">{new Date(ord.date).toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono block">TOTAL AMOUNT</span>
                            <span className="text-sm font-extrabold text-slate-800 font-mono">₹{ord.finalAmount}</span>
                          </div>
                          <span className={`px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase rounded-lg w-fit ${
                            ord.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            ord.status === 'processing' ? 'bg-blue-50 text-blue-700 border border-blue-100 animate-pulse' :
                            ord.status === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                            'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {ord.status}
                          </span>
                        </div>

                        {/* Order Items list */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {ord.items.map((it, i) => (
                            <div key={i} className="flex gap-2.5 items-center">
                              <img src={it.product.image} className="w-9 h-9 rounded object-cover" alt="" referrerPolicy="no-referrer" />
                              <span className="text-slate-600 font-semibold leading-tight flex-1">
                                {it.product.name} (x{it.quantity})
                              </span>
                              <span className="font-mono text-slate-400">₹{it.priceAtPurchase * it.quantity}</span>
                            </div>
                          ))}
                        </div>

                        {ord.status === 'cancelled' && ord.cancellationReason && (
                          <div className="p-3.5 bg-red-50/60 rounded-2xl border border-red-100 text-xs flex gap-2.5 mt-2">
                            <LucideIcon name="AlertCircle" className="text-red-500 shrink-0 mt-0.5" size={15} />
                            <div>
                              <p className="font-extrabold text-red-800 tracking-wide">CANCELLATION INFORMATION</p>
                              <p className="text-red-600 mt-1 font-medium leading-relaxed">{ord.cancellationReason}</p>
                            </div>
                          </div>
                        )}

                        {/* Order Tracking Timeline */}
                        {ord.status !== 'cancelled' && (
                          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                              <h5 className="text-[11px] font-extrabold text-slate-800 tracking-wide flex items-center gap-2 uppercase">
                                <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
                                Live Dispatch Timeline
                              </h5>
                              <span className="text-[9px] font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                                {ord.status === 'delivered' ? 'Completed' : 'Estimated delivery within 45 mins'}
                              </span>
                            </div>

                            {/* Horizontal Stepper */}
                            <div className="relative pt-2 pb-2">
                              {/* Background Line */}
                              <div className="absolute top-[26px] left-[12%] right-[12%] h-[3px] bg-slate-100 rounded-full z-0" />
                              {/* Active Line */}
                              <div 
                                className="absolute top-[26px] left-[12%] h-[3px] bg-gradient-to-r from-orange-400 to-orange-500 rounded-full z-0 transition-all duration-700 ease-out"
                                style={{ 
                                  width: ord.status === 'pending' ? '0%' : ord.status === 'processing' ? '25%' : ord.status === 'delivered' ? '76%' : '0%' 
                                }} 
                              />

                              <div className="grid grid-cols-4 gap-1 relative">
                                {(() => {
                                  const steps = [
                                    {
                                      label: 'Packed',
                                      desc: 'Hygienically sorted & packed',
                                      icon: 'Package',
                                      done: ord.status === 'processing' || ord.status === 'delivered',
                                      active: ord.status === 'processing',
                                      time: ord.trackingTimeline.find(t => t.status === 'Processing' || t.status === 'Placed')?.date || ''
                                    },
                                    {
                                      label: 'Dispatched',
                                      desc: 'Dispatched from warehouse',
                                      icon: 'Truck',
                                      done: ord.status === 'delivered',
                                      active: false,
                                      time: ord.trackingTimeline.find(t => t.status === 'Shipped')?.date || ''
                                    },
                                    {
                                      label: 'Out for Delivery',
                                      desc: 'Partner en route to home',
                                      icon: 'Compass',
                                      done: ord.status === 'delivered',
                                      active: false,
                                      time: ''
                                    },
                                    {
                                      label: 'Delivered',
                                      desc: 'Safely delivered with trust',
                                      icon: 'CheckCircle',
                                      done: ord.status === 'delivered',
                                      active: ord.status === 'delivered',
                                      time: ord.trackingTimeline.find(t => t.status === 'Delivered')?.date || ''
                                    }
                                  ];

                                  return steps.map((step, sIdx) => {
                                    const isCompleted = step.done;
                                    const isActive = step.active;

                                    return (
                                      <div key={sIdx} className="relative z-10 flex flex-col items-center text-center px-1">
                                        {/* Step Circle */}
                                        <div 
                                          className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                            isCompleted 
                                              ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/20' 
                                              : isActive 
                                                ? 'bg-orange-50 border-orange-500 text-orange-500 ring-4 ring-orange-500/10' 
                                                : 'bg-white border-slate-200 text-slate-400'
                                          }`}
                                        >
                                          <LucideIcon name={step.icon} size={16} className={isActive ? "animate-pulse" : ""} />
                                        </div>

                                        {/* Labels */}
                                        <span className={`text-[11px] font-bold mt-2.5 transition-colors ${
                                          isCompleted ? 'text-slate-900' : isActive ? 'text-orange-600 font-extrabold' : 'text-slate-400'
                                        }`}>
                                          {step.label}
                                        </span>

                                        {/* Description */}
                                        <span className="text-[9px] text-slate-400/90 leading-tight mt-1 hidden sm:inline max-w-[110px] font-medium">
                                          {step.desc}
                                        </span>

                                        {/* Time */}
                                        {step.time && (
                                          <span className="text-[8px] font-mono text-slate-400 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5 mt-1.5 font-bold">
                                            {step.time}
                                          </span>
                                        )}
                                      </div>
                                    );
                                  });
                                })()}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Order Action Buttons */}
                        <div className="flex gap-3 pt-3 border-t border-slate-100 justify-end">
                          <button
                            onClick={() => setActiveInvoice(ord)}
                            className="px-4 py-2 border border-slate-200 text-slate-600 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <LucideIcon name="FileText" size={13} />
                            Invoices
                          </button>
                          
                          {ord.status === 'pending' && (
                            <button
                              onClick={() => {
                                setCancellingOrderId(ord.id);
                                setCancellationReason('Changed my mind');
                                setCustomReason('');
                              }}
                              className="px-4 py-2 text-red-600 font-bold rounded-xl text-xs hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}

                          {ord.status === 'delivered' && (
                            <button
                              onClick={() => reorder(ord.id)}
                              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <LucideIcon name="ShoppingCart" size={13} />
                              Reorder
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* INDIVIDUAL INVOICE DISPLAY SUBVIEW */}
            {activeInvoice && (
              <motion.div key="invoice" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <button
                  onClick={() => setActiveInvoice(null)}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-orange-500 font-bold py-1 mb-2"
                >
                  <LucideIcon name="ChevronLeft" size={16} />
                  Back to Orders Ledger
                </button>

                {/* Print Sheet Area */}
                <div id="invoice-sheet" className="p-6 sm:p-10 border border-slate-200 rounded-3xl bg-white shadow-md space-y-8">
                  {/* Bill Header */}
                  <div className="flex justify-between items-start border-b border-slate-100 pb-6 gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-orange-500 text-white rounded-lg">
                          <LucideIcon name="Store" size={16} />
                        </div>
                        <h4 className="font-display font-extrabold text-slate-800 text-base">Rajesh Kirana Store</h4>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-2 font-mono leading-relaxed max-w-xs">
                        Teliyagarh, Goshainganj, Ayodhya, Uttar Pradesh – 224141<br />
                        Phone: +91 9452317135 | Email: kiranastorerajesh@gmail.com
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 font-mono font-bold rounded-lg text-[10px] tracking-wider uppercase border border-slate-200/40">Invoice Summary</span>
                      <p className="text-xs text-slate-400 mt-2 font-mono">Invoice: <strong className="text-slate-700 font-bold">{activeInvoice.id}</strong></p>
                      <p className="text-xs text-slate-400 font-mono">Date: <strong className="text-slate-700 font-bold">{new Date(activeInvoice.date).toLocaleDateString()}</strong></p>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">Delivered To:</span>
                      <p className="font-bold text-slate-800 mt-1">{activeInvoice.address.fullName}</p>
                      <p className="text-slate-500 mt-0.5 font-mono">{activeInvoice.address.streetAddress}, {activeInvoice.address.landmark}</p>
                      <p className="text-slate-500 font-mono">{activeInvoice.address.city}, {activeInvoice.address.pincode}</p>
                      <p className="text-slate-500 mt-1 font-mono">Phone: {activeInvoice.address.phone}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-400 uppercase tracking-widest text-[9px]">Payment Method:</span>
                      <p className="font-bold text-slate-800 mt-1">{activeInvoice.paymentMethod}</p>
                      <p className="text-slate-500 font-mono mt-1">Status: <strong className="text-emerald-600 font-bold uppercase">{activeInvoice.status}</strong></p>
                    </div>
                  </div>

                  {/* Items Invoice Table */}
                  <div className="border border-slate-100 rounded-2xl overflow-x-auto">
                    <table className="w-full min-w-[450px] text-left text-xs">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                          <th className="p-3.5 pl-4">Grocery Staple Item</th>
                          <th className="p-3.5 text-center">Price</th>
                          <th className="p-3.5 text-center">Qty</th>
                          <th className="p-3.5 text-right pr-4">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-600">
                        {activeInvoice.items.map((oi, i) => (
                          <tr key={i}>
                            <td className="p-3.5 pl-4 font-semibold text-slate-800">{oi.product.name} <span className="text-[10px] text-slate-400 font-mono">({oi.product.unit})</span></td>
                            <td className="p-3.5 text-center font-mono">₹{oi.priceAtPurchase}</td>
                            <td className="p-3.5 text-center font-mono">{oi.quantity}</td>
                            <td className="p-3.5 text-right pr-4 font-mono font-bold">₹{oi.priceAtPurchase * oi.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pricing Breakdown Sheet */}
                  <div className="max-w-xs ml-auto space-y-2 text-xs text-slate-500">
                    <div className="flex justify-between font-semibold">
                      <span>Cart Subtotal:</span>
                      <span className="font-mono text-slate-700 font-bold">₹{activeInvoice.totalAmount}</span>
                    </div>
                    {activeInvoice.discountAmount > 0 && (
                      <div className="flex justify-between font-semibold text-orange-600">
                        <span>Coupon Discounts:</span>
                        <span className="font-mono font-bold">- ₹{activeInvoice.discountAmount}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold">
                      <span>Local Delivery Charges:</span>
                      <span className="font-mono text-slate-700 font-bold">{activeInvoice.deliveryCharges === 0 ? 'FREE' : `₹${activeInvoice.deliveryCharges}`}</span>
                    </div>
                    <hr className="border-slate-100" />
                    <div className="flex justify-between font-extrabold text-slate-800 text-sm">
                      <span>Total Invoice Amount:</span>
                      <span className="font-mono text-orange-500">₹{activeInvoice.finalAmount}</span>
                    </div>
                  </div>

                  {/* Foot Quote */}
                  <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-6">
                    <p className="font-semibold text-slate-600">"Serving Trust & Quality Since 20+ Years"</p>
                    <p className="mt-1 leading-relaxed">Thank you for ordering digitally. Rajesh Kirana Store guarantees exact weight calibration, manual grain sorting, and pure spice blends. For help, contact support at +91 9452317135.</p>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    onClick={handlePrintInvoice}
                    className="px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <LucideIcon name="Printer" size={14} />
                    Print Invoice
                  </button>
                </div>
              </motion.div>
            )}

            {/* WISHLIST & SAVED SUBVIEW */}
            {activeTab === 'wishlist' && (
              <motion.div key="wishlist" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">My Saved Favorites</h3>
                  <p className="text-xs text-slate-400 mt-1">Grains and oils that you have bookmarked for rapid reordering.</p>
                </div>

                {wishlistedItems.length === 0 ? (
                  <div className="py-12 border border-slate-100 rounded-2xl text-center flex flex-col items-center gap-2 max-w-sm mx-auto">
                    <LucideIcon name="Heart" size={32} className="text-slate-300" />
                    <h4 className="font-bold text-slate-700 text-sm">Wishlist is Empty</h4>
                    <p className="text-slate-500 text-xs leading-normal">You haven't bookmarked any staples yet. Browse catalog and save!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistedItems.map((prod) => (
                      <div key={prod.id} className="bg-slate-50/40 p-4 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
                        <div className="flex gap-3 items-center">
                          <img src={prod.image} alt={prod.name} className="w-12 h-12 rounded-lg object-cover border border-slate-100 shrink-0" referrerPolicy="no-referrer" />
                          <div>
                            <h4 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-1">{prod.name}</h4>
                            <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Unit: {prod.unit} • ₹{prod.price}</span>
                          </div>
                        </div>

                        <button
                          onClick={() => toggleWishlist(prod.id)}
                          className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl transition-colors cursor-pointer"
                        >
                          <LucideIcon name="Trash" size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ADDRESS WALLET SUBVIEW */}
            {activeTab === 'addresses' && (
              <motion.div key="addresses" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">Shipping Coordinates</h3>
                    <p className="text-xs text-slate-400 mt-1">Manage delivery endpoints for your doorstep dispatches.</p>
                  </div>
                  {!addrFormOpen && (
                    <button
                      onClick={() => setAddrFormOpen(true)}
                      className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <LucideIcon name="Plus" size={14} />
                      Add Address
                    </button>
                  )}
                </div>

                {/* Add Address Form overlay */}
                {addrFormOpen && (
                  <form onSubmit={handleAddAddressSubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-widest">Create New Shipping Endpoint</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Receiver Name</label>
                        <input
                          type="text"
                          value={newAddr.fullName}
                          onChange={(e) => setNewAddr(prev => ({ ...prev, fullName: e.target.value }))}
                          placeholder="Ramesh Kumar"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Contact Phone</label>
                        <input
                          type="tel"
                          value={newAddr.phone}
                          onChange={(e) => setNewAddr(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+91 9876543210"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-500">Street Address</label>
                      <input
                        type="text"
                        value={newAddr.streetAddress}
                        onChange={(e) => setNewAddr(prev => ({ ...prev, streetAddress: e.target.value }))}
                        placeholder="House no, block, street, village..."
                        className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Landmark</label>
                        <input
                          type="text"
                          value={newAddr.landmark}
                          onChange={(e) => setNewAddr(prev => ({ ...prev, landmark: e.target.value }))}
                          placeholder="E.g., near Hanuman Temple"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={newAddr.pincode}
                          onChange={(e) => setNewAddr(prev => ({ ...prev, pincode: e.target.value.replace(/\D/g, '') }))}
                          placeholder="224141"
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500">Label:</span>
                        {['Home', 'Work', 'Other'].map(l => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setNewAddr(prev => ({ ...prev, label: l as any }))}
                            className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all ${newAddr.label === l ? 'bg-slate-800 text-white border-transparent' : 'bg-white text-slate-600 border-slate-100 hover:border-slate-300'}`}
                          >
                            {l}
                          </button>
                        ))}
                      </div>

                      <label className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newAddr.isDefault}
                          onChange={(e) => setNewAddr(prev => ({ ...prev, isDefault: e.target.checked }))}
                          className="rounded border-slate-300 text-orange-500 focus:ring-orange-500 h-4 w-4"
                        />
                        Set as Default delivery address
                      </label>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setAddrFormOpen(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow"
                      >
                        Save Endpoint
                      </button>
                    </div>
                  </form>
                )}

                {/* Addresses List */}
                {(!currentUser.addresses || currentUser.addresses.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">No delivery addresses linked yet. Please add a shipping endpoint to order.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(currentUser.addresses || []).map((addr) => (
                      <div key={addr.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 flex flex-col justify-between gap-3 relative">
                        {addr.isDefault && (
                          <span className="absolute top-3.5 right-3.5 bg-emerald-100 text-emerald-800 border border-emerald-200 text-[8px] font-mono font-extrabold tracking-wide uppercase px-2 py-0.5 rounded-full">
                            DEFAULT
                          </span>
                        )}
                        
                        <div className="space-y-1.5">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 text-[8px] font-mono font-extrabold tracking-wide uppercase rounded-md">
                            {addr.label}
                          </span>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm pt-1">{addr.fullName}</h4>
                          <p className="text-slate-500 text-xs font-mono">{addr.streetAddress}, {addr.landmark}</p>
                          <p className="text-slate-500 text-xs font-mono">{addr.city}, {addr.state} – {addr.pincode}</p>
                          <p className="text-slate-400 text-[11px] font-mono pt-1">Phone: {addr.phone}</p>
                        </div>

                        <div className="border-t border-slate-100 pt-3 flex justify-end">
                          <button
                            onClick={() => deleteAddress(addr.id)}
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

            {/* PAYMENT WALLET SUBVIEW */}
            {activeTab === 'payments' && (
              <motion.div key="payments" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div className="flex justify-between items-center gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">Payment Methods</h3>
                    <p className="text-xs text-slate-400 mt-1">Manage linked cards, wallet accounts, or UPI interfaces.</p>
                  </div>
                  {!payFormOpen && (
                    <button
                      onClick={() => setPayFormOpen(true)}
                      className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <LucideIcon name="Plus" size={14} />
                      Link Wallet
                    </button>
                  )}
                </div>

                {payFormOpen && (
                  <form onSubmit={handleAddPaySubmit} className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100 space-y-4">
                    <h4 className="font-display font-bold text-slate-800 text-xs uppercase tracking-widest">Configure Billing Instrument</h4>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-500">Instrument Type</label>
                        <select
                          value={newPay.cardType}
                          onChange={(e) => setNewPay(prev => ({ ...prev, cardType: e.target.value }))}
                          className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                        >
                          <option value="UPI">UPI Handle (VPA)</option>
                          <option value="Visa">Visa Credit/Debit</option>
                          <option value="Mastercard">Mastercard</option>
                          <option value="RuPay">RuPay Card</option>
                          <option value="Cash on Delivery">Cash on Delivery</option>
                        </select>
                      </div>

                      {newPay.cardType !== 'Cash on Delivery' && newPay.cardType !== 'UPI' && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500">Holder Name</label>
                          <input
                            type="text"
                            value={newPay.holderName}
                            onChange={(e) => setNewPay(prev => ({ ...prev, holderName: e.target.value }))}
                            placeholder="Ramesh Kumar"
                            className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                            required
                          />
                        </div>
                      )}
                    </div>

                    {newPay.cardType !== 'Cash on Delivery' && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500">
                            {newPay.cardType === 'UPI' ? 'UPI Address (VPA)' : 'Last 4 Digits'}
                          </label>
                          <input
                            type="text"
                            value={newPay.lastFour}
                            onChange={(e) => setNewPay(prev => ({ ...prev, lastFour: e.target.value }))}
                            placeholder={newPay.cardType === 'UPI' ? 'ramesh@oksbi' : '4321'}
                            className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                            required
                          />
                        </div>
                        
                        {newPay.cardType !== 'UPI' && (
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-500">Expiry (MM/YY)</label>
                            <input
                              type="text"
                              maxLength={5}
                              value={newPay.expiry}
                              onChange={(e) => setNewPay(prev => ({ ...prev, expiry: e.target.value }))}
                              placeholder="12/28"
                              className="block w-full px-3.5 py-2 border border-slate-200 rounded-xl bg-white text-slate-800 text-xs focus:outline-none"
                              required
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <label className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPay.isDefault}
                        onChange={(e) => setNewPay(prev => ({ ...prev, isDefault: e.target.checked }))}
                        className="rounded border-slate-300 text-orange-500 focus:ring-orange-500 h-4 w-4"
                      />
                      Mark as primary billing instrument
                    </label>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setPayFormOpen(false)}
                        className="px-4 py-2 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow"
                      >
                        Link Instrument
                      </button>
                    </div>
                  </form>
                )}

                {/* Instruments list */}
                {(!currentUser.paymentMethods || currentUser.paymentMethods.length === 0) ? (
                  <p className="text-xs text-slate-400 italic">No custom payment wallets configured. Only COD will be active on checkout.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(currentUser.paymentMethods || []).map((pay) => (
                      <div key={pay.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 flex flex-col justify-between gap-3 relative">
                        {pay.isDefault && (
                          <span className="absolute top-3.5 right-3.5 bg-indigo-100 text-indigo-800 border border-indigo-200 text-[8px] font-mono font-extrabold tracking-wide uppercase px-2 py-0.5 rounded-full">
                            PRIMARY
                          </span>
                        )}

                        <div className="space-y-1">
                          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 text-[8px] font-mono font-extrabold tracking-wide uppercase rounded-md">
                            {pay.cardType}
                          </span>
                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm pt-2">
                            {pay.cardType === 'Cash on Delivery' ? 'Cash on Delivery' :
                             pay.cardType === 'UPI' ? pay.lastFour : `•••• •••• •••• ${pay.lastFour}`}
                          </h4>
                          {pay.expiry && <p className="text-slate-400 text-[10px] font-mono">Expiry: {pay.expiry}</p>}
                        </div>

                        <div className="border-t border-slate-100 pt-3 flex justify-end">
                          <button
                            onClick={() => deletePayment(pay.id)}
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

            {/* NOTIFICATIONS SUBVIEW */}
            {activeTab === 'notifications' && (
              <motion.div key="notifications" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Alert Center</h3>
                  <p className="text-xs text-slate-400 mt-1">Direct announcements and delivery alerts dispatched to you.</p>
                </div>

                <div className="divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <div key={n.id} className="py-4 flex gap-4">
                      <div className={`p-2 h-fit rounded-xl ${
                        n.type === 'order' ? 'bg-blue-50 text-blue-600' :
                        n.type === 'delivery' ? 'bg-emerald-50 text-emerald-600' :
                        n.type === 'offer' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                      }`}>
                        <LucideIcon name={n.type === 'order' ? 'FileText' : n.type === 'delivery' ? 'Compass' : 'Tag'} size={16} />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xs font-bold text-slate-800 leading-none">{n.title}</h4>
                        <p className="text-xs text-slate-500 mt-1.5 leading-normal">{n.message}</p>
                        <span className="text-[9px] text-slate-400 font-mono block mt-1.5">{new Date(n.date).toLocaleDateString()} at {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* USER ACTIVITY TIMELINE LOGS */}
            {activeTab === 'timeline' && (
              <motion.div key="timeline" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Account Security Logs</h3>
                  <p className="text-xs text-slate-400 mt-1">Historic timeline of account credentials modification, logins, and settings changes.</p>
                </div>

                <div className="relative border-l border-slate-200 pl-6 space-y-8 max-w-lg">
                  {activityLogs.map((log) => (
                    <div key={log.id} className="relative">
                      <div className="absolute -left-[31px] top-0.5 p-1 bg-white text-slate-400 rounded-full border border-slate-200">
                        <LucideIcon name="Check" size={10} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 leading-none">{log.action}</h4>
                        <p className="text-xs text-slate-500 mt-1">{log.details}</p>
                        <span className="text-[9px] text-slate-400 font-mono block mt-1">{new Date(log.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* PWA DOWNLOAD APP SUBVIEW */}
            {activeTab === 'install' && (
              <motion.div key="install" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6 text-center max-w-md mx-auto py-8">
                <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full w-fit mx-auto mb-4 animate-float">
                  <LucideIcon name="Smartphone" size={32} />
                </div>
                <h3 className="font-display font-extrabold text-xl text-slate-900">Install Rajesh Kirana App</h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mt-2">
                  Enjoy an ultra-fast offline e-commerce experience! Running our Progressive Web App (PWA) places a beautiful launch icon on your home screen or desktop.
                </p>

                <div className="space-y-2.5 text-xs text-slate-600 bg-slate-50 p-5 rounded-2xl border border-slate-100 text-left mt-6">
                  <p className="flex gap-2 font-semibold">
                    <LucideIcon name="Zap" className="text-amber-500 shrink-0" size={14} />
                    Instant load times with zero network overhead.
                  </p>
                  <p className="flex gap-2 font-semibold">
                    <LucideIcon name="CloudLightning" className="text-amber-500 shrink-0" size={14} />
                    Full access to product catalogs even when completely offline.
                  </p>
                  <p className="flex gap-2 font-semibold">
                    <LucideIcon name="BellRing" className="text-amber-500 shrink-0" size={14} />
                    Direct push notifications for orders dispatch and mega promo codes.
                  </p>
                </div>

                <div className="pt-6">
                  {isInstalled ? (
                    <div className="px-5 py-3 bg-emerald-50 text-emerald-700 font-bold rounded-xl border border-emerald-100 text-sm flex items-center justify-center gap-2">
                      <LucideIcon name="CheckCircle2" size={18} />
                      Native PWA Application Active
                    </div>
                  ) : (
                    <button
                      onClick={triggerInstall}
                      className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 mx-auto cursor-pointer"
                    >
                      <LucideIcon name="Download" size={16} />
                      Install On Home Screen
                    </button>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

      {/* Cancellation Reason Modal */}
      {cancellingOrderId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                  <LucideIcon name="AlertTriangle" size={20} />
                </div>
                <h3 className="font-display font-extrabold text-slate-800 text-lg">Cancel Your Order</h3>
              </div>
              <button 
                onClick={() => setCancellingOrderId(null)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <LucideIcon name="X" size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              We are sorry to see you cancel this order. Please tell us the reason for your cancellation so we can serve you better next time.
            </p>

            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-slate-400">Choose Cancellation Reason</label>
                <div className="space-y-1.5">
                  {[
                    'Changed my mind',
                    'Ordered by mistake',
                    'Found a better price elsewhere',
                    'Delivery is taking too long',
                    'Other'
                  ].map((r) => (
                    <label 
                      key={r}
                      className={`flex items-center gap-2.5 px-3 py-2.5 border rounded-xl cursor-pointer transition-all text-xs font-semibold ${
                        cancellationReason === r 
                          ? 'border-red-500 bg-red-50/25 text-red-700 font-bold shadow-sm' 
                          : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="cancellation_reason" 
                        value={r}
                        checked={cancellationReason === r}
                        onChange={() => setCancellationReason(r)}
                        className="accent-red-500 h-3.5 w-3.5"
                      />
                      <span>{r}</span>
                    </label>
                  ))}
                </div>
              </div>

              {cancellationReason === 'Other' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-slate-400">Provide your custom reason</label>
                  <textarea
                    rows={2}
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="E.g., I will reorder later..."
                    required
                    maxLength={150}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/15 focus:border-red-500 focus:bg-white resize-none"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancellingOrderId(null)}
                  className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold rounded-xl text-xs transition-colors cursor-pointer border border-slate-100"
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-red-600/15 cursor-pointer"
                >
                  Confirm Cancellation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
