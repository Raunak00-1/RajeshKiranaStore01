/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { INITIAL_CATEGORIES } from '../data';
import { LucideIcon } from './LucideIcon';

export const Footer: React.FC = () => {
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-slate-400 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top visual row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-slate-800">
          
          {/* Brand Info (Col 5) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="p-1.5 bg-orange-500 rounded-lg text-white">
                <LucideIcon name="Store" size={18} />
              </div>
              <h3 className="font-display font-extrabold text-lg tracking-tight">Rajesh Kirana Store</h3>
            </div>
            
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              "Serving Trust & Quality Since 20+ Years". Pure unpolished flours, hand-sorted whole spices, and premium grocery staples delivered directly from farm to home across Goshainganj.
            </p>

            <div className="flex gap-4 pt-2">
              <a href="tel:+919452317135" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-orange-500 rounded-xl transition-colors">
                <LucideIcon name="Phone" size={15} />
              </a>
              <a href="https://wa.me/919452317135" target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-emerald-500 rounded-xl transition-colors">
                <LucideIcon name="MessageSquare" size={15} />
              </a>
              <a href="mailto:kiranastorerajesh@gmail.com" className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-orange-500 rounded-xl transition-colors">
                <LucideIcon name="Mail" size={15} />
              </a>
            </div>
          </div>

          {/* Catalog Quick links (Col 3) */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-widest text-xs">Staple categories</h4>
            <ul className="space-y-2 text-xs">
              {INITIAL_CATEGORIES.map(cat => (
                <li key={cat.id}>
                  <a href="#catalog" className="hover:text-white transition-colors flex items-center gap-1.5">
                    <span className="h-1 w-1 bg-orange-500 rounded-full" />
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details (Col 4) */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-widest text-xs">Store Credentials</h4>
            <ul className="space-y-3 text-xs leading-relaxed text-slate-400">
              <li className="flex gap-2.5 items-start">
                <LucideIcon name="MapPin" className="text-orange-500 shrink-0 mt-0.5" size={14} />
                <span>Teliyagarh, Goshainganj, Ayodhya, Uttar Pradesh – 224141 (Landmark: Near Main Bazar crossing)</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <LucideIcon name="Phone" className="text-orange-500 shrink-0" size={14} />
                <span>Owner: Mr. Bhola Nath: +91 9452317135</span>
              </li>
              <li className="flex gap-2.5 items-center">
                <LucideIcon name="Clock" className="text-orange-500 shrink-0" size={14} />
                <span>Daily Hours: 7:00 AM – 9:30 PM (All 7 Days)</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright & legal compliance */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <div>
            <p>© {new Date().getFullYear()} Rajesh Kirana Store. All Rights Reserved.</p>
            <p className="text-[10px] text-slate-500 mt-1">FSSAI Certified Staples • Pure Quality • Hand Sorted • Honest Weights</p>
          </div>
          
          <button
            onClick={handleScrollToTop}
            className="px-4 py-2 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-[10px] sm:text-xs font-bold transition-all hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <LucideIcon name="ChevronUp" size={14} />
            Back to Top
          </button>
        </div>

      </div>
    </footer>
  );
};
