/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Star, Heart, Flame } from 'lucide-react';
import heroImg from '../assets/images/regenerated_image_1782581451094.jpg';

interface HeroProps {
  onExploreMenu: () => void;
  onExplorePhotos: () => void;
}

export default function Hero({ onExploreMenu, onExplorePhotos }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-amber-50/40 via-white to-amber-50/20 py-12 lg:py-20">
      {/* Background patterns */}
      <div className="absolute top-0 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-amber-100/30 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 h-[400px] w-[400px] rounded-full bg-amber-50/40 blur-2xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Hero Left Content */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-900"
            >
              <Flame className="h-3.5 w-3.5 text-amber-600 animate-pulse" />
              <span>Baked Fresh Daily in Town</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-4 font-serif text-4xl font-black leading-tight text-amber-950 sm:text-5xl lg:text-6xl"
            >
              Where Sweet Dreams <br />
              Become <span className="relative inline-block text-amber-500">
                Delicate Bakes
                <span className="absolute bottom-1 left-0 h-2 w-full rounded-full bg-amber-200/50 -z-10" />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-amber-900/80 sm:text-lg mx-auto lg:mx-0"
            >
              Welcome to **CakeTown**, your friendly neighborhood bakery crafting gourmet signature cakes, 
              crispy buttery pastries, and warm artisanal breads. Everything we serve is made from scratch with 
              premium local ingredients, a sprinkle of love, and a dash of sweet magic.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
            >
              <button
                onClick={onExploreMenu}
                className="group flex items-center gap-2 rounded-full bg-amber-500 px-7 py-3.5 font-sans text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition-all duration-300 hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/35 hover:-translate-y-0.5 active:translate-y-0"
              >
                Explore Delicious Menu
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onExplorePhotos}
                className="flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-7 py-3.5 font-sans text-sm font-semibold text-amber-950 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-amber-400 hover:bg-amber-50/40 hover:-translate-y-0.5 active:translate-y-0"
              >
                Browse Bakery Gallery
              </button>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-10 grid grid-cols-3 gap-6 border-t border-amber-100/80 pt-8"
            >
              <div className="flex flex-col items-center lg:items-start">
                <div className="flex text-amber-500 gap-0.5 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-amber-950">1,000+ Happy Guests</span>
              </div>
              
              <div className="flex flex-col items-center lg:items-start border-x border-amber-100 px-4">
                <span className="text-xl font-bold font-serif text-amber-950">100%</span>
                <span className="text-xs text-amber-800/80">Premium Butter Only</span>
              </div>

              <div className="flex flex-col items-center lg:items-start">
                <span className="text-xl font-bold font-serif text-amber-950">Fresh</span>
                <span className="text-xs text-amber-800/80">Baked Hourly, Every Day</span>
              </div>
            </motion.div>
          </div>

          {/* Hero Right Visual Column */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative mx-auto max-w-[450px] aspect-[4/5] rounded-[2.5rem] bg-amber-100 p-3 shadow-2xl rotate-1 hover:rotate-0 transition-all duration-500"
            >
              <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-amber-50">
                <img
                  src={heroImg}
                  alt="CakeTown Signature bakery display"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                
                {/* Overlay Badge */}
                <div className="absolute bottom-6 left-6 right-6 flex items-center gap-3.5 rounded-2xl bg-white/95 p-4 shadow-xl backdrop-blur-md">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                    <Heart className="h-6 w-6 fill-amber-500 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-amber-950">Friend-Owned & Loved</h3>
                    <p className="text-xs text-amber-800/80">Serving our neighborhood with delightful bakes.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
