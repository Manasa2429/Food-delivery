export const FOODWALA_MENU_CATEGORIES = ["Biryani", "Kebabs", "Tandoori", "Burgers", "Pizza", "South Indian", "Desserts", "Beverages"];

export const FOODWALA_MENU_DATA = {
  "Biryani": [
    {
      "id": "biryani-meghana-chicken",
      "restaurantId": "meghana-foods",
      "restaurantName": "Meghana Foods",
      "name": "Meghana Special Chicken Biryani",
      "description": "Dum cooked aromatic long-grain Basmati rice served with richly spiced Andhra chicken fry and cooling raita.",
      "price": 360,
      "isVeg": false,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Raita & Salan",
          "additionalPrice": 30
        },
        {
          "name": "Boneless Pieces",
          "additionalPrice": 50
        }
      ]
    },
    {
      "id": "biryani-meghana-paneer",
      "restaurantId": "meghana-foods",
      "restaurantName": "Meghana Foods",
      "name": "Meghana Paneer Biryani",
      "description": "Fresh Malai paneer cubes tossed in zesty Andhra red chili masala layered with royal saffron Basmati rice.",
      "price": 310,
      "isVeg": true,
      "rating": 4.6,
      "imageUrl": "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Paneer Cubes",
          "additionalPrice": 60
        }
      ]
    },
    {
      "id": "biryani-meghana-mutton",
      "restaurantId": "meghana-foods",
      "restaurantName": "Meghana Foods",
      "name": "Boneless Mutton Biryani",
      "description": "Slow-braised tender baby lamb pieces in spicy coastal gravy layered with fragrant kachhi dum rice.",
      "price": 420,
      "isVeg": false,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Double Mutton Portion",
          "additionalPrice": 120
        }
      ]
    },
    {
      "id": "biryani-manis-dum",
      "restaurantId": "mani's-dum-biryani",
      "restaurantName": "Mani's Dum Biryani",
      "name": "Mani's Classic Chicken Dum Biryani",
      "description": "Authentic Ambur style seeraga samba rice cooked with country chicken and traditional whole pot spices.",
      "price": 290,
      "isVeg": false,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Add Boiled Egg",
          "additionalPrice": 20
        }
      ]
    },
    {
      "id": "biryani-empire-mutton",
      "restaurantId": "empire-restaurant",
      "restaurantName": "Empire Restaurant",
      "name": "Empire Special Mutton Biryani",
      "description": "Iconic Bangalore midnight biryani with succulent mutton chunks, spiced ghee rice, and boiled egg.",
      "price": 390,
      "isVeg": false,
      "rating": 4.6,
      "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "Kebabs": [
    {
      "id": "kebab-empire-chicken",
      "restaurantId": "empire-restaurant",
      "restaurantName": "Empire Restaurant",
      "name": "Empire Special Chicken Kebab",
      "description": "Crispy deep-fried spicy marinated chicken chunks garnished with fried curry leaves and lemon wedges.",
      "price": 260,
      "isVeg": false,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Spicy Chutney",
          "additionalPrice": 20
        }
      ]
    },
    {
      "id": "kebab-nagarjuna-sholay",
      "restaurantId": "nagarjuna",
      "restaurantName": "Nagarjuna",
      "name": "Nagarjuna Chicken Sholay Kebab",
      "description": "Fiery boneless chicken pieces wrapped in beaten egg batter and tossed with green chilies and curry leaf tempering.",
      "price": 340,
      "isVeg": false,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "kebab-windmills-dahi",
      "restaurantId": "windmills-craftworks",
      "restaurantName": "Windmills Craftworks",
      "name": "Dahi Ke Kebab (Awadhi Style)",
      "description": "Velvety hung curd patties infused with green cardamom, roasted cumin, and fresh mint, shallow-fried to perfection.",
      "price": 320,
      "isVeg": true,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "kebab-smokehouse-skewers",
      "restaurantId": "smoke-house-deli",
      "restaurantName": "Smoke House Deli",
      "name": "Peri Peri Chicken Skewers",
      "description": "Char-grilled chicken skewers basted with house-fermented birds eye chili glaze served with citrus aioli.",
      "price": 340,
      "isVeg": false,
      "rating": 4.6,
      "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "Tandoori": [
    {
      "id": "tandoori-butter-chicken-combo",
      "restaurantId": "empire-restaurant",
      "restaurantName": "Empire Restaurant",
      "name": "Tandoori Murgh & Butter Chicken Combo",
      "description": "Clay-oven charcoal roasted chicken served with rich tomato cashew makhani gravy and soft butter naan.",
      "price": 350,
      "isVeg": false,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Butter Naan",
          "additionalPrice": 40
        }
      ]
    },
    {
      "id": "tandoori-paneer-tikka",
      "restaurantId": "barbeque-nation",
      "restaurantName": "Barbeque Nation",
      "name": "Charcoal Paneer Tikka",
      "description": "Smoked cottage cheese cubes marinated in mustard oil, ajwain, and Kashmiri degi mirch with bell peppers.",
      "price": 280,
      "isVeg": true,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Mint Chutney Bowl",
          "additionalPrice": 25
        }
      ]
    },
    {
      "id": "tandoori-amritsari-kulche",
      "restaurantId": "anand-sweets-and-savouries",
      "restaurantName": "Anand Sweets and Savouries",
      "name": "Amritsari Chole & Tandoori Kulcha",
      "description": "Crispy layered tandoori kulcha stuffed with spiced potatoes, served with slow-cooked pindi chole and tamarind onions.",
      "price": 180,
      "isVeg": true,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Tandoori Kulcha",
          "additionalPrice": 45
        }
      ]
    },
    {
      "id": "tandoori-cajun-potatoes",
      "restaurantId": "barbeque-nation",
      "restaurantName": "Barbeque Nation",
      "name": "Cajun Spiced Tandoor Baby Potatoes",
      "description": "Crispy baked baby potatoes tossed in smoky Cajun spices and drizzled with smooth garlic mayo.",
      "price": 220,
      "isVeg": true,
      "rating": 4.5,
      "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "Burgers": [
    {
      "id": "burger-truffles-american",
      "restaurantId": "truffles",
      "restaurantName": "Truffles",
      "name": "All American Cheese Burger",
      "description": "Juicy handcrafted patty with double melted American cheddar, gherkins, caramelized onions, and mustard relish.",
      "price": 280,
      "isVeg": false,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Add Bacon Strip",
          "additionalPrice": 60
        },
        {
          "name": "Extra Cheddar Slice",
          "additionalPrice": 35
        }
      ]
    },
    {
      "id": "burger-truffles-sloppy",
      "restaurantId": "truffles",
      "restaurantName": "Truffles",
      "name": "Sloppy Joe Lamb Burger",
      "description": "Minced lamb simmered in tangy tomato Worcestershire sauce overflowing inside a toasted brioche sesame bun.",
      "price": 320,
      "isVeg": false,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Add Truffle Fries",
          "additionalPrice": 90
        }
      ]
    },
    {
      "id": "burger-truffles-veggie",
      "restaurantId": "truffles",
      "restaurantName": "Truffles",
      "name": "Crispy Veggie Crunch Burger",
      "description": "Golden corn, pea, and potato patty with melted gouda, crunchy lettuce, and smoked paprika mayonnaise.",
      "price": 220,
      "isVeg": true,
      "rating": 4.6,
      "imageUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "burger-leons-signature",
      "restaurantId": "leon's-burgers-&-wings",
      "restaurantName": "Leon's Burgers & Wings",
      "name": "Leon's Fiery Chicken Burger",
      "description": "Crispy golden fried chicken breast dipped in Louisiana hot sauce with house pickles and cool coleslaw.",
      "price": 260,
      "isVeg": false,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Peri Peri Fries Add-on",
          "additionalPrice": 80
        }
      ]
    }
  ],
  "Pizza": [
    {
      "id": "pizza-brik-margherita",
      "restaurantId": "brik-oven",
      "restaurantName": "Brik Oven",
      "name": "Margherita Originale",
      "description": "48-hour fermented sourdough crust topped with San Marzano tomatoes, fresh buffalo mozzarella, and fresh sweet basil.",
      "price": 380,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Buffalo Mozzarella",
          "additionalPrice": 80
        },
        {
          "name": "Garlic Infused EVOO",
          "additionalPrice": 30
        }
      ]
    },
    {
      "id": "pizza-brik-quattro",
      "restaurantId": "brik-oven",
      "restaurantName": "Brik Oven",
      "name": "Quattro Formaggi (Four Cheese)",
      "description": "Mozzarella fior di latte, Gorgonzola dolce, aged Parmesan, and provolone topped with organic wild honey drizzle.",
      "price": 490,
      "isVeg": true,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1573821663912-569905455b1c?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "pizza-brik-the-bird",
      "restaurantId": "brik-oven",
      "restaurantName": "Brik Oven",
      "name": "The Bird (Smoked Chicken Pizza)",
      "description": "Oak-smoked pulled chicken, confit garlic, caramelized red onions, scamorza cheese, and fresh micro basil.",
      "price": 540,
      "isVeg": false,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "pizza-toscano-pepperoni",
      "restaurantId": "toscano",
      "restaurantName": "Toscano",
      "name": "Toscano Classic Pepperoni",
      "description": "Handcrafted thin crust with rich marinara sauce, aged mozzarella, and spicy cured pork pepperoni slices.",
      "price": 520,
      "isVeg": false,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "South Indian": [
    {
      "id": "south-vb-ghee-masala-dosa",
      "restaurantId": "vidyarthi-bhavan",
      "restaurantName": "Vidyarthi Bhavan",
      "name": "VB Special Ghee Masala Dosa",
      "description": "1943 heritage thick, fluffy, ultra-crispy golden dosa ladled with pure aromatic desi ghee and spiced potato bhaji.",
      "price": 95,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Desi Ghee Drizzle",
          "additionalPrice": 25
        },
        {
          "name": "Double Coconut Chutney",
          "additionalPrice": 15
        }
      ]
    },
    {
      "id": "south-ctr-benne-dosa",
      "restaurantId": "central-tiffin-room-(ctr)",
      "restaurantName": "Central Tiffin Room (CTR)",
      "name": "CTR Butter Benne Masala Dosa",
      "description": "Famous Malleshwaram crispy butter-fried golden dosa with fragrant red chutney spread and soft spiced potato mash.",
      "price": 110,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "south-brahmins-idli-vada",
      "restaurantId": "brahmin's-coffee-bar",
      "restaurantName": "Brahmin's Coffee Bar",
      "name": "Brahmin's Ghee Idli & Medu Vada Combo",
      "description": "Pillowy soft steamed rice cakes and crackling crispy lentil doughnut swimming in thick fiery coconut mint chutney.",
      "price": 85,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "south-mtr-rava-idli",
      "restaurantId": "mavalli-tiffin-room-(mtr)",
      "restaurantName": "Mavalli Tiffin Room (MTR)",
      "name": "MTR Original 1940s Rava Idli",
      "description": "Invented during WWII: Steamed semolina cake tempered with mustard, cashews, coriander, served with pure melted ghee and potato saagu.",
      "price": 90,
      "isVeg": true,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "Desserts": [
    {
      "id": "dessert-truffles-dutch",
      "restaurantId": "truffles",
      "restaurantName": "Truffles",
      "name": "Dutch Truffle Molten Cake Slice",
      "description": "Rich Belgian dark chocolate sponge drenched in warm molten ganache and finished with cocoa dusting.",
      "price": 180,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Vanilla Bean Ice Cream Scoop",
          "additionalPrice": 50
        }
      ]
    },
    {
      "id": "dessert-cornerhouse-dbc",
      "restaurantId": "corner-house-ice-cream",
      "restaurantName": "Corner House Ice Cream",
      "name": "Death By Chocolate (D.B.C)",
      "description": "Bangalore legend: Soft chocolate cake cubes layered with vanilla ice cream, roasted peanuts, hot fudge chocolate, and honey cream.",
      "price": 260,
      "isVeg": true,
      "rating": 5.0,
      "imageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Extra Hot Fudge Chocolate",
          "additionalPrice": 40
        }
      ]
    },
    {
      "id": "dessert-brik-nutella-calzone",
      "restaurantId": "brik-oven",
      "restaurantName": "Brik Oven",
      "name": "Nutella & Sea Salt Wood-Fired Calzone",
      "description": "Folded sourdough pocket baked with gooey Nutella, dark chocolate chunks, sea salt flakes, and mascarpone.",
      "price": 290,
      "isVeg": true,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "dessert-mtr-chandrahara",
      "restaurantId": "mavalli-tiffin-room-(mtr)",
      "restaurantName": "Mavalli Tiffin Room (MTR)",
      "name": "MTR Historic Chandrahara Sweet",
      "description": "Deep-fried golden flour pastry soaked in luscious saffron-infused thickened evaporated milk (basundi).",
      "price": 110,
      "isVeg": true,
      "rating": 4.7,
      "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ],
  "Beverages": [
    {
      "id": "bev-foodwala-mango",
      "restaurantId": "foodwala-signature",
      "restaurantName": "FoodWala Signature Kitchen",
      "name": "Pure Alphonso Mango Nectar",
      "description": "Chilled sun-ripened Ratnagiri Alphonso mango pulp poured velvety smooth with natural sweetness and mint.",
      "price": 140,
      "isVeg": true,
      "rating": 4.9,
      "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80",
      "customizations": [
        {
          "name": "Chia Seed Infusion",
          "additionalPrice": 25
        }
      ]
    },
    {
      "id": "bev-brahmins-filter-coffee",
      "restaurantId": "brahmin's-coffee-bar",
      "restaurantName": "Brahmin's Coffee Bar",
      "name": "Authentic South Indian Filter Coffee",
      "description": "Frothy, freshly brewed Chikmagalur peaberry chicory decoction mixed with rich boiled farm milk in brass davara.",
      "price": 35,
      "isVeg": true,
      "rating": 5.0,
      "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "bev-truffles-ferrero",
      "restaurantId": "truffles",
      "restaurantName": "Truffles",
      "name": "Ferrero Rocher Decadent Thick Shake",
      "description": "Crushed Italian hazelnut chocolates blended with whole milk ice cream, cocoa syrup, and whipped cream topping.",
      "price": 210,
      "isVeg": true,
      "rating": 4.8,
      "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    },
    {
      "id": "bev-barbeque-lime-soda",
      "restaurantId": "barbeque-nation",
      "restaurantName": "Barbeque Nation",
      "name": "Chilled Fresh Lime Soda (Sweet & Salt)",
      "description": "Freshly squeezed key limes mixed with sparkling club soda, black salt, and roasted cumin.",
      "price": 60,
      "isVeg": true,
      "rating": 4.6,
      "imageUrl": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
      "customizations": []
    }
  ]
};
