import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useLocationContext } from '../context/LocationContext';
import { FALLBACK_RESTAURANTS } from '../data/bengaluruRestaurants';
import FoodWalaVideoHero from '../components/foodwala/FoodWalaVideoHero';
import BestFoodOptionsSlider from '../components/foodwala/BestFoodOptionsSlider';
import TopRestaurantsSlider from '../components/foodwala/TopRestaurantsSlider';
import FoodWalaFooter from '../components/foodwala/FoodWalaFooter';
import FloatingCartBar from '../components/FloatingCartBar';
import RestaurantConflictModal from '../components/RestaurantConflictModal';

export default function Home() {
  const { currentLocation } = useLocationContext();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [selectedRestaurantCategory, setSelectedRestaurantCategory] = useState(null);

  useEffect(() => {
    fetchRestaurants();
  }, [currentLocation]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const params = {};
      if (currentLocation.latitude && currentLocation.longitude) {
        params.lat = currentLocation.latitude;
        params.lng = currentLocation.longitude;
      }
      const res = await api.get('/restaurants', { params });
      setRestaurants(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.warn('Backend /api/restaurants fetch:', err.message);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleHeroCategorySelect = (category) => {
    if (category) {
      setSelectedFood(category);
      setSelectedRestaurantCategory(category);
    }
    const foodEl = document.getElementById('best-food-options-section');
    if (foodEl) {
      foodEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleScrollToBestFoods = () => {
    const el = document.getElementById('best-food-options-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectFoodOption = (foodItem) => {
    setSelectedFood(foodItem.name);
    setSelectedRestaurantCategory(foodItem.categoryKey);
    const resEl = document.getElementById('restaurants-section');
    if (resEl) {
      resEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-[#D6A34A] selection:text-black">
      {/* 1. SEVEN FULL-SCREEN CINEMATIC FOOD VIDEO SCENES (Scroll-Driven GSAP ScrollTrigger) */}
      <FoodWalaVideoHero
        onCategorySelect={handleHeroCategorySelect}
        onExploreClick={handleScrollToBestFoods}
      />

      {/* 2. "ORDER OUR BEST FOOD OPTIONS" 2-ROW CIRCULAR DISH SLIDER WITH LEFT/RIGHT ARROWS */}
      <BestFoodOptionsSlider
        selectedFood={selectedFood}
        onSelectFood={handleSelectFoodOption}
        restaurants={restaurants}
      />

      {/* 3. "TOP RESTAURANT CHAINS IN BANGALORE" HORIZONTAL SLIDER WITH LEFT/RIGHT ARROWS */}
      <TopRestaurantsSlider
        restaurants={restaurants}
        loading={loading}
        selectedCategory={selectedRestaurantCategory}
        onSelectCategory={setSelectedRestaurantCategory}
      />

      {/* 4. COMPREHENSIVE LUXURY FOODWALA FOOTER */}
      <FoodWalaFooter />

      {/* 5. FLOATING BOTTOM CART BAR & MULTI-RESTAURANT CART MODAL */}
      <FloatingCartBar />
      <RestaurantConflictModal />
    </div>
  );
}
