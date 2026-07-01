/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
  isPopular?: boolean;
}

export interface CelebrationPhoto {
  id: string;
  url: string;
  title: string;
  caption: string;
  date: string;
  isUserAdded?: boolean;
}

export interface BakeryPhoto {
  id: string;
  url: string;
  caption: string;
  category: string;
}

export type Category = 'Cakes' | 'Cupcakes' | 'Pastries' | 'Breads' | 'Cookies';

export interface Offer {
  id: string;
  title: string;
  description: string;
  discount: string; // e.g. "15% OFF", "Buy 1 Get 1 Free"
  category: 'student' | 'combo' | 'celebration' | 'other';
  image?: string;
  isAvailable: boolean;
  popupOnVisit?: boolean | string;
}

