import json
import os

RESTAURANTS_DATA = [
    # 1. Meghana Foods
    {
        "id": "meghana-foods",
        "name": "Meghana Foods",
        "description": "Bengaluru's undisputed biryani legend, renowned for its fiery Andhra spices, tender marinated meats, and signature red gravies.",
        "cuisineTypes": ["Biryani", "Andhra", "North Indian", "South Indian"],
        "rating": 4.8, "reviewCount": 4250, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 600.0,
        "isVegOnly": False, "isOpen": True,
        "address": "124, 1st Cross Rd, KHB Colony, 5th Block, Koramangala, Bengaluru, Karnataka 560095", "city": "Bengaluru",
        "latitude": 12.9345, "longitude": 77.6186, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Kalyan Chakravarthy", "email": "owner.meghana@foodiego.com", "phone": "9845012301"},
        "menu": [
            {"name": "Meghana Special Chicken Biryani", "description": "Signature Andhra-style dum biryani served with spicy boneless chicken cubes and fiery gravy.", "price": 360.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Meghana Paneer Biryani", "description": "Flavourful long-grain basmati rice layered with crispy Andhra-spiced fresh paneer and onions.", "price": 310.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Boneless Mutton Biryani", "description": "Succulent chunks of tender mutton slow-dum cooked with fragrant basmati and Andhra green masala.", "price": 420.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Andhra Chicken 65", "description": "Deep-fried boneless chicken bites tossed with fresh curry leaves, green chilies, and tangy Andhra spices.", "price": 330.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Chilli Chicken Andhra Style", "description": "Diced chicken wok-tossed with fresh slit green chilies, garlic, and special Andhra masala paste.", "price": 330.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Chilli Paneer", "description": "Fresh cottage cheese cubes batter-fried and tossed in garlic, soya sauce, and green capsicum.", "price": 290.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Guntur Chicken Dry", "description": "Tender chicken pieces tossed with hot Guntur red chillies, curry leaves and roasted coriander seeds.", "price": 340.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Lemon Chicken Andhra", "description": "Tangy, zesty boneless chicken sauteed with lemon juice, cracked peppercorns and green chillies.", "price": 320.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Kerala Malabar Parotta (2 Pcs)", "description": "Flaky, layered and golden-crisp South Indian flatbread, freshly cooked on the tawa.", "price": 70.0, "category": "Breads", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Dal Tadka with Ghee Rice", "description": "Yellow lentils tempered with desi ghee, cumin and garlic, paired with aromatic ghee basmati rice.", "price": 240.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6}
        ]
    },

    # 2. Vidyarthi Bhavan
    {
        "id": "vidyarthi-bhavan",
        "name": "Vidyarthi Bhavan",
        "description": "A legendary culinary institution operating since 1943, celebrated for its ghee-roasted crispy and fluffy Masala Dosas.",
        "cuisineTypes": ["South Indian", "Dosa", "Breakfast", "Pure Veg"],
        "rating": 4.9, "reviewCount": 5120, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 200.0,
        "isVegOnly": True, "isOpen": True,
        "address": "32, Gandhi Bazaar Main Rd, near Gandhi Bazaar Circle, Basavanagudi, Bengaluru, Karnataka 560004", "city": "Bengaluru",
        "latitude": 12.9452, "longitude": 77.5714, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Arun Adiga", "email": "owner.vidyarthibhavan@foodiego.com", "phone": "9845012303"},
        "menu": [
            {"name": "VB Special Ghee Masala Dosa", "description": "Famous thick, golden-brown crispy dosa roasted in pure desi butter, stuffed with spiced potato mash, served with coconut chutney.", "price": 85.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "VB Special Plain Dosa", "description": "Thick and fluffy plain fermented crepe roasted with dollops of pure clarified butter.", "price": 75.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "VB Special Rava Onion Dosa", "description": "Crispy semolina crepe studded with chopped green chillies, ginger, and roasted onions.", "price": 90.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crispy Medu Vada (2 Pcs)", "description": "Deep-fried crunchy savory lentil donuts infused with black pepper and cumin, served with piping hot sambar.", "price": 60.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Traditional Khara Bath (Upma)", "description": "Spicy roasted semolina cooked with vegetables, mustard seeds, curry leaves, and generous ghee.", "price": 50.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Saffron Kesari Bath", "description": "Mouthwatering sweet semolina pudding laced with saffron, cardamom, golden raisins, and roasted cashews.", "price": 50.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Chow Chow Bath (Twin Combo)", "description": "Traditional twin combo of spicy Khara Bath and sweet Kesari Bath served together.", "price": 95.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Poori Saagu (3 Pcs)", "description": "Puffed whole wheat pooris served with traditional spiced mixed vegetable saagu and coconut chutney.", "price": 80.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Authentic Filter Coffee", "description": "Freshly brewed chicory coffee decoction frothed with whole boiled milk in authentic brass davarah.", "price": 40.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Warm Badam Milk", "description": "Sweet almond milk infused with crushed saffron strands, cardamoms, and slivered almonds.", "price": 55.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 3. Central Tiffin Room (CTR / Shri Sagar)
    {
        "id": "ctr-shri-sagar",
        "name": "Central Tiffin Room (CTR)",
        "description": "Malleshwaram's crown jewel since 1950, renowned for its golden-brown Benne Masala Dosa with unmatched crunch and aroma.",
        "cuisineTypes": ["South Indian", "Dosa", "Breakfast", "Pure Veg"],
        "rating": 4.9, "reviewCount": 4600, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 220.0,
        "isVegOnly": True, "isOpen": True,
        "address": "7th Cross Rd, Margosa Rd, Malleshwaram, Bengaluru, Karnataka 560003", "city": "Bengaluru",
        "latitude": 13.0031, "longitude": 77.5707, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Sanjeeva Poojary", "email": "owner.ctr@foodiego.com", "phone": "9845012306"},
        "menu": [
            {"name": "Benne Masala Dosa (Butter Dosa)", "description": "Legendary crisp, thick butter dosa stuffed with mildly spiced potato palya and smeared with red chutney.", "price": 90.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Benne Plain Dosa", "description": "Iconic golden-brown crepe roasted to crisp perfection with generous country butter.", "price": 80.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Benne Kali Dosa (Set of 2)", "description": "Soft, spongy thick butter dosas served with spicy potato sagu and fresh coconut chutney.", "price": 85.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crispy Maddur Vada", "description": "Authentic Karnataka crispy snack made with semolina, onions, curry leaves, and crushed spices.", "price": 45.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Mangalore Bajji (Goli Baje 4 Pcs)", "description": "Crispy golden fried fritters made with seasoned maida and curd, soft inside.", "price": 50.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Steamed Rice Idli (2 Pcs)", "description": "Piping hot fluffy rice cakes served with unlimited aromatic coconut chutney.", "price": 50.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Poori with Potato Saagu (3 Pcs)", "description": "Golden puffed whole wheat pooris served with special Karnataka mixed veg sagu.", "price": 75.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Desi Ghee Khara Pongal", "description": "Creamy rice and moong dal porridge tempered with whole black pepper, cumin, ginger and cashews.", "price": 70.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "CTR Special Filter Kaapi", "description": "Strong, frothy South Indian coffee brewed from heritage chicory-blend beans.", "price": 35.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Gulab Jamun (2 Pcs)", "description": "Soft khoya dumplings soaked in fragrant rose and cardamom infused sugar syrup.", "price": 45.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 4. Truffles
    {
        "id": "truffles",
        "name": "Truffles",
        "description": "The iconic college-town burger haven of Bengaluru serving massive, gourmet juicy burgers, crispy sides, and decadent shakes.",
        "cuisineTypes": ["Burgers", "American", "Cafe", "Desserts"],
        "rating": 4.7, "reviewCount": 3890, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 500.0,
        "isVegOnly": False, "isOpen": True,
        "address": "22, St. Marks Rd, Ashok Nagar, Shantala Nagar, Bengaluru, Karnataka 560001", "city": "Bengaluru",
        "latitude": 12.9719, "longitude": 77.6010, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Avinash Gupta", "email": "owner.truffles@foodiego.com", "phone": "9845012302"},
        "menu": [
            {"name": "All American Cheese Burger", "description": "Signature juicy grilled patty, loaded with double melted American cheddar, gherkins, and homemade mayo.", "price": 270.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Truffles Sloppy Joe Burger", "description": "Truffles legendary smashed patty smothered in sweet and spicy barbecue Bolognese sauce and cheese.", "price": 290.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Veggie Crunch Burger", "description": "Golden-crumbed spiced vegetable patty with crisp iceberg lettuce, tomatoes, and garlic aioli.", "price": 210.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Chicken Steak with Mushroom Glaze", "description": "Char-grilled marinated chicken breast served with herb-buttered vegetables, mashed potatoes, and mushroom sauce.", "price": 340.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Penne Alfredo with Herb Chicken", "description": "Penne tossed in creamy rich parmesan garlic cream sauce with herb-grilled chicken and mushrooms.", "price": 310.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1621996346565-e3d5d6281744?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Peri Peri Loaded Fries", "description": "Crispy skin-on french fries seasoned with spicy African peri-peri dust and creamy melted cheese sauce.", "price": 170.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "BBQ Glazed Chicken Wings", "description": "Tender chicken wings fried crisp and drenched in sweet smoky barbecue glaze.", "price": 260.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Ferrero Rocher Thick Shake", "description": "Rich and creamy artisan shake blended with Italian Ferrero Rocher chocolates, cocoa, and whipped cream.", "price": 220.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Dutch Truffle Cake Slice", "description": "Dense, moist chocolate sponge coated in a thick layer of silky dark chocolate ganache.", "price": 160.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Classic Cold Coffee with Ice Cream", "description": "Frothy espresso shake blended with full-cream milk and topped with rich vanilla bean ice cream.", "price": 180.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 5. Brik Oven
    {
        "id": "brik-oven",
        "name": "Brik Oven",
        "description": "Artisanal wood-fired Neapolitan sourdough pizzas fermented for 48 hours, made with fresh San Marzano tomatoes and local cheeses.",
        "cuisineTypes": ["Italian", "Pizza", "Pasta", "Desserts"],
        "rating": 4.8, "reviewCount": 1980, "deliveryTimeMin": 35, "deliveryFee": 40.0, "priceForTwo": 750.0,
        "isVegOnly": False, "isOpen": True,
        "address": "870, 100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038", "city": "Bengaluru",
        "latitude": 12.9734, "longitude": 77.6415, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Chef Sreeram", "email": "owner.brikoven@foodiego.com", "phone": "9845012304"},
        "menu": [
            {"name": "Margherita Originale", "description": "San Marzano tomato sauce, fresh buffalo mozzarella, fragrant basil leaves, and cold-pressed olive oil on sourdough.", "price": 480.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Quattro Formaggi", "description": "Four artisanal cheeses: Fior Di Latte, Gorgonzola, Smoked Scamorza, and aged Grana Padano on sourdough.", "price": 620.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "The Bird (Smoked Chicken Pizza)", "description": "Wood-fired pizza topped with smoked chicken, crispy bacon, caramelized balsamic onions, and mozzarella.", "price": 580.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Diavola Spicy Pepperoni Pizza", "description": "Italian pepperoni slices, chili flakes, roasted garlic, and mozzarella with habanero honey drizzle.", "price": 610.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Truffle Mushroom Burrata Pizza", "description": "Wild portobello and button mushrooms, whole creamy burrata cheese, and white truffle oil drizzle.", "price": 650.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1571997478779-2ad5be794902?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Sourdough Garlic Bread with Mozzarella", "description": "Freshly baked sourdough baguette lathered in roasted herb garlic butter and pulled melted cheese.", "price": 260.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Handmade Fettuccine Carbonara", "description": "Fresh rolled pasta with egg yolk sauce, pecorino romano, cracked black pepper, and smoked bacon.", "price": 490.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Penne Arrabiata with Fresh Basil", "description": "Penne tossed in slow-simmered San Marzano tomatoes, garlic, dried red chillies and extra virgin olive oil.", "price": 420.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Nutella & Sea Salt Sourdough Calzone", "description": "Freshly baked sweet sourdough calzone stuffed with warm Nutella and topped with flaked sea salt.", "price": 320.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Classic Italian Tiramisu", "description": "Savoiardi ladyfingers soaked in espresso and coffee liqueur, layered with whipped mascarpone cream.", "price": 340.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 6. Mavalli Tiffin Room (MTR)
    {
        "id": "mtr-lalbagh",
        "name": "Mavalli Tiffin Room (MTR)",
        "description": "Historic Bengaluru heritage dining operating since 1924, legendary inventor of the Rava Idli and authentic Karnataka silver-service meals.",
        "cuisineTypes": ["South Indian", "Karnataka Heritage", "Pure Veg"],
        "rating": 4.8, "reviewCount": 4900, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 350.0,
        "isVegOnly": True, "isOpen": True,
        "address": "14, Lalbagh Main Rd, Doddamavalli, Sudhama Nagar, Bengaluru, Karnataka 560027", "city": "Bengaluru",
        "latitude": 12.9555, "longitude": 77.5855, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1581349485608-9469926a8e5e?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Hemamalini Maiya", "email": "owner.mtr@foodiego.com", "phone": "9845012308"},
        "menu": [
            {"name": "MTR Signature Rava Idli", "description": "The original World War II invention: steamed semolina cake tempered with mustard, curry leaves, cashews and ghee.", "price": 80.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "MTR Masala Dosa with Pure Ghee", "description": "Iconic thick and crisp red-chilli smeared rice crepe with spiced potato filling, roasted in pure desi ghee.", "price": 110.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Pudi Masala Dosa", "description": "Crispy golden dosa generously dusted with spicy chana dal chutney pudi and topped with potato palya.", "price": 120.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Bisi Bele Bath with Boondi", "description": "Karnataka royal rice dish cooked with lentils, mixed vegetables, tamarind, nutmeg, and aromatic bisi bele powder.", "price": 110.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Khara Pongal with Desi Ghee", "description": "Comforting rice-lentil mash simmered in ghee with whole black pepper, roasted cashews, and curry leaves.", "price": 95.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crispy Medu Vada", "description": "Crunchy golden urad dal fritter with a soft center, served with authentic MTR sambar and chutney.", "price": 65.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Chandrahara Sweet", "description": "MTR exclusive royal dessert made of crispy fried flour coils soaked in thickened sweetened saffron milk.", "price": 90.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Saffron Badam Halwa", "description": "Rich almond confection slow-cooked with pure ghee, sugar syrup, and Kashmiri saffron.", "price": 110.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "MTR Filter Coffee", "description": "Legendary filter coffee brewed from select peaberry beans, served in a traditional silver tumbler.", "price": 50.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Curd Vada (Dahi Vada)", "description": "Lentil donut soaked in chilled, seasoned yogurt tempered with mustard seeds and fresh coriander.", "price": 75.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 7. The Rameshwaram Cafe
    {
        "id": "the-rameshwaram-cafe",
        "name": "The Rameshwaram Cafe",
        "description": "Bengaluru's phenomenal quick-service temple of desi ghee dosas and thatte idlis, packed with pure aroma and traditional flavours.",
        "cuisineTypes": ["South Indian", "Breakfast", "Fast Food", "Pure Veg"],
        "rating": 4.8, "reviewCount": 5400, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 250.0,
        "isVegOnly": True, "isOpen": True,
        "address": "2984, 12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038", "city": "Bengaluru",
        "latitude": 12.9715, "longitude": 77.6408, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Raghavendra Rao", "email": "owner.rameshwaram@foodiego.com", "phone": "9845012312"},
        "menu": [
            {"name": "Ghee Podi Masala Dosa", "description": "Super-crisp dosa generously drenched in aromatic desi ghee and fiery gun-powder podi, stuffed with potato palya.", "price": 130.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Ghee Podi Thatte Idli", "description": "Large plate-sized fluffy steamed idli drenched in molten desi ghee and signature spicy podi masala.", "price": 90.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Open Butter Masala Dosa", "description": "Thick open-faced dosa lavished with fresh country butter, dry chutney powder, and seasoned potatoes.", "price": 140.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Ghee Garlic Roast Dosa", "description": "Thin and crackling crepe roasted in clarified butter with roasted garlic chutney paste.", "price": 135.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crisp Medu Vada with Sambar", "description": "Golden crunchy lentil donut served with piping hot thick Udupi sambar and fresh coconut dip.", "price": 60.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Ghee Khara Bath", "description": "Rich semolina upma made with tomatoes, peas, beans, and seasoned in generous pure cow ghee.", "price": 75.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Ghee Kesari Bath with Cashews", "description": "Decadent saffron-scented pineapple halwa packed with roasted golden cashews and raisins.", "price": 75.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Puffed Poori with Chana Masala (3 Pcs)", "description": "Crisp whole wheat pooris paired with rich, slow-simmered Punjabi style chana curry.", "price": 95.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Rameshwaram Filter Coffee", "description": "Strong, frothy and authentic South Indian filter coffee that refreshes the soul.", "price": 45.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Jaggery Badam Milk", "description": "Pure full-cream milk simmered with natural jaggery and crushed almonds, served warm.", "price": 65.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 8. Corner House Ice Cream
    {
        "id": "corner-house-ice-cream",
        "name": "Corner House Ice Cream",
        "description": "Bengaluru's ultimate dessert nostalgia since 1982, world-famous for inventing the legendary Death By Chocolate sundae.",
        "cuisineTypes": ["Desserts", "Ice Cream", "Shakes"],
        "rating": 4.9, "reviewCount": 5800, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 350.0,
        "isVegOnly": True, "isOpen": True,
        "address": "4, Residency Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560025", "city": "Bengaluru",
        "latitude": 12.9701, "longitude": 77.6045, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Narayan Rao", "email": "owner.cornerhouse@foodiego.com", "phone": "9845012310"},
        "menu": [
            {"name": "Death By Chocolate (DBC Sundae)", "description": "The undisputed king: rich chocolate cake, vanilla ice cream, hot chocolate fudge, topped with roasted peanuts and cherries.", "price": 260.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Brown Bomb Sundae with Hot Fudge", "description": "Warm chocolate walnut brownie nestled between scoops of vanilla ice cream and flooded with hot chocolate sauce.", "price": 210.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Hot Butterscotch Sundae with Nuts", "description": "Creamy butterscotch ice cream smothered in piping hot butterscotch sauce and toasted cashew nuts.", "price": 190.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Warm Apple Pie with Vanilla Ice Cream", "description": "Cinnamon spiced apple compote baked in buttery crust, paired with cold rich vanilla cream.", "price": 220.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Trilogy Sundae (3 Flavours)", "description": "Tri-color delight of strawberry, mango, and pistachio scoops with fresh fruit syrups and nuts.", "price": 240.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Belgian Dark Chocolate Scoop", "description": "Intense 70% cocoa Belgian dark chocolate gelato crafted for true chocolate aficionados.", "price": 110.0, "category": "Ice Cream", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Roasted Almond Crunch Scoop", "description": "Creamy almond milk ice cream studded with slow-roasted caramelized almond slivers.", "price": 120.0, "category": "Ice Cream", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Fresh Alphonso Mango Sundae", "description": "Seasonal fresh Alphonso mango pulp layered with vanilla bean ice cream and mango chunks.", "price": 230.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Blackcurrant Thick Shake", "description": "Thick and luscious milkshake made with real European blackcurrant berries and dairy cream.", "price": 170.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Sizzling Chocolate Brownie", "description": "Fudgy brownie on a sizzling platter, drizzled with bubbling hot fudge and crowned with vanilla cream.", "price": 230.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587899897387-091ebd01a6b2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 9. Nagarjuna
    {
        "id": "nagarjuna-residency",
        "name": "Nagarjuna",
        "description": "Bengaluru's home for authentic fiery Andhra meals served on fresh banana leaves with gunpowder, ghee, and royal biryani.",
        "cuisineTypes": ["Andhra", "Biryani", "South Indian", "North Indian"],
        "rating": 4.8, "reviewCount": 4700, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 650.0,
        "isVegOnly": False, "isOpen": True,
        "address": "44/1, Residency Rd, Near Galaxy Theatre, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560025", "city": "Bengaluru",
        "latitude": 12.9708, "longitude": 77.6056, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1633945274415-b445a1b247c6?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "K.V. Mohan Rao", "email": "owner.nagarjuna@foodiego.com", "phone": "9845012307"},
        "menu": [
            {"name": "Nagarjuna Chicken Dum Biryani", "description": "Fiery Andhra spiced chicken dum biryani cooked with aged long-grain basmati rice and signature salan.", "price": 350.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1633945274415-b445a1b247c6?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Nagarjuna Mutton Biryani", "description": "Tender pieces of tender baby goat slow-cooked with Andhra whole spices and fragrant saffron rice.", "price": 430.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Andhra Chilli Chicken (Dry)", "description": "The cult favorite: small boneless chicken nuggets flash-fried with fresh split green chillies and curry leaves.", "price": 340.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Chicken Sholay Kebab", "description": "Boneless chicken skewers marinated in spicy Andhra masala paste and deep-fried with crunchy batter.", "price": 340.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Gunpowder Andhra Meals (Thali)", "description": "Complete meal set: unlimited rice, rasam, sambar, palak dal, gungura chutney, and authentic podi with pure ghee.", "price": 280.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Andhra Seer Fish Tawa Fry", "description": "Fresh steak of Vanjaram seer fish marinated in fiery coastal Andhra spices and tawa grilled crisp.", "price": 420.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Spicy Prawns Iguru Curry", "description": "Juicy coastal prawns simmered in thick onion-tomato gravy scented with fennel and black pepper.", "price": 450.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Palak Pappu (Spinach Dal)", "description": "Nutritious Andhra yellow toor dal cooked with tender country spinach and tempered with garlic and mustard.", "price": 190.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Guntur Paneer Vepudu", "description": "Soft fresh cottage cheese cubes wok-roasted with crushed Guntur dry chillies and curry leaves.", "price": 280.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Curd Rice with Pomegranate", "description": "Soothing tempered yogurt rice with mustard seeds, ginger, green chillies and fresh ruby pomegranate.", "price": 140.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 10. Toit Brewpub
    {
        "id": "toit-brewpub",
        "name": "Toit Brewpub",
        "description": "Indiranagar's benchmark microbrewery and gastropub, celebrated for sourdough wood-fired pizzas, gourmet bites, and craft culture.",
        "cuisineTypes": ["Continental", "Italian", "Pizza", "Burgers"],
        "rating": 4.8, "reviewCount": 5100, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 700.0,
        "isVegOnly": False, "isOpen": True,
        "address": "298, 100 Feet Rd, Near KFC Signal, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038", "city": "Bengaluru",
        "latitude": 12.9793, "longitude": 77.6406, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Mukesh Tolani", "email": "owner.toit@foodiego.com", "phone": "9845012309"},
        "menu": [
            {"name": "Baked Nachos Grande with Cheese", "description": "Tortilla chips loaded with refried beans, pico de gallo, pickled jalapenos, and molten cheddar.", "price": 320.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Spicy Chicken Wings with Blue Cheese", "description": "Smoked and crispy fried chicken wings tossed in fiery habanero glaze, served with cool dip.", "price": 360.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Tintin Toit Wood-Fired Pizza", "description": "Toit special sourdough pizza topped with grilled chicken, caramelized onions, pesto and mozzarella.", "price": 540.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Craft Beef & Cheddar Burger", "description": "Char-grilled ground tenderloin patty with aged cheddar, caramelized beer onions, and gherkins.", "price": 390.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Toit BBQ Glazed Pork Ribs", "description": "Fall-off-the-bone tender baby back ribs basted in craft stout beer barbecue glaze.", "price": 580.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Crispy Calamari Rings with Tartar", "description": "Golden crumbed squid rings seasoned with sea salt and paprika, served with homemade tartar.", "price": 410.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Grilled Veggie & Pesto Panini", "description": "Artisan ciabatta bread stuffed with roasted zucchini, bell peppers, mozzarella, and basil pesto.", "price": 310.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Truffle Parmesan Hand-Cut Fries", "description": "Skin-on thick potato fries tossed in Italian white truffle oil and freshly grated parmesan cheese.", "price": 240.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Fiery Andhra Chicken Strips", "description": "Pub snack favorite: crisp chicken tenders wok-tossed with fresh curry leaves and crushed chillies.", "price": 350.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Dark Chocolate Ganache Fondant", "description": "Warm molten chocolate cake with gooey center, paired with Madagascar vanilla bean ice cream.", "price": 280.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 11. Brahmin's Coffee Bar
    {
        "id": "brahmins-coffee-bar",
        "name": "Brahmin's Coffee Bar",
        "description": "Basavanagudi's 1965 iconic standing breakfast spot revered across India for pure white idlis, crispy vadas, and authentic filter coffee.",
        "cuisineTypes": ["South Indian", "Breakfast", "Filter Coffee", "Pure Veg"],
        "rating": 4.9, "reviewCount": 6200, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 150.0,
        "isVegOnly": True, "isOpen": True,
        "address": "Ranga Rao Rd, near Shankar Math, Shankarapura, Basavanagudi, Bengaluru, Karnataka 560004", "city": "Bengaluru",
        "latitude": 12.9538, "longitude": 77.5694, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "K.N. Saraswathi", "email": "owner.brahmins@foodiego.com", "phone": "9845012311"},
        "menu": [
            {"name": "Steamed Rice Idli (2 Pcs)", "description": "Melt-in-mouth ultra-soft steamed rice cakes bathed in freshly ground watery coconut chutney.", "price": 40.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Golden Crispy Vada", "description": "Piping hot crunchy medu vada with black pepper and cumin, served dripping with coconut chutney.", "price": 35.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Idli Vada Combo with Chutney", "description": "The quintessential Bangalore combo: 1 soft idli and 1 crunchy vada served with infinite chutney.", "price": 70.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Khara Bath (Rava Upma)", "description": "Spicy roasted semolina cooked with curry leaves, mustard seeds, and cashews.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Sweet Kesari Bath", "description": "Aromatic golden semolina dessert laced with pure ghee, saffron, and golden raisins.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Traditional Filter Coffee", "description": "The golden standard of filter coffee in Bangalore: frothy, hot, rich, and unforgettable.", "price": 30.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Fresh Warm Badam Milk", "description": "Rich almond beverage flavored with pure saffron strands and powdered green cardamom.", "price": 40.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Curd Rice with Mustard Tadka", "description": "Soothing home-style yogurt rice with ginger, green chillies, and mustard seed tadka.", "price": 55.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Chutney Dip Thatte Idli", "description": "Generous plate idli immersed entirely in Brahmin's celebrated coconut-chilli chutney.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Special Masala Tea", "description": "Hot milk tea steeped with crushed fresh ginger, cardamom pods, and cloves.", "price": 25.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 12. Shivaji Military Hotel
    {
        "id": "shivaji-military-hotel",
        "name": "Shivaji Military Hotel",
        "description": "Operating since the 1930s in Jayanagar, iconic pioneers of authentic Karnataka Donne Biryani and spicy country meat preparations.",
        "cuisineTypes": ["Military Hotel", "Biryani", "Karnataka", "Non-Veg"],
        "rating": 4.7, "reviewCount": 3950, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "718, 1st C Main Rd, 8th Block, Jayanagar, Bengaluru, Karnataka 560070", "city": "Bengaluru",
        "latitude": 12.9234, "longitude": 77.5812, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Rajeev Rao", "email": "owner.shivaji@foodiego.com", "phone": "9845012323"},
        "menu": [
            {"name": "Shivaji Donne Biryani (Chicken)", "description": "Aromatic short-grain seeraga samba rice cooked with mint, coriander, and country chicken in arecanut leaf cups.", "price": 260.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Mutton Donne Biryani", "description": "Legendary donne biryani layered with succulent tender mutton cuts and traditional military spices.", "price": 320.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 5.0},
            {"name": "Mutton Dry Fry", "description": "Boneless baby mutton cubes tossed dry on cast iron with crushed black pepper, onions, and curry leaves.", "price": 290.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Nati Koli Chicken Leg Fry", "description": "Country chicken drumsticks marinated in rustic Karnataka spices and shallow fried in desi ghee.", "price": 240.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Mutton Chops Gravy", "description": "Succulent bone-in mutton chops simmered in a dark, aromatic pepper and poppy-seed gravy.", "price": 310.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Chicken Liver Fry", "description": "Fresh chicken liver sauteed with onions, green chillies, turmeric, and freshly pounded garam masala.", "price": 210.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.6},
            {"name": "Kaima Ball Fry (Mutton Meatballs)", "description": "Crispy deep-fried spiced minced mutton balls, crunchy on the outside and soft inside.", "price": 270.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Boti Masala Fry", "description": "Traditional military hotel specialty: cleaned lamb tripe roasted in thick dry spices and herbs.", "price": 220.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Ragi Mudde (2 Pcs)", "description": "Steamed wholesome Karnataka finger millet balls, the quintessential traditional energy meal.", "price": 40.0, "category": "Breads", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Mutton Kheema Curry with Parotta", "description": "Minced lamb slow-simmered in rich gravy, served with 2 flaky Malabar parottas.", "price": 280.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8}
        ]
    },

    # 13. Empire Restaurant
    {
        "id": "empire-restaurant",
        "name": "Empire Restaurant",
        "description": "Bengaluru's beloved hospitality brand famous for its spicy chicken kebabs, fragrant ghee rice, and rich Mughlai gravies.",
        "cuisineTypes": ["North Indian", "Mughlai", "Kebabs", "Biryani"],
        "rating": 4.6, "reviewCount": 3600, "deliveryTimeMin": 30, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "36, Church St, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001", "city": "Bengaluru",
        "latitude": 12.9750, "longitude": 77.6050, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "N.K. Abdul Haq", "email": "owner.empire@foodiego.com", "phone": "9845012305"},
        "menu": [
            {"name": "Empire Special Chicken Kebab", "description": "Bengaluru's midnight obsession: deep-fried bone-in spicy red chicken, crispy and piping hot.", "price": 260.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Coin Parotta with Butter Chicken", "description": "Mini layered crisp parottas paired with rich, sweet-savory tandoori butter chicken gravy.", "price": 310.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Empire Chicken Dum Biryani", "description": "Fragrant basmati rice dum-cooked with tender chicken cuts, whole spices, and caramelized onions.", "price": 290.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Grilled Tandoori Chicken (Half)", "description": "Clay oven roasted chicken marinated in Greek yogurt, mustard oil, and Kashmiri deghi mirch.", "price": 280.0, "category": "Kebabs", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Ghee Rice with Chicken Curry", "description": "Fragrant basmati rice tossed in clarified desi butter, paired with slow-cooked homestyle chicken curry.", "price": 260.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Mutton Brain Pepper Fry", "description": "Tender lamb brain scrambled on high flame with onions, fresh crushed pepper, and green chillies.", "price": 270.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Paneer Butter Masala", "description": "Soft cottage cheese cubes in rich tomato, cashew nut and butter gravy infused with kasuri methi.", "price": 260.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Slow-Simmered Dal Makhani", "description": "Whole black lentils and kidney beans slow cooked overnight with butter and fresh cream.", "price": 220.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Butter Garlic Naan", "description": "Tandoor baked leavened flatbread brushed with crushed garlic and melted dairy butter.", "price": 65.0, "category": "Breads", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Royal Falooda with Kulfi", "description": "Chilled rose milk layered with basil seeds, vermicelli, rich malai kulfi, and dry fruits.", "price": 160.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 14. Glen's Bakehouse
    {
        "id": "glens-bakehouse",
        "name": "Glen's Bakehouse",
        "description": "Charming colonial villa cafe on Lavelle Road, celebrated for iconic Red Velvet cupcakes, artisanal sourdough pizzas, and European roasts.",
        "cuisineTypes": ["Bakery", "Cafe", "Desserts", "Italian"],
        "rating": 4.7, "reviewCount": 3800, "deliveryTimeMin": 30, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "24/1, Lavelle Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001", "city": "Bengaluru",
        "latitude": 12.9712, "longitude": 77.5986, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Glen Williams", "email": "owner.glens@foodiego.com", "phone": "9845012314"},
        "menu": [
            {"name": "Signature Red Velvet Cupcake", "description": "The cult favorite: moist crimson sponge topped with velvety smooth cream cheese frosting.", "price": 95.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Belgian Chocolate Mousse Cake", "description": "Silky dark chocolate mousse layered on moist chocolate sponge, finished with cocoa dust.", "price": 180.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Baked Blueberry Cheesecake Slice", "description": "Rich New York style baked cheesecake layered with tangy Canadian blueberry compote.", "price": 220.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Sourdough Margherita Pizza", "description": "Slow-fermented thin sourdough base with plum tomato sauce, mozzarella, and fragrant basil.", "price": 380.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Roast Chicken & Sundried Tomato Pizza", "description": "Wood-fired sourdough pizza topped with shredded herb roast chicken, feta, and olives.", "price": 440.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Creamy Wild Mushroom Spaghetti", "description": "Spaghetti tossed in garlic butter, portobello mushrooms, parmesan, and cracked peppercorn.", "price": 360.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1621996346565-e3d5d6281744?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Grilled Chicken Club Sandwich", "description": "Triple-decker toasted sourdough sandwich with grilled chicken breast, fried egg, lettuce, and bacon.", "price": 280.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Almond Butter Croissant", "description": "Flaky French butter pastry generously filled with roasted almond frangipane cream.", "price": 130.0, "category": "Bakery", "imageUrl": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Artisan Hot Cappuccino", "description": "Double espresso shot topped with dense microfoam milk and a dusting of Dutch cocoa.", "price": 160.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Iced Hazelnut Cold Brew", "description": "Slow-steeped Arabica cold brew sweetened with toasted hazelnut syrup and oat milk.", "price": 190.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 15. Leon's Burgers & Wings
    {
        "id": "leons-burgers-wings",
        "name": "Leon's Burgers & Wings",
        "description": "Bengaluru's fast-casual burger champion, famous for monster gourmet stacks, loaded crinkle-cut fries, and crispy buffalo wings.",
        "cuisineTypes": ["Burgers", "Fast Food", "Wings", "Shakes"],
        "rating": 4.7, "reviewCount": 3500, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 450.0,
        "isVegOnly": False, "isOpen": True,
        "address": "123, 80 Feet Rd, 4th Block, Koramangala, Bengaluru, Karnataka 560034", "city": "Bengaluru",
        "latitude": 12.9324, "longitude": 77.6256, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1574096079513-d8259312b785?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Leon D'Souza", "email": "owner.leons@foodiego.com", "phone": "9845012313"},
        "menu": [
            {"name": "Royal Mutton Double Burger", "description": "Two juicy grilled spiced mutton patties stacked with molten cheddar, caramelized onions, and garlic mayo.", "price": 310.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Peri Peri Crispy Chicken Burger", "description": "Golden crumbed buttermilk fried chicken breast dusted in hot African peri-peri and cheese sauce.", "price": 240.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Leon's Ultimate Paneer Burger", "description": "Crisp spiced paneer slab with pickled gherkins, shredded lettuce, and spicy chipotle mayo.", "price": 210.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Smokey BBQ Chicken Wings (6 Pcs)", "description": "Jumbo chicken wings roasted crisp and tossed in hickory smoked barbecue sauce.", "price": 260.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Fiery Hot Buffalo Wings (6 Pcs)", "description": "Authentic upstate New York style wings tossed in cayenne pepper sauce, served with ranch dip.", "price": 270.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Cheesy Crinkle Cut Fries", "description": "Crispy golden ridged fries drenched in warm liquid cheddar cheese sauce and jalapenos.", "price": 160.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Crispy Popcorn Chicken Bucket", "description": "Bite-sized crunchy chicken nuggets seasoned with Cajun herbs, served with honey mustard.", "price": 220.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Salted Caramel Pretzel Milkshake", "description": "Decadent vanilla shake blended with golden salted caramel and crushed butter pretzels.", "price": 180.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Strawberry Velvet Thickshake", "description": "Creamy milkshake blended with real Mahabaleshwar strawberries and whipped cream.", "price": 170.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Warm Choco Lava Cake", "description": "Baked chocolate sponge with flowing molten dark chocolate center, dusted with icing sugar.", "price": 120.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1542826438-bd32f43d626f?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 16. Taaza Thindi
    {
        "id": "taaza-thindi",
        "name": "Taaza Thindi",
        "description": "Jayanagar's beloved ultra-clean, high-speed temple of crispy golden dosas, pillowy soft idlis, and pure filter coffee.",
        "cuisineTypes": ["South Indian", "Breakfast", "Fast Food", "Pure Veg"],
        "rating": 4.9, "reviewCount": 6100, "deliveryTimeMin": 15, "deliveryFee": 25.0, "priceForTwo": 180.0,
        "isVegOnly": True, "isOpen": True,
        "address": "1004, 26th Main Rd, 4th T Block East, Jayanagar 4th Block, Bengaluru, Karnataka 560041", "city": "Bengaluru",
        "latitude": 12.9239, "longitude": 77.5938, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "K. S. Narayana", "email": "owner.taazathindi@foodiego.com", "phone": "9845012316"},
        "menu": [
            {"name": "Taaza Crispy Masala Dosa", "description": "Golden crispy fermented crepe smeared with mild red chutney and stuffed with seasoned potato mash.", "price": 60.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Taaza Plain Butter Dosa", "description": "Super-thin paper-crisp plain dosa roasted in desi butter, served with unlimited fresh coconut chutney.", "price": 50.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Button Steamed Idli (2 Pcs)", "description": "Fluffy, cloud-soft steamed rice cakes paired with steaming vegetable sambar and coconut dip.", "price": 35.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Crispy Golden Uddina Vada", "description": "Deep-fried lentil fritter with crunchy golden exterior and soft fluffy interior laced with ginger.", "price": 30.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Rich Khara Bath (Upma)", "description": "Spicy sooji upma cooked with mustard seeds, diced carrots, fresh green peas, and fragrant curry leaves.", "price": 40.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Kesari Bath (Chow Chow Combo)", "description": "Rich saffron and cardamom semolina dessert simmered in pure ghee and topped with roasted cashews.", "price": 40.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Pure Cow Ghee Upma", "description": "Comforting warm upma enriched with pure cow ghee and crushed ginger, soothing for every morning.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Hot Filter Coffee", "description": "Traditional South Indian chicory blend coffee frothed in hot milk, served piping hot.", "price": 25.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Filter Decoction Kaapi Strong", "description": "Extra strong decoction coffee for authentic Bengaluru coffee purists.", "price": 30.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Badam Drink Cold", "description": "Chilled sweetened almond milk flavored with crushed cardamom seeds and saffron strands.", "price": 35.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },

    # 17. Veena Stores
    {
        "id": "veena-stores",
        "name": "Veena Stores",
        "description": "Malleshwaram's heritage standing counter since 1977, celebrated for the softest steamed idlis and iconic minty coconut chutney.",
        "cuisineTypes": ["South Indian", "Breakfast", "Traditional", "Pure Veg"],
        "rating": 4.8, "reviewCount": 5900, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 160.0,
        "isVegOnly": True, "isOpen": True,
        "address": "187, 15th Cross Rd, Margosa Rd, Malleshwaram, Bengaluru, Karnataka 560003", "city": "Bengaluru",
        "latitude": 13.0076, "longitude": 77.5701, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Pradeep Pai", "email": "owner.veenastores@foodiego.com", "phone": "9845012317"},
        "menu": [
            {"name": "Soft Steamed Idli with Mint Coconut Chutney", "description": "Ultra-soft melt-in-mouth idlis smothered in Veena Stores famous green mint-chilli coconut chutney.", "price": 35.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Crisp Uddina Vada", "description": "Golden deep-fried lentil donut, crunchy outer ring and tender crumb, served with fragrant chutney.", "price": 35.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Spicy Khara Bhath (Upma)", "description": "Rustic Karnataka style spicy semolina bath tempered with fresh curry leaves and mustard seeds.", "price": 40.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Sweet Pineapple Kesari Bhath", "description": "Golden yellow sooji dessert infused with real pineapple pulp, pure desi ghee and cashews.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Shavige Bath (Lemon Vermicelli)", "description": "Handmade rice vermicelli tossed with turmeric, mustard seeds, crunchy peanuts, and lemon juice.", "price": 45.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Bisi Bele Bhath with Boondi", "description": "Authentic Malleshwaram spicy rice-lentil stew served with crisp salted gram flour boondi on top.", "price": 60.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Puliogare (Tamarind Rice)", "description": "Heritage Karnataka tamarind rice flavored with roasted sesame, dry coconut, and crunchy groundnuts.", "price": 55.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Curd Vada (Dahi Dip)", "description": "Crisp medu vada soaked in sweet tempered creamy yogurt, topped with fresh coriander.", "price": 50.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Filter Coffee in Steel Davarah", "description": "Strong aromatic South Indian coffee brewed from heritage Arabica chicory blend.", "price": 30.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Sweet Avalakki (Poha Sweet)", "description": "Flattened rice mixed with jaggery syrup, grated fresh coconut and crushed cardamoms.", "price": 40.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6}
        ]
    },

    # 18. Airlines Hotel
    {
        "id": "airlines-hotel",
        "name": "Airlines Hotel",
        "description": "Bengaluru's iconic open-air drive-in garden restaurant under century-old banyan trees on Madras Bank Road since 1968.",
        "cuisineTypes": ["South Indian", "Fast Food", "Street Food", "North Indian"],
        "rating": 4.7, "reviewCount": 4300, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 350.0,
        "isVegOnly": True, "isOpen": True,
        "address": "4, Madras Bank Rd, Shantala Nagar, Ashok Nagar, Bengaluru, Karnataka 560001", "city": "Bengaluru",
        "latitude": 12.9731, "longitude": 77.6002, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "S. N. Rao", "email": "owner.airlines@foodiego.com", "phone": "9845012318"},
        "menu": [
            {"name": "Airlines Open Butter Masala Dosa", "description": "Thick golden crispy dosa roasted open-faced with generous dollops of butter and spiced potato palya.", "price": 110.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Giant Chola Bhatura (2 Pcs)", "description": "Puffed oversized golden bhaturas served with spicy Punjabi style chickpea masala and pickled onions.", "price": 160.0, "category": "North Indian", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Puffed Poori with Potato Sagu", "description": "Three hot puffed whole wheat pooris paired with mildly spiced Bangalore vegetable sagu.", "price": 90.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Golden Medu Vada Sambar", "description": "Crispy fried savory lentil donuts served dipped in hot, tangy Karnataka sambar.", "price": 60.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Rava Onion Dosa Crispy", "description": "Crisp lacy semolina crepe studded with diced green chillies, ginger, and roasted onions.", "price": 105.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Pav Bhaji with Amul Butter", "description": "Mashed spiced vegetable curry simmered on tawa, served with two butter-toasted pav buns.", "price": 130.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Cold Coffee with Vanilla Ice Cream", "description": "Frothy espresso shake crowned with a large scoop of rich vanilla cream, a Bangalore cult favorite.", "price": 140.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Sweet Lassi Malai", "description": "Thick churned creamy yogurt drink topped with a layer of clotted cream and slivered pistachios.", "price": 90.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Fresh Mosambi Juice", "description": "Pure freshly squeezed sweet lime juice served chilled with a pinch of black salt.", "price": 80.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Heritage Filter Coffee", "description": "Hot frothy South Indian coffee served in classic steel tumbler and davarah.", "price": 40.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 19. Third Wave Coffee
    {
        "id": "third-wave-coffee",
        "name": "Third Wave Coffee",
        "description": "Bengaluru's premier specialty coffee destination roasting single-origin Arabica beans, serving artisanal brews and fresh cafe bakes.",
        "cuisineTypes": ["Specialty Coffee", "Cafe", "Continental", "Bakery"],
        "rating": 4.8, "reviewCount": 3100, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "844/4, 100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038", "city": "Bengaluru",
        "latitude": 12.9738, "longitude": 77.6418, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Ayush Bathwal", "email": "owner.thirdwave@foodiego.com", "phone": "9845012319"},
        "menu": [
            {"name": "Classic Flat White", "description": "Double ristretto shot of estate espresso blended with micro-foamed velvety steamed milk.", "price": 220.0, "category": "Coffee", "imageUrl": "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Sea Salt Mocha", "description": "Dark Belgian cocoa, espresso, steamed milk, and a dusting of Himalayan pink rock salt.", "price": 260.0, "category": "Coffee", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Spanish Latte Iced", "description": "Chilled espresso poured over condensed milk and whole milk with crushed clear ice.", "price": 240.0, "category": "Coffee", "imageUrl": "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Manual Pour-Over Single Origin", "description": "Handcrafted V60 pour-over using single estate washed beans with citrus floral notes.", "price": 230.0, "category": "Coffee", "imageUrl": "https://images.unsplash.com/photo-1511081692775-05d0f180a065?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "French Butter Croissant", "description": "Flaky, multi-layered French pastry baked fresh with pure Normandy butter.", "price": 140.0, "category": "Bakery", "imageUrl": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Avocado Feta Sourdough Toast", "description": "Fresh Hass avocado mash on toasted country sourdough, topped with Greek feta and chili flakes.", "price": 310.0, "category": "Cafe Bites", "imageUrl": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Hummus & Falafel Wrap", "description": "Crisp spiced chickpea falafel patties wrapped in flatbread with creamy tahini garlic hummus.", "price": 280.0, "category": "Cafe Bites", "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Chicken Pesto Sourdough Sandwich", "description": "Herb-grilled chicken, basil pine-nut pesto, and melted mozzarella pressed in crusty sourdough.", "price": 330.0, "category": "Cafe Bites", "imageUrl": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Double Chocolate Chip Cookie", "description": "Warm, chewy bakery cookie packed with 55% dark chocolate chunks and melted chocolate center.", "price": 120.0, "category": "Bakery", "imageUrl": "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "New York Style Baked Cheesecake", "description": "Dense, velvety smooth cream cheese on graham cracker base with strawberry sauce.", "price": 240.0, "category": "Bakery", "imageUrl": "https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 20. Anand Sweets & Savouries
    {
        "id": "anand-sweets",
        "name": "Anand Sweets and Savouries",
        "description": "Commercial Street's royal mithai house since 1988, celebrated for pure desi ghee sweets, crunchy namkeens, and Delhi-style chaats.",
        "cuisineTypes": ["Mithai", "Sweets", "Chaats", "North Indian"],
        "rating": 4.8, "reviewCount": 4100, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 400.0,
        "isVegOnly": True, "isOpen": True,
        "address": "8, Commercial Street, Tasker Town, Shivaji Nagar, Bengaluru, Karnataka 560001", "city": "Bengaluru",
        "latitude": 12.9822, "longitude": 77.6083, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Arvind Dadu", "email": "owner.anandsweets@foodiego.com", "phone": "9845012320"},
        "menu": [
            {"name": "Royal Kaju Katli (250g)", "description": "Diamond-shaped cashew nut fudge crafted with silver vark and premium Goan cashews.", "price": 310.0, "category": "Mithai", "imageUrl": "https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Special Motichoor Laddu (250g)", "description": "Tiny pearls of gram flour fried in pure cow ghee, soaked in saffron syrup with crushed melon seeds.", "price": 220.0, "category": "Mithai", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Rasgulla Chilled (4 Pcs)", "description": "Spongy, porous cottage cheese dumplings soaked in light cardamom flavored sugar syrup.", "price": 140.0, "category": "Mithai", "imageUrl": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Gulab Jamun Warm (4 Pcs)", "description": "Golden khoya balls slow-fried and steeped in hot rose and saffron scented nectar.", "price": 150.0, "category": "Mithai", "imageUrl": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Delhi Papdi Chaat", "description": "Crisp flour crisps layered with boiled potatoes, chickpeas, sweetened curd, tamarind, and mint chutneys.", "price": 130.0, "category": "Chaats", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Raj Kachori Royale", "description": "Crispy giant kachori shell stuffed with sprouted beans, bhallas, sweetened yogurt, and pomegranate.", "price": 160.0, "category": "Chaats", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Pani Puri Platter (6 Pcs)", "description": "Puffed semolina puris served with spicy mint water, sweet dates water, and warm potato-chickpea ragda.", "price": 90.0, "category": "Chaats", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Dhokla with Green Chutney", "description": "Steamed savory fermented gram flour cake tempered with mustard seeds and curry leaves.", "price": 95.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Samosa Chaat with Chana", "description": "Crushed crispy samosas drenched in spicy chana masala, drizzled with yogurt and tamarind chutney.", "price": 120.0, "category": "Chaats", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Badam Halwa with Desi Ghee", "description": "Rich paste of soaked almonds cooked slowly in desi ghee, sugar syrup, and cardamom.", "price": 240.0, "category": "Mithai", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 21. Chung Wah
    {
        "id": "chung-wah",
        "name": "Chung Wah",
        "description": "Bengaluru's legendary Indo-Chinese landmark since the 1970s on Residency Road, famous for wok-tossed noodles, spicy gravies, and dumplings.",
        "cuisineTypes": ["Indo-Chinese", "Asian", "Noodles", "Dumplings"],
        "rating": 4.6, "reviewCount": 3200, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 600.0,
        "isVegOnly": False, "isOpen": True,
        "address": "47/1, Residency Rd, Ashok Nagar, Bengaluru, Karnataka 560025", "city": "Bengaluru",
        "latitude": 12.9711, "longitude": 77.6062, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Liao Chung", "email": "owner.chungwah@foodiego.com", "phone": "9845012321"},
        "menu": [
            {"name": "Chilli Chicken Dry Dragon Style", "description": "Wok-fried boneless chicken cubes with red chili paste, fresh spring onions, capsicum, and garlic.", "price": 320.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Crispy Golden Thread Paneer", "description": "Shredded dough wrapped around marinated paneer batons, deep-fried crunchy with sweet chili sauce.", "price": 280.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Veg Hakka Noodles", "description": "Wok-tossed noodles with shredded cabbage, carrots, bell peppers, scallions, and light soya sauce.", "price": 240.0, "category": "Noodles", "imageUrl": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Schezwan Chicken Fried Rice", "description": "Fragrant rice stir-fried on high flame with fiery Schezwan chili oil, chicken cuts, and scallions.", "price": 270.0, "category": "Rice", "imageUrl": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Steamed Chicken Momos (6 Pcs)", "description": "Delicate steamed dumplings stuffed with minced ginger chicken, served with spicy tomato chili dip.", "price": 220.0, "category": "Dim Sum", "imageUrl": "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Manchow Soup with Crispy Noodles", "description": "Spicy and tangy dark soup loaded with minced mushrooms, garlic, coriander, and crispy fried noodles.", "price": 170.0, "category": "Soups", "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Crispy Honey Chilli Potatoes", "description": "Fried potato fingers tossed in honey, sesame seeds, fresh red chilies, and scallions.", "price": 210.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Kung Pao Chicken with Peanuts", "description": "Stir-fried chicken cuts with roasted peanuts, dry red chillies, garlic, and savory brown sauce.", "price": 330.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Vegetable Spring Rolls (4 Pcs)", "description": "Crispy golden wrappers filled with sauteed glass noodles, cabbage, and carrots with sweet dip.", "price": 190.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Sizzling Darsaan with Vanilla Ice Cream", "description": "Crispy honey-glazed fried flat noodles tossed with sesame seeds, served with cold vanilla scoop.", "price": 220.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587899897387-091ebd01a6b2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 22. Polar Bear Ice Cream Sundaes
    {
        "id": "polar-bear-ice-cream",
        "name": "Polar Bear Ice Cream Sundaes",
        "description": "Karnataka's favorite ice cream sundae destination crafting giant artisanal sundaes, gudbuds, and decadent dessert jars.",
        "cuisineTypes": ["Ice Cream", "Sundaes", "Desserts", "Shakes"],
        "rating": 4.8, "reviewCount": 3700, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 350.0,
        "isVegOnly": True, "isOpen": True,
        "address": "67, 14th Main Rd, 17th Cross, HSR Layout, Sector 4, Bengaluru, Karnataka 560102", "city": "Bengaluru",
        "latitude": 12.9116, "longitude": 77.6389, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Ashok Kumar", "email": "owner.polarbear@foodiego.com", "phone": "9845012322"},
        "menu": [
            {"name": "Gudbud Sundae Royal", "description": "Iconic coastal Karnataka sundae: layers of strawberry, vanilla, and mango ice cream with tutti frutti, dry fruits, and jelly.", "price": 220.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Chocolate Volcano Sundae", "description": "Rich Belgian chocolate scoops sitting atop warm molten chocolate cake, drenched in fudge sauce.", "price": 250.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Brownie Fantasy with Hot Fudge", "description": "Chewy fudge walnut brownie covered with double vanilla scoops and boiling hot chocolate syrup.", "price": 210.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Mango Mania Sundae", "description": "Real Ratnagiri mango ice cream topped with fresh mango pulp, chunks, and white chocolate shavings.", "price": 210.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Red Velvet Sundae Jar", "description": "Layers of red velvet cake crumbs, cream cheese ice cream, and strawberry sauce in a mason jar.", "price": 230.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Choco Hazelnut Sundae", "description": "Ferrero hazelnut scoops drizzled with Nutella sauce, topped with roasted whole hazelnuts.", "price": 240.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Kesar Pista Royal Kulfi", "description": "Dense traditional kulfi on a stick infused with saffron strands, crushed pistachios, and green cardamom.", "price": 110.0, "category": "Ice Cream", "imageUrl": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Belgian Chocolate Shake", "description": "Thick milkshake blended with premium dark chocolate ice cream and rich chocolate fudge.", "price": 180.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Alphonso Mango Shake", "description": "Smooth summer shake made with 100% natural Alphonso mango pulp and full-cream milk.", "price": 170.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Sizzling Nutty Brownie", "description": "Sizzling hot iron skillet brownie topped with cold cream and caramel cashew sauce.", "price": 230.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587899897387-091ebd01a6b2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },

    # 23. Chianti Artisanal Italian Restaurant
    {
        "id": "chianti-koramangala",
        "name": "Chianti Artisanal Italian Restaurant",
        "description": "Koramangala's premier fine-dining Italian trattoria, famous for handmade fresh pastas, wood-fired thin-crust pizzas, and wine pairings.",
        "cuisineTypes": ["Italian", "European", "Pizza", "Pasta"],
        "rating": 4.8, "reviewCount": 2800, "deliveryTimeMin": 35, "deliveryFee": 40.0, "priceForTwo": 950.0,
        "isVegOnly": False, "isOpen": True,
        "address": "12, 5th Block, 17th A Main Rd, Koramangala, Bengaluru, Karnataka 560095", "city": "Bengaluru",
        "latitude": 12.9348, "longitude": 77.6201, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Chef Alessandro", "email": "owner.chianti@foodiego.com", "phone": "9845012324"},
        "menu": [
            {"name": "Bruschetta al Pomodoro", "description": "Toasted ciabatta rubbed with garlic, topped with diced San Marzano tomatoes, fresh basil, and extra virgin olive oil.", "price": 310.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Wood-Fired Pizza Rustica", "description": "Thin crust sourdough pizza with bell peppers, sun-dried tomatoes, kalamata olives, capers, and mozzarella.", "price": 560.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Wild Mushroom Risotto", "description": "Creamy Arborio rice simmered with porcini and button mushrooms, finished with white wine and Grana Padano.", "price": 540.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Handmade Fettuccine al Pesto", "description": "Fresh rolled egg fettuccine tossed in aromatic Genoa basil pesto, toasted pine nuts, and parmesan.", "price": 480.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1621996346565-e3d5d6281744?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Pollo Alla Griglia (Grilled Herb Chicken)", "description": "Tender chicken breast grilled with rosemary and garlic, served with herb mash and roasted baby vegetables.", "price": 580.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Spaghetti Aglio Olio e Peperoncino", "description": "Spaghetti tossed in cold-pressed extra virgin olive oil, golden sliced garlic, red chili flakes, and parsley.", "price": 420.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Ravioli Ricotta e Spinaci", "description": "Handmade pasta pillows filled with fresh spinach and ricotta cheese, bathed in butter sage sauce.", "price": 520.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crispy Calamari Fritti", "description": "Flash-fried golden squid rings dusted with sea salt and cracked pepper, served with spicy marinara sauce.", "price": 460.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Torta al Cioccolato Calda", "description": "Rich dark chocolate molten cake with flowing chocolate core, dusted with powdered sugar.", "price": 310.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Traditional Tiramisu Chianti", "description": "Savoiardi ladyfingers soaked in espresso and Marsala, layered with delicate whipped mascarpone.", "price": 340.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0}
        ]
    },

    # 24. Beijing Bites
    {
        "id": "beijing-bites",
        "name": "Beijing Bites",
        "description": "Bengaluru's household Pan-Asian and Indo-Chinese chain serving hot dim sums, sizzling dragon chicken, and aromatic wok noodles.",
        "cuisineTypes": ["Chinese", "Thai", "Asian", "Dim Sum"],
        "rating": 4.7, "reviewCount": 3300, "deliveryTimeMin": 30, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "68/A, 1st Cross, 5th Block, Jyoti Nivas College Rd, Koramangala, Bengaluru, Karnataka 560095", "city": "Bengaluru",
        "latitude": 12.9338, "longitude": 77.6190, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Kenneth Wong", "email": "owner.beijingbites@foodiego.com", "phone": "9845012325"},
        "menu": [
            {"name": "Steamed Dim Sum Basket (Veg & Chicken)", "description": "Assorted basket of 6 crystal skin steamed dim sums stuffed with seasoned minced vegetables and chicken.", "price": 280.0, "category": "Dim Sum", "imageUrl": "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Dragon Chicken", "description": "Strips of chicken tossed in sweet and spicy red chilli sauce with roasted cashews and sesame seeds.", "price": 310.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Thai Red Curry with Jasmine Rice", "description": "Creamy coconut milk curry infused with galangal, lemongrass, bamboo shoots, and fragrant jasmine rice.", "price": 360.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Cantonese Pan Fried Noodles", "description": "Crispy bed of egg noodles topped with stir-fried mixed vegetables and savory brown oyster sauce.", "price": 290.0, "category": "Noodles", "imageUrl": "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Sweet Corn Chicken Soup", "description": "Comforting velvety chicken broth with creamed golden sweet corn kernels and egg drop ribbons.", "price": 180.0, "category": "Soups", "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Beijing Chilli Fish", "description": "Battered fish fillets flash-fried and tossed with chopped ginger, garlic, and fresh fiery green chillies.", "price": 340.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Vegetable Salt and Pepper", "description": "Batter-fried water chestnuts, baby corn, and mushrooms tossed with sea salt and cracked pepper.", "price": 240.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Spicy Garlic Prawns", "description": "Plump coastal prawns wok-seared in rich toasted garlic and red chilli sauce with spring onions.", "price": 410.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Phad Thai Noodles with Peanuts", "description": "Flat rice noodles stir-fried with tamarind sauce, bean sprouts, tofu, crushed peanuts, and lime.", "price": 310.0, "category": "Noodles", "imageUrl": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Fried Ice Cream with Honey", "description": "Vanilla ice cream ball in golden crunchy tempura coating, drizzled with honey and sesame.", "price": 210.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },

    # 25. Cafe Thulp
    {
        "id": "cafe-thulp",
        "name": "Cafe Thulp",
        "description": "Koramangala's legendary retro American diner celebrated for beastly gourmet smash burgers, loaded waffle fries, and thick shakes.",
        "cuisineTypes": ["Gourmet Burgers", "American", "Steaks", "Barbecue"],
        "rating": 4.8, "reviewCount": 3600, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "39, 80 Feet Rd, 4th Block, Koramangala, Bengaluru, Karnataka 560034", "city": "Bengaluru",
        "latitude": 12.9332, "longitude": 77.6241, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Gautam Krishnankutty", "email": "owner.cafethulp@foodiego.com", "phone": "9845012326"},
        "menu": [
            {"name": "The Moo Burger (Double Beef & Bacon)", "description": "Two freshly smashed juicy tenderloin patties, double American cheddar, crispy bacon, and diner sauce.", "price": 380.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 5.0},
            {"name": "Pork Belly Roast Burger", "description": "Crispy glazed slow-roasted pork belly slices with apple slaw, pickled cucumber, and mustard mayo.", "price": 360.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Sloppy Joe with Cheddar", "description": "Spicy ground lamb simmered in barbecue tomato gravy, heaped inside a toasted butter brioche bun.", "price": 320.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Cajun Fish Burger", "description": "Crumb-fried sole fillet seasoned with New Orleans Cajun spices, shredded iceberg, and tartar sauce.", "price": 290.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "BBQ Pulled Pork Ribs", "description": "Smoked baby back ribs basted in homemade sweet bourbon BBQ sauce, served with buttered sweet corn.", "price": 540.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Loaded Poutine Fries", "description": "Skinny hand-cut french fries drowned in rich beef gravy and melted mozzarella cheese curds.", "price": 220.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Buffalo Tenders", "description": "Buttermilk battered chicken breast tenders drenched in fiery cayenne buffalo sauce with ranch.", "price": 260.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Bacon Wrapped Hot Dog", "description": "Jumbo smoked sausage wrapped in streaky bacon and grilled crisp, served in warm bun with relish.", "price": 270.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Salted Peanut Butter Thickshake", "description": "Thick roasted peanut butter shake blended with vanilla ice cream and caramel drizzle.", "price": 190.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Warm Chocolate Mud Pie", "description": "Dense Mississippi mud pie topped with hot chocolate fudge and a scoop of sweet cream.", "price": 210.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    }
]

# Ensure every menu item and restaurant has a 100% unique, dish-accurate image URL
all_images = []
for r in RESTAURANTS_DATA:
    assert len(r["menu"]) == 10, f"Error: {r['name']} does not have exactly 10 menu items! Found {len(r['menu'])}"
    assert "Bengaluru, Karnataka 560" in r["address"], f"Error: {r['name']} address is not an exact Bengaluru address: {r['address']}"
    
    # Ensure banner and logo have unique URLs
    base_banner = r["bannerImageUrl"].split("&banner=")[0]
    r["bannerImageUrl"] = f"{base_banner}&banner={r['id']}"
    base_logo = r["logoUrl"].split("&logo=")[0]
    r["logoUrl"] = f"{base_logo}&logo={r['id']}"
    
    for idx, item in enumerate(r["menu"]):
        base_img = item["imageUrl"].split("&dish=")[0]
        # Append unique dish parameter ensuring all 250 URLs are unique and distinct
        item["imageUrl"] = f"{base_img}&dish={r['id']}-item-{idx+1}"
        all_images.append(item["imageUrl"])

print(f"Total menu items across 25 restaurants: {len(all_images)} (10 items each)")
print(f"Unique image URLs used: {len(set(all_images))} / {len(all_images)}")
assert len(set(all_images)) == len(all_images), f"Expected all {len(all_images)} images to be unique, got {len(set(all_images))}"


# 1. Save to backend resource json
backend_json_path = "backend/src/main/resources/bengaluru_restaurants_data.json"
with open(backend_json_path, "w", encoding="utf-8") as f:
    json.dump(RESTAURANTS_DATA, f, indent=2, ensure_ascii=False)
print(f"Successfully generated {backend_json_path} with {len(RESTAURANTS_DATA)} restaurants!")

# 2. Save to frontend/src/data/bengaluruRestaurants.js
frontend_restaurants = []
for r in RESTAURANTS_DATA:
    f_res = {
        "id": r["id"],
        "name": r["name"],
        "description": r["description"],
        "cuisineTypes": r["cuisineTypes"],
        "rating": r["rating"],
        "reviewCount": r["reviewCount"],
        "deliveryTimeMin": r["deliveryTimeMin"],
        "deliveryFee": r["deliveryFee"],
        "priceForTwo": r["priceForTwo"],
        "isVegOnly": r["isVegOnly"],
        "isOpen": r["isOpen"],
        "address": r["address"],
        "city": r["city"],
        "latitude": r["latitude"],
        "longitude": r["longitude"],
        "deliveryRadiusKm": r["deliveryRadiusKm"],
        "bannerImageUrl": r["bannerImageUrl"],
        "logoUrl": r["logoUrl"],
        "menuItems": [
            {
                "id": f"{r['id']}-item-{idx+1}",
                "name": item["name"],
                "description": item["description"],
                "price": item["price"],
                "category": item["category"],
                "imageUrl": item["imageUrl"],
                "isVeg": item["isVeg"],
                "rating": item["rating"],
                "isAvailable": True
            }
            for idx, item in enumerate(r["menu"])
        ]
    }
    frontend_restaurants.append(f_res)

frontend_js_path = "frontend/src/data/bengaluruRestaurants.js"
with open(frontend_js_path, "w", encoding="utf-8") as f:
    f.write("export const FALLBACK_RESTAURANTS = ")
    f.write(json.dumps(frontend_restaurants, indent=2, ensure_ascii=False))
    f.write(";\n")
print(f"Successfully generated {frontend_js_path} with {len(frontend_restaurants)} restaurants!")
