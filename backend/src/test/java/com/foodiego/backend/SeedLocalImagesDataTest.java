package com.foodiego.backend;

import com.foodiego.backend.models.ApprovalStatus;
import com.foodiego.backend.models.MenuItem;
import com.foodiego.backend.models.Restaurant;
import com.foodiego.backend.repository.MenuItemRepository;
import com.foodiego.backend.repository.RestaurantRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
public class SeedLocalImagesDataTest {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Test
    public void seedTwentyRestaurantsWithTenItemsEach() {
        System.out.println("==================================================================");
        System.out.println(">>> SEEDING 20 RESTAURANTS WITH 10 LOCAL IMAGE MENU ITEMS EACH...");
        System.out.println("==================================================================");

        // 1. Clean existing restaurants and menu items to guarantee fresh 20 restaurants
        menuItemRepository.deleteAll();
        restaurantRepository.deleteAll();

        List<RestaurantSeed> seeds = getRestaurantSeeds();
        int totalRestaurants = 0;
        int totalMenuItems = 0;

        for (RestaurantSeed seed : seeds) {
            Restaurant restaurant = Restaurant.builder()
                    .name(seed.name)
                    .slug(seed.name.toLowerCase().replaceAll("[^a-z0-9]+", "-"))
                    .description(seed.description)
                    .cuisineTypes(seed.cuisines)
                    .rating(seed.rating)
                    .reviewCount(seed.reviewCount)
                    .deliveryTimeMin(seed.deliveryTime)
                    .deliveryFee(35.0)
                    .priceForTwo(seed.priceForTwo)
                    .isVegOnly(seed.isVegOnly)
                    .isOpen(true)
                    .isActive(true)
                    .approvalStatus(ApprovalStatus.APPROVED)
                    .verificationStatus("VERIFIED")
                    .address(seed.address)
                    .city("Bengaluru")
                    .state("Karnataka")
                    .country("India")
                    .latitude(seed.lat)
                    .longitude(seed.lng)
                    .deliveryRadiusKm(12.0)
                    .bannerImageUrl(seed.image)
                    .logoUrl(seed.image)
                    .images(List.of(seed.image))
                    .openingTime("08:00 AM")
                    .closingTime("11:30 PM")
                    .prepTimeMin(20)
                    .phone("+91 80 4123 4567")
                    .email("contact@" + seed.name.toLowerCase().replaceAll("[^a-z0-9]", "") + ".com")
                    .createdAt(Instant.now())
                    .updatedAt(Instant.now())
                    .build();

            Restaurant savedRest = restaurantRepository.save(restaurant);
            totalRestaurants++;

            List<ItemSeed> items = seed.items;
            assertEquals(10, items.size(), "Each restaurant must have exactly 10 menu items");

            for (ItemSeed item : items) {
                MenuItem menuItem = MenuItem.builder()
                        .restaurantId(savedRest.getId())
                        .name(item.name)
                        .itemName(item.name)
                        .description(item.description)
                        .price(item.price)
                        .currency("INR")
                        .category(item.category)
                        .foodType(item.isVeg ? "VEG" : "NON_VEG")
                        .isVeg(item.isVeg)
                        .isAvailable(true)
                        .imageUrl(item.image)
                        .rating(4.5)
                        .build();

                menuItemRepository.save(menuItem);
                totalMenuItems++;
            }
        }

        System.out.println("==================================================================");
        System.out.println(">>> SEED COMPLETED SUCCESSFULLY!");
        System.out.println(">>> Total Restaurants Inserted: " + totalRestaurants);
        System.out.println(">>> Total Menu Items Inserted: " + totalMenuItems);
        System.out.println("==================================================================");

        assertEquals(20, totalRestaurants);
        assertEquals(200, totalMenuItems);
    }

    private static class RestaurantSeed {
        String name;
        String description;
        List<String> cuisines;
        Double rating;
        Integer reviewCount;
        Integer deliveryTime;
        Double priceForTwo;
        boolean isVegOnly;
        String address;
        Double lat;
        Double lng;
        String image;
        List<ItemSeed> items;

        RestaurantSeed(String name, String description, List<String> cuisines, Double rating,
                       Integer reviewCount, Integer deliveryTime, Double priceForTwo, boolean isVegOnly,
                       String address, Double lat, Double lng, String image, List<ItemSeed> items) {
            this.name = name;
            this.description = description;
            this.cuisines = cuisines;
            this.rating = rating;
            this.reviewCount = reviewCount;
            this.deliveryTime = deliveryTime;
            this.priceForTwo = priceForTwo;
            this.isVegOnly = isVegOnly;
            this.address = address;
            this.lat = lat;
            this.lng = lng;
            this.image = image;
            this.items = items;
        }
    }

    private static class ItemSeed {
        String name;
        String category;
        Double price;
        boolean isVeg;
        String image;
        String description;

        ItemSeed(String name, String category, Double price, boolean isVeg, String image, String description) {
            this.name = name;
            this.category = category;
            this.price = price;
            this.isVeg = isVeg;
            this.image = image;
            this.description = description;
        }
    }

