/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { INITIAL_CATEGORIES } from '../data';
import { Product } from '../types';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

interface CatalogProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setActiveTab: (tab: string) => void;
}

export const Catalog: React.FC<CatalogProps> = ({
  searchQuery,
  setSearchQuery,
  setActiveTab,
}) => {
  const { products, cart, addToCart, toggleWishlist, wishlist, addReview } = useApp();
  
  // Local filter states
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStock, setSelectedStock] = useState<string>('all'); // all, instock, lowstock
  const [sortOption, setSortOption] = useState<string>('featured'); // featured, low-to-high, high-to-low, rating, alphabetical
  const [priceRange, setPriceRange] = useState<number>(800);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Selected Product Detail Modal State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState<number>(1);

  // Review state inside modal
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search query matches
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        p => p.name.toLowerCase().includes(query) || 
             p.description.toLowerCase().includes(query) ||
             p.category.toLowerCase().includes(query)
      );
    }

    // Category Match
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Stock Match
    if (selectedStock === 'instock') {
      result = result.filter(p => p.stock > 3);
    } else if (selectedStock === 'lowstock') {
      result = result.filter(p => p.stock > 0 && p.stock <= 3);
    }

    // Price Filter
    result = result.filter(p => p.price <= priceRange);

    // Sorting
    if (sortOption === 'low-to-high') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOption === 'high-to-low') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOption === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortOption === 'alphabetical') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Featured: default sorting placing featured or popular first
      result.sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return 0;
      });
    }

    return result;
  }, [products, searchQuery, selectedCategory, selectedStock, sortOption, priceRange]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Reset pagination on filter change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedStock, sortOption, priceRange]);

  // Related products logic
  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products
      .filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id)
      .slice(0, 4);
  }, [selectedProduct, products]);

  // Approved reviews helper
  const getApprovedReviews = (prod: Product) => {
    if (!prod.reviews) return [];
    // Render approved reviews, or mock seed reviews which are approved
    return prod.reviews.filter(r => r.approved || r.id.startsWith('rev'));
  };

  const handleBuyNow = (prod: Product, quantity = 1) => {
    addToCart(prod, quantity);
    setSelectedProduct(null);
    setActiveTab('cart');
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !reviewComment.trim()) return;
    
    addReview(selectedProduct.id, reviewRating, reviewComment.trim());
    
    // Optimistic state update inside modal for immediate feedback
    const freshReview = {
      id: `rev-opt-${Date.now()}`,
      productId: selectedProduct.id,
      userName: 'You (Awaiting Approval)',
      rating: reviewRating,
      comment: reviewComment.trim(),
      date: new Date().toISOString().split('T')[0],
      approved: false,
    };
    
    setSelectedProduct(prev => {
      if (!prev) return null;
      return {
        ...prev,
        reviews: prev.reviews ? [...prev.reviews, freshReview] : [freshReview],
      };
    });

    setReviewComment('');
  };

  return (
    <section id="catalog" className="py-16 sm:py-24 bg-gradient-to-b from-amber-50/20 via-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-orange-500 uppercase block mb-1">
            ✦ Legacy e-commerce ✦
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            Explore Our Digital Store
          </h2>
          <div className="h-1 w-16 bg-gradient-to-r from-orange-500 to-amber-500 mx-auto mt-4 rounded-full" />
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed mt-4">
            Freshness, pure quality standards, and perfect weighments at local wholesale rates. Delivered straight to your home in Goshainganj.
          </p>
        </div>

        {/* Categories Horizontal Visual Track */}
        <div className="mb-12 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-none flex items-center gap-3 sm:gap-4 justify-start sm:justify-center">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-5 py-3 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all shrink-0 border cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-lg shadow-orange-500/15'
                : 'bg-white text-slate-600 border-slate-100 hover:border-slate-300 shadow-sm'
            }`}
          >
            All Products ({products.length})
          </button>
          
          {INITIAL_CATEGORIES.map((cat) => {
            const catCount = products.filter(p => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-5 py-3 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all shrink-0 border flex items-center gap-2 cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-slate-800 text-white border-transparent shadow-lg'
                    : 'bg-white text-slate-600 border-slate-100 hover:border-slate-300 shadow-sm'
                }`}
              >
                <LucideIcon name={cat.icon} size={15} />
                {cat.name} ({catCount})
              </button>
            );
          })}
        </div>

        {/* Filters and Sorting Bar */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-md shadow-slate-100/60 border border-slate-100 mb-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          
          {/* Stock Filter (Col 4) */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Filter Stock</label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-100">
              {['all', 'instock', 'lowstock'].map((option) => (
                <button
                  key={option}
                  onClick={() => setSelectedStock(option)}
                  className={`py-1.5 px-2.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all capitalize ${
                    selectedStock === option
                      ? 'bg-white text-slate-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {option === 'all' ? 'All' : option === 'instock' ? 'In Stock' : 'Low'}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider (Col 4) */}
          <div className="md:col-span-4 space-y-1.5">
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-widest">
              <span>Max Price</span>
              <span className="font-mono text-slate-700 font-extrabold text-sm">₹{priceRange}</span>
            </div>
            <input
              type="range"
              min="20"
              max="1000"
              step="10"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          {/* Sorting Dropdown (Col 4) */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Sort Options</label>
            <div className="relative">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="block w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-slate-700 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 cursor-pointer appearance-none"
              >
                <option value="featured">Featured / Popular</option>
                <option value="low-to-high">Price: Low to High</option>
                <option value="high-to-low">Price: High to Low</option>
                <option value="rating">Average Rating</option>
                <option value="alphabetical">Alphabetical (A-Z)</option>
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                <LucideIcon name="ChevronDown" size={16} />
              </div>
            </div>
          </div>

        </div>

        {/* Active Filters Display */}
        {(selectedCategory !== 'all' || selectedStock !== 'all' || priceRange < 800 || searchQuery) && (
          <div className="flex flex-wrap gap-2 mb-8 items-center">
            <span className="text-xs font-semibold text-slate-400 mr-1.5">Active Filters:</span>
            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-50 rounded-full text-xs font-semibold text-orange-700 border border-orange-100">
                Category: {selectedCategory}
                <LucideIcon name="X" size={12} className="cursor-pointer" onClick={() => setSelectedCategory('all')} />
              </span>
            )}
            {selectedStock !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 rounded-full text-xs font-semibold text-blue-700 border border-blue-100">
                Stock: {selectedStock === 'instock' ? 'In Stock' : 'Low Stock'}
                <LucideIcon name="X" size={12} className="cursor-pointer" onClick={() => setSelectedStock('all')} />
              </span>
            )}
            {priceRange < 800 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 rounded-full text-xs font-semibold text-emerald-700 border border-emerald-100">
                Price: Under ₹{priceRange}
                <LucideIcon name="X" size={12} className="cursor-pointer" onClick={() => setPriceRange(800)} />
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 rounded-full text-xs font-semibold text-purple-700 border border-purple-100">
                Search: "{searchQuery}"
                <LucideIcon name="X" size={12} className="cursor-pointer" onClick={() => setSearchQuery('')} />
              </span>
            )}
            <button 
              onClick={() => {
                setSelectedCategory('all');
                setSelectedStock('all');
                setPriceRange(800);
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-slate-500 hover:text-orange-500 cursor-pointer ml-1 underline"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Main Grid Section */}
        <div id="catalog-grid" className="scroll-mt-24">
          {paginatedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm flex flex-col items-center max-w-lg mx-auto">
              <div className="p-4 bg-orange-50 rounded-full text-orange-500 mb-4 animate-bounce">
                <LucideIcon name="ShoppingBag" size={32} />
              </div>
              <h3 className="font-display font-bold text-slate-800 text-lg">No Groceries Match Your Criteria</h3>
              <p className="text-slate-500 text-sm leading-relaxed mt-2">
                We couldn't find matches in our current shelves. Try adjusting filters or searching other staples. Contact Mr. Bhola Nath for custom item sourcing!
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedStock('all');
                  setPriceRange(800);
                  setSearchQuery('');
                }}
                className="mt-6 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {paginatedProducts.map((product) => {
                const inWishlist = wishlist.includes(product.id);
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-orange-100/50 transition-all border border-slate-100/80 hover:border-orange-100 flex flex-col h-full relative"
                  >
                    
                    {/* Badges Container */}
                    <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1">
                      {product.badge && (
                        <span className={`px-2.5 py-1 text-[9px] font-mono font-extrabold tracking-wider uppercase rounded-lg shadow-sm border ${
                          product.badge.toLowerCase().includes('off') ? 'bg-orange-500 text-white border-transparent' :
                          product.badge.toLowerCase().includes('low') ? 'bg-red-500 text-white border-transparent' :
                          'bg-amber-100 text-amber-800 border-amber-200'
                        }`}>
                          {product.badge}
                        </span>
                      )}
                    </div>

                    {/* Wishlist Heart Icon */}
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleWishlist(product.id); }}
                      className="absolute top-3.5 right-3.5 z-10 p-2 rounded-full bg-white/80 hover:bg-white text-slate-400 hover:text-red-500 transition-all shadow-sm backdrop-blur-md cursor-pointer group-hover:scale-105 active:scale-95"
                    >
                      <LucideIcon 
                        name="Heart" 
                        size={16} 
                        className={inWishlist ? 'fill-red-500 text-red-500' : ''} 
                      />
                    </button>

                    {/* Image Area */}
                    <div 
                      onClick={() => { setSelectedProduct(product); setModalQty(1); }}
                      className="aspect-square bg-slate-50 overflow-hidden relative cursor-pointer group-hover:opacity-95"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Meta details */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        
                        {/* Rating block & unit */}
                        <div className="flex justify-between items-center text-[11px] font-mono font-bold text-slate-400">
                          <span className="flex items-center gap-0.5 text-amber-500">
                            <LucideIcon name="Star" size={11} className="fill-amber-500" />
                            {product.rating}
                          </span>
                          <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                            {product.unit}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <h3 
                          onClick={() => { setSelectedProduct(product); setModalQty(1); }}
                          className="font-display font-bold text-slate-800 text-base leading-snug group-hover:text-orange-500 transition-colors cursor-pointer line-clamp-1"
                        >
                          {product.name}
                        </h3>
                        <p className="text-slate-400 text-xs leading-normal line-clamp-2">
                          {product.description}
                        </p>
                      </div>

                      {/* Buy Section */}
                      <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-50">
                        <div className="flex flex-col">
                          {product.originalPrice && (
                            <span className="text-[11px] text-slate-400 font-mono line-through leading-none">
                              ₹{product.originalPrice}
                            </span>
                          )}
                          <span className="font-mono font-extrabold text-lg text-slate-800 leading-none">
                            ₹{product.price}
                          </span>
                        </div>

                        {product.stock === 0 ? (
                          <span className="px-3 py-1.5 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100">
                            Sold Out
                          </span>
                        ) : (
                          <button
                            onClick={() => addToCart(product)}
                            className="p-2.5 bg-gradient-to-tr from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl shadow-md shadow-orange-100 transition-colors cursor-pointer shrink-0"
                          >
                            <LucideIcon name="Plus" size={18} />
                          </button>
                        )}
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Interactive Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-12 sm:mt-16">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="p-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white transition-colors cursor-pointer"
              >
                <LucideIcon name="ChevronLeft" size={16} />
              </button>
              
              {Array.from({ length: totalPages }, (_, idx) => {
                const pIdx = idx + 1;
                return (
                  <button
                    key={pIdx}
                    onClick={() => handlePageChange(pIdx)}
                    className={`w-9 h-9 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
                      currentPage === pIdx
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-transparent shadow-md'
                        : 'bg-white text-slate-600 border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {pIdx}
                  </button>
                );
              })}

              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="p-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white transition-colors cursor-pointer"
              >
                <LucideIcon name="ChevronRight" size={16} />
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Product Details Modal Overlay */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
            >
              {/* Modal Core Container */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ type: 'spring', damping: 25 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              >
                
                {/* Header Close Trigger */}
                <div className="sticky top-0 right-0 p-4 flex justify-end z-10 bg-white/70 backdrop-blur-md border-b border-slate-50">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 transition-all cursor-pointer hover:bg-slate-200"
                  >
                    <LucideIcon name="X" size={18} />
                  </button>
                </div>

                <div className="p-6 sm:p-8 space-y-8">
                  {/* Two Column details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    
                    {/* Visual block */}
                    <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden shadow-inner border border-slate-100 relative">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {selectedProduct.badge && (
                        <span className="absolute top-4 left-4 bg-orange-500 text-white text-[10px] sm:text-xs font-mono font-bold px-3 py-1 rounded-full shadow">
                          {selectedProduct.badge}
                        </span>
                      )}
                    </div>

                    {/* Content text */}
                    <div className="space-y-5">
                      <div>
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] sm:text-xs font-mono font-bold rounded-lg border border-slate-200/40">
                          {selectedProduct.category.toUpperCase().replace('-', ' ')}
                        </span>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 mt-2">
                          {selectedProduct.name}
                        </h2>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="flex items-center gap-1 text-amber-500 text-xs sm:text-sm font-bold">
                            <LucideIcon name="Star" size={14} className="fill-amber-500" />
                            {selectedProduct.rating} / 5.0
                          </span>
                          <span className="text-slate-400 text-xs sm:text-sm">
                            Unit Size: <strong className="text-slate-700 font-mono font-bold">{selectedProduct.unit}</strong>
                          </span>
                        </div>
                      </div>

                      <p className="text-slate-500 text-sm leading-relaxed border-t border-b border-slate-50 py-4">
                        {selectedProduct.description}
                      </p>

                      {/* Stock Indicator */}
                      <div className="flex items-center gap-2">
                        <div className={`h-2.5 w-2.5 rounded-full ${selectedProduct.stock > 3 ? 'bg-emerald-500' : selectedProduct.stock > 0 ? 'bg-amber-500' : 'bg-red-500'}`} />
                        <span className="text-xs font-semibold text-slate-600">
                          {selectedProduct.stock > 3 ? `In Stock (${selectedProduct.stock} items remaining)` :
                           selectedProduct.stock > 0 ? `Only ${selectedProduct.stock} items remaining!` :
                           'Out of Stock'}
                        </span>
                      </div>

                      {/* Price Grid */}
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono font-extrabold text-3xl text-slate-900">
                          ₹{selectedProduct.price}
                        </span>
                        {selectedProduct.originalPrice && (
                          <span className="font-mono text-base text-slate-400 line-through">
                            ₹{selectedProduct.originalPrice}
                          </span>
                        )}
                      </div>

                      {/* Action Steppers */}
                      {selectedProduct.stock > 0 ? (
                        <div className="space-y-4 pt-2">
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Quantity:</span>
                            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                              <button
                                onClick={() => setModalQty(prev => Math.max(1, prev - 1))}
                                className="px-3.5 py-1.5 hover:bg-slate-100 transition-colors text-slate-500 cursor-pointer"
                              >
                                <LucideIcon name="Minus" size={14} />
                              </button>
                              <span className="w-10 text-center font-mono font-bold text-slate-800 text-sm">
                                {modalQty}
                              </span>
                              <button
                                onClick={() => setModalQty(prev => Math.min(selectedProduct.stock, prev + 1))}
                                className="px-3.5 py-1.5 hover:bg-slate-100 transition-colors text-slate-500 cursor-pointer"
                              >
                                <LucideIcon name="Plus" size={14} />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <button
                              onClick={() => { addToCart(selectedProduct, modalQty); setSelectedProduct(null); }}
                              className="w-full py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                            >
                              <LucideIcon name="ShoppingCart" size={16} />
                              Add to Cart
                            </button>
                            <button
                              onClick={() => handleBuyNow(selectedProduct, modalQty)}
                              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-100 transition-all flex items-center justify-center gap-2"
                            >
                              <LucideIcon name="CreditCard" size={16} />
                              Buy Now
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-red-50 rounded-xl text-red-600 text-sm font-semibold border border-red-100 text-center">
                          Out of Stock. Reach out to owner to reorder this item soon!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Related/Recommended Grains Carousel */}
                  {relatedProducts.length > 0 && (
                    <div className="space-y-4 pt-6 border-t border-slate-100">
                      <h3 className="font-display font-bold text-slate-800 text-lg flex items-center gap-2">
                        <LucideIcon name="Sparkles" size={18} className="text-amber-500" />
                        Recommended Staples
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {relatedProducts.map((p) => (
                          <div 
                            key={p.id} 
                            onClick={() => { setSelectedProduct(p); setModalQty(1); }}
                            className="bg-slate-50/60 rounded-xl p-3 border border-slate-100 hover:border-orange-100 transition-all cursor-pointer group"
                          >
                            <img 
                              src={p.image} 
                              alt={p.name} 
                              className="w-full h-24 object-cover rounded-lg mb-2" 
                              referrerPolicy="no-referrer"
                            />
                            <h4 className="font-display font-semibold text-xs text-slate-800 line-clamp-1 group-hover:text-orange-500 transition-colors">
                              {p.name}
                            </h4>
                            <span className="font-mono text-xs font-bold text-slate-600">₹{p.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ratings & Interactive Reviews section */}
                  <div className="space-y-5 pt-8 border-t border-slate-100">
                    <h3 className="font-display font-bold text-slate-800 text-lg">
                      Reviews & Ratings ({getApprovedReviews(selectedProduct).length})
                    </h3>
                    
                    {/* Reviews List */}
                    <div className="space-y-4">
                      {getApprovedReviews(selectedProduct).length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No reviews yet for this product. Be the first to share your purchase feedback!</p>
                      ) : (
                        getApprovedReviews(selectedProduct).map((r) => (
                          <div key={r.id} className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-700">{r.userName}</span>
                              <span className="text-[10px] text-slate-400 font-mono">{r.date}</span>
                            </div>
                            <div className="flex items-center gap-0.5 text-amber-500 text-xs">
                              {Array.from({ length: 5 }, (_, i) => (
                                <LucideIcon 
                                  key={i} 
                                  name="Star" 
                                  size={12} 
                                  className={i < r.rating ? 'fill-amber-500' : 'text-slate-200'} 
                                />
                              ))}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-500 leading-normal">{r.comment}</p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Submit Review Form */}
                    <form onSubmit={submitReview} className="bg-orange-50/30 rounded-2xl p-5 border border-orange-100/40 space-y-4 mt-6">
                      <h4 className="font-display font-bold text-slate-800 text-sm">Write a Store Review</h4>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 font-semibold">Your Rating:</span>
                        <div className="flex gap-1 text-amber-500 cursor-pointer">
                          {Array.from({ length: 5 }, (_, i) => {
                            const val = i + 1;
                            return (
                              <LucideIcon
                                key={i}
                                name="Star"
                                size={20}
                                className={val <= reviewRating ? 'fill-amber-500' : 'text-slate-300'}
                                onClick={() => setReviewRating(val)}
                              />
                            );
                          })}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          placeholder="Share your experience with the packaging, freshness, or delivery..."
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          className="block w-full p-3.5 border border-slate-200 rounded-xl bg-white text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors shrink-0"
                      >
                        Submit Feedback
                      </button>
                    </form>
                  </div>

                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};
