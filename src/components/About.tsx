/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HISTORICAL_TIMELINE, REVIEWS_LIST } from '../data';
import { LucideIcon } from './LucideIcon';
import { motion } from 'motion/react';

export const About: React.FC = () => {
  return (
    <section id="about" className="py-20 sm:py-28 bg-gradient-to-b from-slate-50 via-white to-orange-50/25 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-orange-500 uppercase block mb-1">
            ✦ Legacy of trust ✦
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            Our Twenty Years Journey
          </h2>
          <div className="h-1 w-16 bg-gradient-to-r from-orange-500 to-amber-500 mx-auto mt-4 rounded-full" />
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed mt-4">
            A small neighborhood stall in Teliyagarh that blossomed into Goshainganj's most trusted staple provider through honest weight, genuine products, and pure relationships.
          </p>
        </div>

        {/* Owner Card & Mission Statement Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-24">
          
          {/* Mr. Bhola Nath Profile Card (Col 5) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/60 border border-slate-100 relative overflow-hidden group">
            {/* Background design elements */}
            <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-32 h-32 bg-orange-100 rounded-full blur-2xl opacity-40 group-hover:scale-110 transition-all duration-500" />
            
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=400&auto=format&fit=crop&q=80"
                    alt="Mr. Bhola Nath"
                    className="w-full h-full object-cover object-top filter contrast-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="absolute bottom-1 right-2 p-2 bg-orange-500 text-white rounded-full shadow-lg border-2 border-white">
                  <LucideIcon name="Award" size={16} />
                </span>
              </div>

              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900">
                Mr. Bhola Nath
              </h3>
              <p className="text-xs font-mono font-bold text-orange-500 tracking-wider uppercase mt-1">
                Founder & Visionary Steward
              </p>
              
              <div className="w-12 h-0.5 bg-slate-100 my-4" />

              <blockquote className="text-slate-600 text-xs sm:text-sm italic leading-relaxed font-medium">
                "Pure Quality is our duty, Honest Pricing is our dharma, and Unmatched Trust is our ultimate wealth. In 20 years, we have never compromised on the authenticity of our grains or spices. Every client is our family."
              </blockquote>

              <div className="w-full grid grid-cols-2 gap-3 mt-6 pt-6 border-t border-slate-50 text-left">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                  <span className="text-[10px] text-slate-400 block font-mono font-bold">EXPERIENCE</span>
                  <span className="text-sm font-extrabold text-slate-800">20+ Golden Years</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                  <span className="text-[10px] text-slate-400 block font-mono font-bold">CLIENTELE</span>
                  <span className="text-sm font-extrabold text-slate-800">500+ Families</span>
                </div>
              </div>

              <div className="flex gap-4 mt-6 text-slate-500 text-xs">
                <a href="tel:+919452317135" className="flex items-center gap-1.5 hover:text-orange-500 font-semibold transition-colors">
                  <LucideIcon name="Phone" size={14} />
                  Call Owner
                </a>
                <a href="mailto:kiranastorerajesh@gmail.com" className="flex items-center gap-1.5 hover:text-orange-500 font-semibold transition-colors">
                  <LucideIcon name="Mail" size={14} />
                  Email Store
                </a>
              </div>
            </div>
          </div>

          {/* Mission, Vision, Journey (Col 7) */}
          <div className="lg:col-span-7 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Mission Statement */}
              <div className="p-6 sm:p-8 bg-gradient-to-br from-white to-amber-50/10 rounded-3xl border border-slate-100 hover:border-amber-200 shadow-lg shadow-slate-100/40 transition-all">
                <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl w-fit mb-5">
                  <LucideIcon name="Compass" size={22} />
                </div>
                <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Our Pure Mission</h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  To supply chemically-clean, natural food products, and unpolished grains to households, avoiding synthetic enhancers, while keeping margins completely transparent.
                </p>
              </div>

              {/* Vision Statement */}
              <div className="p-6 sm:p-8 bg-gradient-to-br from-white to-orange-50/10 rounded-3xl border border-slate-100 hover:border-orange-200 shadow-lg shadow-slate-100/40 transition-all">
                <div className="p-3.5 bg-orange-50 text-orange-600 rounded-2xl w-fit mb-5">
                  <LucideIcon name="Eye" size={22} />
                </div>
                <h3 className="font-display font-bold text-slate-800 text-lg mb-2">Our Vision</h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                  To inspire a shift back to honest retail trade in Ayodhya. Combining standard technology with classic values, so families eat healthy with confidence.
                </p>
              </div>

            </div>

            {/* Achievements Showcase */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-40 h-40 bg-orange-500 rounded-full blur-3xl opacity-20" />
              
              <h3 className="font-display font-extrabold text-lg sm:text-xl mb-4 flex items-center gap-2">
                <LucideIcon name="Award" className="text-orange-500 animate-pulse-slow" size={20} />
                Store Landmarks & Achievements
              </h3>
              
              <ul className="space-y-4 text-xs sm:text-sm text-slate-300">
                <li className="flex gap-3">
                  <LucideIcon name="CheckCircle2" className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                  <span>
                    <strong>Zero Weight Disputes</strong>: Proud recipient of neighborhood honors for perfect scales calibrations over 20 continuous years.
                  </span>
                </li>
                <li className="flex gap-3">
                  <LucideIcon name="CheckCircle2" className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                  <span>
                    <strong>Lockdown Support Shield</strong>: Provided grocery delivery for elderly citizens during the pandemic without inflating rates.
                  </span>
                </li>
                <li className="flex gap-3">
                  <LucideIcon name="CheckCircle2" className="text-emerald-500 shrink-0 mt-0.5" size={16} />
                  <span>
                    <strong>FSSAI Standard Compliant</strong>: Every single batch of loose pulses, spices, and flours is hand-checked and sorted hygienically.
                  </span>
                </li>
              </ul>
            </div>
          </div>

        </div>

        {/* Story Timeline */}
        <div className="bg-gradient-to-tr from-amber-50/10 via-white to-indigo-50/10 rounded-3xl p-6 sm:p-12 shadow-xl border border-slate-100 mb-24">
          <h3 className="font-display font-extrabold text-2xl text-slate-900 text-center mb-12 flex items-center justify-center gap-2">
            <LucideIcon name="Clock" size={22} className="text-orange-500" />
            Milestones of Rajesh Kirana Store
          </h3>

          <div className="relative border-l border-slate-200 pl-6 sm:pl-8 space-y-12 max-w-3xl mx-auto">
            {HISTORICAL_TIMELINE.map((evt, idx) => (
              <motion.div
                key={evt.year}
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="relative"
              >
                {/* Year Badge Indicator */}
                <span className="absolute -left-[39px] sm:-left-[47px] top-0.5 p-1.5 sm:p-2 rounded-full bg-orange-500 text-white shadow shadow-orange-300 border-2 border-white">
                  <LucideIcon name={evt.icon} size={14} />
                </span>
                
                <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-md shadow-slate-100/60 hover:border-orange-200 transition-all">
                  <span className="font-mono font-extrabold text-orange-500 text-sm tracking-wide block">
                    {evt.year}
                  </span>
                  <h4 className="font-display font-bold text-slate-800 text-base mt-0.5">
                    {evt.title}
                  </h4>
                  <p className="text-slate-500 text-xs sm:text-sm mt-2 leading-relaxed">
                    {evt.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team Segment */}
        <div className="mb-8">
          <h3 className="font-display font-extrabold text-2xl text-slate-900 text-center mb-12">
            The Trust Builders Team
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            
            {/* Owner */}
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-md text-center">
              <img
                src="https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=400&auto=format&fit=crop&q=80"
                alt="Mr. Bhola Nath"
                className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-2 border-orange-200"
                referrerPolicy="no-referrer"
              />
              <h4 className="font-display font-bold text-slate-800 text-base">Mr. Bhola Nath</h4>
              <p className="text-[10px] font-mono font-bold text-orange-500 uppercase">Owner & Sourcing Supervisor</p>
              <p className="text-slate-500 text-xs mt-2.5 leading-relaxed">
                Oversees raw agricultural sourcing from regional farms, calibrates scales, and handles business relations with strict ethics.
              </p>
            </div>

            {/* Son */}
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-md text-center">
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80"
                alt="Rajesh Nath"
                className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-2 border-indigo-200"
                referrerPolicy="no-referrer"
              />
              <h4 className="font-display font-bold text-slate-800 text-base">Rajesh Nath</h4>
              <p className="text-[10px] font-mono font-bold text-indigo-500 uppercase">Operations & Inventory Chief</p>
              <p className="text-slate-500 text-xs mt-2.5 leading-relaxed">
                The name behind the brand! Manages daily store supply, PWA catalog updates, digital payments, and prompt doorstep delivery runs.
              </p>
            </div>

            {/* Mother/Wife */}
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-md text-center">
              <img
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80"
                alt="Shanti Devi"
                className="w-24 h-24 rounded-full object-cover mx-auto mb-4 border-2 border-emerald-200"
                referrerPolicy="no-referrer"
              />
              <h4 className="font-display font-bold text-slate-800 text-base">Shanti Devi</h4>
              <p className="text-[10px] font-mono font-bold text-emerald-500 uppercase">Quality Assurance Lead</p>
              <p className="text-slate-500 text-xs mt-2.5 leading-relaxed">
                Directs the manual hand-sorting of spices, grains, and dry fruits. Guarantees 100% dust-free, clean packaging of everyday staples.
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
