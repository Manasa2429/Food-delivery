import React, { useState } from 'react';
import { X, Star, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';

const ReviewModal = ({ isOpen = true, onClose, order, onSuccess }) => {
  if (!isOpen || !order) return null;

  const [restaurantRating, setRestaurantRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [itemRatings, setItemRatings] = useState(() => {
    const defaults = {};
    (order.items || []).forEach((it) => {
      const key = it.itemId || it.name;
      if (key) defaults[key] = 5;
    });
    return defaults;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleItemRatingChange = (itemId, rating) => {
    setItemRatings((prev) => ({ ...prev, [itemId]: rating }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const normalizedItemRatings = { ...itemRatings };
    (order.items || []).forEach((it) => {
      const key = it.itemId || it.name;
      if (key && !normalizedItemRatings[key]) {
        normalizedItemRatings[key] = 5;
      }
    });

    try {
      await api.post('/reviews', {
        restaurantId: order.restaurantId,
        restaurantName: order.restaurantName,
        orderId: order.id,
        deliveryPartnerId: order.deliveryPartnerId,
        deliveryPartnerName: order.deliveryPartnerName,
        rating: restaurantRating,
        deliveryRating,
        itemRatings: normalizedItemRatings,
        comment: '',
        foodPhotos: [],
      });

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 1500);
    } catch (err) {
      console.error('Failed to submit review:', err);
      setError(err.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/70 dark:bg-slate-800/80">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Rate & Review Order</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">From {order.restaurantName} • #{order.orderNumber}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black text-gray-900 dark:text-white">Thank You for Your Review!</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your feedback helps {order.restaurantName} and the Bengaluru foodie community.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. Restaurant Rating */}
            <div className="space-y-2 text-center pb-4 border-b border-gray-100 dark:border-white/10">
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                How was the food from {order.restaurantName}?
              </label>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRestaurantRating(star)}
                    className="p-1 text-2xl transition hover:scale-110 focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= restaurantRating
                          ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                          : 'text-gray-300 dark:text-slate-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                {restaurantRating === 5 && 'Outstanding & Delicious! 🌟'}
                {restaurantRating === 4 && 'Very Good Taste & Quality! 👍'}
                {restaurantRating === 3 && 'Average / Expected More 🤔'}
                {restaurantRating === 2 && 'Below Expectations 😕'}
                {restaurantRating === 1 && 'Poor Quality 😞'}
              </span>
            </div>

            {/* 2. Rate Individual Items */}
            {order.items && order.items.length > 0 && (
              <div className="space-y-3 pb-4 border-b border-gray-100 dark:border-white/10">
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Rate Individual Food Items
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {order.items.map((item) => (
                    <div
                      key={item.itemId || item.name}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5"
                    >
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleItemRatingChange(item.itemId || item.name, s)}
                            className="p-0.5 focus:outline-none"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                s <= (itemRatings[item.itemId || item.name] || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-gray-300 dark:text-slate-700'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Delivery Partner Rating */}
            <div className="space-y-2 pb-4 border-b border-gray-100 dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rate Delivery Partner
                  </label>
                  <p className="text-xs font-bold text-gray-900 dark:text-white mt-0.5">
                    {order.deliveryPartnerName || 'Assigned Partner'} ({order.deliveryPartnerVehicle || 'Delivery Vehicle'})
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setDeliveryRating(s)}
                      className="p-1 focus:outline-none transition hover:scale-110"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          s <= deliveryRating
                            ? 'fill-emerald-400 text-emerald-400'
                            : 'text-gray-300 dark:text-slate-700'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <span className="block text-right text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                {deliveryRating === 5 && 'Fast, polite & careful delivery!'}
                {deliveryRating === 4 && 'Good & timely delivery'}
                {deliveryRating === 3 && 'Average delivery experience'}
                {deliveryRating === 2 && 'Delayed or rough handling'}
                {deliveryRating === 1 && 'Poor delivery experience'}
              </span>
            </div>

            {/* Actions */}
            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 text-xs font-bold text-white bg-brand-500 hover:bg-brand-600 rounded-xl shadow-md shadow-brand-500/25 transition disabled:opacity-60"
              >
                {submitting ? 'Submitting Review...' : 'Post Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ReviewModal;
