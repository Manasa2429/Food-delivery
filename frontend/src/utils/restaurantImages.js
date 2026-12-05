/**
 * Local Restaurant & Food Item Image Resolver
 * Uses exclusively local project assets from the /images folder.
 * Zero external hyperlinks.
 */

// Direct mapping of restaurant names to their local restaurant ambiance/banner photos
export const RESTAURANT_LOCAL_IMAGES = {
  'meghana': '/images/restaurants/meghana-foods.jpg',
  'nagarjuna': '/images/restaurants/nagarjuna.jpg',
  'empire': '/images/restaurants/empire.jpg',
  'truffles': '/images/restaurants/truffles.jpg',
  'rameshwaram': '/images/restaurants/rameshwaram-cafe.jpg',
  'vidyarthi': '/images/restaurants/vidyarthi-bhavan.jpg',
  'ctr': '/images/restaurants/ctr.jpg',
  'shri sagar': '/images/restaurants/ctr.jpg',
  'toit': '/images/restaurants/toit.jpg',
  'pasta street': '/images/restaurants/pasta-street.jpg',
  'smoor': '/images/restaurants/smoor.jpg',
  'chianti': '/images/restaurants/chianti.jpg',
  'burma burma': '/images/restaurants/burma-burma.jpg',
  'hard rock': '/images/restaurants/hard-rock-cafe.jpg',
  'leon': '/images/restaurants/leons.jpg',
  'kabab magic': '/images/restaurants/kabab-magic.jpg',
  'kanti sweets': '/images/restaurants/kanti-sweets.jpg',
  'a2b': '/images/restaurants/a2b.jpg',
  'adyar ananda': '/images/restaurants/a2b.jpg',
  'udupi': '/images/restaurants/udupi-garden.jpg',
  'shanthi sagar': '/images/restaurants/shanthi-sagar.jpg',
  'biryani zone': '/images/restaurants/biriyani-zone.jpg',
  'nandhana': '/images/restaurants/nandhana-palace.jpg',
  'smoke house': '/images/restaurants/smoke-house-deli.jpg',
  'only place': '/images/restaurants/the-only-place.jpg',
  'maiyas': '/images/restaurants/maiyas.jpg',
  'mane thindi': '/images/restaurants/mane-thindi.jpg'
};

