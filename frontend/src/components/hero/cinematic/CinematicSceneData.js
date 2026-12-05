/**
 * Curated Photographic and Culinary Dataset for 5 Iconic Bengaluru Dishes
 * Featuring high-resolution food photography, tasting notes, floating ingredient coordinates,
 * and restaurant attributions.
 */

export const CINEMATIC_SCENES = [
  {
    id: 'dosa',
    index: 0,
    number: '01',
    name: 'Mysore Benne Masala Dosa',
    tagline: 'CRISP GOLDEN CRÊPE • WHITE BUTTER • MYSORE CHUTNEY',
    headline: 'Mahogany Crisp on Vintage Cast Iron.',
    description:
      'Artisanal slow-fermented rice & lentil crêpe roasted over seasoned cast-iron with churned white butter, fiery garlic-chili smear, and spiced turmeric potato masala.',
    restaurantName: 'CTR Shri Sagar',
    location: 'Margosa Rd, Malleshwaram',
    restaurantId: '6afb001b34d5ad61e1f49d87',
    price: 130,
    prepTime: '12 mins',
    calories: '320 kcal',
    spiceLevel: 'Medium-Hot',
    isVeg: true,
    accentColor: '#F36B38',
    glowColor: 'rgba(243, 107, 56, 0.25)',
    heroImage: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1600&q=90',
    servingStyle: 'Fresh Banana Leaf on Traditional Brass Thali',
    accompaniments: ['Fresh Coconut Chutney', 'Fiery Tomato Chutney', 'Piping Hot Dal Sambar'],
    watermark: 'DOSA',
    floatingSpices: [
      { name: 'Curry Leaf', type: 'leaf', x: -32, y: -24, rot: 25, scale: 1.1, blur: false },
      { name: 'Red Chili', type: 'chili', x: 38, y: -18, rot: -45, scale: 0.9, blur: true },
      { name: 'Mustard Seeds', type: 'mustard', x: -28, y: 32, rot: 15, scale: 0.7, blur: false },
      { name: 'Butter Dollop', type: 'butter', x: 28, y: 28, rot: 10, scale: 0.85, blur: true },
      { name: 'Coriander Sprig', type: 'coriander', x: -42, y: 15, rot: -20, scale: 1.0, blur: true }
    ]
  },
  {
    id: 'idli',
    index: 1,
    number: '02',
    name: 'Steaming Idlis & Ghee Podi',
    tagline: 'PILLOWY STEAMED • COLOSTRUM GHEE • ROASTED GUNPOWDER',
    headline: 'Clouds of Steamed Fermented Rice.',
    description:
      'Pillowy, feather-light steamed cakes ground from whole urad dal and parboiled rice, drenched in hot melted cow ghee and generously crusted with toasted lentil-chili podi.',
    restaurantName: 'Vidyarthi Bhavan',
    location: 'Gandhi Bazaar, Basavanagudi',
    restaurantId: '6afb001b34d5ad61e1f49d84',
    price: 95,
    prepTime: '8 mins',
    calories: '240 kcal',
    spiceLevel: 'Mild-Zesty',
    isVeg: true,
    accentColor: '#E7B96B',
    glowColor: 'rgba(231, 185, 107, 0.28)',
    heroImage: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1600&q=90',
    servingStyle: 'Steamed Tier Platter on Dewy Palm Frond',
    accompaniments: ['Roasted Urad Podi', 'Melted Desi Cow Ghee', 'Fresh Mint-Coconut Dip'],
    watermark: 'IDLI',
    floatingSpices: [
      { name: 'Podi Dust', type: 'podi', x: -36, y: -20, rot: -15, scale: 1.2, blur: true },
      { name: 'Ghee Droplet', type: 'ghee', x: 32, y: -28, rot: 30, scale: 0.8, blur: false },
      { name: 'Curry Leaf', type: 'leaf', x: 42, y: 22, rot: -35, scale: 0.95, blur: true },
      { name: 'Urad Dal', type: 'urad', x: -25, y: 34, rot: 40, scale: 0.7, blur: false },
      { name: 'Dry Red Chili', type: 'chili', x: -40, y: -5, rot: 18, scale: 0.9, blur: true }
    ]
  },
  {
    id: 'poori',
    index: 2,
    number: '03',
    name: 'Golden Puffed Poori & Saagu',
    tagline: 'BALLOON INFLATED • CRISP BLISTERS • SPICED POTATO BHAJI',
    headline: 'Golden Balloons Rising from the Kadai.',
    description:
      'Whole wheat discs plunged into smoking groundnut oil, instantly billowing into fragile golden spheres with blistering crusts, served beside homestyle potato saagu.',
    restaurantName: 'Mavalli Tiffin Room (MTR)',
    location: 'Lalbagh Rd, Sudhama Nagar',
    restaurantId: '6afb001b34d5ad61e1f49d84',
    price: 115,
    prepTime: '10 mins',
    calories: '380 kcal',
    spiceLevel: 'Medium',
    isVeg: true,
    accentColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.25)',
    heroImage: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1600&q=90',
    servingStyle: 'Heritage Stainless Thali with Dual Brass Bowls',
    accompaniments: ['Spiced Potato Saagu Curry', 'Sweet & Sour Lemon Pickle', 'Fresh Coconut Chutney'],
    watermark: 'POORI',
    floatingSpices: [
      { name: 'Green Chili', type: 'chili_green', x: -30, y: -26, rot: 45, scale: 1.0, blur: true },
      { name: 'Cumin Seed', type: 'cumin', x: 35, y: -22, rot: -20, scale: 0.75, blur: false },
      { name: 'Turmeric Dust', type: 'turmeric', x: 38, y: 25, rot: 15, scale: 1.1, blur: true },
      { name: 'Coriander Leaf', type: 'leaf', x: -38, y: 20, rot: -50, scale: 0.9, blur: false },
      { name: 'Fried Blister', type: 'blister', x: 22, y: 35, rot: 25, scale: 0.8, blur: true }
    ]
  },
  {
    id: 'vada',
    index: 3,
    number: '04',
    name: 'Crispy Crunchy Medu Vada',
    tagline: 'CRACKED BLACK PEPPER • CRISP DONUT • SAMBAR PLUNGE',
    headline: 'Crackling Crust Meets Aromatic Lentil Broth.',
    description:
      'Whipped urad batter infused with coarse peppercorns, fresh ginger, and green chilies, deep fried to a rich golden brown crust and submerged in piping-hot lentil sambar.',
    restaurantName: "Brahmin's Coffee Bar",
    location: 'Ranga Rao Rd, Shankarapuram',
    restaurantId: '6afb001b34d5ad61e1f49d84',
    price: 85,
    prepTime: '7 mins',
    calories: '280 kcal',
    spiceLevel: 'Medium-Spicy',
    isVeg: true,
    accentColor: '#EA580C',
    glowColor: 'rgba(234, 88, 12, 0.25)',
    heroImage: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1600&q=90',
    servingStyle: 'Deep Ceramic Sambar Bowl with Coconut Crown',
    accompaniments: ['Tamarind Lentil Sambar', 'Mustard-Tempered Chutney', 'Roasted Chana Dal Dip'],
    watermark: 'VADA',
    floatingSpices: [
      { name: 'Black Peppercorn', type: 'pepper', x: -34, y: -22, rot: 60, scale: 0.85, blur: false },
      { name: 'Curry Leaf', type: 'leaf', x: 36, y: -26, rot: -30, scale: 1.05, blur: true },
      { name: 'Sambar Droplet', type: 'sambar', x: 40, y: 20, rot: 10, scale: 0.9, blur: false },
      { name: 'Ginger Sliver', type: 'ginger', x: -28, y: 30, rot: -45, scale: 0.8, blur: true },
      { name: 'Mustard Seed', type: 'mustard', x: -42, y: 12, rot: 35, scale: 0.7, blur: true }
    ]
  },
  {
    id: 'biryani',
    index: 4,
    number: '05',
    name: 'Meghana Special Dum Biryani',
    tagline: 'SAFFRON BASMATI • TIMELESS DUM • CARAMELIZED BIRISTA',
    headline: 'The Grand Finale: Fragrant Saffron Splendor.',
    description:
      'Aged long-grain basmati sealed in clay handi with tender marinated cuts, saffron milk, desi ghee, and whole royal spices, unveiled under rising fragrant steam.',
    restaurantName: 'Meghana Foods',
    location: 'Koramangala 5th Block',
    restaurantId: '6afb001c34d5ad61e1f49dae',
    price: 340,
    prepTime: '20 mins',
    calories: '650 kcal',
    spiceLevel: 'Signature Hot',
    isVeg: false,
    accentColor: '#E7B96B',
    glowColor: 'rgba(231, 185, 107, 0.35)',
    heroImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1600&q=90',
    servingStyle: 'Earthen Terracotta Handi with Chilled Pomegranate Raita',
    accompaniments: ['Chilled Cucumber-Pomegranate Raita', 'Spiced Salan Gravy', 'Boiled Country Egg & Lime'],
    watermark: 'BIRYANI',
    floatingSpices: [
      { name: 'Star Anise', type: 'staranise', x: -36, y: -24, rot: 40, scale: 1.15, blur: true },
      { name: 'Cardamom Pod', type: 'cardamom', x: 34, y: -26, rot: -25, scale: 0.8, blur: false },
      { name: 'Mint Leaf', type: 'leaf', x: 42, y: 22, rot: 30, scale: 1.0, blur: true },
      { name: 'Fried Onion', type: 'birista', x: -26, y: 32, rot: -60, scale: 0.9, blur: false },
      { name: 'Cinnamon Bark', type: 'cinnamon', x: -42, y: 10, rot: 15, scale: 1.1, blur: true },
      { name: 'Saffron Basmati', type: 'rice', x: 26, y: 36, rot: -10, scale: 0.75, blur: false }
    ]
  }
];
