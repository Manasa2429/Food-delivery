import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState(() => {
    try {
      const cached = localStorage.getItem('foodiego_favorites');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [favoriteItems, setFavoriteItems] = useState(() => {
    try {
      const cached = localStorage.getItem('foodiego_favorite_items');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [wishlistDetails, setWishlistDetails] = useState(() => {
    try {
      const cached = localStorage.getItem('foodiego_wishlist_details');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user) {
      fetchFavorites();
      fetchFavoriteItems();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const res = await api.get('/users/favorites');
      setFavorites(res.data || []);
      localStorage.setItem('foodiego_favorites', JSON.stringify(res.data || []));
    } catch (err) {
      console.error('Failed to load favorites:', err);
    }
  };

  const fetchFavoriteItems = async () => {
    try {
      const [idsRes, detailsRes] = await Promise.allSettled([
        api.get('/users/favorite-items'),
        api.get('/users/wishlist-items')
      ]);

      if (idsRes.status === 'fulfilled' && idsRes.value.data) {
        setFavoriteItems(idsRes.value.data);
        localStorage.setItem('foodiego_favorite_items', JSON.stringify(idsRes.value.data));
      }
      if (detailsRes.status === 'fulfilled' && detailsRes.value.data) {
        setWishlistDetails(detailsRes.value.data);
        localStorage.setItem('foodiego_wishlist_details', JSON.stringify(detailsRes.value.data));
      }
    } catch (err) {
      console.error('Failed to load favorite menu items:', err);
    }
  };

  const toggleFavorite = async (restaurantId) => {
    // Optimistic update
    const isFav = favorites.includes(restaurantId);
    const updated = isFav
      ? favorites.filter((id) => id !== restaurantId)
      : [...favorites, restaurantId];
    setFavorites(updated);
    localStorage.setItem('foodiego_favorites', JSON.stringify(updated));

    if (user) {
      try {
        const res = await api.post(`/users/favorites/${restaurantId}`);
        setFavorites(res.data);
        localStorage.setItem('foodiego_favorites', JSON.stringify(res.data));
      } catch (err) {
        console.error('Failed to update favorite on server:', err);
        // revert on failure
        setFavorites(favorites);
      }
    }
  };

  const toggleFavoriteItem = async (itemId, itemData = null, restaurantData = null) => {
    // Optimistic update
    const isFav = favoriteItems.includes(itemId);
    const updated = isFav
      ? favoriteItems.filter((id) => id !== itemId)
      : [...favoriteItems, itemId];
    setFavoriteItems(updated);
    localStorage.setItem('foodiego_favorite_items', JSON.stringify(updated));

    let updatedDetails = [...wishlistDetails];
    if (isFav) {
      updatedDetails = updatedDetails.filter((d) => d.id !== itemId);
    } else if (itemData) {
      const newEntry = {
        id: itemData.id || itemId,
        name: itemData.name,
        description: itemData.description,
        price: itemData.price,
        imageUrl: itemData.imageUrl,
        isVeg: itemData.isVeg != null ? itemData.isVeg : (itemData.veg != null ? itemData.veg : true),
        rating: itemData.rating,
        category: itemData.category,
        restaurantId: restaurantData?.id || itemData.restaurantId,
        restaurantName: restaurantData?.name || itemData.restaurantName,
        restaurantAddress: restaurantData?.address || itemData.restaurantAddress,
        deliveryFee: restaurantData?.deliveryFee || itemData.deliveryFee || 35,
        deliveryTimeMin: restaurantData?.deliveryTimeMin || itemData.deliveryTimeMin || 30
      };
      if (!updatedDetails.some((d) => d.id === itemId)) {
        updatedDetails.push(newEntry);
      }
    }
    setWishlistDetails(updatedDetails);
    localStorage.setItem('foodiego_wishlist_details', JSON.stringify(updatedDetails));

    if (user) {
      try {
        const res = await api.post(`/users/favorite-items/${itemId}`);
        setFavoriteItems(res.data);
        localStorage.setItem('foodiego_favorite_items', JSON.stringify(res.data));

        // Fetch refreshed details from backend
        try {
          const detRes = await api.get('/users/wishlist-items');
          if (detRes.data) {
            setWishlistDetails(detRes.data);
            localStorage.setItem('foodiego_wishlist_details', JSON.stringify(detRes.data));
          }
        } catch (e) {
          // ignore background detail refresh error
        }
      } catch (err) {
        console.error('Failed to update favorite item on server:', err);
        setFavoriteItems(favoriteItems);
      }
    }
  };

  const isFavorite = (restaurantId) => favorites.includes(restaurantId);
  const isFavoriteItem = (itemId) => favoriteItems.includes(itemId);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        fetchFavorites,
        favoriteItems,
        wishlistDetails,
        toggleFavoriteItem,
        isFavoriteItem,
        fetchFavoriteItems,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