// Local food images strictly grouped by item / dish category
export const LOCAL_FOOD_POOLS = {
  // 1. Pizzas - Only genuine pizza photos
  pizza: [
    '/images/menu/margherita-pizza.jpg'
  ],

  // 2. Biryanis - Only genuine biryani photos
  biryani: [
    '/images/menu/meghana-special-biryani.jpg',
    '/images/menu/meghana-chicken-biryani.jpg',
    '/images/menu/nagarjuna-chicken-biryani.jpg',
    '/images/menu/empire-chicken-biryani.jpg',
    '/images/menu/hyderabadi-chicken-biriyani.jpg',
    '/images/menu/mutton-dum-biriyani.jpg',
    '/images/menu/boneless-chicken-biriyani.jpg',
    '/images/menu/meghana-boneless-biryani.jpg',
    '/images/menu/nagarjuna-kebab-biryani.jpg',
    '/images/menu/nagarjuna-sholay-biryani.jpg',
    '/images/menu/chicken-biryani.jpg',
    '/images/menu/mutton-biryani.jpg',
    '/images/menu/paneer-biryani.jpg',
    '/images/menu/veg-biriyani.jpg',
    '/images/menu/egg-biriyani.jpg'
  ],

  // 3. Dosas - Only authentic crispy dosa photos
  dosa: [
    '/images/menu/benne-masala-dosa.jpg',
    '/images/menu/masale-dose.jpg',
    '/images/menu/ghee-pudi-masala-dosa.jpg',
    '/images/menu/butter-masala-dosa.jpg',
    '/images/menu/masala-dosa.jpg',
    '/images/menu/mysore-masala-dosai.jpg',
    '/images/menu/rava-dosai.jpg',
    '/images/menu/ghee-masala-dosai.jpg',
    '/images/menu/garlic-roast-dosa.jpg',
    '/images/menu/set-dosa.jpg',
    '/images/menu/benne-plain-dosa.jpg',
    '/images/menu/butter-plain-dosa.jpg',
    '/images/menu/plain-dose.jpg'
  ],

  // 4. Burgers - Only authentic burger photos
  burger: [
    '/images/menu/truffles-chicken-cheese-burger.jpg',
    '/images/menu/american-crispy-burger.jpg',
    '/images/menu/chicken-burger.jpg',
    '/images/menu/chicken-fillet-burger.jpg',
    '/images/menu/chilli-cheese-burger.jpg',
    '/images/menu/jumbo-royal-chicken-burger.jpg',
    '/images/menu/lamb-burger.jpg',
    '/images/menu/legendary-burger.jpg',
    '/images/menu/peri-peri-paneer-burger.jpg',
    '/images/menu/veg-burger.jpg'
  ],

  // 5. Pastas - Only authentic pasta & lasagna photos
  pasta: [
    '/images/menu/alfredo-pasta.jpg',
    '/images/menu/arrabbiata-pasta.jpg',
    '/images/menu/chicken-alfredo.jpg',
    '/images/menu/penne-arrabbiata.jpg',
    '/images/menu/penne-pasta.jpg',
    '/images/menu/pesto-pasta.jpg',
    '/images/menu/aglio-olio.jpg',
    '/images/menu/lasagna.jpg',
    '/images/menu/truffles-arrabiata.jpg'
  ],

  // 6. Kebabs & Tandoori Starters
  kebabs: [
    '/images/menu/chicken-kebab.jpg',
    '/images/menu/empire-special-kebab.jpg',
    '/images/menu/nagarjuna-chicken-kebab.jpg',
    '/images/menu/empire-tandoori-chicken.jpg',
    '/images/menu/magic-special.jpg',
    '/images/menu/al-faham-chicken.jpg',
    '/images/menu/tandoori-raan.jpg',
    '/images/menu/chicken-65.jpg',
    '/images/menu/chicken-wings.jpg',
    '/images/menu/chilli-chicken.jpg',
    '/images/menu/nagarjuna-chicken-65.jpg',
    '/images/menu/meghana-guntur-chicken.jpg',
    '/images/menu/meghana-kodi-vepudu.jpg'
  ],

  // 7. Desserts, Sweets & Cakes
  desserts: [
    '/images/menu/chocolate-truffle-cake.jpg',
    '/images/menu/chocolate-brownie.jpg',
    '/images/menu/chocolate-cake.jpg',
    '/images/menu/chocolate-pastry.jpg',
    '/images/menu/chocolate-ice-cream.jpg',
    '/images/menu/tiramisu.jpg',
    '/images/menu/cheesecake.jpg',
    '/images/menu/mysore-pak.jpg',
    '/images/menu/kaju-roll.jpg',
    '/images/menu/chandrakala.jpg',
    '/images/menu/gulab-jamun.jpg',
    '/images/menu/rasmalai.jpg',
    '/images/menu/truffles-rocky-road.jpg'
  ],

  // 8. South Indian Meals & Breakfast
  'south indian': [
    '/images/menu/ghee-pudi-idli.jpg',
    '/images/menu/benne-masala-dosa.jpg',
    '/images/menu/south-indian-meal.jpg',
    '/images/menu/nagarjuna-andhra-meals.jpg',
    '/images/menu/masale-dose.jpg',
    '/images/menu/bisibele-bath.jpg',
    '/images/menu/khara-bath.jpg',
    '/images/menu/kesari-bath.jpg',
    '/images/menu/idli-vada.jpg',
    '/images/menu/ghee-thatte-idli.jpg',
    '/images/menu/rava-idli.jpg',
    '/images/menu/vada.jpg',
    '/images/menu/medhu-vadai.jpg',
    '/images/menu/uddin-vade.jpg'
  ],

  // 9. North Indian Gravies & Thalis
  'north indian': [
    '/images/menu/special-thali.jpg',
    '/images/menu/paneer-butter-masala.jpg',
    '/images/menu/empire-butter-chicken.jpg',
    '/images/menu/empire-ghee-rice.jpg',
    '/images/menu/vegetable-pulao.jpg',
    '/images/menu/paneer-biryani.jpg'
  ],

  // 10. Chinese
  chinese: [
    '/images/menu/veg-fried-rice.jpg',
    '/images/menu/empire-chicken-fried-rice.jpg',
    '/images/menu/empire-egg-fried-rice.jpg',
    '/images/menu/gobi-manchurian.jpg',
    '/images/menu/chilli-chicken.jpg'
  ],

  // 11. Asian
  asian: [
    '/images/menu/khow-suey.jpg',
    '/images/menu/burmese-samosa.jpg',
    '/images/menu/samosa-soup.jpg',
    '/images/menu/tea-leaf-salad.jpg',
    '/images/menu/tofu-curry.jpg'
  ],

  // 12. Beverages
  beverages: [
    '/images/menu/hot-chocolate.jpg'
  ],

  // 13. Snacks
  snacks: [
    '/images/menu/classic-nachos.jpg',
    '/images/menu/nachos.jpg',
    '/images/menu/burmese-samosa.jpg',
    '/images/menu/truffles-egg-wrap.jpg',
    '/images/menu/truffles-tandoori-sandwich.jpg'
  ],

  // 14. Rice
  rice: [
    '/images/menu/empire-ghee-rice.jpg',
    '/images/menu/vegetable-pulao.jpg',
    '/images/menu/veg-fried-rice.jpg',
    '/images/menu/bisibele-bath.jpg'
  ],

  // Specific Dish Pools
  idli: [
    '/images/menu/ghee-pudi-idli.jpg',
    '/images/menu/ghee-thatte-idli.jpg',
    '/images/menu/rava-idli.jpg',
    '/images/menu/idli.jpg',
    '/images/menu/idli-vada.jpg'
  ],

  vada: [
    '/images/menu/vada.jpg',
    '/images/menu/medhu-vadai.jpg',
    '/images/menu/uddin-vade.jpg',
    '/images/menu/idli-vada.jpg'
  ],

  lasagna: [
    '/images/menu/lasagna.jpg'
  ],

  'khow suey': [
    '/images/menu/khow-suey.jpg'
  ],

  samosa: [
    '/images/menu/burmese-samosa.jpg',
    '/images/menu/samosa-soup.jpg'
  ],

  nachos: [
    '/images/menu/classic-nachos.jpg',
    '/images/menu/nachos.jpg'
  ],

  tiramisu: [
    '/images/menu/tiramisu.jpg'
  ],

  cheesecake: [
    '/images/menu/cheesecake.jpg'
  ],

  brownie: [
    '/images/menu/chocolate-brownie.jpg'
  ],

  'ice cream': [
    '/images/menu/chocolate-ice-cream.jpg'
  ],

  'gulab jamun': [
    '/images/menu/gulab-jamun.jpg'
  ],

  rasmalai: [
    '/images/menu/rasmalai.jpg'
  ],

  'mysore pak': [
    '/images/menu/mysore-pak.jpg'
  ],

  'kaju roll': [
    '/images/menu/kaju-roll.jpg'
  ],

  chandrakala: [
    '/images/menu/chandrakala.jpg'
  ],

  'chicken 65': [
    '/images/menu/chicken-65.jpg',
    '/images/menu/nagarjuna-chicken-65.jpg'
  ],

  wings: [
    '/images/menu/chicken-wings.jpg'
  ],

  'chilli chicken': [
    '/images/menu/chilli-chicken.jpg',
    '/images/menu/empire-chilli-chicken.jpg',
    '/images/menu/nagarjuna-chilli-chicken.jpg'
  ],

  'fried rice': [
    '/images/menu/veg-fried-rice.jpg',
    '/images/menu/empire-chicken-fried-rice.jpg',
    '/images/menu/empire-egg-fried-rice.jpg'
  ],

  'ghee rice': [
    '/images/menu/empire-ghee-rice.jpg'
  ],

  pulao: [
    '/images/menu/vegetable-pulao.jpg'
  ],

  meals: [
    '/images/menu/south-indian-meal.jpg',
    '/images/menu/nagarjuna-andhra-meals.jpg',
    '/images/menu/special-thali.jpg'
  ],

  'hot chocolate': [
    '/images/menu/hot-chocolate.jpg'
  ],

  salad: [
    '/images/menu/tea-leaf-salad.jpg'
  ],

  soup: [
    '/images/menu/samosa-soup.jpg'
  ]
};

