import React, { useState, useEffect } from 'react';
import {
  X,
  HelpCircle,
  AlertCircle,
  CheckCircle,
  Clock,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Send,
  ShieldAlert,
  FileText
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const FAQS = [
  {
    q: 'How does FoodieGo calculate delivery distance and charges?',
    a: 'We use real-time GPS coordinates between the heritage Bengaluru restaurant and your pinned delivery address. Orders above ₹500 enjoy complimentary FREE delivery!',
  },
  {
    q: 'What is the order cancellation policy?',
    a: 'You can cancel an order free of charge while it is in the "Order Placed" status before the kitchen accepts and starts preparing your food.',
  },
  {
    q: 'How do refunds work if an order is cancelled?',
    a: 'Refunds for online payments (UPI, Card, Net Banking) are automatically initiated and credited to your original payment source within 2 hours or to your FoodieGo Wallet instantly.',
  },
];

const SupportModal = ({ isOpen, onClose, defaultOrderId }) => {
  if (!isOpen) return null;

  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('raise'); // 'raise' | 'tickets' | 'faqs'
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Form state
  const [selectedOrderId, setSelectedOrderId] = useState(defaultOrderId || '');
  const [category, setCategory] = useState('LATE_DELIVERY');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // FAQ accordion
  const [expandedFaq, setExpandedFaq] = useState(null);

  useEffect(() => {
    if (user) {
      fetchUserOrders();
      fetchUserTickets();
    }
  }, [user]);

  const fetchUserOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data || []);
      if (!selectedOrderId && res.data?.length > 0) {
        setSelectedOrderId(res.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load orders for support:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchUserTickets = async () => {
    setLoadingTickets(true);
    try {
      const res = await api.get('/support/tickets/my-tickets');
      setTickets(res.data || []);
    } catch (err) {
      console.error('Failed to load support tickets:', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setErrorMsg('Please enter both a subject and details for your complaint.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSubmitSuccess('');

    try {
      const res = await api.post('/support/tickets', {
        orderId: selectedOrderId,
        category,
        subject: subject.trim(),
        description: description.trim(),
      });

      setSubmitSuccess(`Ticket #${res.data.ticketNumber} raised successfully! Our Bengaluru support squad is on it.`);
      setSubject('');
      setDescription('');
      fetchUserTickets();
      setTimeout(() => {
        setActiveTab('tickets');
        setSubmitSuccess('');
      }, 1500);
    } catch (err) {
      console.error('Failed to create ticket:', err);
      setErrorMsg(err.response?.data?.message || 'Could not raise ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RESOLVED':
        return <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px] font-black rounded-full uppercase">Resolved</span>;
      case 'INVESTIGATING':
        return <span className="px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 text-[10px] font-black rounded-full uppercase">In Progress</span>;
      default:
        return <span className="px-2 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-black rounded-full uppercase">Open</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/70 dark:bg-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-brand-100 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white text-base">Customer Support & Help</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">FoodieGo 24/7 Bengaluru Support Desk</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-100 dark:border-white/10 px-6 pt-2">
          <button
            type="button"
            onClick={() => setActiveTab('raise')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${
              activeTab === 'raise'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Raise Complaint
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${
              activeTab === 'tickets'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> My Tickets ({tickets.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faqs')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${
              activeTab === 'faqs'
                ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" /> Quick FAQs
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6">
          {/* TAB 1: RAISE COMPLAINT */}
          {activeTab === 'raise' && (
            <form onSubmit={handleSubmitTicket} className="space-y-4">
              {submitSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-700 dark:text-red-300 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Order Selection */}
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Select Associated Order (Optional)
                </label>
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  <option value="">General Support (No Order)</option>
                  {orders.map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.orderNumber} - {o.restaurantName} (₹{o.pricing?.finalAmount?.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Complaint Category */}
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Complaint Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                >
                  <option value="LATE_DELIVERY">Delayed Food Delivery</option>
                  <option value="FOOD_QUALITY">Food Spilled / Quality Issue</option>
                  <option value="WRONG_ITEM">Missing or Incorrect Item</option>
                  <option value="PAYMENT_REFUND">Payment or Refund Inquiry</option>
                  <option value="DELIVERY_PARTNER">Delivery Partner Feedback</option>
                  <option value="OTHER">Other Assistance</option>
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Issue Summary <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Sambhar was spilled during transit"
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Detailed Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please describe what happened so our team can immediately assist or issue a refund..."
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-white/10 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-md transition disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Submitting Ticket...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: MY TICKETS */}
          {activeTab === 'tickets' && (
            <div className="space-y-3">
              {loadingTickets ? (
                <div className="py-8 text-center text-xs text-gray-400">Loading your tickets...</div>
              ) : tickets.length === 0 ? (
                <div className="py-10 text-center space-y-2 border-2 border-dashed border-gray-200 dark:border-white/10 rounded-2xl">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                  <p className="text-xs font-bold text-gray-700 dark:text-gray-300">No active complaints</p>
                  <p className="text-[11px] text-gray-400">All your food orders are smooth sailing!</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-white/5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold tabular-nums text-brand-600 dark:text-brand-400">
                          #{t.ticketNumber}
                        </span>
                        {getStatusBadge(t.status)}
                      </div>
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white">
                        {t.subject}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300">
                        {t.description}
                      </p>
                      {t.orderNumber && (
                        <p className="text-[11px] text-gray-400">
                          Order: #{t.orderNumber} • Category: {t.category}
                        </p>
                      )}
                      {t.resolutionNote && (
                        <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                          <strong className="block font-bold">Support Resolution:</strong>
                          {t.resolutionNote}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {FAQS.map((faq, i) => {
                const isOpenFaq = expandedFaq === i;
                return (
                  <div
                    key={i}
                    className="border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isOpenFaq ? null : i)}
                      className="w-full p-3.5 text-left text-xs font-bold text-gray-900 dark:text-white flex items-center justify-between bg-gray-50 dark:bg-slate-800/50"
                    >
                      <span>{faq.q}</span>
                      {isOpenFaq ? <ChevronUp className="w-4 h-4 text-brand-500" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </button>
                    {isOpenFaq && (
                      <div className="p-3.5 text-xs text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-white/5">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportModal;
