/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  scrollToSection: (id: string) => void;
  dashboardSubTab?: string;
  setDashboardSubTab?: (tab: any) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  scrollToSection,
  dashboardSubTab,
  setDashboardSubTab,
}) => {
  const { currentUser, cart, notifications, markNotificationAsRead, markAllNotificationsAsRead, logout, triggerInstall } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [threeDotOpen, setThreeDotOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;
  const cartItemCount = cart.filter(item => !item.savedForLater).reduce((acc, item) => acc + item.quantity, 0);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (sectionId === 'hero') {
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId === 'about') {
      setActiveTab('about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId === 'catalog') {
      setActiveTab('products');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId === 'contact') {
      setActiveTab('contact');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (sectionId === 'location') {
      setActiveTab('contact');
      setTimeout(() => {
        scrollToSection('location');
      }, 150);
    } else {
      setActiveTab(sectionId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToDashboardSubTab = (subTab: string) => {
    if (setDashboardSubTab) {
      setDashboardSubTab(subTab);
    }
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProfileClick = () => {
    setMobileMenuOpen(false);
    if (currentUser) {
      setProfileDropdownOpen(!profileDropdownOpen);
      setThreeDotOpen(false);
      setNotifDropdownOpen(false);
    } else {
      setActiveTab('auth');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md shadow-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo Section */}
          <div 
            onClick={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl text-white shadow-md shadow-orange-200">
              <LucideIcon name="Store" size={22} />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-extrabold text-lg text-slate-800 leading-tight tracking-tight block">
                Rajesh Kirana
              </span>
              <span className="text-[10px] text-slate-500 font-mono tracking-widest block -mt-0.5">
                ESTD 2004
              </span>
            </div>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <LucideIcon name="Search" size={18} />
            </div>
            <input
              type="text"
              placeholder="Search rice, dal, pure spices, oil..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'home') setActiveTab('home');
                // Auto scroll to catalog when starting search
                const catalogEl = document.getElementById('catalog');
                if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
              }}
              className="block w-full pl-10 pr-4 py-2 border border-slate-200 rounded-full bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white text-sm transition-all duration-200"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                <LucideIcon name="X" size={16} />
              </button>
            )}
          </div>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button 
              onClick={() => handleNavClick('hero')} 
              className={`hover:text-orange-500 transition-colors py-1 cursor-pointer ${activeTab === 'home' ? 'text-orange-500 border-b-2 border-orange-500 font-bold' : ''}`}
            >
              Home
            </button>
            <button 
              onClick={() => handleNavClick('about')} 
              className={`hover:text-orange-500 transition-colors py-1 cursor-pointer ${activeTab === 'about' ? 'text-orange-500 border-b-2 border-orange-500 font-bold' : ''}`}
            >
              About
            </button>
            <button 
              onClick={() => handleNavClick('catalog')} 
              className={`hover:text-orange-500 transition-colors py-1 cursor-pointer ${activeTab === 'products' ? 'text-orange-500 border-b-2 border-orange-500 font-bold' : ''}`}
            >
              Products
            </button>
            <button 
              onClick={() => handleNavClick('contact')} 
              className={`hover:text-orange-500 transition-colors py-1 cursor-pointer ${activeTab === 'contact' ? 'text-orange-500 border-b-2 border-orange-500 font-bold' : ''}`}
            >
              Contact
            </button>
            <button 
              onClick={() => handleNavClick('location')} 
              className="hover:text-orange-500 transition-colors py-1 cursor-pointer"
            >
              Location
            </button>
          </nav>

          {/* Action Icons Panel */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Search Icon (Mobile Only) */}
            <button 
              onClick={() => {
                setActiveTab('home');
                setTimeout(() => {
                  const searchInput = document.getElementById('mobile-search-input');
                  if (searchInput) {
                    searchInput.focus();
                    searchInput.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 100);
              }} 
              className="md:hidden p-2 text-slate-600 hover:text-orange-500 rounded-full hover:bg-slate-50 transition-colors"
            >
              <LucideIcon name="Search" size={20} />
            </button>

            {/* Notification Drawer Trigger */}
            <div className="relative hidden md:block">
              <button 
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setThreeDotOpen(false);
                }} 
                className={`p-2 rounded-full hover:bg-slate-50 transition-colors ${notifDropdownOpen ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600 hover:text-orange-500'}`}
              >
                <LucideIcon name="Bell" size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              <AnimatePresence>
                {notifDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setNotifDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-20 py-2 origin-top-right overflow-hidden"
                    >
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                        <span className="font-display font-bold text-slate-800 text-sm">Notifications ({unreadCount})</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={markAllNotificationsAsRead}
                            className="text-xs text-orange-500 hover:text-orange-600 font-semibold"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center text-slate-400 text-sm flex flex-col items-center gap-1.5">
                            <LucideIcon name="Bell" size={28} className="text-slate-300" />
                            No recent notifications
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div 
                              key={n.id} 
                              onClick={() => markNotificationAsRead(n.id)}
                              className={`p-3.5 hover:bg-slate-50/60 transition-colors cursor-pointer flex gap-3 ${!n.read ? 'bg-orange-50/10' : ''}`}
                            >
                              <div className={`p-2 rounded-xl h-fit ${
                                n.type === 'order' ? 'bg-blue-50 text-blue-600' :
                                n.type === 'delivery' ? 'bg-emerald-50 text-emerald-600' :
                                n.type === 'offer' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                              }`}>
                                <LucideIcon 
                                  name={
                                    n.type === 'order' ? 'FileText' :
                                    n.type === 'delivery' ? 'Compass' :
                                    n.type === 'offer' ? 'Tag' : 'User'
                                  } 
                                  size={16} 
                                />
                              </div>
                              <div className="flex-1">
                                <p className="text-xs font-semibold text-slate-800 leading-tight">{n.title}</p>
                                <p className="text-[11px] text-slate-500 mt-1 leading-normal">{n.message}</p>
                                <p className="text-[9px] text-slate-400 mt-1.5 font-mono">
                                  {new Date(n.date).toLocaleDateString()} at {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                              {!n.read && (
                                <div className="h-1.5 w-1.5 rounded-full bg-orange-500 self-center shrink-0" />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/40 text-center">
                        <button 
                          onClick={() => { setNotifDropdownOpen(false); setActiveTab('profile'); }}
                          className="text-xs font-semibold text-slate-600 hover:text-orange-500"
                        >
                          View all history
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Shopping Cart Trigger */}
            <button 
              onClick={() => setActiveTab('cart')}
              className={`p-2 rounded-full hover:bg-slate-50 transition-colors relative ${activeTab === 'cart' ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600 hover:text-orange-500'}`}
            >
              <LucideIcon name="ShoppingCart" size={20} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-mono font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-md border-2 border-white animate-pulse">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile / Dashboard Avatar */}
            <div className="relative">
              <button
                onClick={handleProfileClick}
                className={`flex items-center gap-1.5 p-1 rounded-full border transition-all cursor-pointer ${
                  activeTab === 'profile' 
                    ? 'border-orange-500 ring-2 ring-orange-500/15 bg-orange-50/30' 
                    : 'border-slate-100 hover:border-slate-300'
                }`}
              >
                {currentUser?.profilePhoto ? (
                  <img 
                    src={currentUser.profilePhoto} 
                    alt={currentUser.fullName} 
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 sm:h-8 sm:w-8 rounded-full object-cover shadow-inner"
                  />
                ) : (
                  <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
                    {currentUser ? currentUser.fullName[0].toUpperCase() : <LucideIcon name="User" size={16} />}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {profileDropdownOpen && currentUser && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 z-20 py-2 origin-top-right overflow-hidden text-left"
                    >
                      <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-100 mb-1">
                        <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                        <p className="text-sm font-bold text-slate-800 line-clamp-1">{currentUser.fullName}</p>
                        <p className="text-[10px] font-mono text-slate-500 line-clamp-1 mt-0.5">{currentUser.email}</p>
                      </div>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('profile'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="User" size={16} className="text-orange-500 animate-pulse" />
                        My Profile Settings
                      </button>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('orders'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="FileText" size={16} className="text-blue-500" />
                        My Orders
                      </button>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('wishlist'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="Heart" size={16} className="text-red-500" />
                        Liked & Saved Products
                      </button>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('addresses'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="MapPin" size={16} className="text-emerald-500" />
                        Saved Addresses
                      </button>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('payments'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="CreditCard" size={16} className="text-indigo-500" />
                        Payment Wallets
                      </button>

                      <button
                        onClick={() => { setProfileDropdownOpen(false); navigateToDashboardSubTab('timeline'); }}
                        className="w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="Clock" size={16} className="text-purple-500" />
                        Activity Logs
                      </button>

                      <hr className="my-1.5 border-slate-100" />

                      <button
                        onClick={() => { setProfileDropdownOpen(false); logout(); setActiveTab('home'); }}
                        className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LucideIcon name="LogOut" size={16} />
                        Log Out
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Three Dot Extra Menu */}
            <div className="relative hidden lg:block">
              <button 
                onClick={() => {
                  setThreeDotOpen(!threeDotOpen);
                  setNotifDropdownOpen(false);
                }} 
                className={`p-2 rounded-full hover:bg-slate-50 transition-colors ${threeDotOpen ? 'text-orange-500 bg-orange-50/50' : 'text-slate-600 hover:text-orange-500'}`}
              >
                <LucideIcon name="MoreVertical" size={20} />
              </button>

              <AnimatePresence>
                {threeDotOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setThreeDotOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.12 }}
                      className="absolute right-0 mt-2.5 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 z-20 py-2 origin-top-right overflow-hidden"
                    >
                      {currentUser?.role === 'admin' && (
                        <button
                          onClick={() => { setThreeDotOpen(false); setActiveTab('admin'); }}
                          className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                        >
                          <LucideIcon name="Shield" size={16} className="text-orange-500" />
                          Admin Panel
                        </button>
                      )}
                      
                      <button
                        onClick={() => { setThreeDotOpen(false); triggerInstall(); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                      >
                        <LucideIcon name="Download" size={16} className="text-indigo-500" />
                        Install App (PWA)
                      </button>

                      <button
                        onClick={() => { setThreeDotOpen(false); navigateToDashboardSubTab('profile'); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                      >
                        <LucideIcon name="User" size={16} className="text-slate-500" />
                        Settings & Profile
                      </button>

                      {currentUser && (
                        <>
                          <button
                            onClick={() => { setThreeDotOpen(false); navigateToDashboardSubTab('orders'); }}
                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                          >
                            <LucideIcon name="FileText" size={16} className="text-blue-500" />
                            My Orders
                          </button>

                          <button
                            onClick={() => { setThreeDotOpen(false); navigateToDashboardSubTab('wishlist'); }}
                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                          >
                            <LucideIcon name="Heart" size={16} className="text-red-500" />
                            Liked & Saved Products
                          </button>

                          <button
                            onClick={() => { setThreeDotOpen(false); navigateToDashboardSubTab('addresses'); }}
                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                          >
                            <LucideIcon name="MapPin" size={16} className="text-emerald-500" />
                            Saved Addresses
                          </button>

                          <button
                            onClick={() => { setThreeDotOpen(false); navigateToDashboardSubTab('timeline'); }}
                            className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                          >
                            <LucideIcon name="Clock" size={16} className="text-purple-500" />
                            User Activity Logs
                          </button>
                        </>
                      )}

                      <button
                        onClick={() => { setThreeDotOpen(false); handleNavClick('contact'); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 flex items-center gap-2.5"
                      >
                        <LucideIcon name="HelpCircle" size={16} className="text-emerald-500" />
                        Help & Support
                      </button>

                      <hr className="my-1.5 border-slate-100" />
                      
                      {currentUser ? (
                        <button
                          onClick={() => { setThreeDotOpen(false); logout(); setActiveTab('home'); }}
                          className="w-full text-left px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5"
                        >
                          <LucideIcon name="LogOut" size={16} />
                          Log Out
                        </button>
                      ) : (
                        <button
                          onClick={() => { setThreeDotOpen(false); setActiveTab('auth'); }}
                          className="w-full text-left px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50 flex items-center gap-2.5"
                        >
                          <LucideIcon name="User" size={16} />
                          Sign In / Register
                        </button>
                      )}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Icon */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="lg:hidden p-2 text-slate-600 hover:text-orange-500 rounded-full hover:bg-slate-50 transition-colors"
            >
              <LucideIcon name={mobileMenuOpen ? "X" : "Menu"} size={22} />
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Menu Slide-Over */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 lg:hidden"
            />
            
            {/* Menu Content */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 w-4/5 max-w-sm bg-white shadow-2xl z-50 lg:hidden flex flex-col h-full"
            >
              <div className="flex items-center justify-between px-6 h-16 border-b border-slate-100 shrink-0">
                <span className="font-display font-extrabold text-slate-800 text-lg">Menu Navigation</span>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-slate-500 hover:text-slate-700 rounded-full hover:bg-slate-100"
                >
                  <LucideIcon name="X" size={20} />
                </button>
              </div>

              {/* Navigation Actions list */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
                
                {/* Mobile Search field inside menu */}
                <div className="relative mb-6">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <LucideIcon name="Search" size={16} />
                  </div>
                  <input
                    id="mobile-search-input"
                    type="text"
                    placeholder="Search grocery..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (activeTab !== 'home') setActiveTab('home');
                    }}
                    className="block w-full pl-9 pr-4 py-2 border border-slate-200 rounded-full bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white text-sm"
                  />
                </div>

                <div className="flex flex-col gap-3 font-semibold text-slate-700 text-base">
                  <button 
                    onClick={() => handleNavClick('hero')} 
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-colors text-left ${activeTab === 'home' ? 'bg-orange-50 text-orange-600 font-bold' : 'hover:bg-slate-50 hover:text-orange-500'}`}
                  >
                    <LucideIcon name="Home" className="text-orange-500" size={18} />
                    Home
                  </button>
                  <button 
                    onClick={() => handleNavClick('about')} 
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-colors text-left ${activeTab === 'about' ? 'bg-amber-50 text-amber-700 font-bold' : 'hover:bg-slate-50 hover:text-orange-500'}`}
                  >
                    <LucideIcon name="User" className="text-amber-500" size={18} />
                    About Us
                  </button>
                  <button 
                    onClick={() => handleNavClick('catalog')} 
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-colors text-left ${activeTab === 'products' ? 'bg-emerald-50 text-emerald-700 font-bold' : 'hover:bg-slate-50 hover:text-orange-500'}`}
                  >
                    <LucideIcon name="ShoppingBag" className="text-emerald-500" size={18} />
                    Browse Products
                  </button>
                  <button 
                    onClick={() => handleNavClick('contact')} 
                    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-colors text-left ${activeTab === 'contact' ? 'bg-blue-50 text-blue-700 font-bold' : 'hover:bg-slate-50 hover:text-orange-500'}`}
                  >
                    <LucideIcon name="Phone" className="text-blue-500" size={18} />
                    Contact Support
                  </button>
                  <button 
                    onClick={() => handleNavClick('location')} 
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-slate-50 hover:text-orange-500 transition-colors text-left"
                  >
                    <LucideIcon name="MapPin" className="text-rose-500" size={18} />
                    Store Location
                  </button>
                </div>

                <hr className="border-slate-100 my-4" />

                {currentUser && (
                  <div className="space-y-1 bg-slate-50/50 p-2.5 rounded-2xl border border-slate-100 mb-4">
                    <p className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">My Account</p>
                    
                    <button
                      onClick={() => { setMobileMenuOpen(false); navigateToDashboardSubTab('profile'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 transition-colors text-left cursor-pointer"
                    >
                      <LucideIcon name="User" size={16} className="text-orange-500" />
                      My Profile Settings
                    </button>

                    <button
                      onClick={() => { setMobileMenuOpen(false); navigateToDashboardSubTab('orders'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 transition-colors text-left cursor-pointer"
                    >
                      <LucideIcon name="FileText" size={16} className="text-blue-500" />
                      My Orders
                    </button>

                    <button
                      onClick={() => { setMobileMenuOpen(false); navigateToDashboardSubTab('wishlist'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 transition-colors text-left cursor-pointer"
                    >
                      <LucideIcon name="Heart" size={16} className="text-red-500" />
                      Liked & Saved Products
                    </button>

                    <button
                      onClick={() => { setMobileMenuOpen(false); navigateToDashboardSubTab('addresses'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 transition-colors text-left cursor-pointer"
                    >
                      <LucideIcon name="MapPin" size={16} className="text-emerald-500" />
                      Saved Addresses
                    </button>

                    <button
                      onClick={() => { setMobileMenuOpen(false); navigateToDashboardSubTab('timeline'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-orange-500 transition-colors text-left cursor-pointer"
                    >
                      <LucideIcon name="Clock" size={16} className="text-purple-500" />
                      Activity Logs
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {currentUser?.role === 'admin' && (
                    <button 
                      onClick={() => { setMobileMenuOpen(false); setActiveTab('admin'); }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-orange-50 text-orange-600 font-semibold text-sm hover:bg-orange-100 transition-colors text-left"
                    >
                      <LucideIcon name="Shield" size={18} />
                      Store Administration
                    </button>
                  )}
                  
                  <button 
                    onClick={() => { setMobileMenuOpen(false); triggerInstall(); }}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-slate-50 text-slate-800 font-semibold text-sm hover:bg-slate-100 transition-colors text-left"
                  >
                    <LucideIcon name="Download" size={18} className="text-indigo-600" />
                    Install App PWA
                  </button>
                </div>
              </div>

              {/* Mobile Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50 shrink-0">
                {currentUser ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                        {currentUser.fullName[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 leading-tight">{currentUser.fullName}</p>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">{currentUser.role === 'admin' ? 'Administrator' : 'Customer Account'}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => { setMobileMenuOpen(false); logout(); setActiveTab('home'); }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                    >
                      <LucideIcon name="LogOut" size={20} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => { setMobileMenuOpen(false); setActiveTab('auth'); }}
                    className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl text-center shadow-lg shadow-orange-100 text-sm"
                  >
                    Sign In / Register
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] lg:hidden flex items-center justify-around py-1.5 px-0.5 pb-safe">
        <button
          onClick={() => handleNavClick('hero')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all ${
            activeTab === 'home' ? 'text-orange-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LucideIcon name="Home" size={17} className={activeTab === 'home' ? 'stroke-[2.5]' : ''} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Home</span>
        </button>

        <button
          onClick={() => handleNavClick('catalog')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all ${
            activeTab === 'products' ? 'text-orange-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LucideIcon name="ShoppingBag" size={17} className={activeTab === 'products' ? 'stroke-[2.5]' : ''} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Products</span>
        </button>

        <button
          onClick={() => handleNavClick('about')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all ${
            activeTab === 'about' ? 'text-orange-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LucideIcon name="Info" size={17} className={activeTab === 'about' ? 'stroke-[2.5]' : ''} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">About</span>
        </button>

        <button
          onClick={() => handleNavClick('contact')}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all ${
            activeTab === 'contact' && !window.location.hash.includes('location') ? 'text-orange-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LucideIcon name="Phone" size={17} className={activeTab === 'contact' ? 'stroke-[2.5]' : ''} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Contact</span>
        </button>

        <button
          onClick={() => handleNavClick('location')}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all text-slate-500 hover:text-slate-800"
        >
          <LucideIcon name="MapPin" size={17} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Location</span>
        </button>

        <button
          onClick={handleProfileClick}
          className={`flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl transition-all ${
            activeTab === 'profile' ? 'text-orange-500 scale-105 font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LucideIcon name="User" size={17} className={activeTab === 'profile' ? 'stroke-[2.5]' : ''} />
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Profile</span>
        </button>

        <button
          onClick={triggerInstall}
          className="flex flex-col items-center justify-center flex-1 py-1 px-1 gap-0.5 rounded-xl text-slate-500 hover:text-slate-800 active:scale-95 transition-all"
        >
          <div className="relative">
            <LucideIcon name="Download" size={17} className="text-orange-500 animate-bounce stroke-[2]" />
            <span className="absolute -top-1.5 -right-1.5 flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-orange-500"></span>
            </span>
          </div>
          <span className="text-[9px] xs:text-[10px] tracking-tight font-medium">Install</span>
        </button>
      </div>
    </header>
  );
};
