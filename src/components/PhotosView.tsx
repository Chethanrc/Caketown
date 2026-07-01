/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BakeryPhoto } from '../types';
import { Camera, Plus, Trash2, Heart, Sparkles } from 'lucide-react';

interface PhotosViewProps {
  photos: BakeryPhoto[];
  categories: string[];
  isAdminActive: boolean;
  onDeletePhoto: (id: string) => void;
  onAddPhotoClick: () => void;
}

export default function PhotosView({ photos, categories, isAdminActive, onDeletePhoto, onAddPhotoClick }: PhotosViewProps) {
  const [likedPhotos, setLikedPhotos] = useState<Record<string, boolean>>({});

  const toggleLike = (id: string) => {
    setLikedPhotos(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 border-b border-amber-100 pb-6 mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold text-amber-950 sm:text-4xl">Bakery Gallery</h2>
          <p className="mt-1.5 text-sm text-amber-800/80">
            A visual tour of CakeTown's kitchen, custom creations, and fresh daily bakes.
          </p>
        </div>

        {/* Gallery Action */}
        {isAdminActive && (
          <button
            onClick={onAddPhotoClick}
            className="flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 font-sans text-xs font-semibold uppercase tracking-wider text-white shadow-md shadow-amber-500/20 hover:bg-amber-600 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Upload Photo</span>
          </button>
        )}
      </div>

      {/* Grid Display */}
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-amber-50/20 rounded-3xl border border-dashed border-amber-200 p-8">
          <Camera className="h-10 w-10 text-amber-400 mb-3" />
          <h3 className="font-serif text-base font-bold text-amber-950">No photos found</h3>
          <p className="mt-1 text-xs text-amber-800/70 max-w-xs">
            There are currently no gallery pictures uploaded. Try adding one using the top right Upload button in Admin mode!
          </p>
        </div>
      ) : (
        <motion.div 
          layout
          className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {photos.map((photo) => (
              <motion.div
                layout
                id={`photo-${photo.id}`}
                key={photo.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="group relative aspect-square overflow-hidden rounded-2xl sm:rounded-3xl border border-amber-100/50 bg-amber-50 shadow-sm transition-all hover:shadow-md"
              >
                {/* Image */}
                <img
                  src={photo.url}
                  alt={photo.caption}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Soft gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Like / Heart Indicator (Top Right) */}
                <button
                  onClick={() => toggleLike(photo.id)}
                  className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 active:scale-95"
                >
                  <Heart 
                    className={`h-4 w-4 sm:h-4.5 sm:w-4.5 transition-colors ${
                      likedPhotos[photo.id] 
                        ? 'fill-red-500 text-red-500' 
                        : 'text-gray-500 hover:text-red-500'
                    }`} 
                  />
                </button>

                {/* Admin Delete Action overlay */}
                {isAdminActive && (
                  <button
                    onClick={() => onDeletePhoto(photo.id)}
                    className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-red-600 shadow-md text-white hover:bg-red-700 transition-all"
                    title="Delete Photo"
                  >
                    <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </button>
                )}

                {/* Bottom Details overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5 text-white translate-y-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-1.5 py-0.5 sm:px-2 sm:py-0.5 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-white mb-1.5 sm:mb-2">
                    <Sparkles className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-current" />
                    <span>{photo.category}</span>
                  </span>
                  <p className="text-[10px] sm:text-xs font-sans font-medium leading-relaxed line-clamp-2">
                    {photo.caption}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
