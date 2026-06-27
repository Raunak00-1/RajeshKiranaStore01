/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { STORE_STATS } from '../data';
import { LucideIcon } from './LucideIcon';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  scrollToSection: (id: string) => void;
  setActiveTab: (tab: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ scrollToSection, setActiveTab }) => {
  const { banners } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const activeBanners = banners.filter(b => b.active);

  // Auto image slider logic
  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % activeBanners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeBanners.length]);

  const handleNextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % activeBanners.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  return (
    <section id="hero" className="relative bg-slate-50 overflow-hidden pb-12 sm:pb-20">
      
      {/* Decorative ambient gradient backdrop circles */}
      <div className="absolute top-0 left-0 -translate-x-1/3 -translate-y-1/3 w-96 h-96 bg-orange-100 rounded-full blur-3xl opacity-60" />
      <div className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50" />

      {/* Main Banner Slider Stage */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-8">
        <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[340px] sm:h-[480px] md:h-[520px] bg-slate-900 border border-slate-100">
          
          <AnimatePresence mode="wait">
            {activeBanners.map((banner, index) => {
              if (index !== currentSlide) return null;
              return (
                <motion.div
                  key={banner.id}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="absolute inset-0 w-full h-full"
                >
                  {/* Banner Image with dark overlay */}
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover select-none object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 to-transparent" />

                  {/* Banner Content Panel */}
                  <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-12 md:p-16 text-white max-w-3xl">
                    <motion.span 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="px-3.5 py-1 bg-orange-500 text-white text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase rounded-full w-fit mb-3 sm:mb-4 shadow-lg shadow-orange-500/20"
                    >
                      ★ Quality Guaranteed
                    </motion.span>
                    <motion.h1 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="font-display font-extrabold text-2xl sm:text-4xl md:text-5xl tracking-tight leading-tight sm:leading-none mb-3 sm:mb-4"
                    >
                      {banner.title}
                    </motion.h1>
                    <motion.p 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="text-slate-200 text-xs sm:text-base md:text-lg font-medium leading-relaxed max-w-2xl mb-6 sm:mb-8 text-shadow-sm"
                    >
                      {banner.subtitle}
                    </motion.p>
                    <motion.div 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex items-center gap-3 sm:gap-4"
                    >
                      <button
                        onClick={() => {
                          if (banner.link.startsWith('#')) {
                            scrollToSection(banner.link.slice(1));
                          } else {
                            setActiveTab('products');
                          }
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-full shadow-lg shadow-orange-500/15 text-xs sm:text-sm transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                      >
                        {banner.buttonText || 'Shop Catalog'}
                      </button>
                      <button
                        onClick={() => scrollToSection('about')}
                        className="px-6 py-3 bg-white/15 hover:bg-white/20 text-white font-bold rounded-full backdrop-blur-md text-xs sm:text-sm transition-all border border-white/20"
                      >
                        Our Legacy
                      </button>
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Slide Navigator dots */}
          {activeBanners.length > 1 && (
            <>
              {/* Previous Button */}
              <button
                onClick={handlePrevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors cursor-pointer hidden sm:block backdrop-blur-sm border border-white/10"
              >
                <LucideIcon name="ChevronLeft" size={24} />
              </button>
              {/* Next Button */}
              <button
                onClick={handleNextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white transition-colors cursor-pointer hidden sm:block backdrop-blur-sm border border-white/10"
              >
                <LucideIcon name="ChevronRight" size={24} />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                {activeBanners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${i === currentSlide ? 'w-6 bg-orange-500 shadow-md' : 'w-2 bg-white/40'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Trust Statistics Cards Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {STORE_STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass-card rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-center shadow-lg shadow-slate-100/50 hover:shadow-xl hover:shadow-slate-200/50 transition-all transform hover:-translate-y-1 border border-slate-100 flex flex-col items-center justify-center gap-2"
            >
              <div className={`p-3 sm:p-4 rounded-2xl ${stat.bg} mb-1.5`}>
                <LucideIcon name={stat.icon} size={24} />
              </div>
              <span className="font-display font-extrabold text-2xl sm:text-3xl text-slate-800 leading-none">
                {stat.value}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-500">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Why Choose Us & Welcome Intro Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Welcome Intro Details */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-orange-500 uppercase block">
              ✦ Welcome to Rajesh Kirana
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
              Honest Pricing, Pure Quality, & Unmatched Trust.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              For over two decades, under the guiding ethics of owner **Mr. Bhola Nath**, Rajesh Kirana Store has stood as a bastion of quality in Teliyagarh, Goshainganj, Ayodhya. We serve more than **500 families** with hand-selected groceries, unpolished grains, pure spices, and premium cold-pressed oils.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              We weigh with perfect accuracy, reject synthetic additives, and maintain fair wholesale rates. When you shop here, you are not just a customer; you are family. Enjoy the same traditional values now digitized into our fast, reliable Progressive Web App!
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-full text-emerald-700 font-bold text-xs sm:text-sm border border-emerald-100/50">
                <LucideIcon name="ShieldCheck" size={16} />
                No Artificial Colors
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 rounded-full text-amber-700 font-bold text-xs sm:text-sm border border-amber-100/50">
                <LucideIcon name="Store" size={16} />
                Hygienically Sorted
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-full text-indigo-700 font-bold text-xs sm:text-sm border border-indigo-100/50">
                <LucideIcon name="HeartHandshake" size={16} />
                Doorstep Delivery
              </div>
            </div>
          </div>

          {/* Interactive Core Values Block */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-6 bg-white rounded-2xl shadow-md border border-slate-100 hover:border-orange-200 transition-all duration-300">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-xl w-fit mb-4">
                <LucideIcon name="Wheat" size={20} />
              </div>
              <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Farm Direct Sourcing</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Our grains, dals, and oilseeds are sourced directly from reliable heritage regional farms in Ayodhya and nearby districts.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-md border border-slate-100 hover:border-indigo-200 transition-all duration-300">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl w-fit mb-4">
                <LucideIcon name="Scale" size={20} />
              </div>
              <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Zero Weight Fraud</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                We believe in pure karma. Weight and measurements are computed on digital scales calibrated perfectly every week.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-md border border-slate-100 hover:border-emerald-200 transition-all duration-300">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-4">
                <LucideIcon name="Droplet" size={20} />
              </div>
              <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Cold Pressed Oils</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Traditional Kachi Ghani cold-pressed mustard and sesame oils, processed without harsh heat or chemical refining.
              </p>
            </div>

            <div className="p-6 bg-white rounded-2xl shadow-md border border-slate-100 hover:border-rose-200 transition-all duration-300">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl w-fit mb-4">
                <LucideIcon name="Users" size={20} />
              </div>
              <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Community Centric</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                We support our neighborhood with micro-credits, flexible repayments, and helping hands during local emergencies.
              </p>
            </div>

          </div>
        </div>
      </div>

    </section>
  );
};
