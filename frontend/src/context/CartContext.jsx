import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import api from '../api/axios';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  // Local storage initialization
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('foodiego_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [restaurant, setRestaurant] = useState(() => {
    try {
      const saved = localStorage.getItem('foodiego_restaurant');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Drawer, Toast, and Flying Animation States
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  const [recentlyAddedItem, setRecentlyAddedItem] = useState(null);
  const [cartToast, setCartToast] = useState(null);
  const [flyingItems, setFlyingItems] = useState([]);
  const [removalFeedback, setRemovalFeedback] = useState(null);

  // Trolley Reception & Spark Celebration States
  const [isCartReceiving, setIsCartReceiving] = useState(false);
  const [isCartSparking, setIsCartSparking] = useState(false);
  const receivingTimerRef = useRef(null);
  const sparkingTimerRef = useRef(null);

  // Synchronized visual representation of cart items and badge count
  const [displayedCartItems, setDisplayedCartItems] = useState(cartItems);
  const [displayedTotalItemCount, setDisplayedTotalItemCount] = useState(() =>
    cartItems.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0)
  );

  // Restaurant conflict modal
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [pendingItemData, setPendingItemData] = useState(null);

  const toastTimerRef = useRef(null);
  const removalTimerRef = useRef(null);

  // Keep displayed items synced on direct removals or clearing
  useEffect(() => {
    const realCount = cartItems.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
    // If cart was cleared or count decreased, immediately update visual navbar
    if (cartItems.length === 0 || realCount < displayedTotalItemCount) {
      setDisplayedCartItems(cartItems);
      setDisplayedTotalItemCount(realCount);
    }
  }, [cartItems, displayedTotalItemCount]);

  // Save to localStorage whenever cartItems or restaurant changes
  useEffect(() => {
    try {
      localStorage.setItem('foodiego_cart', JSON.stringify(cartItems));
      if (cartItems.length === 0) {
        setRestaurant(null);
        localStorage.removeItem('foodiego_restaurant');
      } else if (restaurant) {
        localStorage.setItem('foodiego_restaurant', JSON.stringify(restaurant));
      }
    } catch (e) {
      console.error('Failed to sync cart to localStorage:', e);
    }
  }, [cartItems, restaurant]);

  // Sync with MongoDB backend for authenticated users on mount or login
  useEffect(() => {
    const token = localStorage.getItem('foodiego_token');
    if (!token) return;

    const syncWithBackend = async () => {
      try {
        // If guest cart has items, sync them into the authenticated MongoDB cart
        const isGuestCartPending = localStorage.getItem('foodiego_guest_sync_pending') === 'true';
        const savedCartStr = localStorage.getItem('foodiego_cart');
        const localItems = savedCartStr ? JSON.parse(savedCartStr) : [];
        const localRest = localStorage.getItem('foodiego_restaurant')
          ? JSON.parse(localStorage.getItem('foodiego_restaurant'))
          : null;

        if (isGuestCartPending && localItems.length > 0) {
          const syncRes = await api.post('/cart/sync', {
            restaurantId: localRest?.id || localItems[0]?.restaurantId,
            restaurantName: localRest?.name || localItems[0]?.restaurantName,
            restaurantAddress: localRest?.address || '',
            restaurantDeliveryFee: localRest?.deliveryFee || 35.0,
            items: localItems.map((i) => ({
              itemId: i.itemId || i.id,
              name: i.name,
              price: i.price,
              quantity: i.quantity,
              isVeg: i.isVeg != null ? i.isVeg : true,
              imageUrl: i.imageUrl || i.image,
              specialInstructions: i.specialInstructions || '',
              subtotal: Math.round(i.price * i.quantity * 100) / 100
            }))
          });

          localStorage.removeItem('foodiego_guest_sync_pending');

          if (syncRes.data && syncRes.data.items) {
            setCartItems(syncRes.data.items);
            if (syncRes.data.restaurantId) {
              setRestaurant({
                id: syncRes.data.restaurantId,
                name: syncRes.data.restaurantName || 'Bengaluru Restaurant',
                address: syncRes.data.restaurantAddress || 'Bengaluru',
                deliveryFee: syncRes.data.restaurantDeliveryFee || 35.0
              });
            }
          }
        } else {
          // If local cart is empty or not a pending guest cart, fetch current user's cart from MongoDB
          const res = await api.get('/cart');
          if (res.data && res.data.items && res.data.items.length > 0) {
            setCartItems(res.data.items);
            if (res.data.restaurantId) {
              setRestaurant({
                id: res.data.restaurantId,
                name: res.data.restaurantName || 'Bengaluru Restaurant',
                address: res.data.restaurantAddress || 'Bengaluru',
                deliveryFee: res.data.restaurantDeliveryFee || 35.0
              });
            }
          }
        }
      } catch (err) {
        // Fallback to local storage if network or offline
        console.warn('Backend cart sync note:', err.message);
      }
    };

    syncWithBackend();
  }, []);

  // Open/Close Mini-Cart Drawer
  const openMiniCart = useCallback(() => setIsMiniCartOpen(true), []);
  const closeMiniCart = useCallback(() => setIsMiniCartOpen(false), []);

  // Show Toast
  const showToast = useCallback((dish) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setCartToast({
      id: Date.now(),
      message: 'Delicious choice! Added to your cart.',
      dish
    });
    toastTimerRef.current = setTimeout(() => {
      setCartToast(null);
    }, 3200);
  }, []);

  // Trigger Cart Trolley Reception Animation & 2-Second Spark Effect
  const triggerCartReception = useCallback((dish) => {
    // 1. Trolley Enlargement (1.20x) & Physical Bounce (500-800ms)
    if (receivingTimerRef.current) clearTimeout(receivingTimerRef.current);
    setIsCartReceiving(true);
    receivingTimerRef.current = setTimeout(() => {
      setIsCartReceiving(false);
    }, 650);

    // 2. 2-Second Spark Effect: Radiates outward for approximately 2.0 seconds
    if (sparkingTimerRef.current) clearTimeout(sparkingTimerRef.current);
    setIsCartSparking(true);
    sparkingTimerRef.current = setTimeout(() => {
      setIsCartSparking(false);
    }, 2000);

    // 3. Update displayed items & badge count to reflect received item
    if (dish) {
      setDisplayedCartItems((prev) => {
        const targetId = String(dish.id || dish.itemId);
        const existingIndex = prev.findIndex((i) => i.itemId === targetId);
        if (existingIndex > -1) {
          const copy = [...prev];
          copy[existingIndex] = {
            ...copy[existingIndex],
            quantity: copy[existingIndex].quantity + 1
          };
          return copy;
        } else {
          return [
            ...prev,
            {
              itemId: targetId,
              name: dish.name,
              price: dish.price,
              quantity: 1,
              imageUrl: dish.imageUrl || dish.image || ''
            }
          ];
        }
      });
      setDisplayedTotalItemCount((prev) => prev + 1);
      showToast(dish);
    }
  }, [showToast]);

  // Trigger Flying Image Animation towards #navbar-cart-icon
  const triggerFlyingAnimation = useCallback(
    (item, eventOrEl) => {
      try {
        // Dynamically locate exact trolley basket opening target or navbar cart icon
        const targetEl =
          document.getElementById('navbar-trolley-target') ||
          document.getElementById('navbar-cart-icon');

        if (!targetEl) {
          triggerCartReception(item);
          return;
        }

        const targetRect = targetEl.getBoundingClientRect();
        // Exact center of the trolley basket
        const targetX = targetRect.left + targetRect.width / 2;
        const targetY = targetRect.top + targetRect.height / 2;

        let startX = window.innerWidth / 2;
        let startY = window.innerHeight / 2;

        // Dynamically find source food image if available
        if (eventOrEl) {
          let sourceEl = null;
          if (eventOrEl.tagName === 'IMG') {
            sourceEl = eventOrEl;
          } else if (typeof eventOrEl.closest === 'function') {
            const card =
              eventOrEl.closest('[data-food-card]') ||
              eventOrEl.closest('.group') ||
              eventOrEl.closest('article') ||
              eventOrEl.closest('[class*="rounded-3xl"]') ||
              eventOrEl.closest('[class*="rounded-2xl"]');
            const imgInCard = card?.querySelector('img');
            sourceEl = imgInCard || eventOrEl;
          } else if (eventOrEl.currentTarget && typeof eventOrEl.currentTarget.closest === 'function') {
            const card =
              eventOrEl.currentTarget.closest('[data-food-card]') ||
              eventOrEl.currentTarget.closest('.group') ||
              eventOrEl.currentTarget.closest('article') ||
              eventOrEl.currentTarget.closest('[class*="rounded-3xl"]') ||
              eventOrEl.currentTarget.closest('[class*="rounded-2xl"]');
            const imgInCard = card?.querySelector('img');
            sourceEl = imgInCard || eventOrEl.currentTarget;
          } else {
            sourceEl = eventOrEl;
          }

          // Fallback: search document for actual food image by url or name
          if (!sourceEl || sourceEl.tagName !== 'IMG') {
            const imgUrl = item.imageUrl || item.image;
            if (imgUrl) {
              const matchedImg =
                document.querySelector(`img[src="${imgUrl}"]`) ||
                (item.name ? document.querySelector(`img[alt*="${item.name}"]`) : null);
              if (matchedImg) {
                sourceEl = matchedImg;
              }
            }
          }

          if (sourceEl && typeof sourceEl.getBoundingClientRect === 'function') {
            const sourceRect = sourceEl.getBoundingClientRect();
            startX = sourceRect.left + sourceRect.width / 2;
            startY = sourceRect.top + sourceRect.height / 2;
          } else if (eventOrEl.clientX && eventOrEl.clientY) {
            startX = eventOrEl.clientX;
            startY = eventOrEl.clientY;
          }
        }

        const newItemId = Date.now() + Math.random();
        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const flightDurationMs = prefersReducedMotion ? 100 : 820; // 0.82s fluid medium flight

        setFlyingItems((prev) => [
          ...prev,
          {
            id: newItemId,
            imageUrl: item.imageUrl || item.image || '',
            name: item.name,
            startX,
            startY,
            targetX,
            targetY
          }
        ]);

        // When the flying thumbnail lands directly in the middle of the cart:
        setTimeout(() => {
          triggerCartReception(item);
        }, flightDurationMs);

        // Clean up completed flying thumbnail
        setTimeout(() => {
          setFlyingItems((prev) => prev.filter((i) => i.id !== newItemId));
        }, flightDurationMs + 40);
      } catch (e) {
        console.warn('Flying animation error:', e);
        triggerCartReception(item);
      }
    },
    [triggerCartReception]
  );

  // Show removal feedback
  const showRemovalFeedback = useCallback((dishName) => {
    if (removalTimerRef.current) {
      clearTimeout(removalTimerRef.current);
    }
    setRemovalFeedback({
      id: Date.now(),
      name: dishName
    });
    removalTimerRef.current = setTimeout(() => {
      setRemovalFeedback(null);
    }, 2800);
  }, []);

  // Primary Add to Cart
  const addToCart = (param1, param2, specialInstructions = '', triggerElementOrEvent = null) => {
    let restaurantObj = param1;
    let item = param2;

    // Single-argument signature: addToCart(dishItem, event)
    if (!item && param1) {
      item = param1;
      restaurantObj = param1.restaurant || {
        id: param1.restaurantId || 'bengaluru-kitchen',
        name: param1.restaurantName || 'Bengaluru Kitchen',
        address: param1.restaurantAddress || 'Bengaluru',
        deliveryFee: param1.deliveryFee || 35.0
      };
      if (typeof param2 === 'string') {
        specialInstructions = param2;
      } else if (param2 && (param2.clientX || param2.getBoundingClientRect)) {
        triggerElementOrEvent = param2;
      }
    }

    if (!item) return;

    // Check restaurant conflict
    if (restaurant && restaurantObj && restaurant.id !== restaurantObj.id && cartItems.length > 0) {
      setPendingItemData({ restaurant: restaurantObj, item, specialInstructions, triggerElementOrEvent });
      setConflictModalOpen(true);
      return;
    }

    if (!restaurant && restaurantObj) {
      setRestaurant(restaurantObj);
    }

    const targetId = String(item.id || item.itemId);
    const itemPrice = Number(item.price) || 0;
    const itemImage = item.imageUrl || item.image || '';

    // 1. Trigger Flying Animation towards Navbar Cart Icon
    triggerFlyingAnimation(item, triggerElementOrEvent);

    // 2. Update Cart State immediately
    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex((i) => {
        const id = String(i.itemId || i.id || i._id);
        return id === targetId || String(i.itemId) === targetId || String(i.id) === targetId;
      });
      if (existingIndex > -1) {
        const updated = [...prevItems];
        const existing = updated[existingIndex];
        const newQty = existing.quantity + 1;
        const updatedItem = {
          ...existing,
          quantity: newQty,
          subtotal: Math.round(newQty * existing.price * 100) / 100,
          specialInstructions: specialInstructions || existing.specialInstructions
        };
        updated[existingIndex] = updatedItem;
        setRecentlyAddedItem(updatedItem);
        return updated;
      } else {
        const newItem = {
          itemId: targetId,
          id: targetId,
          name: item.name,
          price: itemPrice,
          quantity: 1,
          isVeg: item.isVeg != null ? item.isVeg : true,
          imageUrl: itemImage,
          description: item.description || '',
          specialInstructions: specialInstructions || '',
          customizations: item.customizations || [],
          subtotal: itemPrice,
          restaurantId: restaurantObj?.id || restaurant?.id || item.restaurantId,
          restaurantName: restaurantObj?.name || restaurant?.name || item.restaurantName || 'Kitchen'
        };
        setRecentlyAddedItem(newItem);
        return [...prevItems, newItem];
      }
    });

    // Backend sync for authenticated user
    const token = localStorage.getItem('foodiego_token');
    if (token) {
      api.post('/cart/items', {
        restaurantId: restaurantObj?.id || restaurant?.id,
        restaurantName: restaurantObj?.name || restaurant?.name,
        restaurantAddress: restaurantObj?.address || restaurant?.address,
        restaurantDeliveryFee: restaurantObj?.deliveryFee || restaurant?.deliveryFee,
        itemId: targetId,
        name: item.name,
        price: itemPrice,
        isVeg: item.isVeg != null ? item.isVeg : true,
        imageUrl: itemImage,
        quantity: 1,
        specialInstructions
      }).catch((e) => console.warn('Backend cart item add error:', e.message));
    } else {
      localStorage.setItem('foodiego_guest_sync_pending', 'true');
    }
  };

  // Update Quantity
  const updateQuantity = (itemId, newQuantity) => {
    const targetId = String(itemId);
    if (newQuantity <= 0) {
      removeFromCart(targetId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        const id = String(item.itemId || item.id || item._id);
        if (id === targetId || String(item.itemId) === targetId || String(item.id) === targetId) {
          return {
            ...item,
            quantity: newQuantity,
            subtotal: Math.round(newQuantity * item.price * 100) / 100
          };
        }
        return item;
      })
    );

    const token = localStorage.getItem('foodiego_token');
    if (token) {
      api.put(`/cart/items/${targetId}`, {
        quantity: newQuantity
      }).catch((e) => console.warn('Backend update quantity error:', e.message));
    }
  };

  // Remove from Cart with Feedback
  const removeFromCart = (itemId) => {
    const targetId = String(itemId);
    const existing = cartItems.find((i) => {
      const id = String(i.itemId || i.id || i._id);
      return id === targetId || String(i.itemId) === targetId || String(i.id) === targetId;
    });
    if (existing) {
      showRemovalFeedback(existing.name);
    }

    setCartItems((prev) => {
      const remaining = prev.filter((item) => {
        const id = String(item.itemId || item.id || item._id);
        return id !== targetId && String(item.itemId) !== targetId && String(item.id) !== targetId;
      });
      if (remaining.length === 0) {
        setRestaurant(null);
      }
      return remaining;
    });

    if (recentlyAddedItem) {
      const recentId = String(recentlyAddedItem.itemId || recentlyAddedItem.id || recentlyAddedItem._id);
      if (recentId === targetId) {
        setRecentlyAddedItem(null);
      }
    }

    const token = localStorage.getItem('foodiego_token');
    if (token) {
      api.delete(`/cart/items/${targetId}`).catch((e) =>
        console.warn('Backend remove item error:', e.message)
      );
    }
  };

  // Update Instructions
  const updateItemInstructions = (itemId, instructions) => {
    const targetId = String(itemId);
    setCartItems((prev) =>
      prev.map((item) => {
        const id = String(item.itemId || item.id || item._id);
        if (id === targetId || String(item.itemId) === targetId || String(item.id) === targetId) {
          return { ...item, specialInstructions: instructions };
        }
        return item;
      })
    );
  };

  // Clear Cart
  const clearCart = () => {
    setCartItems([]);
    setRestaurant(null);
    setRecentlyAddedItem(null);
    setIsMiniCartOpen(false);
    localStorage.removeItem('foodiego_cart');
    localStorage.removeItem('foodiego_restaurant');

    const token = localStorage.getItem('foodiego_token');
    if (token) {
      api.delete('/cart').catch((e) => console.warn('Backend clear cart error:', e.message));
    }
  };

  // Resolve restaurant conflict
  const resolveConflict = (discardOldAndAdd) => {
    if (discardOldAndAdd && pendingItemData) {
      setRestaurant(pendingItemData.restaurant);
      const targetId = String(pendingItemData.item.id || pendingItemData.item.itemId);
      const itemPrice = Number(pendingItemData.item.price) || 0;
      const newItem = {
        itemId: targetId,
        name: pendingItemData.item.name,
        price: itemPrice,
        quantity: 1,
        isVeg: pendingItemData.item.isVeg != null ? pendingItemData.item.isVeg : true,
        imageUrl: pendingItemData.item.imageUrl || pendingItemData.item.image || '',
        description: pendingItemData.item.description || '',
        specialInstructions: pendingItemData.specialInstructions || '',
        customizations: pendingItemData.item.customizations || [],
        subtotal: itemPrice,
        restaurantId: pendingItemData.restaurant.id,
        restaurantName: pendingItemData.restaurant.name
      };

      setCartItems([newItem]);
      setRecentlyAddedItem(newItem);
      triggerFlyingAnimation(pendingItemData.item, pendingItemData.triggerElementOrEvent);
      showToast(pendingItemData.item);

      const token = localStorage.getItem('foodiego_token');
      if (token) {
        api.post('/cart/items', {
          restaurantId: pendingItemData.restaurant.id,
          restaurantName: pendingItemData.restaurant.name,
          restaurantAddress: pendingItemData.restaurant.address,
          restaurantDeliveryFee: pendingItemData.restaurant.deliveryFee,
          itemId: targetId,
          name: newItem.name,
          price: itemPrice,
          isVeg: newItem.isVeg,
          imageUrl: newItem.imageUrl,
          quantity: 1,
          specialInstructions: newItem.specialInstructions
        }).catch((e) => console.warn('Backend cart item add error:', e.message));
      }
    }
    setConflictModalOpen(false);
    setPendingItemData(null);
  };

  // Helper to query quantity of an item
  const getItemQuantity = useCallback(
    (itemId) => {
      const targetId = String(itemId);
      const found = cartItems.find((i) => {
        const id = String(i.itemId || i.id || i._id);
        return id === targetId || String(i.itemId) === targetId || String(i.id) === targetId;
      });
      return found ? found.quantity : 0;
    },
    [cartItems]
  );

  // Authoritative Pricing Calculations
  const itemTotal = Math.round(
    cartItems.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0) * 100
  ) / 100;

  // 5% GST
  const tax = Math.round(itemTotal * 0.05 * 100) / 100;

  // Free delivery on orders >= ₹500 or if cart is empty
  const baseDeliveryFee = restaurant?.deliveryFee != null ? Number(restaurant.deliveryFee) : 35.0;
  const deliveryFee = itemTotal >= 500 || itemTotal === 0 ? 0 : baseDeliveryFee;
  const discount = 0;
  const finalAmount = Math.max(0, Math.round((itemTotal + tax + deliveryFee - discount) * 100) / 100);
  const totalItemCount = cartItems.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        items: cartItems,
        restaurant,
        totalItemCount,
        displayedCartItems,
        displayedTotalItemCount,
        itemTotal,
        tax,
        deliveryFee,
        discount,
        finalAmount,
        addToCart,
        updateQuantity,
        removeFromCart,
        updateItemInstructions,
        clearCart,
        getItemQuantity,
        // Drawer & Toast Controls
        isMiniCartOpen,
        openMiniCart,
        closeMiniCart,
        recentlyAddedItem,
        flyingItems,
        flyingItem: flyingItems[0] || null,
        cartToast,
        dismissCartToast: () => setCartToast(null),
        removalFeedback,
        dismissRemovalFeedback: () => setRemovalFeedback(null),
        // Trolley Reception & Spark Celebration
        isCartReceiving,
        isCartSparking,
        triggerCartReception,
        // Restaurant Conflict
        conflictModalOpen,
        pendingItemData,
        resolveConflict
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
