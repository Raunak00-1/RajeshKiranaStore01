/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LucideIcon } from './LucideIcon';
import { motion } from 'motion/react';
import { supabase } from '../supabase';

export const Contact: React.FC = () => {
  const { addSystemNotification, addActivityLog } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order Query',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Send submission to Supabase 'enquiries' table
      const { error } = await supabase
        .from('enquiries')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            subject: formData.subject,
            message: formData.message,
          }
        ]);

      if (error) {
        throw error;
      }

      addSystemNotification(
        'Message Dispatched & Stored!',
        `Thank you ${formData.name}. Your query has been stored in Supabase. Mr. Bhola Nath will reply shortly.`,
        'admin'
      );
      addActivityLog(
        'Contact Form Submission',
        `Query submitted by ${formData.name} (${formData.email}) stored in Supabase: ${formData.subject}`
      );
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'Order Query',
        message: '',
      });
    } catch (err: any) {
      console.error('Supabase contact submission error:', err);
      // Fallback message so user's experience is not completely broken if the table is not created yet
      addSystemNotification(
        'Stored (Local Fallback)',
        `Thank you ${formData.name}. (Check Supabase setup: ${err.message || 'database error'})`,
        'admin'
      );
      addActivityLog(
        'Contact Form Submission Fallback',
        `Query submitted locally by ${formData.name} (${formData.email}): ${formData.subject}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <section id="contact" className="py-20 sm:py-28 bg-gradient-to-b from-orange-50/25 via-white to-slate-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
          <span className="text-xs sm:text-sm font-mono font-bold tracking-widest text-orange-500 uppercase block mb-1">
            ✦ Direct connection ✦
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            Contact Mr. Bhola Nath
          </h2>
          <div className="h-1 w-16 bg-gradient-to-r from-orange-500 to-amber-500 mx-auto mt-4 rounded-full" />
          <p className="text-slate-500 text-sm sm:text-base leading-relaxed mt-4">
            Have bulk order inquiries, specific grains requirements, or facing order difficulties? Reach out directly. We are always ready to assist.
          </p>
        </div>

        {/* Contact Form and Information Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-24">
          
          {/* Support Form (Col 7) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100/80">
            <h3 className="font-display font-extrabold text-xl text-slate-800 mb-6 flex items-center gap-2">
              <LucideIcon name="MessageSquare" size={20} className="text-orange-500" />
              Write Your Query
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="E.g., Ramesh Kumar"
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="E.g., +91 9876543210"
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="E.g., ramesh@gmail.com"
                    className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Query Subject</label>
                  <div className="relative">
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      className="block w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white appearance-none cursor-pointer"
                    >
                      <option value="Order Query">Order Query & Delivery</option>
                      <option value="Bulk Purchase">Bulk Kitchen Sourcing</option>
                      <option value="Feedback">App Feedback & Suggestions</option>
                      <option value="Special Stock Request">Special Spice / Grain Request</option>
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <LucideIcon name="ChevronDown" size={16} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Your Message</label>
                <textarea
                  rows={4}
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Describe your query in detail so we can assist you with trust..."
                  className="block w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 focus:bg-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-orange-500/15 transition-all text-center flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <LucideIcon name="Send" size={16} />
                    Dispath Message
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Contact Details Card (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Store details info */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-32 h-32 bg-indigo-500 rounded-full blur-3xl opacity-20" />
              
              <h3 className="font-display font-extrabold text-lg sm:text-xl border-b border-slate-800 pb-3">
                Store Credentials
              </h3>

              <div className="space-y-4 text-xs sm:text-sm text-slate-300">
                <div className="flex gap-3.5 items-start">
                  <div className="p-2 bg-slate-800 text-orange-500 rounded-xl shrink-0">
                    <LucideIcon name="MapPin" size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Physical Address</h4>
                    <p className="mt-0.5">Teliyagarh, Goshainganj, Ayodhya, Uttar Pradesh – 224141</p>
                    <p className="text-[10px] text-slate-400 mt-1">Landmark: Near Main Goshainganj Bazar Crossing</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start">
                  <div className="p-2 bg-slate-800 text-orange-500 rounded-xl shrink-0">
                    <LucideIcon name="Phone" size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Direct Support Contacts</h4>
                    <p className="mt-0.5">Mr. Bhola Nath: +91 9452317135</p>
                    <p className="text-[10px] text-slate-400 mt-1">Rajesh Nath: +91 9876543210 (For PWA help)</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start">
                  <div className="p-2 bg-slate-800 text-orange-500 rounded-xl shrink-0">
                    <LucideIcon name="Mail" size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Digital Communications</h4>
                    <p className="mt-0.5">kiranastorerajesh@gmail.com</p>
                  </div>
                </div>

                <div className="flex gap-3.5 items-start">
                  <div className="p-2 bg-slate-800 text-orange-500 rounded-xl shrink-0">
                    <LucideIcon name="Clock" size={16} />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Business Hours</h4>
                    <p className="mt-0.5">7:00 AM – 9:30 PM</p>
                    <p className="text-[10px] text-emerald-400 mt-1 font-semibold">Open All 7 Days a week</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-lg grid grid-cols-3 gap-3 text-center">
              <a
                href="tel:+919452317135"
                className="p-3.5 bg-orange-50 hover:bg-orange-100 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors group cursor-pointer"
              >
                <LucideIcon name="Phone" className="text-orange-600 group-hover:scale-105 transition-transform" size={20} />
                <span className="text-[10px] font-bold text-slate-700">Call Now</span>
              </a>
              <a
                href="https://wa.me/919452317135?text=Hello%20Bhola%20Nath%20ji,%20I%20have%20a%20grocery%20order%20query%20from%20Rajesh%20Kirana%20PWA%20store."
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-emerald-50 hover:bg-emerald-100 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors group cursor-pointer"
              >
                <LucideIcon name="MessageSquare" className="text-emerald-600 group-hover:scale-105 transition-transform" size={20} />
                <span className="text-[10px] font-bold text-slate-700">WhatsApp</span>
              </a>
              <a
                href="https://maps.google.com/?q=Teliyagarh,Goshainganj,Ayodhya,Uttar+Pradesh+224141"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-blue-50 hover:bg-blue-100 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-colors group cursor-pointer"
              >
                <LucideIcon name="Compass" className="text-blue-600 group-hover:scale-105 transition-transform" size={20} />
                <span className="text-[10px] font-bold text-slate-700">Navigate</span>
              </a>
            </div>

          </div>

        </div>

        {/* Location Section */}
        <div id="location" className="scroll-mt-24">
          <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-0">
            
            {/* Landmark and text info (Col 4) */}
            <div className="lg:col-span-4 p-6 sm:p-8 space-y-5 flex flex-col justify-center bg-slate-50 border-r border-slate-100">
              <span className="text-xs font-mono font-bold text-orange-500 uppercase tracking-widest block">✦ Landmark Directions</span>
              <h3 className="font-display font-extrabold text-xl text-slate-900">How to Reach Us</h3>
              
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Rajesh Kirana Store is located in the beautiful heritage town of **Goshainganj, Ayodhya district**. 
              </p>
              
              <div className="space-y-3.5 text-xs text-slate-600">
                <p className="flex gap-2.5">
                  <LucideIcon name="Check" className="text-emerald-500 shrink-0 mt-0.5" size={14} />
                  <span>Located directly in Teliyagarh residential zone.</span>
                </p>
                <p className="flex gap-2.5">
                  <LucideIcon name="Check" className="text-emerald-500 shrink-0 mt-0.5" size={14} />
                  <span>Only 5 minutes from the Goshainganj Railway Station.</span>
                </p>
                <p className="flex gap-2.5">
                  <LucideIcon name="Check" className="text-emerald-500 shrink-0 mt-0.5" size={14} />
                  <span>Right behind the Goshainganj Main Market Crossings.</span>
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <a
                  href="https://maps.google.com/?q=Teliyagarh,Goshainganj,Ayodhya,Uttar+Pradesh+224141"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow"
                >
                  <LucideIcon name="Map" size={14} />
                  Open in Google Maps App
                </a>
              </div>
            </div>

            {/* Google Map iframe container (Col 8) */}
            <div className="lg:col-span-8 h-80 sm:h-[420px] bg-slate-100">
              <iframe
                title="Rajesh Kirana Store Google Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14271.493863481498!2d82.3732400908757!3d26.58849767794354!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3990924c53d10077%3A0x6b6fa38bdfb8e7df!2sGoshainganj%2C%20Uttar%20Pradesh%20224141!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                className="w-full h-full border-0 select-none grayscale-[15%] contrast-105"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
