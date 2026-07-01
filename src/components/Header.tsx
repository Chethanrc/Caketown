/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Cake, BookOpen, Image as ImageIcon, ShieldAlert, Phone, Clock, Info, Sparkles, Megaphone } from 'lucide-react';
import logoImg from '../assets/images/regenerated_image_1782581032514.jpg';

interface HeaderProps {
  currentTab: 'menu' | 'photos' | 'celebration' | 'offers';
  setTab: (tab: 'menu' | 'photos' | 'celebration' | 'offers') => void;
  openAdmin: () => void;
  isAdminActive: boolean;
}

export default function Header({ currentTab, setTab, openAdmin, isAdminActive }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-amber-100 bg-white/90 backdrop-blur-md">
      {/* Top Info Bar */}
      <div className="hidden bg-amber-50 px-4 py-1.5 text-xs text-amber-800 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between font-sans">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Hours: Mon-Sun: 7:00 AM - 9:00 PM 
            </span>
            <span className="flex items-center gap-1">
              <Phone className="h-3.5 w-3.5" />
              Order Hot: 9900400808/9663962186
            </span>
          </div>
          <div>
            <span className="font-semibold text-amber-900">📍 Channapatana Extention,opposite of HP Gas Godown ,Hassan</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        {/* Brand Logo */}
        <div 
          className="flex cursor-pointer items-center gap-2.5 transition-transform hover:scale-[1.02]"
          onClick={() => setTab('menu')}
          id="brand-logo"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full overflow-hidden bg-amber-950 shadow-md shadow-amber-500/20">
            <img 
              src={logoImg} 
              alt="Cake Town Logo" 
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold tracking-tight text-amber-950 xs:text-2xl sm:text-3xl">
              Cake<span className="text-amber-500">Town</span>
            </h1>
            <p className="hidden md:block font-sans text-[10px] uppercase tracking-widest text-amber-700/80">
              Artisanal Bakery & Confectionery
            </p>
          </div>
        </div>

        {/* Navigation Buttons (Menu & Photo buttons) */}
        <div className="flex items-center gap-1.5 sm:gap-4">
          <nav className="flex items-center gap-1 sm:gap-1.5 rounded-full bg-amber-50/70 p-1 border border-amber-100">
            {/* Menu Button */}
            <button
              id="menu-btn"
              onClick={() => setTab('menu')}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-4 sm:py-2 font-sans text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'menu'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-amber-950 hover:bg-amber-100/60'
              }`}
              title="Menu"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Menu</span>
            </button>

            {/* Offers Button */}
            <button
              id="offers-btn"
              onClick={() => setTab('offers')}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-4 sm:py-2 font-sans text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'offers'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-amber-950 hover:bg-amber-100/60'
              }`}
              title="Offers"
            >
              <Megaphone className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Offers</span>
            </button>

            {/* Photo Button */}
            <button
              id="photos-btn"
              onClick={() => setTab('photos')}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-4 sm:py-2 font-sans text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'photos'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-amber-950 hover:bg-amber-100/60'
              }`}
              title="Photos"
            >
              <ImageIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Photos</span>
            </button>

            {/* Celebration Button */}
            <button
              id="celebrations-btn"
              onClick={() => setTab('celebration')}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-4 sm:py-2 font-sans text-xs sm:text-sm font-medium transition-all duration-300 ${
                currentTab === 'celebration'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                  : 'text-amber-950 hover:bg-amber-100/60'
              }`}
              title="Celebration"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Celebration</span>
            </button>
          </nav>

          {/* Admin Panel Button (Top Right) */}
          <button
            id="admin-panel-btn"
            onClick={openAdmin}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-sans text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              isAdminActive
                ? 'border-red-200 bg-red-50 text-red-700 shadow-sm shadow-red-100'
                : 'border-amber-200 bg-white text-amber-900 hover:border-amber-400 hover:bg-amber-50/40'
            }`}
            title={isAdminActive ? 'Admin Mode' : 'Admin'}
          >
            <ShieldAlert className={`h-3.5 w-3.5 shrink-0 ${isAdminActive ? 'animate-bounce text-red-600' : 'text-amber-600'}`} />
            <span className="hidden md:inline">{isAdminActive ? 'Admin Mode' : 'Admin'}</span>
            <span className="hidden sm:inline md:hidden">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
}