// Aliases for backwards compatibility with existing components
export const FOOD_ITEM_IMAGE_POOLS = LOCAL_FOOD_POOLS;

/**
 * Normalizes query string into known dish category key
 */
export const normalizeFoodKey = (query) => {
  if (!query) return null;
  const q = String(query).toLowerCase().trim();

  // 1. Specific single-dish matches first
  if (q.includes('pizza')) return 'pizza';
  if (q.includes('biryani')) return 'biryani';
  if (q.includes('burger')) return 'burger';
  if (q.includes('lasagna')) return 'lasagna';
  if (q.includes('pasta') || q.includes('spaghetti') || q.includes('penne') || q.includes('fettuccine') || q.includes('aglio')) return 'pasta';
  if (q.includes('khow suey') || q.includes('khowsuey')) return 'khow suey';
  if (q.includes('samosa')) return 'samosa';
  if (q.includes('nachos')) return 'nachos';
  if (q.includes('tiramisu')) return 'tiramisu';
  if (q.includes('cheesecake')) return 'cheesecake';
  if (q.includes('brownie')) return 'brownie';
  if (q.includes('ice cream') || q.includes('icecream')) return 'ice cream';
  if (q.includes('gulab jamun') || q.includes('jamun')) return 'gulab jamun';
  if (q.includes('rasmalai')) return 'rasmalai';
  if (q.includes('mysore pak')) return 'mysore pak';
  if (q.includes('kaju roll')) return 'kaju roll';
  if (q.includes('chandrakala')) return 'chandrakala';
  if (q.includes('chicken 65')) return 'chicken 65';
  if (q.includes('wings')) return 'wings';
  if (q.includes('chilli chicken')) return 'chilli chicken';
  if (q.includes('fried rice')) return 'fried rice';
  if (q.includes('ghee rice')) return 'ghee rice';
  if (q.includes('pulao')) return 'pulao';
  if (q.includes('thali') || q.includes('meal')) return 'meals';
  if (q.includes('hot chocolate')) return 'hot chocolate';
  if (q.includes('salad')) return 'salad';
  if (q.includes('soup')) return 'soup';
  if (q.includes('idli')) return 'idli';
  if (q.includes('vada') || q.includes('vadai') || q.includes('vade')) return 'vada';
  if (q.includes('dosa') || q.includes('dose') || q.includes('bath')) return 'dosa';

  // 2. Broad Categories
  if (q.includes('kebab') || q.includes('tandoori') || q.includes('starter') || q.includes('roast') || q.includes('vepudu') || q.includes('faham')) return 'kebabs';
  if (q.includes('dessert') || q.includes('cake') || q.includes('sweet') || q.includes('pastry')) return 'desserts';
  if (q.includes('south indian') || q.includes('andhra') || q.includes('udupi')) return 'south indian';
  if (q.includes('north indian') || q.includes('paneer') || q.includes('butter chicken')) return 'north indian';
  if (q.includes('chinese') || q.includes('manchurian')) return 'chinese';
  if (q.includes('asian') || q.includes('burmese')) return 'asian';
  if (q.includes('beverage') || q.includes('drink')) return 'beverages';
  if (q.includes('snack') || q.includes('wrap') || q.includes('sandwich')) return 'snacks';
  if (q.includes('rice')) return 'rice';

  return null;
};