    private List<RestaurantSeed> getRestaurantSeeds() {
        List<RestaurantSeed> list = new ArrayList<>();

        // 1. Meghana Foods
        list.add(new RestaurantSeed(
                "Meghana Foods",
                "Authentic Andhra style spiced biryanis and coastal starters cooked with royal dum technique.",
                List.of("Biryani", "Andhra", "North Indian", "Chinese"),
                4.6, 3840, 28, 500.0, false,
                "124, 1st Cross, KHB Colony, 5th Block, Koramangala, Bengaluru, Karnataka 560095",
                12.9352, 77.6245,
                "/images/restaurants/meghana-foods.jpg",
                List.of(
                        new ItemSeed("Meghana Special Chicken Biryani", "Biryani", 330.0, false, "/images/menu/meghana-special-biryani.jpg", "Signature spiced dum biryani topped with boneless chicken pieces and rich gravy."),
                        new ItemSeed("Meghana Chicken Biryani", "Biryani", 290.0, false, "/images/menu/meghana-chicken-biryani.jpg", "Aromatic basmati rice slow cooked with bone chicken and Andhra ground spices."),
                        new ItemSeed("Meghana Boneless Chicken Biryani", "Biryani", 310.0, false, "/images/menu/meghana-boneless-biryani.jpg", "Tender succulent boneless chicken layered with fragrant basmati dum rice."),
                        new ItemSeed("Meghana Guntur Chicken", "Starters", 280.0, false, "/images/menu/meghana-guntur-chicken.jpg", "Spicy coastal starter tossed with fiery Guntur red chillies and curry leaves."),
                        new ItemSeed("Meghana Kodi Vepudu", "Starters", 270.0, false, "/images/menu/meghana-kodi-vepudu.jpg", "Traditional Andhra village style dry roasted chicken fry."),
                        new ItemSeed("Meghana Palnadu Chicken", "Starters", 275.0, false, "/images/menu/meghana-palnadu-chicken.jpg", "Regional Palnadu style pan-seared chicken with green peppercorn spice paste."),
                        new ItemSeed("Meghana Royal Chicken", "Starters", 295.0, false, "/images/menu/meghana-royal-chicken.jpg", "Chef's royal recipe tossed with roasted cashews and aromatic spices."),
                        new ItemSeed("Paneer Biryani", "Biryani", 250.0, true, "/images/menu/paneer-biryani.jpg", "Soft malai paneer cubes marinated in yogurt and saffron dum rice."),
                        new ItemSeed("Mutton Biryani", "Biryani", 390.0, false, "/images/menu/mutton-biryani.jpg", "Slow simmered tender mutton pieces in aromatic dum basmati rice."),
                        new ItemSeed("Crispy Chicken 65", "Starters", 260.0, false, "/images/menu/chicken-65.jpg", "Deep fried spiced chicken chunks with crispy exterior and juicy center.")
                )
        ));

        // 2. Nagarjuna Restaurant
        list.add(new RestaurantSeed(
                "Nagarjuna Restaurant",
                "Legendary Andhra cuisine since 1984 famous for fiery meals, sholay kebabs and dum biryani.",
                List.of("Andhra", "Biryani", "South Indian"),
                4.7, 4210, 25, 600.0, false,
                "44/1, Residency Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560025",
                12.9719, 77.6070,
                "/images/restaurants/nagarjuna.jpg",
                List.of(
                        new ItemSeed("Nagarjuna Andhra Meals", "South Indian", 260.0, true, "/images/menu/nagarjuna-andhra-meals.jpg", "Banana leaf spread with hot rice, pappu dal, gun powder, ghee, rasam, and sambar."),
                        new ItemSeed("Nagarjuna Chicken Biryani", "Biryani", 320.0, false, "/images/menu/nagarjuna-chicken-biryani.jpg", "Classic Andhra style dum biryani with marinated tender chicken and salan."),
                        new ItemSeed("Nagarjuna Kebab Biryani", "Biryani", 340.0, false, "/images/menu/nagarjuna-kebab-biryani.jpg", "Fragrant saffron rice topped with crispy spiced chicken kebabs."),
                        new ItemSeed("Nagarjuna Lollipop Biryani", "Biryani", 350.0, false, "/images/menu/nagarjuna-lollipop-biryani.jpg", "Dum biryani paired with succulent chicken lollipops."),
                        new ItemSeed("Nagarjuna Sholay Biryani", "Biryani", 330.0, false, "/images/menu/nagarjuna-sholay-biryani.jpg", "Fiery chicken sholay chunks infused inside long grain basmati rice."),
                        new ItemSeed("Nagarjuna Veg Biryani", "Biryani", 240.0, true, "/images/menu/nagarjuna-veg-biryani.jpg", "Seasonal fresh garden vegetables and paneer cooked in aromatic dum spices."),
                        new ItemSeed("Nagarjuna Chicken 65", "Starters", 290.0, false, "/images/menu/nagarjuna-chicken-65.jpg", "All-time favorite red spiced crunchy chicken with tossed chillies."),
                        new ItemSeed("Nagarjuna Chicken Kebab", "Starters", 280.0, false, "/images/menu/nagarjuna-chicken-kebab.jpg", "Golden fried chicken kebab with hint of crushed coriander and lime."),
                        new ItemSeed("Nagarjuna Chicken Roast", "Starters", 295.0, false, "/images/menu/nagarjuna-chicken-roast.jpg", "Pan-roasted country chicken in thick caramelized onion and pepper masala."),
                        new ItemSeed("Nagarjuna Chilli Chicken", "Starters", 285.0, false, "/images/menu/nagarjuna-chilli-chicken.jpg", "Green chilli infused fiery wok-tossed chicken appetizer.")
                )
        ));

        // 3. Hotel Empire
        list.add(new RestaurantSeed(
                "Hotel Empire",
                "The Taste of Bangalore! Iconic late-night eatery celebrated for butter chicken, coin parotta and kebabs.",
                List.of("North Indian", "Mughlai", "Biryani", "Kebabs"),
                4.4, 5120, 30, 550.0, false,
                "36, Church Street, Shanthala Nagar, Central Bangalore, Bengaluru, Karnataka 560001",
                12.9750, 77.6050,
                "/images/restaurants/empire.jpg",
                List.of(
                        new ItemSeed("Empire Chicken Biryani", "Biryani", 280.0, false, "/images/menu/empire-chicken-biryani.jpg", "Authentic Empire dum biryani packed with flavors, whole spices and tender chicken."),
                        new ItemSeed("Empire Boneless Biryani", "Biryani", 310.0, false, "/images/menu/empire-boneless-biryani.jpg", "Boneless chicken marinated in spiced yogurt layered over fragrant rice."),
                        new ItemSeed("Empire Special Kebab", "Kebabs", 260.0, false, "/images/menu/empire-special-kebab.jpg", "The legendary Empire red kebab fried to crispy perfection."),
                        new ItemSeed("Empire Tandoori Chicken", "Kebabs", 320.0, false, "/images/menu/empire-tandoori-chicken.jpg", "Clay-oven grilled half chicken with charred smoky crust."),
                        new ItemSeed("Empire Pepper Chicken", "Starters", 270.0, false, "/images/menu/empire-pepper-chicken.jpg", "Crushed Malabar black pepper dry roasted chicken with curry leaves."),
                        new ItemSeed("Empire Chilli Chicken", "Starters", 265.0, false, "/images/menu/empire-chilli-chicken.jpg", "Indo-Chinese street style tangy spicy tossed chicken."),
                        new ItemSeed("Empire Butter Chicken", "Main Course", 290.0, false, "/images/menu/empire-butter-chicken.jpg", "Velvety butter gravy with shredded tandoori chicken and dried fenugreek."),
                        new ItemSeed("Empire Ghee Rice", "Rice", 180.0, true, "/images/menu/empire-ghee-rice.jpg", "Rich pure desi ghee rice garnished with fried golden onions and cashews."),
                        new ItemSeed("Empire Chicken Fried Rice", "Chinese", 230.0, false, "/images/menu/empire-chicken-fried-rice.jpg", "Wok-tossed basmati rice with shredded chicken, eggs, and spring onion."),
                        new ItemSeed("Empire Egg Fried Rice", "Chinese", 200.0, false, "/images/menu/empire-egg-fried-rice.jpg", "Classic Chinese wok rice with scrambled farm eggs and aromatic pepper.")
                )
        ));

        // 4. Truffles
        list.add(new RestaurantSeed(
                "Truffles",
                "Bangalore's beloved American bistro famed for monster burgers, creamy pastas and decadent desserts.",
                List.of("American", "Burgers", "Italian", "Desserts"),
                4.6, 6200, 25, 500.0, false,
                "28, 4th 'B' Cross, Koramangala 5th Block, Bengaluru, Karnataka 560095",
                12.9344, 77.6189,
                "/images/restaurants/truffles.jpg",
                List.of(
                        new ItemSeed("Truffles Chicken Cheese Burger", "Burgers", 240.0, false, "/images/menu/truffles-chicken-cheese-burger.jpg", "Signature handcrafted patty layered with melted cheese, lettuce, and homemade relish."),
                        new ItemSeed("American Crispy Burger", "Burgers", 220.0, false, "/images/menu/american-crispy-burger.jpg", "Golden crumb-fried crispy patty topped with caramelized onions and mayo."),
                        new ItemSeed("Chicken Fillet Burger", "Burgers", 235.0, false, "/images/menu/chicken-fillet-burger.jpg", "Whole breast fillet grilled with rosemary garlic herb butter."),
                        new ItemSeed("Chilli Cheese Burger", "Burgers", 210.0, true, "/images/menu/chilli-cheese-burger.jpg", "Spicy green jalapeno and cheddar cheese stuffed vegetarian patty."),
                        new ItemSeed("Truffles Arrabiata Pasta", "Pastas", 260.0, true, "/images/menu/truffles-arrabiata.jpg", "Penne tossed in fiery Italian plum tomato sauce with fresh basil and parmesan."),
                        new ItemSeed("Truffles Egg Wrap", "Snacks", 180.0, false, "/images/menu/truffles-egg-wrap.jpg", "Double egg scramble with pickled vegetables wrapped in soft tortilla."),
                        new ItemSeed("Truffles Tandoori Sandwich", "Sandwiches", 200.0, false, "/images/menu/truffles-tandoori-sandwich.jpg", "Grilled multigrain bread loaded with smoked chicken and tandoori spread."),
                        new ItemSeed("Truffles Rocky Road", "Desserts", 190.0, true, "/images/menu/truffles-rocky-road.jpg", "Decadent dark chocolate dessert loaded with nuts, fudge, and chocolate drizzle."),
                        new ItemSeed("Chocolate Brownie", "Desserts", 150.0, true, "/images/menu/chocolate-brownie.jpg", "Warm gooey Belgian chocolate brownie served with hot fudge sauce."),
                        new ItemSeed("Dutch Chocolate Cake", "Desserts", 160.0, true, "/images/menu/chocolate-cake.jpg", "Layers of moist cocoa sponge sandwiched with rich ganache frosting.")
                )
        ));

        // 5. The Rameshwaram Cafe
        list.add(new RestaurantSeed(
                "The Rameshwaram Cafe",
                "Bangalore's viral pure-veg breakfast phenomenon known for ghee-soaked podi idlis and crispy dosas.",
                List.of("South Indian", "Pure Veg", "Breakfast", "Fast Food"),
                4.8, 7800, 20, 300.0, true,
                "2984, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560008",
                12.9716, 77.6412,
                "/images/restaurants/rameshwaram-cafe.jpg",
                List.of(
                        new ItemSeed("Ghee Pudi Idli", "South Indian", 110.0, true, "/images/menu/ghee-pudi-idli.jpg", "Steamed soft idlis drenched in pure ghee and dusted with aromatic gun powder."),
                        new ItemSeed("Ghee Pudi Masala Dosa", "South Indian", 150.0, true, "/images/menu/ghee-pudi-masala-dosa.jpg", "Golden crispy red dosa smeared with spice podi, potato saagu, and lashings of ghee."),
                        new ItemSeed("Ghee Thatte Idli", "South Indian", 90.0, true, "/images/menu/ghee-thatte-idli.jpg", "Wide fluffy plate idli topped with spicy chutney pudi and melting butter."),
                        new ItemSeed("Ghee Masala Dosai", "South Indian", 140.0, true, "/images/menu/ghee-masala-dosai.jpg", "Traditional ghee roasted dosa served with thick coconut chutney."),
                        new ItemSeed("Garlic Roast Dosa", "South Indian", 145.0, true, "/images/menu/garlic-roast-dosa.jpg", "Pungent roasted garlic chili paste smeared on crunchy golden dosa."),
                        new ItemSeed("Benne Masala Dosa", "South Indian", 135.0, true, "/images/menu/benne-masala-dosa.jpg", "Davanagere style white butter dosa with aromatic spiced potato mash."),
                        new ItemSeed("Butter Masala Dosa", "South Indian", 130.0, true, "/images/menu/butter-masala-dosa.jpg", "Crispy exterior dosa roasted with creamy Amul butter."),
                        new ItemSeed("Idli Vada Combo", "South Indian", 100.0, true, "/images/menu/idli-vada.jpg", "Pair of cloud-soft idlis with one deep-fried crunchy medu vada."),
                        new ItemSeed("Bisibele Bath", "South Indian", 95.0, true, "/images/menu/bisibele-bath.jpg", "Hot spiced lentil rice cooked with vegetables, ghee, and roasted cashews."),
                        new ItemSeed("Khara Bath", "South Indian", 70.0, true, "/images/menu/khara-bath.jpg", "Savory semolina upma tempered with mustard, curry leaves, and veggies.")
                )
        ));

        // 6. Vidyarthi Bhavan
        list.add(new RestaurantSeed(
                "Vidyarthi Bhavan",
                "Heritage South Indian institution serving world-famous crispy, golden, thick masala dosas since 1943.",
                List.of("South Indian", "Pure Veg", "Breakfast"),
                4.8, 8900, 25, 200.0, true,
                "32, Gandhi Bazaar Main Road, Basavanagudi, Bengaluru, Karnataka 560004",
                12.9450, 77.5700,
                "/images/restaurants/vidyarthi-bhavan.jpg",
                List.of(
                        new ItemSeed("VB Masale Dose", "South Indian", 85.0, true, "/images/menu/masale-dose.jpg", "The signature thick, crunchy brown dosa with signature red chutney and potato stuffing."),
                        new ItemSeed("VB Plain Dose", "South Indian", 70.0, true, "/images/menu/plain-dose.jpg", "Crisp plain roasted golden dosa served with limitless green chutney."),
                        new ItemSeed("Kesari Bath", "South Indian", 55.0, true, "/images/menu/kesari-bath.jpg", "Sweet saffron semolina dessert cooked in pure ghee with raisins and cashews."),
                        new ItemSeed("Khara Bath", "South Indian", 55.0, true, "/images/menu/khara-bath.jpg", "Spicy savory sooji bath prepared with heritage Vidyarthi Bhavan spices."),
                        new ItemSeed("Uddin Vade", "South Indian", 50.0, true, "/images/menu/uddin-vade.jpg", "Deep fried crispy black gram doughnut with whole black peppercorns."),
                        new ItemSeed("Rava Idli", "South Indian", 65.0, true, "/images/menu/rava-idli.jpg", "Steamed roasted sooji cake with mustard seeds, carrot, and green chili."),
                        new ItemSeed("Benne Plain Dosa", "South Indian", 75.0, true, "/images/menu/benne-plain-dosa.jpg", "Simple yet decadent plain dosa enriched with fresh country butter."),
                        new ItemSeed("Butter Plain Dosa", "South Indian", 75.0, true, "/images/menu/butter-plain-dosa.jpg", "Golden brown thin dosa toasted with dollops of melted butter."),
                        new ItemSeed("Steamed Idli (2 Pcs)", "South Indian", 45.0, true, "/images/menu/idli.jpg", "Pair of classic steamed rice cakes served with fresh coconut chutney."),
                        new ItemSeed("Crispy Vada", "South Indian", 45.0, true, "/images/menu/vada.jpg", "Golden fried lentil fritter with crunchy shell and fluffy soft interior.")
                )
        ));

        // 7. CTR - Shri Sagar
        list.add(new RestaurantSeed(
                "CTR - Shri Sagar",
                "Malleshwaram's 100-year-old landmark celebrated for heavenly crispy Benne Masala Dosa.",
                List.of("South Indian", "Pure Veg", "Snacks"),
                4.7, 6500, 22, 250.0, true,
                "7th Cross, Margosa Road, Malleshwaram, Bengaluru, Karnataka 560003",
                13.0033, 77.5683,
                "/images/restaurants/ctr.jpg",
                List.of(
                        new ItemSeed("CTR Benne Masala Dosa", "South Indian", 95.0, true, "/images/menu/benne-masala-dosa.jpg", "Crisp on the outside, soft inside, cooked in generous white butter with potato filling."),
                        new ItemSeed("CTR Benne Plain Dosa", "South Indian", 80.0, true, "/images/menu/benne-plain-dosa.jpg", "Mouth-watering golden butter plain dosa with chutney."),
                        new ItemSeed("Golden Masala Dosa", "South Indian", 85.0, true, "/images/menu/masala-dosa.jpg", "Crispy roasted rice crepe folded over flavorful potato palya."),
                        new ItemSeed("Sponge Set Dosa", "South Indian", 75.0, true, "/images/menu/set-dosa.jpg", "Trio of pillow-soft fluffy dosas served with mixed vegetable saagu."),
                        new ItemSeed("Malleshwaram Khara Bath", "South Indian", 50.0, true, "/images/menu/khara-bath.jpg", "Rich spiced upma made with broken semolina and country vegetables."),
                        new ItemSeed("Pineapple Kesari Bath", "South Indian", 55.0, true, "/images/menu/kesari-bath.jpg", "Mouth melting pineapple infused sooji halwa in desi ghee."),
                        new ItemSeed("Idli Vada Plate", "South Indian", 70.0, true, "/images/menu/idli-vada.jpg", "One fluffy steamed idli and one hot crispy medu vada with hot sambar."),
                        new ItemSeed("Medu Vada", "South Indian", 40.0, true, "/images/menu/vada.jpg", "Crunchy exterior lentil dumpling spiced with fresh ginger and curry leaves."),
                        new ItemSeed("Special Mysore Pak", "Desserts", 90.0, true, "/images/menu/mysore-pak.jpg", "Traditional ghee dripping gram flour sweet confection."),
                        new ItemSeed("Hot Gulab Jamun", "Desserts", 60.0, true, "/images/menu/gulab-jamun.jpg", "Juicy milk solid dumplings soaked in cardamom rose syrup.")
                )
        ));

        // 8. Toit Brewpub
        list.add(new RestaurantSeed(
                "Toit Brewpub",
                "Pioneering Indiranagar gastro-pub pairing wood-fired artisanal pizzas with gourmet pub grub.",
                List.of("Italian", "American", "Pizzas", "Burgers"),
                4.7, 5400, 35, 900.0, false,
                "298, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
                12.9790, 77.6405,
                "/images/restaurants/toit.jpg",
                List.of(
                        new ItemSeed("Artisanal Margherita Pizza", "Pizzas", 420.0, true, "/images/menu/margherita-pizza.jpg", "San Marzano tomato sauce, fresh buffalo mozzarella, and aromatic sweet basil."),
                        new ItemSeed("Baked Classic Lasagna", "Pastas", 460.0, false, "/images/menu/lasagna.jpg", "Layers of handmade pasta, slow cooked meat ragu, bechamel, and melted parmesan."),
                        new ItemSeed("Spicy Buffalo Chicken Wings", "Starters", 340.0, false, "/images/menu/chicken-wings.jpg", "Crispy chicken wings tossed in tangy cayenne pepper hot sauce with blue cheese dip."),
                        new ItemSeed("Handcrafted Chicken Burger", "Burgers", 380.0, false, "/images/menu/chicken-burger.jpg", "Grilled chicken mince patty, smoked bacon jam, cheddar, and house mustard."),
                        new ItemSeed("Gourmet Lamb Burger", "Burgers", 450.0, false, "/images/menu/lamb-burger.jpg", "Char-grilled minced lamb patty with mint tzatziki and caramelized onions."),
                        new ItemSeed("Loaded Classic Nachos", "Starters", 320.0, true, "/images/menu/classic-nachos.jpg", "Tortilla chips stacked with refried beans, cheddar sauce, jalapenos, and salsa."),
                        new ItemSeed("Penne Arrabiata", "Pastas", 390.0, true, "/images/menu/penne-arrabbiata.jpg", "Al dente penne in fiery garlic chili tomato sauce with extra virgin olive oil."),
                        new ItemSeed("Creamy Alfredo Pasta", "Pastas", 410.0, true, "/images/menu/alfredo-pasta.jpg", "Rich parmesan cream sauce coating fettuccine noodles with sautéed garlic."),
                        new ItemSeed("Warm Chocolate Brownie", "Desserts", 220.0, true, "/images/menu/chocolate-brownie.jpg", "Dense Belgian dark chocolate brownie topped with chocolate drizzle."),
                        new ItemSeed("Classic Italian Tiramisu", "Desserts", 280.0, true, "/images/menu/tiramisu.jpg", "Espresso dipped ladyfingers layered with whipped mascarpone cream and cocoa.")
                )
        ));

        // 9. Pasta Street
        list.add(new RestaurantSeed(
                "Pasta Street",
                "Authentic casual Italian trattoria serving handcrafted pastas, creamy pestos and wood-fired pies.",
                List.of("Italian", "Pastas", "Pizzas", "Continental"),
                4.5, 3100, 30, 750.0, false,
                "Cunningham Road, Vasanth Nagar, Bengaluru, Karnataka 560052",
                12.9860, 77.5990,
                "/images/restaurants/pasta-street.jpg",
                List.of(
                        new ItemSeed("Spaghetti Aglio Olio", "Pastas", 380.0, true, "/images/menu/aglio-olio.jpg", "Classic Roman preparation with golden garlic slices, chili flakes, and olive oil."),
                        new ItemSeed("Chicken Alfredo Pasta", "Pastas", 440.0, false, "/images/menu/chicken-alfredo.jpg", "Tender grilled chicken strips tossed in velvety garlic parmesan cream sauce."),
                        new ItemSeed("Arrabbiata Pasta", "Pastas", 370.0, true, "/images/menu/arrabbiata-pasta.jpg", "Spicy tomato sauce with black olives, sun-dried tomatoes, and fresh herbs."),
                        new ItemSeed("Creamy Pesto Pasta", "Pastas", 410.0, true, "/images/menu/pesto-pasta.jpg", "Fresh Genoese basil pesto with crushed pine nuts and rich parmesan cream."),
                        new ItemSeed("Penne Pasta Primavera", "Pastas", 390.0, true, "/images/menu/penne-pasta.jpg", "Penne tossed with farm zucchini, bell peppers, and cherry tomatoes."),
                        new ItemSeed("Classic Margherita Pizza", "Pizzas", 410.0, true, "/images/menu/margherita-pizza.jpg", "Crispy sourdough base with tomato concasse and generous mozzarella cheese."),
                        new ItemSeed("Traditional Lasagna", "Pastas", 450.0, false, "/images/menu/lasagna.jpg", "Oven baked pasta sheets with seasoned chicken mince and three-cheese crust."),
                        new ItemSeed("Alfredo Penne Pasta", "Pastas", 395.0, true, "/images/menu/alfredo-pasta.jpg", "Decadent cream sauce with sautéed mushrooms and Italian herbs."),
                        new ItemSeed("Italian Tiramisu", "Desserts", 260.0, true, "/images/menu/tiramisu.jpg", "Traditional Italian coffee dessert with delicate mascarpone mousse."),
                        new ItemSeed("New York Cheesecake", "Desserts", 270.0, true, "/images/menu/cheesecake.jpg", "Velvety smooth baked cream cheese slice over crunchy biscuit crust.")
                )
        ));

        // 10. Smoor Chocolates
        list.add(new RestaurantSeed(
                "Smoor Chocolates",
                "Luxury dessert lounge and chocolatier crafting artisanal pastries, hot chocolates and handcrafted cakes.",
                List.of("Desserts", "Bakery", "Chocolates", "Beverages"),
                4.7, 4150, 25, 600.0, true,
                "1131, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038",
                12.9730, 77.6420,
                "/images/restaurants/smoor.jpg",
                List.of(
                        new ItemSeed("Belgian Chocolate Truffle Cake", "Desserts", 350.0, true, "/images/menu/chocolate-truffle-cake.jpg", "70% dark Belgian chocolate ganache layered with silky cocoa sponge."),
                        new ItemSeed("Fudge Chocolate Brownie", "Desserts", 180.0, true, "/images/menu/chocolate-brownie.jpg", "Moist, chewy chocolate brownie loaded with toasted walnut chunks."),
                        new ItemSeed("Signature Chocolate Cake", "Desserts", 320.0, true, "/images/menu/chocolate-cake.jpg", "Rich double chocolate frosted celebration cake."),
                        new ItemSeed("Dutch Truffle Chocolate Pastry", "Desserts", 195.0, true, "/images/menu/chocolate-pastry.jpg", "Single slice of decadence with dark chocolate glaze and cocoa nibs."),
                        new ItemSeed("Artisan Chocolate Ice Cream", "Desserts", 160.0, true, "/images/menu/chocolate-ice-cream.jpg", "Slow churned premium dark chocolate gelato with fudge ripples."),
                        new ItemSeed("Signature Hot Chocolate", "Beverages", 210.0, true, "/images/menu/hot-chocolate.jpg", "Thick, molten chocolate drink brewed with steamed milk and cream."),
                        new ItemSeed("Classic Italian Tiramisu", "Desserts", 280.0, true, "/images/menu/tiramisu.jpg", "Coffee liquor soaked sponge with delicate mascarpone layers."),
                        new ItemSeed("Baked Philadelphia Cheesecake", "Desserts", 290.0, true, "/images/menu/cheesecake.jpg", "Authentic American style baked cheesecake with buttery graham cracker base."),
                        new ItemSeed("Royal Chandrakala", "Desserts", 180.0, true, "/images/menu/chandrakala.jpg", "Stuffed mawa and dry fruit crescent pastry soaked in saffron syrup."),
                        new ItemSeed("Rich Kaju Roll", "Desserts", 220.0, true, "/images/menu/kaju-roll.jpg", "Fine cashew paste sweet rolled with pistachio stuffing and edible silver leaf.")
                )
        ));

        // 11. Chianti Ristorante & Wine Bar
        list.add(new RestaurantSeed(
                "Chianti Ristorante",
                "Fine dining Italian destination celebrating Tuscan wood-fired oven pizzas and handmade pasta.",
                List.of("Italian", "Pizzas", "Pastas", "European"),
                4.6, 3400, 35, 950.0, false,
                "12, St. Marks Road, Shanthala Nagar, Bengaluru, Karnataka 560001",
                12.9725, 77.6015,
                "/images/restaurants/chianti.jpg",
                List.of(
                        new ItemSeed("Wood-Fired Margherita Pizza", "Pizzas", 450.0, true, "/images/menu/margherita-pizza.jpg", "Hand tossed artisan dough baked with fresh pomodoro and mozzarella fior di latte."),
                        new ItemSeed("Spaghetti Aglio E Olio", "Pastas", 420.0, true, "/images/menu/aglio-olio.jpg", "Imported bronze-die spaghetti tossed with garlic chips, chili, and virgin olive oil."),
                        new ItemSeed("Rigatoni Penne Arrabbiata", "Pastas", 410.0, true, "/images/menu/arrabbiata-pasta.jpg", "Zesty Calabrian chili infused tomato sauce coating ribbed penne."),
                        new ItemSeed("Classic Chicken Alfredo", "Pastas", 480.0, false, "/images/menu/chicken-alfredo.jpg", "Pan seared chicken breast slices in reduced heavy cream and aged parmesan."),
                        new ItemSeed("Basil Genovese Pesto Pasta", "Pastas", 430.0, true, "/images/menu/pesto-pasta.jpg", "Vibrant green pesto made with freshly picked sweet basil and pine nuts."),
                        new ItemSeed("Oven Baked Lasagna Al Forno", "Pastas", 490.0, false, "/images/menu/lasagna.jpg", "Rustic Tuscan recipe with layered pasta, slow braised ragu, and creamy bechamel."),
                        new ItemSeed("Penne Pomodoro Pasta", "Pastas", 400.0, true, "/images/menu/penne-pasta.jpg", "Sweet Italian plum tomato sauce with oregano and buffalo cheese."),
                        new ItemSeed("Fettuccine Alfredo", "Pastas", 430.0, true, "/images/menu/alfredo-pasta.jpg", "Silky ribbon pasta in creamy white sauce with ground nutmeg."),
                        new ItemSeed("Venetian Tiramisu", "Desserts", 290.0, true, "/images/menu/tiramisu.jpg", "Traditional recipe with savoiardi biscuits, espresso, and creamy mascarpone."),
                        new ItemSeed("Blueberry Cheesecake", "Desserts", 310.0, true, "/images/menu/cheesecake.jpg", "Creamy baked cheesecake crowned with wild blueberry compote.")
                )
        ));

        // 12. Burma Burma Restaurant & Tea Room
        list.add(new RestaurantSeed(
                "Burma Burma",
                "Award-winning Burmese pure vegetarian restaurant capturing the authentic tea culture of Myanmar.",
                List.of("Asian", "Burmese", "Soups", "Pure Veg"),
                4.8, 3900, 30, 850.0, true,
                "607, 12th Main Road, 7th Cross, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038",
                12.9720, 77.6430,
                "/images/restaurants/burma-burma.jpg",
                List.of(
                        new ItemSeed("Burma Burma Oh No Khow Suey", "Asian", 480.0, true, "/images/menu/khow-suey.jpg", "Coconut milk noodle soup served with an array of crunchy condiments and lime."),
                        new ItemSeed("Crispy Burmese Samosa", "Starters", 320.0, true, "/images/menu/burmese-samosa.jpg", "Thin wrapper samosas filled with spiced potatoes and cabbage."),
                        new ItemSeed("Hearty Samosa Soup", "Soups", 340.0, true, "/images/menu/samosa-soup.jpg", "Tangy tamarind broth with crushed samosas, cabbage, and shredded vegetables."),
                        new ItemSeed("Mandalay Tea Leaf Salad", "Salads", 390.0, true, "/images/menu/tea-leaf-salad.jpg", "Fermented Burmese tea leaves tossed with crunchy roasted nuts, tomatoes, and sesame."),
                        new ItemSeed("Burmese Tofu Curry", "Main Course", 440.0, true, "/images/menu/tofu-curry.jpg", "Shan chickpea tofu stewed in roasted tomato onion gravy with steamed rice."),
                        new ItemSeed("Crispy Spiced Nachos", "Starters", 310.0, true, "/images/menu/classic-nachos.jpg", "Asian spiced corn crackers with roasted tomato chili dip."),
                        new ItemSeed("Wok-Tossed Veg Fried Rice", "Rice", 360.0, true, "/images/menu/veg-fried-rice.jpg", "Aromatic Jasmine rice tossed in sesame oil with crunchy seasonal veggies."),
                        new ItemSeed("Crispy Gobi Manchurian", "Starters", 290.0, true, "/images/menu/gobi-manchurian.jpg", "Crisp cauliflower florets tossed in garlic soy ginger glaze."),
                        new ItemSeed("Fragrant Vegetable Pulao", "Rice", 350.0, true, "/images/menu/vegetable-pulao.jpg", "Delicate whole-spice basmati rice cooked with garden vegetables."),
                        new ItemSeed("Lotus Biscoff Cheesecake", "Desserts", 320.0, true, "/images/menu/cheesecake.jpg", "Creamy cheesecake layer resting on caramelized spiced cookie crust.")
                )
        ));

        // 13. Hard Rock Cafe
        list.add(new RestaurantSeed(
                "Hard Rock Cafe",
                "World-renowned rock & roll destination famous for colossal American burgers, ribs and wings.",
                List.of("American", "Burgers", "Steaks", "Barbecue"),
                4.6, 4600, 35, 950.0, false,
                "40, St. Marks Road, Shanthala Nagar, Bengaluru, Karnataka 560001",
                12.9735, 77.6030,
                "/images/restaurants/hard-rock-cafe.jpg",
                List.of(
                        new ItemSeed("Original Legendary Burger", "Burgers", 520.0, false, "/images/menu/legendary-burger.jpg", "The burger that started it all: prime beef patty, cheddar, crispy onion ring, and bacon."),
                        new ItemSeed("Sizzling Chicken Fajitas", "Main Course", 480.0, false, "/images/menu/chicken-fajitas.jpg", "Marinated grilled chicken on sizzling bell peppers served with warm tortillas and salsa."),
                        new ItemSeed("Rockin' Chicken Wings", "Starters", 390.0, false, "/images/menu/chicken-wings.jpg", "Classic Buffalo wings glazed with tangy barbecue sauce and blue cheese dressing."),
                        new ItemSeed("Smoked Chicken Paprika", "Main Course", 460.0, false, "/images/menu/chicken-paprika.jpg", "Chicken braised in sweet Hungarian paprika sauce over buttered noodles."),
                        new ItemSeed("Classic Chicken Stroganoff", "Main Course", 470.0, false, "/images/menu/chicken-stroganoff.jpg", "Sliced chicken breast sautéed with mushrooms and sour cream gravy."),
                        new ItemSeed("Classic Rock Nachos", "Starters", 360.0, true, "/images/menu/classic-nachos.jpg", "Towering tortilla chips baked with Monterey Jack, cheese sauce, and pico de gallo."),
                        new ItemSeed("Cheese Loaded Nachos", "Starters", 340.0, true, "/images/menu/nachos.jpg", "Crispy tortilla chips drizzled with warm cheddar cheese sauce."),
                        new ItemSeed("Juicy Lamb Burger", "Burgers", 540.0, false, "/images/menu/lamb-burger.jpg", "Charcoal-grilled minced lamb with herb aioli and crisp lettuce on brioche bun."),
                        new ItemSeed("Hot Fudge Chocolate Brownie", "Desserts", 260.0, true, "/images/menu/chocolate-brownie.jpg", "Warm chocolate brownie served with hot chocolate fudge and whipped cream."),
                        new ItemSeed("Decadent Hot Chocolate", "Beverages", 220.0, true, "/images/menu/hot-chocolate.jpg", "Steaming dark cocoa beverage topped with marshmallow fluff.")
                )
        ));

        // 14. Leon's Burgers & Wings
        list.add(new RestaurantSeed(
                "Leon's Burgers & Wings",
                "Fast-casual favorite known for crispy fried chicken burgers, jumbo royal stacks, and spicy peri-peri wings.",
                List.of("Burgers", "Fast Food", "Wings", "Wraps"),
                4.5, 3800, 24, 450.0, false,
                "5th Block, Koramangala, Bengaluru, Karnataka 560095",
                12.9360, 77.6210,
                "/images/restaurants/leons.jpg",
                List.of(
                        new ItemSeed("Leon's Signature Chicken Burger", "Burgers", 210.0, false, "/images/menu/chicken-burger.jpg", "Classic crispy chicken burger with garlic mayo, iceberg lettuce, and soft sesame bun."),
                        new ItemSeed("Crispy Chicken Fillet Burger", "Burgers", 230.0, false, "/images/menu/chicken-fillet-burger.jpg", "Whole breaded fillet fried to golden perfection with tangy thousand island dressing."),
                        new ItemSeed("American Crispy Burger", "Burgers", 220.0, false, "/images/menu/american-crispy-burger.jpg", "Southern style crunchy burger with pickles and barbecue sauce."),
                        new ItemSeed("Chilli Cheese Burger", "Burgers", 195.0, true, "/images/menu/chilli-cheese-burger.jpg", "Crispy vegetable patty smothered in spicy cheese sauce."),
                        new ItemSeed("Jumbo Royal Chicken Burger", "Burgers", 290.0, false, "/images/menu/jumbo-royal-chicken-burger.jpg", "Double crispy chicken patty with double melted cheddar cheese slice."),
                        new ItemSeed("Peri Peri Paneer Burger", "Burgers", 210.0, true, "/images/menu/peri-peri-paneer-burger.jpg", "Thick cottage cheese slab seasoned with fiery African peri-peri spices."),
                        new ItemSeed("Green Harvest Veg Burger", "Burgers", 175.0, true, "/images/menu/veg-burger.jpg", "Peas, corn and potato vegetable patty with herb mayo."),
                        new ItemSeed("Crispy Fried Chicken Wings", "Starters", 260.0, false, "/images/menu/chicken-wings.jpg", "Crispy battered wings tossed in choice of peri-peri or honey mustard."),
                        new ItemSeed("Warm Walnut Brownie", "Desserts", 140.0, true, "/images/menu/chocolate-brownie.jpg", "Fudgy chocolate brownie baked with crunchy walnut halves."),
                        new ItemSeed("Rich Hot Chocolate", "Beverages", 130.0, true, "/images/menu/hot-chocolate.jpg", "Comforting warm chocolate milk crafted with premium cocoa.")
                )
        ));

        // 15. Kabab Magic
        list.add(new RestaurantSeed(
                "Kabab Magic",
                "South Bangalore's go-to hotspot for succulent chicken rolls, alfaham grills and authentic kebabs.",
                List.of("Mughlai", "Kebabs", "Biryani", "Rolls"),
                4.4, 4100, 25, 400.0, false,
                "31st Cross Road, 4th Block, Jayanagar, Bengaluru, Karnataka 560011",
                12.9250, 77.5850,
                "/images/restaurants/kabab-magic.jpg",
                List.of(
                        new ItemSeed("Kabab Magic Special Platter", "Kebabs", 320.0, false, "/images/menu/magic-special.jpg", "Assorted platter of juicy tandoori chicken, seekh kebab, and chicken tikka."),
                        new ItemSeed("Succulent Chicken Kebab", "Kebabs", 220.0, false, "/images/menu/chicken-kebab.jpg", "Crispy deep-fried boneless kebab seasoned with aromatic southern spices."),
                        new ItemSeed("Spicy Chicken 65", "Starters", 210.0, false, "/images/menu/chicken-65.jpg", "Deep fried chicken chunks tossed with tempered curry leaves and green chillies."),
                        new ItemSeed("Desi Chilli Chicken", "Starters", 215.0, false, "/images/menu/chilli-chicken.jpg", "Wok tossed spicy chicken with crunchy bell peppers and soy ginger sauce."),
                        new ItemSeed("Slow Roasted Tandoori Raan", "Kebabs", 450.0, false, "/images/menu/tandoori-raan.jpg", "Mughlai style slow cooked lamb shank marinated in tandoori spices."),
                        new ItemSeed("Grilled Al Faham Chicken", "Kebabs", 310.0, false, "/images/menu/al-faham-chicken.jpg", "Arabian spiced char-grilled half chicken basted with garlic butter."),
                        new ItemSeed("Classic Chicken Biryani", "Biryani", 250.0, false, "/images/menu/chicken-biryani.jpg", "Flavorful spiced rice with tender chicken piece, boiled egg, and raita."),
                        new ItemSeed("Special Mutton Biryani", "Biryani", 340.0, false, "/images/menu/mutton-biryani.jpg", "Aromatic long grain basmati rice infused with tender mutton cuts."),
                        new ItemSeed("Kabab Magic Special Chicken", "Main Course", 270.0, false, "/images/menu/special-chicken.jpg", "Chef's special creamy tomato chicken curry finished with fresh cream."),
                        new ItemSeed("Boneless Chicken Biriyani", "Biryani", 270.0, false, "/images/menu/boneless-chicken-biriyani.jpg", "Fragrant dum biryani cooked with marinated boneless chicken chunks.")
                )
        ));

        // 16. Kanti Sweets
        list.add(new RestaurantSeed(
                "Kanti Sweets",
                "Traditional mithai makers since 1957 celebrated for pure ghee Mysore Pak, Kaju sweets and savories.",
                List.of("Sweets", "Desserts", "Mithai", "Snacks", "Pure Veg"),
                4.7, 5200, 20, 300.0, true,
                "KG Road, Majestic, Bengaluru, Karnataka 560009",
                12.9770, 77.5760,
                "/images/restaurants/kanti-sweets.jpg",
                List.of(
                        new ItemSeed("Royal Mysore Pak", "Desserts", 180.0, true, "/images/menu/mysore-pak.jpg", "Signature Karnataka sweet made with pure desi ghee and roasted besan."),
                        new ItemSeed("Cashew Kaju Roll", "Desserts", 240.0, true, "/images/menu/kaju-roll.jpg", "Fine cashew dough stuffed with pistachio and cardamom paste."),
                        new ItemSeed("Traditional Chandrakala", "Desserts", 160.0, true, "/images/menu/chandrakala.jpg", "Crispy golden fried pastry shell stuffed with sweetened khoya and nuts."),
                        new ItemSeed("Soft Gulab Jamun (4 Pcs)", "Desserts", 110.0, true, "/images/menu/gulab-jamun.jpg", "Soft khoya dumplings simmered in warm fragrant rose-cardamom syrup."),
                        new ItemSeed("Kesar Rasmalai (2 Pcs)", "Desserts", 130.0, true, "/images/menu/rasmalai.jpg", "Spongy cottage cheese patties floating in chilled saffron-pistachio milk."),
                        new ItemSeed("Ghee Kesari Bath", "Desserts", 75.0, true, "/images/menu/kesari-bath.jpg", "Aromatic semolina sweet flavored with pure saffron and fried cashews."),
                        new ItemSeed("Chocolate Pastry", "Desserts", 95.0, true, "/images/menu/chocolate-pastry.jpg", "Fluffy chocolate sponge cake slice layered with rich ganache frosting."),
                        new ItemSeed("Dutch Chocolate Cake", "Desserts", 280.0, true, "/images/menu/chocolate-cake.jpg", "Pure vegetarian Dutch processed dark chocolate celebration cake."),
                        new ItemSeed("Crispy Cocktail Samosa", "Snacks", 90.0, true, "/images/menu/burmese-samosa.jpg", "Bite sized crispy samosas filled with spicy potatoes and peas."),
                        new ItemSeed("Festival Sweets Special Offer", "Desserts", 350.0, true, "/images/menu/special-offer.jpg", "Curated festive gift box containing an assortment of classic Indian sweets.")
                )
        ));

        // 17. A2B - Adyar Ananda Bhavan
        list.add(new RestaurantSeed(
                "A2B - Adyar Ananda Bhavan",
                "Renowned South Indian vegetarian dining offering lavish thalis, rava dosas and traditional sweets.",
                List.of("South Indian", "North Indian", "Sweets", "Pure Veg"),
                4.5, 4800, 26, 400.0, true,
                "100 Feet Road, 7th Block, Koramangala, Bengaluru, Karnataka 560095",
                12.9320, 77.6160,
                "/images/restaurants/a2b.jpg",
                List.of(
                        new ItemSeed("Grand South Indian Meal", "South Indian", 195.0, true, "/images/menu/south-indian-meal.jpg", "Unlimited feast with rice, sambar, rasam, kootu, poriyal, appalam, and curd."),
                        new ItemSeed("A2B Special Executive Thali", "North Indian", 230.0, true, "/images/menu/special-thali.jpg", "Paneer butter masala, dal makhani, pulao, rotis, gulab jamun, and raita."),
                        new ItemSeed("Crispy Rava Dosai", "South Indian", 110.0, true, "/images/menu/rava-dosai.jpg", "Lacy crispy semolina crepe with cumin seeds, pepper, and cashews."),
                        new ItemSeed("Mysore Masala Dosai", "South Indian", 125.0, true, "/images/menu/mysore-masala-dosai.jpg", "Traditional dosa layered with spicy red garlic chutney and aloo palya."),
                        new ItemSeed("Ghee Masala Dosai", "South Indian", 130.0, true, "/images/menu/ghee-masala-dosai.jpg", "Roasted in pure ghee until crispy and aromatic, served with three chutneys."),
                        new ItemSeed("Crisp Medhu Vadai", "South Indian", 50.0, true, "/images/menu/medhu-vadai.jpg", "Freshly fried urad dal vada with crunchy exterior and piping hot sambar."),
                        new ItemSeed("Authentic Bisibele Bath", "South Indian", 85.0, true, "/images/menu/bisibele-bath.jpg", "Slow simmered Karnataka lentil rice cooked with pure cow ghee and boondi."),
                        new ItemSeed("Paneer Butter Masala", "North Indian", 220.0, true, "/images/menu/paneer-butter-masala.jpg", "Fresh paneer cubes in luscious buttery cashew tomato gravy."),
                        new ItemSeed("Ghee Mysore Pak", "Desserts", 150.0, true, "/images/menu/mysore-pak.jpg", "Silky soft gram flour delicacy prepared with fragrant pure ghee."),
                        new ItemSeed("Warm Gulab Jamun", "Desserts", 70.0, true, "/images/menu/gulab-jamun.jpg", "Hot milk solid balls soaked in sweet aromatic cardamom sugar syrup.")
                )
        ));

        // 18. Udupi Garden
        list.add(new RestaurantSeed(
                "Udupi Garden",
                "Authentic Udupi vegetarian restaurant known for hot filter coffee, fluffy idlis and delicious meals.",
                List.of("South Indian", "Udupi", "Breakfast", "Pure Veg"),
                4.4, 3900, 22, 250.0, true,
                "BTM 2nd Stage, Ring Road, Bengaluru, Karnataka 560076",
                12.9150, 77.6100,
                "/images/restaurants/udupi-garden.jpg",
                List.of(
                        new ItemSeed("Udupi Masala Dosa", "South Indian", 80.0, true, "/images/menu/masala-dosa.jpg", "Thin crispy rice crepe stuffed with mild turmeric potato subzi and coconut chutney."),
                        new ItemSeed("Idli Vada Combo", "South Indian", 70.0, true, "/images/menu/idli-vada.jpg", "Two soft steamed idlis and one crispy medu vada with hot lentil sambar."),
                        new ItemSeed("Special Rava Idli", "South Indian", 65.0, true, "/images/menu/rava-idli.jpg", "Traditional semolina steamed cake served with potato saagu and coconut chutney."),
                        new ItemSeed("Soft Set Dosa", "South Indian", 75.0, true, "/images/menu/set-dosa.jpg", "Pair of cloud-like fluffy spongy dosas topped with fresh butter."),
                        new ItemSeed("Ghee Bisibele Bath", "South Indian", 75.0, true, "/images/menu/bisibele-bath.jpg", "Rice and toor dal porridge tempered with cinnamon, cloves, and ghee."),
                        new ItemSeed("Khara Bath", "South Indian", 50.0, true, "/images/menu/khara-bath.jpg", "Savory roasted semolina upma with garden fresh beans and carrots."),
                        new ItemSeed("Pineapple Kesari Bath", "South Indian", 50.0, true, "/images/menu/kesari-bath.jpg", "Fruity sweet semolina dessert bursting with pineapple flavor and ghee."),
                        new ItemSeed("South Indian Full Meals", "South Indian", 140.0, true, "/images/menu/south-indian-meal.jpg", "Complete lunch thali with steamed rice, sambar, rasam, palya, and papad."),
                        new ItemSeed("Melt-In-Mouth Mysore Pak", "Desserts", 80.0, true, "/images/menu/mysore-pak.jpg", "Classic Karnataka dessert sweet made with chickpea flour and ghee."),
                        new ItemSeed("Gulab Jamun", "Desserts", 50.0, true, "/images/menu/gulab-jamun.jpg", "Golden brown fried milk spheres steeped in rosewater syrup.")
                )
        ));

        // 19. Shanthi Sagar
        list.add(new RestaurantSeed(
                "Shanthi Sagar",
                "Neighborhood vegetarian staple serving prompt South Indian classics, north Indian gravies and fried rice.",
                List.of("South Indian", "North Indian", "Chinese", "Pure Veg"),
                4.3, 3200, 24, 300.0, true,
                "11th Main Road, Jayanagar 4th Block, Bengaluru, Karnataka 560011",
                12.9280, 77.5830,
                "/images/restaurants/shanthi-sagar.jpg",
                List.of(
                        new ItemSeed("Butter Masala Dosa", "South Indian", 85.0, true, "/images/menu/butter-masala-dosa.jpg", "Crispy golden dosa roasted with butter, stuffed with spiced mashed potatoes."),
                        new ItemSeed("Ghee Thatte Idli", "South Indian", 65.0, true, "/images/menu/ghee-thatte-idli.jpg", "Fluffy plate-sized idli seasoned with chutney powder and melted ghee."),
                        new ItemSeed("Medu Vada", "South Indian", 40.0, true, "/images/menu/vada.jpg", "Crispy urad dal fritter with a savory crust and soft fluffy crumb."),
                        new ItemSeed("Veg Fried Rice", "Chinese", 150.0, true, "/images/menu/veg-fried-rice.jpg", "Wok-fried long grain rice with cabbage, carrots, beans, and soya sauce."),
                        new ItemSeed("Gobi Manchurian", "Chinese", 140.0, true, "/images/menu/gobi-manchurian.jpg", "Deep-fried cauliflower tossed with green chilies, garlic, and scallions."),
                        new ItemSeed("Paneer Butter Masala", "North Indian", 190.0, true, "/images/menu/paneer-butter-masala.jpg", "Rich and creamy tomato gravy with tender cottage cheese cubes."),
                        new ItemSeed("Vegetable Pulao", "Rice", 140.0, true, "/images/menu/vegetable-pulao.jpg", "Fragrant basmati rice gently cooked with green peas, carrots, and whole spices."),
                        new ItemSeed("Shanthi Special Thali", "North Indian", 180.0, true, "/images/menu/special-thali.jpg", "Wholesome lunch platter featuring paneer curry, dal, pulao, rotis, and sweet."),
                        new ItemSeed("Gulab Jamun (2 Pcs)", "Desserts", 55.0, true, "/images/menu/gulab-jamun.jpg", "Warm and spongy milk dumplings dipped in fragrant cardamom syrup."),
                        new ItemSeed("Rasmalai (2 Pcs)", "Desserts", 75.0, true, "/images/menu/rasmalai.jpg", "Soft flattened chenna cakes soaked in thickened sweetened saffron milk.")
                )
        ));

        // 20. Biryani Zone
        list.add(new RestaurantSeed(
                "Biryani Zone",
                "Celebrated for slow-cooked authentic Hyderabadi dum biryanis, spicy starters and tandoori grills.",
                List.of("Biryani", "Hyderabadi", "Mughlai", "North Indian"),
                4.5, 3750, 27, 500.0, false,
                "Marathahalli - Sarjapur Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103",
                12.9350, 77.6920,
                "/images/restaurants/biriyani-zone.jpg",
                List.of(
                        new ItemSeed("Hyderabadi Chicken Biriyani", "Biryani", 290.0, false, "/images/menu/hyderabadi-chicken-biriyani.jpg", "Kachhi dum style aromatic basmati rice cooked with marinated chicken and saffron."),
                        new ItemSeed("Mutton Dum Biriyani", "Biryani", 380.0, false, "/images/menu/mutton-dum-biriyani.jpg", "Tender young goat meat slow cooked with basmati rice, mint, and fried onions."),
                        new ItemSeed("Boneless Chicken Biriyani", "Biryani", 310.0, false, "/images/menu/boneless-chicken-biriyani.jpg", "Tender juicy boneless chicken pieces layered in dum basmati rice."),
                        new ItemSeed("Egg Biriyani", "Biryani", 220.0, false, "/images/menu/egg-biriyani.jpg", "Spiced hard boiled eggs nested inside fragrant saffron infused biryani rice."),
                        new ItemSeed("Veg Dum Biriyani", "Biryani", 210.0, true, "/images/menu/veg-biriyani.jpg", "Garden fresh vegetables and paneer slow-cooked with aromatic biryani herbs."),
                        new ItemSeed("Paneer Biryani", "Biryani", 240.0, true, "/images/menu/paneer-biryani.jpg", "Tender cubes of malai paneer cooked in flavorful basmati dum rice."),
                        new ItemSeed("Andhra Chicken 65", "Starters", 250.0, false, "/images/menu/chicken-65.jpg", "Fiery red battered chicken bites tossed with fried green chillies and garlic."),
                        new ItemSeed("Chilli Chicken Dry", "Starters", 260.0, false, "/images/menu/chilli-chicken.jpg", "Indo-Chinese appetizer with crispy chicken chunks and spicy soy glaze."),
                        new ItemSeed("Chicken Kebab Roast", "Starters", 250.0, false, "/images/menu/chicken-kebab.jpg", "Classic Bangalore style spiced bone-in chicken kebab."),
                        new ItemSeed("Gulab Jamun with Rabdi", "Desserts", 90.0, true, "/images/menu/gulab-jamun.jpg", "Warm soft gulab jamun served over rich thickened saffron rabdi.")
                )
        ));

        return list;
    }
}
