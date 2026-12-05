import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import InvoiceModal from '../components/InvoiceModal';
import ReviewModal from '../components/ReviewModal';
import CinematicSpotlight from '../components/common/CinematicSpotlight';
import OrderHistoryTimeline from '../components/orders/OrderHistoryTimeline';
import {
  ArrowLeft,
  RefreshCw,
  Package
} from 'lucide-react';

const OrdersPage = () => {
  const navigate = useNavigate();
  const { clearCart, addToCart } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data || []);
    } catch (err) {
      console.error('Failed to load order history:', err);
      setError('Could not load orders.');
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return;
    clearCart();
    const fakeRestaurant = {
      id: order.restaurantId,
      name: order.restaurantName,
      address: order.restaurantAddress,
      deliveryFee: order.pricing?.deliveryFee || 35,
      deliveryTimeMin: 30
    };
    order.items.forEach((item) => {
      const foodItem = {
        id: item.menuItemId || item.id,
        name: item.name,
        price: item.price,
        isVeg: item.isVeg != null ? item.isVeg : true,
        imageUrl: item.imageUrl
      };
      for (let q = 0; q < (item.quantity || 1); q++) {
        addToCart(fakeRestaurant, foodItem, item.specialInstructions || '');
      }
    });
    navigate('/cart');
  };

  return (
    <CinematicSpotlight className="min-h-screen bg-[#0B0B0B] text-white pt-24 pb-28 px-4 sm:px-6 lg:px-8 selection:bg-[#F47B20] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />
      <div className="fixed bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#F47B20]/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <Link
              to="/dashboard"
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition flex items-center justify-center cursor-pointer"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Order History & Invoices
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5 font-normal">
                Track deliveries and view invoices for your past meals
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3.5 py-2 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#F47B20]" />
            <span>Refresh</span>
          </button>
        </div>

        {/* ORDER CARDS */}
        <OrderHistoryTimeline
          orders={orders}
          loading={loading}
          error={error}
          onViewInvoice={(ord) => setSelectedInvoiceOrder(ord)}
          onReview={(ord) => setSelectedReviewOrder(ord)}
          onReorder={handleReorder}
        />
      </div>

      {/* Invoice Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          isOpen={!!selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
          order={selectedInvoiceOrder}
        />
      )}

      {/* Review Modal */}
      {selectedReviewOrder && (
        <ReviewModal
          isOpen={!!selectedReviewOrder}
          onClose={() => setSelectedReviewOrder(null)}
          order={selectedReviewOrder}
        />
      )}
    </CinematicSpotlight>
  );
};

export default OrdersPage;
