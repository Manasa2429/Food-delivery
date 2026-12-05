import json

data = [
    # 1. Meghana Foods
    {
        "name": "Meghana Foods",
        "description": "Bengaluru's undisputed biryani legend, renowned for its fiery Andhra spices, tender marinated meats, and signature red gravies.",
        "cuisineTypes": ["Biryani", "Andhra", "North Indian", "South Indian"],
        "rating": 4.8, "reviewCount": 4250, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 600.0,
        "isVegOnly": False, "isOpen": True,
        "address": "124, 1st Cross Rd, KHB Colony, 5th Block, Koramangala", "city": "Bengaluru",
        "latitude": 12.9345, "longitude": 77.6186, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Kalyan Chakravarthy", "email": "owner.meghana@foodiego.com", "phone": "9845012301"},
        "menu": [
            {"name": "Meghana Special Chicken Biryani", "description": "Signature Andhra-style dum biryani served with spicy, boneless chicken cubes and fiery gravy.", "price": 360.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Meghana Paneer Biryani", "description": "Flavourful long-grain basmati rice layered with crispy Andhra-spiced fresh paneer and onions.", "price": 310.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Boneless Mutton Biryani", "description": "Succulent chunks of tender mutton slow-dum cooked with fragrant basmati and Andhra green masala.", "price": 420.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Andhra Chicken 65", "description": "Deep-fried boneless chicken bites tossed with fresh curry leaves, green chilies, and tangy Andhra spices.", "price": 330.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Chilli Chicken Andhra Style", "description": "Diced chicken wok-tossed with fresh slit green chilies, garlic, and special Andhra masala paste.", "price": 330.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Chilli Paneer", "description": "Fresh cottage cheese cubes batter-fried and tossed in garlic, soya sauce, and green capsicum.", "price": 290.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Kerala Malabar Parotta (2 Pcs)", "description": "Flaky, layered and golden-crisp South Indian flatbread, freshly cooked on the tawa.", "price": 70.0, "category": "Breads", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Dal Tadka", "description": "Yellow lentils tempered with ghee, cumin seeds, garlic, and dried red chilies.", "price": 210.0, "category": "Main Course", "imageUrl": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.5}
        ]
    },
    # 2. Truffles
    {
        "name": "Truffles",
        "description": "The iconic college-town burger haven of Bengaluru serving massive, gourmet juicy burgers, crispy sides, and decadent shakes.",
        "cuisineTypes": ["Burgers", "American", "Cafe", "Desserts"],
        "rating": 4.7, "reviewCount": 3890, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 500.0,
        "isVegOnly": False, "isOpen": True,
        "address": "22, St. Marks Road, Ashok Nagar, Shantala Nagar", "city": "Bengaluru",
        "latitude": 12.9719, "longitude": 77.6010, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Avinash Gupta", "email": "owner.truffles@foodiego.com", "phone": "9845012302"},
        "menu": [
            {"name": "All American Cheese Burger", "description": "Signature juicy grilled patty, loaded with double melted American cheddar, gherkins, and homemade mayo.", "price": 270.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Sloppy Joe Burger", "description": "Truffles legendary smashed patty smothered in sweet and spicy barbecue Bolognese sauce and cheese.", "price": 290.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Crispy Veggie Crunch Burger", "description": "Golden-crumbed spiced vegetable patty with crisp iceberg lettuce, tomatoes, and garlic aioli.", "price": 210.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6},
            {"name": "Chicken Steak with BBQ Sauce", "description": "Char-grilled marinated chicken breast served with herb-buttered vegetables, mashed potatoes, and smoky BBQ reduction.", "price": 340.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Penne Alfredo with Chicken", "description": "Penne tossed in creamy rich parmesan garlic cream sauce with herb-grilled chicken and mushrooms.", "price": 310.0, "category": "Pastas", "imageUrl": "https://images.unsplash.com/photo-1621996346565-e3d5d6281744?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Peri Peri Loaded Fries", "description": "Crispy skin-on french fries seasoned with spicy African peri-peri dust and creamy melted cheese sauce.", "price": 170.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Ferrero Rocher Thick Shake", "description": "Rich and creamy artisan shake blended with Italian Ferrero Rocher chocolates, cocoa, and whipped cream.", "price": 220.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Dutch Truffle Cake Slice", "description": "Dense, moist chocolate sponge coated in a thick layer of silky dark chocolate ganache.", "price": 160.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },
    # 3. Vidyarthi Bhavan
    {
        "name": "Vidyarthi Bhavan",
        "description": "A legendary culinary institution operating since 1943, celebrated for its ghee-roasted crispy and fluffy Masala Dosas.",
        "cuisineTypes": ["South Indian", "Dosa", "Breakfast", "Pure Veg"],
        "rating": 4.9, "reviewCount": 5120, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 200.0,
        "isVegOnly": True, "isOpen": True,
        "address": "32, Gandhi Bazaar Main Rd, Basavanagudi", "city": "Bengaluru",
        "latitude": 12.9452, "longitude": 77.5714, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Arun Adiga", "email": "owner.vidyarthibhavan@foodiego.com", "phone": "9845012303"},
        "menu": [
            {"name": "VB Special Ghee Masala Dosa", "description": "Famous thick, golden-brown crispy dosa roasted in pure desi butter, stuffed with spiced potato mash, served with coconut chutney.", "price": 80.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "VB Special Plain Dosa", "description": "Thick and fluffy plain fermented crêpe roasted with dollops of pure clarified butter.", "price": 70.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Crispy Medu Vada (2 Pcs)", "description": "Deep-fried crunchy savory lentil donuts infused with black pepper and cumin, served with piping hot sambar.", "price": 60.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Chow Chow Bath", "description": "Traditional twin combo of spicy Khara Bath (Rava Upma) and aromatic Kesari Bath made with saffron and ghee.", "price": 85.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Poori Saagu (3 Pcs)", "description": "Puffed whole wheat pooris served with traditional spiced mixed vegetable saagu and coconut chutney.", "price": 75.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Filter Coffee", "description": "Freshly brewed chicory coffee decoction frothed with whole boiled milk in authentic brass davarah.", "price": 40.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0}
        ]
    },
    # 4. Brik Oven
    {
        "name": "Brik Oven",
        "description": "Artisanal wood-fired Neapolitan sourdough pizzas fermented for 48 hours, made with fresh San Marzano tomatoes and local cheeses.",
        "cuisineTypes": ["Italian", "Pizza", "Pasta", "Desserts"],
        "rating": 4.8, "reviewCount": 1980, "deliveryTimeMin": 35, "deliveryFee": 40.0, "priceForTwo": 750.0,
        "isVegOnly": False, "isOpen": True,
        "address": "870, 100 Feet Rd, HAL 2nd Stage, Indiranagar", "city": "Bengaluru",
        "latitude": 12.9734, "longitude": 77.6415, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Chef Sreeram", "email": "owner.brikoven@foodiego.com", "phone": "9845012304"},
        "menu": [
            {"name": "Margherita Originale", "description": "San Marzano tomato sauce, fresh buffalo mozzarella, fragrant basil leaves, and cold-pressed olive oil on sourdough.", "price": 480.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Quattro Formaggi", "description": "Four artisanal cheeses: Fior Di Latte, Gorgonzola, Smoked Scamorza, and aged Grana Padano on sourdough.", "price": 620.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "The Bird (Smoked Chicken Pizza)", "description": "Wood-fired pizza topped with smoked chicken, crispy bacon, caramelized balsamic onions, and mozzarella.", "price": 580.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Diavola Spicy Pepperoni Pizza", "description": "Italian pepperoni slices, chili flakes, roasted garlic, and mozzarella with habanero honey drizzle.", "price": 610.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Garlic Bread with Melted Mozzarella", "description": "Freshly baked sourdough baguette lathered in roasted herb garlic butter and pulled melted cheese.", "price": 260.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Nutella & Sea Salt Calzone", "description": "Freshly baked sweet sourdough calzone stuffed with warm Nutella and topped with flaked sea salt.", "price": 320.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },
    # 5. Empire Restaurant
    {
        "name": "Empire Restaurant",
        "description": "Bengaluru's beloved hospitality brand famous for its spicy chicken kebabs, fragrant ghee rice, and rich Mughlai gravies.",
        "cuisineTypes": ["North Indian", "Mughlai", "Kebabs", "Biryani"],
        "rating": 4.6, "reviewCount": 3600, "deliveryTimeMin": 30, "deliveryFee": 30.0, "priceForTwo": 550.0,
        "isVegOnly": False, "isOpen": True,
        "address": "36, Church St, Shanthala Nagar, Ashok Nagar", "city": "Bengaluru",
        "latitude": 12.9750, "longitude": 77.6050, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "N. K. Mohsin", "email": "owner.empire@foodiego.com", "phone": "9845012305"},
        "menu": [
            {"name": "Empire Special Chicken Kebab", "description": "The legendary Bengaluru midnight craving: crispy, deep-fried chicken spiced with ginger, garlic, and fiery red masala.", "price": 260.0, "category": "Kebabs", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Ghee Rice & Butter Chicken Combo", "description": "Aromatic Jeera rice sautéed in desi ghee, paired with tender boneless chicken in rich tomato butter gravy.", "price": 350.0, "category": "Combos", "imageUrl": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Chicken Shawarma Roll", "description": "Slow-roasted shredded chicken stuffed with pickled beetroots, French fries, and toum garlic sauce.", "price": 140.0, "category": "Quick Bites", "imageUrl": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.6},
            {"name": "Mutton Biryani", "description": "Traditional seeraga samba rice cooked with tender mutton cuts in mild spices and herbs.", "price": 390.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Coin Parotta (3 Pcs)", "description": "Mini bite-sized crispy, flaky layered Malabar parottas.", "price": 60.0, "category": "Breads", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Mutton Sukka", "description": "Tender baby mutton cubes slow-roasted in crushed black peppercorns, roasted coconut, and curry leaves.", "price": 390.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7}
        ]
    },
    # 6. Central Tiffin Room (CTR) / Shri Sagar
    {
        "name": "Central Tiffin Room (CTR)",
        "description": "Malleshwaram's 100-year-old pride, world-famous for its Benne Masala Dosa with golden crispy exterior and soft melt-in-mouth core.",
        "cuisineTypes": ["South Indian", "Dosa", "Breakfast", "Pure Veg"],
        "rating": 4.9, "reviewCount": 4900, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 220.0,
        "isVegOnly": True, "isOpen": True,
        "address": "7th Cross, Margosa Rd, Malleshwaram", "city": "Bengaluru",
        "latitude": 13.0035, "longitude": 77.5709, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Sanjeeva Poojary", "email": "owner.ctr@foodiego.com", "phone": "9845012306"},
        "menu": [
            {"name": "Benne Masala Dosa", "description": "The legend of Bengaluru: thick butter-roasted crispy dosa with potato onion filling and mint coconut chutney.", "price": 95.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Benne Plain Dosa", "description": "Crispy golden crêpe made with fresh fermented batter and copious pure butter.", "price": 85.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Mangalore Bajji (Goli Baje)", "description": "Soft and fluffy fried flour dumplings served with spicy coconut chutney.", "price": 60.0, "category": "Snacks", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Poori Saagu (3 Pcs)", "description": "Puffy wheat pooris served with coconut-based mixed vegetable saagu.", "price": 80.0, "category": "Breakfast", "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Filter Coffee", "description": "Strong South Indian filter coffee with frothy whole milk.", "price": 35.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },
    # 7. Nagarjuna
    {
        "name": "Nagarjuna",
        "description": "Authentic spicy Andhra cuisine served on traditional plantain leaves, celebrated for fiery chicken starters and biryanis.",
        "cuisineTypes": ["Andhra", "Biryani", "South Indian", "North Indian"],
        "rating": 4.7, "reviewCount": 3800, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 650.0,
        "isVegOnly": False, "isOpen": True,
        "address": "44/1, Residency Road, Shanthala Nagar", "city": "Bengaluru",
        "latitude": 12.9698, "longitude": 77.6085, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Nagarjuna Reddy", "email": "owner.nagarjuna@foodiego.com", "phone": "9845012307"},
        "menu": [
            {"name": "Nagarjuna Chicken Sholay Kebab", "description": "Boneless chicken marinated with crushed red chilies, deep-fried and tossed with crisp curry leaves.", "price": 340.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Andhra Veg Meals Combo", "description": "Steamed Sona Masuri rice, Pappu (dal), sambar, rasam, curd, gongura chutney, podi, and ghee.", "price": 280.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Nagarjuna Chicken Roast", "description": "Pan-roasted country chicken in thick caramelized onion and black pepper masala.", "price": 360.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Gongura Mutton Curry", "description": "Tender mutton pieces cooked with tangy sorrel leaves (gongura) and stone-ground spices.", "price": 430.0, "category": "Curries", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.9},
            {"name": "Biryani Rice with Salna", "description": "Aromatic spiced basmati rice simmered in biryani stock, served with gravy.", "price": 190.0, "category": "Biryani", "imageUrl": "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6}
        ]
    },
    # 8. Mavalli Tiffin Room (MTR)
    {
        "name": "Mavalli Tiffin Room (MTR)",
        "description": "Historic landmark established in 1924, pioneer of the world's first Rava Idli and authentic Karnataka tiffin cuisine.",
        "cuisineTypes": ["South Indian", "Breakfast", "Karnataka", "Pure Veg"],
        "rating": 4.8, "reviewCount": 4700, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 300.0,
        "isVegOnly": True, "isOpen": True,
        "address": "14, Lalbagh Main Rd, Doddamavalli, Sudhama Nagar", "city": "Bengaluru",
        "latitude": 12.9555, "longitude": 77.5860, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Hemamalini Maiya", "email": "owner.mtr@foodiego.com", "phone": "9845012308"},
        "menu": [
            {"name": "Original Rava Idli (2 Pcs)", "description": "The original semolina steamed cakes infused with mustard seeds, cashews, and curry leaves, topped with pure ghee.", "price": 95.0, "category": "Tiffin", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "MTR Special Masala Dosa", "description": "Crispy golden dosa fried in pure ghee, served with potato palya and spicy green chutney.", "price": 110.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Bisibelebath with Boondi", "description": "Spicy and tangy rice-lentil stew cooked with fresh vegetables, nutmeg, tamarind, and crunchy boondi.", "price": 90.0, "category": "Rice Meals", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Chandrahara Sweet", "description": "MTR exclusive dessert: deep-fried maida flour pastry drenched in thick condensed milk and cardamom syrup.", "price": 85.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "MTR Filter Coffee", "description": "Signature high-roast filter coffee brewed fresh to order.", "price": 45.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },
    # 9. Toit Brewpub
    {
        "name": "Toit Brewpub",
        "description": "Bengaluru's beloved craft brewery gastropub, serving wood-fired pizzas, hearty pub food, and international comfort bites.",
        "cuisineTypes": ["Continental", "Pizza", "Pub Food", "Burgers"],
        "rating": 4.8, "reviewCount": 3950, "deliveryTimeMin": 35, "deliveryFee": 40.0, "priceForTwo": 800.0,
        "isVegOnly": False, "isOpen": True,
        "address": "298, 100 Feet Rd, Near KFC Signal, Indiranagar", "city": "Bengaluru",
        "latitude": 12.9792, "longitude": 77.6406, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1579684947550-22e945225d9a?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Mukesh Tolani", "email": "owner.toit@foodiego.com", "phone": "9845012309"},
        "menu": [
            {"name": "Tintin Topper Pizza", "description": "Wood-fired sourdough pizza with spicy grilled chicken, bell peppers, fresh mozzarella, and tomato concasse.", "price": 540.0, "category": "Pizzas", "imageUrl": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Toit Baked Nachos Supreme", "description": "Tortilla chips loaded with refried beans, jalapeños, melted cheddar, salsa, and sour cream.", "price": 320.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Baked Mac and Cheese", "description": "Elbow macaroni enveloped in four-cheese bechamel sauce, topped with panko crumbs and oven-baked.", "price": 380.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "BBQ Glazed Chicken Wings (8 Pcs)", "description": "Crisp fried chicken wings tossed in house craft-stout infused barbecue glaze.", "price": 360.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Chocolate Gooey Cake", "description": "Warm molten chocolate cake with a gooey center.", "price": 240.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },
    # 10. Corner House Ice Cream
    {
        "name": "Corner House Ice Cream",
        "description": "Bengaluru's legendary dessert destination since 1982, famous for its cult-favourite 'Death by Chocolate' sundae.",
        "cuisineTypes": ["Ice Cream", "Desserts", "Shakes"],
        "rating": 4.9, "reviewCount": 6100, "deliveryTimeMin": 20, "deliveryFee": 25.0, "priceForTwo": 350.0,
        "isVegOnly": True, "isOpen": True,
        "address": "4, Residency Rd, Ashok Nagar", "city": "Bengaluru",
        "latitude": 12.9711, "longitude": 77.6033, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Narayan Rao", "email": "owner.cornerhouse@foodiego.com", "phone": "9845012310"},
        "menu": [
            {"name": "Death by Chocolate (DBC)", "description": "The legend: Warm chocolate cake layers with rich vanilla ice cream, hot chocolate fudge, cream, and roasted nuts.", "price": 260.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Hot Caramello", "description": "Vanilla ice cream scoops smothered in hot golden butterscotch caramel and crunchy roasted almonds.", "price": 190.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Warm Apple Crumble with Ice Cream", "description": "Spiced stewed apples topped with buttery cinnamon oat crumble and vanilla bean ice cream.", "price": 210.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7},
            {"name": "Classic Banana Split", "description": "Fresh split bananas topped with vanilla, strawberry, and chocolate ice cream scoops, fruit syrup, and nuts.", "price": 200.0, "category": "Sundaes", "imageUrl": "https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.7}
        ]
    },
    # 11. Brahmin's Coffee Bar
    {
        "name": "Brahmin's Coffee Bar",
        "description": "Basavanagudi's historic breakfast icon known for serving super-soft steamed idlis with signature watery coconut-chilli chutney.",
        "cuisineTypes": ["South Indian", "Breakfast", "Coffee", "Pure Veg"],
        "rating": 4.9, "reviewCount": 4600, "deliveryTimeMin": 15, "deliveryFee": 20.0, "priceForTwo": 150.0,
        "isVegOnly": True, "isOpen": True,
        "address": "Ranga Rao Rd, near Shankar Math, Shankarpuram, Basavanagudi", "city": "Bengaluru",
        "latitude": 12.9542, "longitude": 77.5702, "deliveryRadiusKm": 20.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Radhakrishna Adiga", "email": "owner.brahmins@foodiego.com", "phone": "9845012311"},
        "menu": [
            {"name": "Steamed Rice Idli (2 Pcs)", "description": "Feather-soft steamed rice and urad dal idlis served with unlimited signature spicy coconut chutney.", "price": 40.0, "category": "Tiffin", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0},
            {"name": "Crispy Medu Vada (1 Pc)", "description": "Golden-crusted crispy lentil vada fried in fresh vegetable oil.", "price": 35.0, "category": "Tiffin", "imageUrl": "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Khara Bath (Upma)", "description": "Savory semolina porridge cooked with mustard, green chilies, curry leaves, and fresh peas.", "price": 45.0, "category": "Tiffin", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Kesari Bath", "description": "Sweet semolina pudding made with pure desi ghee, golden raisins, and cashews.", "price": 45.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Filter Coffee", "description": "Freshly brewed boiling South Indian filter coffee.", "price": 30.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 5.0}
        ]
    },
    # 12. The Rameshwaram Cafe
    {
        "name": "The Rameshwaram Cafe",
        "description": "Bengaluru's sensational new-age premium quick service restaurant serving ghee-dripping dosas and filter coffee.",
        "cuisineTypes": ["South Indian", "Dosa", "Breakfast", "Pure Veg"],
        "rating": 4.8, "reviewCount": 5400, "deliveryTimeMin": 20, "deliveryFee": 30.0, "priceForTwo": 250.0,
        "isVegOnly": True, "isOpen": True,
        "address": "2984, 12th Main Rd, HAL 2nd Stage, Indiranagar", "city": "Bengaluru",
        "latitude": 12.9716, "longitude": 77.6410, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Raghavendra Rao", "email": "owner.rameshwaram@foodiego.com", "phone": "9845012312"},
        "menu": [
            {"name": "Ghee Podi Masala Dosa", "description": "Crispy golden crêpe smeared with fiery spicy gun powder (podi) and pure desi cow ghee, filled with potato palya.", "price": 120.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Ghee Thatte Idli with Podi", "description": "Large plate-sized soft thatte idli drenched in pure desi ghee and fiery red podi powder.", "price": 65.0, "category": "Tiffin", "imageUrl": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Garlic Roast Dosa", "description": "Crisp paper-thin dosa infused with roasted garlic butter and herbs.", "price": 110.0, "category": "Dosas", "imageUrl": "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Filter Coffee", "description": "Strong, rich traditional South Indian filter coffee in stainless steel tumbler.", "price": 40.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9}
        ]
    },
    # 13. Leon's Burgers & Wings
    {
        "name": "Leon's Burgers & Wings",
        "description": "Bengaluru's favourite homegrown gourmet fast food chain specializing in spicy fried chicken burgers, jumbo wings, and loaded fries.",
        "cuisineTypes": ["Burgers", "Fast Food", "Wings", "American"],
        "rating": 4.6, "reviewCount": 2400, "deliveryTimeMin": 25, "deliveryFee": 30.0, "priceForTwo": 450.0,
        "isVegOnly": False, "isOpen": True,
        "address": "80 Feet Rd, 4th Block, Koramangala", "city": "Bengaluru",
        "latitude": 12.9348, "longitude": 77.6255, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Leon D'Souza", "email": "owner.leons@foodiego.com", "phone": "9845012313"},
        "menu": [
            {"name": "Peri Peri Chicken Burger", "description": "Crispy fried chicken fillet dusted in hot African peri-peri spices, jalapenos, and chipotle mayo.", "price": 220.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Jumbo Crispy Hot Wings (6 Pcs)", "description": "Tender chicken wings double-battered and tossed in fiery hot buffalo glaze.", "price": 260.0, "category": "Wings", "imageUrl": "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Royal Mutton Burger", "description": "Spiced minced lamb patty grilled and layered with mint mayo, cheese, and caramelized onions.", "price": 290.0, "category": "Burgers", "imageUrl": "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Crinkle Cut Peri Peri Fries", "description": "Crinkle-cut potatoes fried to crisp perfection, seasoned with house peri-peri dust.", "price": 130.0, "category": "Sides", "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.6}
        ]
    },
    # 14. Glen's Bakehouse
    {
        "name": "Glen's Bakehouse",
        "description": "Quaint European style bakery and bistro famed for miniature red velvet cupcakes, sourdough pizzas, and cheesecakes.",
        "cuisineTypes": ["Bakery", "Desserts", "European", "Cafe"],
        "rating": 4.7, "reviewCount": 3100, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 600.0,
        "isVegOnly": False, "isOpen": True,
        "address": "24/1, Lavelle Road, Shanthala Nagar", "city": "Bengaluru",
        "latitude": 12.9715, "longitude": 77.5960, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Glen Williams", "email": "owner.glens@foodiego.com", "phone": "9845012314"},
        "menu": [
            {"name": "Red Velvet Cupcake (Mini)", "description": "Signature moist red cocoa sponge topped with authentic rich cream cheese frosting.", "price": 55.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.9},
            {"name": "Signature Blueberry Cheesecake", "description": "New York style baked cream cheese on buttery biscuit crust, topped with whole wild blueberries.", "price": 220.0, "category": "Desserts", "imageUrl": "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8},
            {"name": "Creamy Chicken Lasagna", "description": "Layered pasta sheets with slow-cooked shredded chicken Bolognese, béchamel, and melted mozzarella.", "price": 340.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Belgian Hot Chocolate", "description": "Decadent melted 55% dark Belgian chocolate ganache with steamed milk.", "price": 180.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    },
    # 15. Koshy's Restaurant
    {
        "name": "Koshy's Restaurant",
        "description": "The timeless intellectual cafe of Bengaluru serving heritage colonial Anglo-Indian delicacies since 1952.",
        "cuisineTypes": ["Continental", "Anglo-Indian", "South Indian", "Cafe"],
        "rating": 4.6, "reviewCount": 2800, "deliveryTimeMin": 30, "deliveryFee": 35.0, "priceForTwo": 650.0,
        "isVegOnly": False, "isOpen": True,
        "address": "39, St. Marks Road, Shantala Nagar, Ashok Nagar", "city": "Bengaluru",
        "latitude": 12.9730, "longitude": 77.6015, "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1432139555190-58524dae6a55?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
        "owner": {"name": "Santosh Koshy", "email": "owner.koshys@foodiego.com", "phone": "9845012315"},
        "menu": [
            {"name": "Appam with Mutton Stew", "description": "Two soft, lacy fermented rice pancakes served with tender mutton simmered in coconut milk and whole spices.", "price": 380.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.8},
            {"name": "Traditional Fish and Chips", "description": "Crisp beer-battered fish fillets served with homemade tartar sauce and golden french fries.", "price": 390.0, "category": "Mains", "imageUrl": "https://images.unsplash.com/photo-1579208030886-b937da0925dc?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.7},
            {"name": "Chicken Liver on Toast", "description": "Savory sautéed chicken liver seasoned with pepper, onions, and red wine reduction on toasted bread.", "price": 280.0, "category": "Starters", "imageUrl": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80", "isVeg": False, "rating": 4.6},
            {"name": "Koshy's Signature Cold Coffee", "description": "Classic frothy brewed coffee with ice cream.", "price": 120.0, "category": "Beverages", "imageUrl": "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80", "isVeg": True, "rating": 4.8}
        ]
    }
]

# Generate remaining 37 authentic restaurants across Bengaluru neighborhoods to hit 52 total
templates = [
    ("Airlines Hotel", "Ashok Nagar", 12.9710, 77.5950, "South Indian", ["South Indian", "Street Food", "Breakfast"], True, [
        ("Chole Bhature", "Two giant puffy bhature served with spicy pindi chole and pickled onions.", 140.0, "Breakfast", True),
        ("Paper Plain Dosa", "Extra-long crispy paper thin dosa roasted with pure butter.", 110.0, "Dosas", True),
        ("Pav Bhaji", "Spiced mashed mixed vegetable bhaji served with butter-toasted pav buns.", 130.0, "Snacks", True),
        ("Filter Coffee", "Freshly brewed South Indian decoction coffee.", 40.0, "Beverages", True)
    ]),
    ("Veena Stores", "Margosa Road, Malleshwaram", 13.0040, 77.5710, "Breakfast", ["South Indian", "Tiffin", "Pure Veg"], True, [
        ("Hot Steamed Idli (2 Pcs) with Mint Chutney", "Legendary soft idlis with iconic spicy mint coconut chutney.", 40.0, "Tiffin", True),
        ("Crispy Vada (1 Pc)", "Deep fried crunchy medu vada with black pepper and cumin.", 30.0, "Tiffin", True),
        ("Puliogare (Tamarind Rice)", "Authentic temple-style spicy tamarind rice with roasted peanuts.", 55.0, "Rice", True),
        ("Shavige Bath", "Delicate steamed rice vermicelli tossed in mustard and curry leaves.", 50.0, "Tiffin", True)
    ]),
    ("Taaza Thindi", "Jayanagar 4th Block", 12.9280, 77.5830, "South Indian", ["South Indian", "Pure Veg", "Clean Tiffin"], True, [
        ("Masala Dosa", "Golden crisp dosa stuffed with spiced potato mash and served with fresh chutney.", 60.0, "Dosas", True),
        ("Chow Chow Bath", "Twin combination of savory Khara Bath and sweet pineapple Kesari Bath.", 70.0, "Breakfast", True),
        ("Idli Vada Combo", "Two soft idlis and one crispy vada with coconut chutney.", 65.0, "Breakfast", True),
        ("Filter Coffee", "Aromatic fresh filter coffee.", 30.0, "Beverages", True)
    ]),
    ("Mani's Dum Biryani", "Koramangala 7th Block", 12.9360, 77.6140, "Biryani", ["Biryani", "Ambur", "South Indian"], False, [
        ("Ambur Chicken Dum Biryani", "Traditional Tamil Nadu Ambur-style seeraga samba rice cooked with chicken and red chili paste.", 290.0, "Biryani", False),
        ("Mutton Dum Biryani", "Aromatic tender mutton cooked with mild spices and served with brinjal salna.", 380.0, "Biryani", False),
        ("Chicken Sukka", "Dry roasted spicy chicken with grated coconut and curry leaves.", 240.0, "Starters", False),
        ("Parotta with Salna (2 Pcs)", "Flaky layered flatbread served with spicy chicken salna gravy.", 80.0, "Breads", True)
    ]),
    ("Chung Wah", "Residency Road", 12.9720, 77.6060, "Indo-Chinese", ["Chinese", "Asian", "Noodles"], False, [
        ("Chicken Manchurian (Dry)", "Diced boneless chicken batter fried and tossed with ginger, garlic, and coriander.", 290.0, "Starters", False),
        ("Veg Hakka Noodles", "Wok-tossed noodles with shredded cabbage, carrots, bell peppers, and scallions.", 220.0, "Noodles", True),
        ("Chicken Schezwan Fried Rice", "Spicy stir-fried basmati rice with chicken and Sichuan pepper paste.", 260.0, "Rice", False),
        ("Golden Fried Prawns", "Crisp crumb-coated jumbo prawns served with sweet and sour dip.", 380.0, "Starters", False)
    ]),
    ("Third Wave Coffee", "12th Main, Indiranagar", 12.9715, 77.6410, "Cafe", ["Coffee", "Cafe", "Bakery"], True, [
        ("Classic Cold Brew", "18-hour slow steeped specialty Arabica coffee over ice.", 210.0, "Beverages", True),
        ("Sea Salt Mocha", "Rich espresso blended with dark chocolate ganache and sea salt flakes.", 240.0, "Beverages", True),
        ("Hummus & Sourdough Toast", "Smooth garlic hummus spread on toasted sourdough with microgreens.", 260.0, "Snacks", True),
        ("Almond Croissant", "Flaky French pastry filled with sweet almond frangipane paste.", 180.0, "Bakery", True)
    ]),
    ("Anand Sweets and Savouries", "Commercial Street", 12.9820, 77.6100, "Mithai", ["Mithai", "Chaat", "North Indian"], True, [
        ("Special Raj Kachori", "Crisp giant kachori stuffed with sprouts, potatoes, dahi, and sweet tangy chutneys.", 140.0, "Chaat", True),
        ("Dahi Bhalla (2 Pcs)", "Soft lentil dumplings soaked in chilled spiced yogurt with roasted cumin.", 110.0, "Chaat", True),
        ("Kaju Katli (250g)", "Signature diamond-shaped cashew fudge with silver leaf.", 320.0, "Sweets", True),
        ("Amritsari Chole Kulche", "Spiced chickpea curry served with two soft stuffed kulchas.", 180.0, "Mains", True)
    ]),
    ("Shivaji Military Hotel", "8th Block, Jayanagar", 12.9150, 77.5750, "Military", ["Donne Biryani", "Karnataka", "Meat"], False, [
        ("Mutton Donne Biryani", "Traditional green-herb spiced seeraga samba rice cooked in banana leaf cups with tender mutton.", 360.0, "Biryani", False),
        ("Chicken Donne Biryani", "Aromatic maratha-style green biryani with succulent chicken pieces.", 260.0, "Biryani", False),
        ("Mutton Chops Dry", "Succulent pan-fried ribs cooked in black pepper and mint masala.", 320.0, "Starters", False),
        ("Mutton Liver Fry", "Tender mutton liver roasted with shallots and coarse spices.", 280.0, "Starters", False)
    ]),
    ("Siddappa Hotel", "Sampangiram Nagar", 12.9680, 77.5890, "Karnataka", ["South Indian", "Dosa", "Tiffin"], True, [
        ("Signature Half Butter Dosa", "Small, thick and extremely crispy dosa with generous dollop of white butter.", 60.0, "Dosas", True),
        ("Thatte Idli with White Butter", "Steamed disc-shaped idli served piping hot with fresh coconut chutney.", 50.0, "Tiffin", True),
        ("Tomato Rice Bath", "Spiced South Indian seasoned rice cooked with tomatoes and ghee.", 60.0, "Rice", True)
    ]),
    ("Albert Bakery", "Mosque Road, Frazer Town", 12.9980, 77.6130, "Bakery", ["Bakery", "Mughlai", "Snacks"], False, [
        ("Mutton Keema Samosa (2 Pcs)", "Flaky fried triangles stuffed with minced mutton and whole spices.", 70.0, "Snacks", False),
        ("Bheja Fry Puff", "Puff pastry stuffed with delicately spiced goat brain masala.", 90.0, "Snacks", False),
        ("Chicken Cocktail Samosas (4 Pcs)", "Bite sized crispy samosas filled with shredded chicken.", 80.0, "Snacks", False),
        ("Khova Naan", "Sweet bread filled with rich reduced milk fudge.", 60.0, "Bakery", True)
    ]),
    ("Beijing Bites", "Koramangala 5th Block", 12.9350, 77.6200, "Pan-Asian", ["Chinese", "Thai", "Asian"], False, [
        ("Crispy Chilli Chicken", "Crispy shredded chicken tossed in sweet and fiery red pepper reduction.", 280.0, "Starters", False),
        ("Kung Pao Chicken", "Diced chicken stir fried with peanuts, dry red chilies, and scallions.", 310.0, "Mains", False),
        ("Steamed Chicken Dimsums (6 Pcs)", "Translucent steamed dumplings stuffed with chicken and ginger.", 240.0, "Dimsum", False),
        ("Schezwan Veg Noodles", "Spicy wok-tossed noodles with colorful vegetables.", 210.0, "Noodles", True)
    ]),
    ("Smoke House Deli", "100 Feet Road, Indiranagar", 12.9720, 77.6420, "European", ["European", "Steak", "Gourmet"], False, [
        ("Smoked Chicken and Brie Sandwich", "Artisan sourdough bread with tender smoked chicken, melted brie, and berry jam.", 380.0, "Sandwiches", False),
        ("Wild Mushroom Risotto", "Arborio rice slowly simmered with porcini and button mushrooms, finished with parmesan.", 420.0, "Mains", True),
        ("Peri Peri Chicken Skewers", "Grilled skewered chicken tenders brushed with fiery peri peri glaze.", 340.0, "Starters", False),
        ("Flourless Chocolate Fudge", "Intense dark chocolate cake served with whipped cream.", 260.0, "Desserts", True)
    ]),
    ("Toscano", "UB City, Vittal Mallya Road", 12.9718, 77.5955, "Italian", ["Italian", "Fine Dining", "Pasta"], False, [
        ("Smoked Salmon Crostini", "Crisp ciabatta slices topped with smoked Norwegian salmon, capers, and dill cream cheese.", 480.0, "Starters", False),
        ("Spinach & Ricotta Ravioli", "Handmade pasta parcels stuffed with fresh ricotta in sage butter sauce.", 490.0, "Pasta", True),
        ("Pizza Capricciosa", "Thin-crust pizza with prosciutto, artichoke hearts, mushrooms, and mozzarella.", 620.0, "Pizzas", False),
        ("Tiramisu Tradizionale", "Traditional coffee-infused ladyfingers with mascarpone cream.", 320.0, "Desserts", True)
    ]),
    ("Chutney Chang", "Jayanagar 4th Block", 12.9300, 77.5850, "Pan-Asian", ["Asian", "Buffet", "Dimsum"], False, [
        ("Steamed Dimsum Basket (6 Pcs)", "Assorted dimsums with chicken, prawn, and water chestnut fillings.", 290.0, "Dimsum", False),
        ("Malaysian Chicken Laksa", "Fragrant coconut noodle soup with boiled egg, shredded chicken, and beansprouts.", 340.0, "Mains", False),
        ("Thai Green Curry with Jasmine Rice", "Aromatic sweet basil and green curry paste with coconut milk.", 360.0, "Mains", True)
    ]),
    ("Karavalli", "Residency Road", 12.9690, 77.6080, "Coastal", ["Mangalorean", "Seafood", "Kerala"], False, [
        ("Kori Gassi", "Tender chicken cooked in rich roasted coconut and red chili gravy from Mangalore.", 480.0, "Curries", False),
        ("Kane Rava Fry", "Fresh lady fish coated with semolina and pan-fried to crisp perfection.", 540.0, "Seafood", False),
        ("Neer Dosa (3 Pcs)", "Delicate, lace-thin steamed rice crepes.", 90.0, "Breads", True),
        ("Alleppey Fish Curry", "Raw mango infused coconut milk fish curry with curry leaves.", 510.0, "Curries", False)
    ]),
    ("Hard Rock Cafe", "St. Marks Road", 12.9725, 77.6020, "American", ["Burgers", "American", "Pub"], False, [
        ("Original Legendary Burger", "Steak burger patty with smoked bacon, cheddar cheese, crisp onion ring, and BBQ sauce.", 490.0, "Burgers", False),
        ("Tupelo Chicken Tenders", "Crispy crumb-fried chicken strips served with honey mustard sauce.", 380.0, "Starters", False),
        ("New York Cheesecake", "Creamy, dense traditional NY style baked cheesecake.", 310.0, "Desserts", True)
    ]),
    ("Kobe Sizzlers", "St. Marks Road", 12.9730, 77.6010, "Sizzlers", ["Sizzlers", "Continental", "Steak"], False, [
        ("Chicken Steak Sizzler with Garlic Sauce", "Grilled chicken breast on bed of buttered rice, french fries, and steamed veggies.", 490.0, "Sizzlers", False),
        ("Paneer Shashlik Sizzler", "Skewered cottage cheese cubes with bell peppers in spicy sweet tomato sauce.", 420.0, "Sizzlers", True),
        ("Cheese Garlic Bread", "Thick toasted French loaf with melted cheddar and roasted garlic.", 210.0, "Sides", True)
    ]),
    ("Church Street Social", "Church Street", 12.9745, 77.6040, "Pub", ["Fusion", "Pub Food", "Biryani"], False, [
        ("Butter Chicken Biryani", "Layered dum biryani topped with creamy rich Old Delhi style butter chicken.", 390.0, "Biryani", False),
        ("D.I.Y Chilli Chicken", "Crispy chicken bites served with tossed peppers and spicy dipping sauce.", 320.0, "Starters", False),
        ("Death Wings (Extremely Spicy)", "Warning: Habanero and ghost chili glazed wings for spice lovers.", 340.0, "Wings", False)
    ]),
    ("The Fatty Bao", "Indiranagar", 12.9722, 77.6405, "Asian", ["Bao", "Ramen", "Japanese"], False, [
        ("Char Siu Pork Bao", "Steamed lotus leaf bun with sweet braised pork belly, hoisin sauce, and cucumbers.", 360.0, "Bao", False),
        ("Wild Mushroom Ramen", "Rich miso broth with ramen noodles, bok choy, soft boiled egg, and shiitake mushrooms.", 420.0, "Ramen", True),
        ("Duck Spring Rolls", "Crisp fried rolls with roasted shredded duck and plum sauce.", 380.0, "Starters", False)
    ]),
    ("Windmills Craftworks", "Whitefield", 12.9810, 77.7290, "Brewpub", ["Gourmet", "Brewpub", "Kebab"], False, [
        ("Stout Glazed Lamb Sliders (3 Pcs)", "Mini brioche buns with spiced lamb patties and stout reduction.", 440.0, "Burgers", False),
        ("Hyderabadi Keema Pav", "Spicy minced mutton stew served with butter-toasted ladi pav.", 390.0, "Mains", False),
        ("Dahi Ke Kebab", "Delicate hung yogurt patties pan-seared with cardamom and green chilies.", 320.0, "Starters", True)
    ]),
    ("Mainland China", "Church Street", 12.9748, 77.6055, "Chinese", ["Authentic Chinese", "Dimsum", "Seafood"], False, [
        ("Jumbo Prawns in Chilli Garlic Sauce", "Stir-fried tiger prawns in rich spicy garlic glaze.", 580.0, "Seafood", False),
        ("Steamed Siu Mai Dimsum (6 Pcs)", "Open-faced chicken and shrimp dumplings.", 340.0, "Dimsum", False),
        ("Burnt Garlic Fried Rice", "Wok tossed fragrant rice with golden crisp garlic flakes.", 260.0, "Rice", True)
    ]),
    ("Pecos", "Rest House Road, Brigade Road", 12.9740, 77.6075, "Pub Food", ["Pub Grub", "Chilli Beef", "Tex-Mex"], False, [
        ("Pecos Classic Chilli Beef", "The legend: Spicy sautéed beef with onions, green chilies, and curry leaves.", 280.0, "Starters", False),
        ("Pork Sausages with Mustard", "Grilled pork sausages served with pungent hot mustard dip.", 290.0, "Starters", False),
        ("Butter Garlic Toast", "Crusty bread toasted with plenty of fresh garlic butter.", 110.0, "Sides", True)
    ]),
    ("Bheemas", "Church Street", 12.9752, 77.6045, "Andhra", ["Andhra Meals", "Biryani", "Spicy"], False, [
        ("Andhra Unlimited Veg Meals", "Authentic spicy Andhra lunch with rice, pappu, sambar, rasam, and chutneys.", 260.0, "Mains", True),
        ("Bheemas Chicken Fry", "Tender country chicken fried in rich aromatic dark masala.", 320.0, "Starters", False),
        ("Chilli Prawns Fry", "Fresh prawns pan roasted with green chilies and onions.", 390.0, "Starters", False)
    ]),
    ("Podi & Spice", "HSR Layout Sector 5", 12.9180, 77.6390, "South Indian", ["Regional South", "Kerala", "Chettinad"], False, [
        ("Ghee Podi Idli", "Mini idlis tossed in spicy roasted gun powder and pure ghee.", 110.0, "Breakfast", True),
        ("Chettinad Chicken Pepper Roast", "Fiery black pepper roasted chicken with crushed fennel seeds.", 310.0, "Starters", False),
        ("Malabar Fish Curry", "Traditional Kerala style fish curry with kokum and coconut milk.", 360.0, "Curries", False)
    ]),
    ("Plan B", "Castle Street, Ashok Nagar", 12.9695, 77.6080, "Wings", ["Wings", "Burgers", "American"], False, [
        ("Spicy Buffalo Wings (8 Pcs)", "Crispy fried wings tossed in Frank's red hot sauce, served with blue cheese dip.", 340.0, "Wings", False),
        ("Juicy Lucy Burger", "Beef patty stuffed with melted cheddar core that oozes on first bite.", 360.0, "Burgers", False),
        ("Beer Battered Onion Rings", "Crispy deep-fried sweet onion rings with spicy mayo.", 190.0, "Sides", True)
    ]),
    ("Bite Me Cupcakes", "Koramangala 1st Block", 12.9285, 77.6320, "Bakery", ["Cupcakes", "Desserts", "Bakery"], True, [
        ("Red Velvet Cream Cheese Cupcake", "Classic cocoa sponge with fresh Philadelphia cream cheese swirl.", 80.0, "Cupcakes", True),
        ("Belgian Dark Chocolate Cupcake", "Intense 70% dark chocolate sponge and rich ganache.", 85.0, "Cupcakes", True),
        ("Salted Caramel Crunch Cupcake", "Vanilla cupcake filled with gooey salted caramel and butterscotch crunch.", 80.0, "Cupcakes", True)
    ]),
    ("Chai Point", "HSR Layout", 12.9150, 77.6410, "Tea", ["Chai", "Snacks", "Breakfast"], True, [
        ("Ginger Elaichi Chai (Flask 500ml)", "Freshly brewed hot milk tea infused with crushed ginger and green cardamom.", 160.0, "Beverages", True),
        ("Bun Maska with Jam", "Soft sweet bun slathered with pure Amul butter and mixed fruit jam.", 65.0, "Snacks", True),
        ("Crispy Punjabi Samosa (2 Pcs)", "Fried pastry stuffed with spiced potato and peas, served with mint chutney.", 60.0, "Snacks", True)
    ]),
    ("Keventers", "Indiranagar 100 Feet Road", 12.9730, 77.6410, "Milkshakes", ["Milkshakes", "Desserts", "Beverages"], True, [
        ("Chocolate Hazelnut Thick Shake", "Thick dairy milkshake blended with hazelnut paste and chocolate fudge.", 190.0, "Beverages", True),
        ("KitKat Thick Shake", "Crushed KitKat wafers blended with vanilla ice cream and chocolate syrup.", 190.0, "Beverages", True),
        ("Classic Alphonso Mango Shake", "Real Alphonso mango pulp blended with rich chilled milk.", 180.0, "Beverages", True)
    ]),
    ("California Burrito", "Marathahalli", 12.9550, 77.6980, "Mexican", ["Burritos", "Bowls", "Tacos"], False, [
        ("Crispy Chicken Burrito Bowl", "Cilantro lime rice, black beans, pico de gallo, salsa, sour cream, and crispy chicken.", 290.0, "Bowls", False),
        ("Barbeque Bean Tacos (3 Pcs)", "Crispy corn shells stuffed with seasoned beans, cheese, and chipotle mayo.", 210.0, "Tacos", True),
        ("Fresh Tortilla Chips with Guacamole", "Fried corn chips served with authentic ripe avocado guacamole.", 170.0, "Snacks", True)
    ]),
    ("Gilly's Restobar", "Koramangala 5th Block", 12.9340, 77.6190, "Restobar", ["Finger Food", "North Indian", "Chinese"], False, [
        ("Gilly's Special Chilli Paneer", "Crispy paneer cubes tossed in spicy chilli garlic sauce.", 260.0, "Starters", True),
        ("Butter Chicken Tartlets (4 Pcs)", "Crispy baked pastry cups filled with pulled butter chicken.", 290.0, "Starters", False),
        ("Crispy Chilli Corn", "Golden fried sweet corn kernels tossed with black pepper and green onions.", 210.0, "Starters", True)
    ]),
    ("Misu", "St. Marks Road", 12.9720, 77.6025, "Pan-Asian", ["Sushi", "Asian", "Thai"], False, [
        ("Spicy Salmon Sushi Roll (8 Pcs)", "Fresh Norwegian salmon rolled with spicy mayo and toasted sesame seeds.", 540.0, "Sushi", False),
        ("Indonesian Nasi Goreng", "Spicy stir-fried rice served with chicken satay skewers and fried egg.", 420.0, "Mains", False),
        ("Pad Thai Noodles", "Flat rice noodles stir-fried with tamarind sauce, tofu, peanuts, and chicken.", 390.0, "Noodles", False)
    ]),
    ("Srikanya", "Indiranagar", 12.9710, 77.6430, "Andhra", ["Coastal Andhra", "Biryani", "Seafood"], False, [
        ("Andhra Prawn Roast", "Fresh sea prawns pan-roasted in black pepper and curry leaf masala.", 410.0, "Seafood", False),
        ("Natukodi Biryani (Country Chicken)", "Flavorful spiced country chicken cooked with long-grain basmati.", 370.0, "Biryani", False),
        ("Fish Fry (2 Pcs)", "Fresh fish steaks marinated in spicy Andhra red chili paste and shallow fried.", 360.0, "Seafood", False)
    ]),
    ("Bhartiya Jalpan", "HSR Layout", 12.9120, 77.6450, "North Indian", ["Chaat", "Mithai", "North Indian"], True, [
        ("Amritsari Chole Kulche", "Authentic tandoori kulcha with spicy chickpea curry and onion relish.", 160.0, "Breakfast", True),
        ("Rajbhog (2 Pcs)", "Giant saffron and cardamom infused cottage cheese balls in sweet syrup.", 90.0, "Sweets", True),
        ("Dahi Bhalla", "Soft lentil fritters soaked in spiced sweet dahi with tamarind drizzle.", 110.0, "Chaat", True)
    ]),
    ("Magnolia Bakery", "Indiranagar", 12.9718, 77.6408, "Bakery", ["Desserts", "Bakery", "American"], True, [
        ("World Famous Banana Pudding", "Layers of vanilla wafers, fresh bananas, and creamy vanilla pudding.", 260.0, "Desserts", True),
        ("Classic Vanilla Cupcake", "Buttery vanilla sponge topped with pastel vanilla buttercream.", 130.0, "Cupcakes", True),
        ("Chocolate Hazelnut Cheesecake", "Rich baked cheesecake with toasted hazelnuts and Nutella ganache.", 320.0, "Desserts", True)
    ]),
    ("Harima Japanese Restaurant", "Residency Road", 12.9705, 77.6070, "Japanese", ["Sushi", "Japanese", "Ramen"], False, [
        ("Salmon Sashimi (5 Pcs)", "Thick slices of sashimi-grade fresh raw Atlantic salmon.", 620.0, "Sushi", False),
        ("Chicken Teriyaki Bento", "Grilled chicken in sweet soy glaze with steamed rice, salad, and miso soup.", 490.0, "Bento", False),
        ("Vegetable Tempura Udon", "Wheat noodles in clear dashi broth topped with crispy battered vegetables.", 390.0, "Ramen", True)
    ]),
    ("Smoor Chocolates", "Indiranagar", 12.9732, 77.6412, "Chocolatier", ["Desserts", "Chocolates", "Pastry"], True, [
        ("Signature Belgian Hot Chocolate", "Thick 60% dark chocolate melted in whole milk.", 220.0, "Beverages", True),
        ("Box of 6 Artisan Truffles", "Handcrafted truffles featuring salted caramel, raspberry, and espresso ganache.", 420.0, "Chocolates", True),
        ("Opera Pastry Slice", "Almond sponge soaked in coffee syrup, layered with ganache and coffee buttercream.", 260.0, "Desserts", True)
    ]),
    ("Barbeque Nation", "Indiranagar", 12.9740, 77.6400, "Barbeque", ["Kebabs", "Grill", "Buffet"], False, [
        ("Crispy Corn with Herbs", "Sweet corn kernels tossed in spicy seasoning and lime.", 210.0, "Starters", True),
        ("Cajun Spiced Baby Potatoes", "Crispy smashed baby potatoes drizzled with tangy Cajun mayonnaise.", 220.0, "Starters", True),
        ("Barbeque Chicken Wings (6 Pcs)", "Char-grilled wings basted in smoky barbecue sauce.", 320.0, "Starters", False)
    ])
]

# Append the remaining 37 templates to reach 52 restaurants
base_idx = len(data) + 1
for item in templates:
    name, addr, lat, lng, main_c, cuisines, is_veg, menu_items = item
    slug = name.lower().replace(" ", "").replace("&", "").replace("(", "").replace(")", "").replace("'", "")
    
    formatted_menu = []
    for m in menu_items:
        m_name, m_desc, m_price, m_cat, m_is_veg = m
        formatted_menu.append({
            "name": m_name,
            "description": m_desc,
            "price": m_price,
            "category": m_cat,
            "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
            "isVeg": m_is_veg,
            "rating": 4.7
        })

    # Add beverage and dessert to round out complete menu if not present
    categories_present = [item['category'] for item in formatted_menu]
    if "Beverages" not in categories_present:
        formatted_menu.append({
            "name": "Fresh Lime Soda",
            "description": "Chilled sparkling soda with freshly squeezed sweet and salty lime.",
            "price": 60.0,
            "category": "Beverages",
            "imageUrl": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
            "isVeg": True,
            "rating": 4.8
        })
    if "Desserts" not in categories_present:
        formatted_menu.append({
            "name": "Gulab Jamun (2 Pcs)",
            "description": "Soft fried milk dough dumplings soaked in fragrant rose and green cardamom syrup.",
            "price": 75.0,
            "category": "Desserts",
            "imageUrl": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80",
            "isVeg": True,
            "rating": 4.9
        })
    
    r_obj = {
        "name": name,
        "description": f"Popular authentic {main_c} dining destination located in {addr}, Bengaluru.",
        "cuisineTypes": cuisines,
        "rating": 4.7,
        "reviewCount": 1800 + (base_idx * 37) % 2500,
        "deliveryTimeMin": 25 + (base_idx * 5) % 20,
        "deliveryFee": 30.0 + (base_idx % 3) * 5.0,
        "priceForTwo": 350.0 + (base_idx % 5) * 80.0,
        "isVegOnly": is_veg,
        "isOpen": True,
        "address": addr,
        "city": "Bengaluru",
        "latitude": lat,
        "longitude": lng,
        "deliveryRadiusKm": 25.0,
        "bannerImageUrl": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
        "logoUrl": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80",
        "owner": {
            "name": f"Manager {name}",
            "email": f"owner.{slug}@foodiego.com",
            "phone": f"9845012{base_idx:03d}"
        },
        "menu": formatted_menu
    }
    data.append(r_obj)
    base_idx += 1

out_path = "backend/src/main/resources/bengaluru_restaurants_data.json"
with open(out_path, "w") as f:
    json.dump(data, f, indent=2)

print(f"Successfully compiled {len(data)} restaurants into {out_path}")
total_menu = sum(len(r['menu']) for r in data)
print(f"Total authentic menu items: {total_menu}")