/**
 * Detects restaurant's signature dish category from name or cuisines
 */
export const getRestaurantSignatureCategory = (restaurant) => {
  if (!restaurant) return 'south indian';

  const name = (restaurant.name || '').toLowerCase();
  const cuisines = (restaurant.cuisineTypes || []).map((c) => c.toLowerCase());

  if (name.includes('pizza') || cuisines.some((c) => c.includes('pizza'))) return 'pizza';
  if (name.includes('biryani') || cuisines.some((c) => c.includes('biryani'))) return 'biryani';
  if (name.includes('burger') || cuisines.some((c) => c.includes('burger'))) return 'burger';
  if (name.includes('pasta') || cuisines.some((c) => c.includes('pasta') || c.includes('italian'))) return 'pasta';
  if (name.includes('dosa') || name.includes('cafe') || name.includes('bhavan') || name.includes('sagar')) return 'dosa';
  if (name.includes('sweet') || cuisines.some((c) => c.includes('dessert') || c.includes('sweet') || c.includes('bakery'))) return 'desserts';
  if (cuisines.some((c) => c.includes('chinese') || c.includes('asian'))) return 'chinese';
  if (cuisines.some((c) => c.includes('kebab') || c.includes('mughlai'))) return 'kebabs';
  if (cuisines.some((c) => c.includes('south indian'))) return 'south indian';
  if (cuisines.some((c) => c.includes('north indian'))) return 'north indian';

  return 'south indian';
};

