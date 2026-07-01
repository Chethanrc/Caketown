/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem } from '../types';
import { Search, Sparkles, AlertCircle, Edit3, Trash2, CheckCircle, Info } from 'lucide-react';

interface MenuViewProps {
  items: MenuItem[];
  categories: string[];
  isAdminActive: boolean;
  onEditItem: (item: MenuItem) => void;
  onDeleteItem: (id: string) => void;
}

export default function MenuView({ items, categories, isAdminActive, onEditItem, onDeleteItem }: MenuViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categoriesWithAll = useMemo(() => ['All', ...categories], [categories]);

  // Filter items based on search and selected category
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-amber-100 pb-6 mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold text-amber-950 sm:text-4xl">Our Sweet Menu</h2>
          <p className="mt-1.5 text-sm text-amber-800/80">
            Handcrafted with love. Click the filters below to explore our daily bakes.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full max-w-md">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-amber-600/80">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search cakes, pastries, croissants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-full border border-amber-200 bg-white py-2.5 pl-10 pr-4 font-sans text-sm text-amber-950 shadow-sm transition-all focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto pb-4 scrollbar-none gap-2 -mx-4 px-4 sm:mx-0 sm:px-0">
        {categoriesWithAll.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`whitespace-nowrap rounded-full px-5 py-2 font-sans text-sm font-medium transition-all duration-200 ${
              selectedCategory === category
                ? 'bg-amber-800 text-white shadow-md shadow-amber-800/20'
                : 'bg-amber-50 text-amber-900 border border-amber-100 hover:bg-amber-100/60'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Admin Notice */}
      {isAdminActive && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-100 p-4 text-xs font-sans text-red-800"
        >
          <Info className="h-4 w-4 text-red-600 shrink-0" />
          <div>
            <span className="font-bold">Admin Mode is Active!</span> You can click the <span className="font-semibold underline">Edit</span> or <span className="font-semibold underline">Delete</span> buttons directly on the cards below to live-update the bakery menu.
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertCircle className="h-12 w-12 text-amber-400/80 mb-3" />
          <h3 className="font-serif text-lg font-bold text-amber-950">No bakes found</h3>
          <p className="mt-1 text-sm text-amber-800/70 max-w-sm">
            We couldn't find any items matching your search or filter selection. Try selecting a different category or refining your text!
          </p>
        </div>
      ) : (
        /* Menu Grid */
        <motion.div 
          layout
          className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                layout
                id={`menu-item-${item.id}`}
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border shadow-sm transition-all duration-300 hover:shadow-lg ${
                  item.isAvailable ? 'border-amber-100/70' : 'border-gray-200 bg-gray-50/50 grayscale opacity-80'
                }`}
              >
                {/* Product Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-amber-50">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600'}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  
                  {/* Floating Badges */}
                  <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex flex-col gap-1 sm:gap-1.5">
                    {item.isPopular && item.isAvailable && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-500/95 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-md backdrop-blur-sm">
                        <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" />
                        <span>Popular</span>
                      </span>
                    )}
                    {!item.isAvailable && (
                      <span className="rounded-full bg-gray-800/90 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {/* Price Tag overlay */}
                  <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 rounded-full bg-white/95 px-2 py-0.5 sm:px-3.5 sm:py-1.5 font-mono text-xs sm:text-sm font-bold text-amber-900 shadow-md backdrop-blur-sm">
                    ₹{item.price.toLocaleString('en-IN')}
                  </div>

                  {/* Admin Controls Overlay */}
                  {isAdminActive && (
                    <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/40 backdrop-blur-[2px] transition-opacity opacity-0 group-hover:opacity-100">
                      <button
                        onClick={() => onEditItem(item)}
                        className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 font-sans text-[10px] sm:text-xs font-bold text-amber-900 shadow-lg hover:bg-amber-50"
                      >
                        <Edit3 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1.5 font-sans text-[10px] sm:text-xs font-bold text-white shadow-lg hover:bg-red-700"
                      >
                        <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-3.5 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-sm sm:text-lg font-bold text-amber-950 group-hover:text-amber-800 transition-colors line-clamp-1">
                      {item.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-[10px] sm:text-xs font-sans text-amber-800/80 leading-relaxed min-h-[2.5rem] sm:min-h-[3.5rem] line-clamp-2">
                    {item.description}
                  </p>
                  
                  {/* Category Pill */}
                  <div className="mt-3 sm:mt-4 flex items-center justify-between border-t border-amber-50 pt-3 sm:pt-4 text-[9px] sm:text-[10px] text-amber-700 font-sans uppercase tracking-widest font-bold">
                    <span>{item.category}</span>
                    {item.isAvailable && (
                      <span className="flex items-center gap-0.5 sm:gap-1 text-emerald-600">
                        <CheckCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current text-emerald-600" />
                        <span className="hidden xs:inline">In stock</span>
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
