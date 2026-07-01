/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MenuItem, BakeryPhoto, Offer } from './types';

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: '1',
    name: 'Belgian Chocolate Fudge Cake',
    description: 'Rich, moist Belgian chocolate layers filled and coated with our signature silky chocolate fudge frosting.',
    price: 1299.00,
    category: 'Cakes',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=600',
    isAvailable: true,
    isPopular: true
  },
  {
    id: '2',
    name: 'Strawberry Vanilla Dream',
    description: 'Fluffy vanilla sponge cake layered with fresh sliced organic strawberries and sweet chantilly whipped cream.',
    price: 1399.00,
    category: 'Cakes',
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13636?auto=format&fit=crop&q=80&w=600',
    isAvailable: true,
    isPopular: true
  },
  {
    id: '3',
    name: 'Celebration Confetti Cake',
    description: 'Festive vanilla cake baked with colorful rainbow sprinkles, topped with smooth pink buttercream frosting.',
    price: 1199.00,
    category: 'Cakes',
    image: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  },
  {
    id: '4',
    name: 'Double Chocolate Swirl Cupcake',
    description: 'Dark chocolate cupcake topped with a generous swirl of rich milk chocolate buttercream and fine chocolate curls.',
    price: 120.00,
    category: 'Cupcakes',
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=600',
    isAvailable: true,
    isPopular: true
  },
  {
    id: '5',
    name: 'Classic Salted Caramel Cupcake',
    description: 'Light caramel-infused cake topped with whipped salted caramel frosting and a homemade butterscotch drizzle.',
    price: 130.00,
    category: 'Cupcakes',
    image: 'https://images.unsplash.com/photo-1550617931-e17a7b70dce2?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  },
  {
    id: '6',
    name: 'Gourmet French Macarons',
    description: 'A delicate box of six assorted authentic French macarons: Pistachio, Raspberry, Lemon, Chocolate, Vanilla, and Coffee.',
    price: 499.00,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&q=80&w=600',
    isAvailable: true,
    isPopular: true
  },
  {
    id: '7',
    name: 'Traditional Butter Croissant',
    description: 'Flaky, golden-brown puff pastry baked with premium French butter, resulting in a perfectly tender, honeycomb interior.',
    price: 110.00,
    category: 'Pastries',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  },
  {
    id: '8',
    name: 'Artisanal Country Sourdough',
    description: 'Naturally leavened over 24 hours, baked in our stone hearth oven for a robust, caramelized crust and soft chewy crumb.',
    price: 220.00,
    category: 'Breads',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  },
  {
    id: '9',
    name: 'Classic Chocolate Chip Cookie',
    description: 'Soft-baked oversized cookie studded with gooey milk chocolate chips and sprinkled with sea salt flakes.',
    price: 90.00,
    category: 'Cookies',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  }
];

export const DEFAULT_PHOTOS: BakeryPhoto[] = [
  {
    id: 'p1',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
    caption: 'Our golden, naturally leavened country sourdough breads resting fresh from our ovens.',
    category: 'Breads'
  },
  {
    id: 'p2',
    url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=800',
    caption: 'Flaky croissants with hundreds of delicate, buttery layers baked to golden perfection.',
    category: 'Pastries'
  },
  {
    id: 'p3',
    url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&q=80&w=800',
    caption: 'Our talented bakers spreading fresh, rich Belgian chocolate glaze onto our signature fudge cake.',
    category: 'Cakes'
  },
  {
    id: 'p4',
    url: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&q=80&w=800',
    caption: 'Handcrafted premium celebration cupcakes decorated with delicate vanilla frosting and chocolate shavings.',
    category: 'Cupcakes'
  },
  {
    id: 'p5',
    url: 'https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&q=80&w=800',
    caption: 'Dough preparation using artisanal slow-fermentation methods for maximum flavor profiles.',
    category: 'Breads'
  },
  {
    id: 'p6',
    url: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&q=80&w=800',
    caption: 'Exquisite multi-tiered party cakes created custom for our local community.',
    category: 'Cakes'
  }
];

export const CATEGORIES: string[] = ['Cakes', 'Cupcakes', 'Pastries', 'Breads', 'Cookies'];

export const DEFAULT_OFFERS: Offer[] = [
  {
    id: 'off-1',
    title: 'Happy Student Discount',
    description: 'Get an exclusive discount on all pastries, cupcakes, and cookies by presenting your valid student ID card at the counter!',
    discount: '15% OFF',
    category: 'student',
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&q=80&w=600',
    isAvailable: true,
    popupOnVisit: false
  },
  {
    id: 'off-2',
    title: 'Sunday Morning Coffee Combo',
    description: 'Combine any fresh-baked croissant or sourdough bread slice with our premium brewed cappuccino for a delightful breakfast starter.',
    discount: 'Special ₹199',
    category: 'combo',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  },
  {
    id: 'off-3',
    title: 'Grand Wedding & Anniversary Tiers',
    description: 'Book a multi-tiered celebration cake of 3kg or more and receive a complementary set of 12 premium decorated party cupcakes!',
    discount: '12 Free Cupcakes',
    category: 'celebration',
    image: 'https://images.unsplash.com/photo-1558961309-dbdf07c6f064?auto=format&fit=crop&q=80&w=600',
    isAvailable: true
  }
];