/**
 * PRIMARY IMAGE RESOLVER:
 * Returns ONLY local images matching the user's clicked food item or search query.
 */
export const getRestaurantFoodImage = (restaurant, foodOrCuisineQuery, index = 0) => {
  // 1. If backend matched a specific menu food item from search:
  if (restaurant?.matchedItemImage && !restaurant.matchedItemImage.startsWith('http')) {
    return restaurant.matchedItemImage;
  }

  // 2. If a specific food or dish query is clicked/searched (e.g. food=Pizzas or food=Biryani):
  if (foodOrCuisineQuery && foodOrCuisineQuery !== 'All') {
    const q = foodOrCuisineQuery.toLowerCase().trim();

    // First: Match in local food pools (Guarantees every card matches the search!)
    const key = normalizeFoodKey(foodOrCuisineQuery);
    if (key && LOCAL_FOOD_POOLS[key] && LOCAL_FOOD_POOLS[key].length > 0) {
      const pool = LOCAL_FOOD_POOLS[key];
      return pool[index % pool.length];
    }

    // Second: Check restaurant's own menu items
    if (restaurant?.menuItems && restaurant.menuItems.length > 0) {
      const match = restaurant.menuItems.find((m) =>
        m.name?.toLowerCase().includes(q) || m.category?.toLowerCase().includes(q)
      );
      if (match?.imageUrl) {
        return match.imageUrl;
      }
    }
  }

  // 3. Normal / Non-filtered View: Use restaurant's own banner or logo from MongoDB:
  if (restaurant?.bannerImageUrl && !restaurant.bannerImageUrl.startsWith('http')) {
    return restaurant.bannerImageUrl;
  }
  if (restaurant?.logoUrl && !restaurant.logoUrl.startsWith('http')) {
    return restaurant.logoUrl;
  }
  if (Array.isArray(restaurant?.images) && restaurant.images.length > 0 && !restaurant.images[0].startsWith('http')) {
    return restaurant.images[0];
  }

  // 4. Match restaurant name directly to local restaurant photo:
  const name = (restaurant?.name || '').toLowerCase();
  for (const [key, path] of Object.entries(RESTAURANT_LOCAL_IMAGES)) {
    if (name.includes(key)) {
      return path;
    }
  }

  // 5. Fallback to signature dish from local menu pools:
  const sigKey = getRestaurantSignatureCategory(restaurant);
  const pool = LOCAL_FOOD_POOLS[sigKey] || LOCAL_FOOD_POOLS.biryani;
  return pool[index % pool.length];
};

export const getRestaurantAmbianceImage = (restaurant, foodQuery, index = 0) => {
  return getRestaurantFoodImage(restaurant, foodQuery, index);
};
