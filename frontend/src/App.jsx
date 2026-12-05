import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import Navbar from './components/Navbar';
import CartToast from './components/cart/CartToast';
import CartFlyingImage from './components/cart/CartFlyingImage';
import ProtectedRoute from './components/ProtectedRoute';
import AddressMapModal from './components/AddressMapModal';
import AstraCursor from './components/AstraCursor';
import Home from './pages/Home';
import RestaurantsPage from './pages/RestaurantsPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import UserDashboard from './pages/UserDashboard';
import RestaurantDetail from './pages/RestaurantDetail';
import CheckoutPage from './pages/CheckoutPage';
import CartPage from './pages/CartPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrdersPage from './pages/OrdersPage';
import WishlistPage from './pages/WishlistPage';
import RestaurantDashboard from './pages/RestaurantDashboard';
import DeliveryPartnerDashboard from './pages/DeliveryPartnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ApplicationStatusPage from './pages/ApplicationStatusPage';
import RestaurantOnboarding from './pages/RestaurantOnboarding';
import DeliveryPartnerOnboarding from './pages/DeliveryPartnerOnboarding';

function AppContent() {
  const location = useLocation();
  const isFoodWalaPage =
    location.pathname === '/' ||
    location.pathname === '/restaurants' ||
    location.pathname.startsWith('/restaurants/') ||
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/application-status' ||
    location.pathname === '/profile' ||
    location.pathname === '/dashboard' ||
    location.pathname === '/orders' ||
    location.pathname === '/wishlist' ||
    location.pathname === '/cart' ||
    location.pathname === '/checkout' ||
    location.pathname.startsWith('/restaurant') ||
    location.pathname.startsWith('/partner') ||
    location.pathname.startsWith('/delivery') ||
    location.pathname.startsWith('/rider') ||
    location.pathname.startsWith('/admin');

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isFoodWalaPage
          ? 'bg-[#0B0B0B] text-white'
          : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100'
      } transition-colors duration-300`}
    >
      {/* ChatGPT Astra Fluid Glowing Cursor */}
      <AstraCursor />

      {/* Cinematic Flying Food Thumbnail Animation towards Navbar Cart */}
      <CartFlyingImage />

      {/* Cinematic Floating Success & Removal Toasts */}
      <CartToast />

      <Navbar />
      <AddressMapModal />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<RestaurantsPage />} />
          <Route path="/restaurants/:id" element={<RestaurantDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />
          <Route path="/application-status" element={<ApplicationStatusPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserDashboard initialTab="profile" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard initialTab="profile" />
              </ProtectedRoute>
            }
          />
          <Route path="/cart" element={<CartPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <ProtectedRoute>
                <OrderConfirmationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <UserDashboard initialTab="orders" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <UserDashboard initialTab="favourites" />
              </ProtectedRoute>
            }
          />
          <Route path="/restaurant/onboarding" element={<RestaurantOnboarding />} />
          <Route path="/delivery/onboarding" element={<DeliveryPartnerOnboarding />} />
          <Route
            path="/restaurant/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ROLE_RESTAURANT', 'ROLE_ADMIN']}>
                <RestaurantDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/restaurant" element={<Navigate to="/restaurant/dashboard" replace />} />
          <Route path="/partner" element={<Navigate to="/restaurant/dashboard" replace />} />
          <Route
            path="/delivery/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ROLE_DELIVERY', 'ROLE_ADMIN']}>
                <DeliveryPartnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/delivery" element={<Navigate to="/delivery/dashboard" replace />} />
          <Route path="/rider" element={<Navigate to="/delivery/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isFoodWalaPage && (
        <footer className="bg-white dark:bg-slate-950 border-t border-gray-100 dark:border-white/10 py-8 text-center text-xs text-gray-400 dark:text-gray-500 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-semibold">
              &copy; {new Date().getFullYear()} FoodieGo Bengaluru. Built with Spring Boot & React.
            </span>
            <span className="text-[11px] text-gray-400 dark:text-gray-600">
              Iconic Heritage Restaurants • Seamless Multi-Role Platform
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <LocationProvider>
            <CartProvider>
              <FavoritesProvider>
                <AppContent />
              </FavoritesProvider>
            </CartProvider>
          </LocationProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
