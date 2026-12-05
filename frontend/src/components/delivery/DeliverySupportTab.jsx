import React, { useState, useEffect } from 'react';
import { HelpCircle, Send, MessageSquare, CheckCircle2, AlertCircle, ChevronDown, ChevronUp, Clock, PlusCircle } from 'lucide-react';
import api from '../../api/axios';

export default function DeliverySupportTab() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [form, setForm] = useState({
    category: 'DELIVERY_DELAYED',
    subject: '',
    description: '',
    orderNumber: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.get('/support/tickets/my-tickets');
      if (res.data) setTickets(res.data);
    } catch (e) {
      console.warn('Support tickets fetch note:', e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;

    setSubmitting(true);
    try {
      await api.post('/support/tickets', {
        category: form.category,
        subject: form.subject,
        description: form.description,
        orderNumber: form.orderNumber
      });
      setFeedback('Your support request was submitted. Our team will look into it shortly.');
      setShowNewTicketForm(false);
      setForm({ category: 'DELIVERY_DELAYED', subject: '', description: '', orderNumber: '' });
      fetchTickets();
      setTimeout(() => setFeedback(''), 4500);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'What should I do if the customer does not answer their phone?',
      a: 'Wait at the delivery location for at least 5 minutes and try calling twice through the app. If there is still no response, report the issue using the button below or contact the support team.'
    },
    {
      q: 'How does Cash on Delivery (COD) collection work?',
      a: 'When you arrive at the customer drop location, collect the exact cash amount shown on your screen. After receiving the cash, tap "Confirm Cash" in the Cash to Collect tab.'
    },
    {
      q: 'When do I receive my delivery earnings?',
      a: 'Earnings from completed deliveries are credited to your wallet balance immediately. You can withdraw your earnings anytime via UPI or bank transfer in the My Earnings & Payments tab.'
    },
    {
      q: 'What if the restaurant takes too long to prepare the food?',
      a: 'You can tap "Report a Problem" and select "Kitchen Delay". The platform will automatically update the customer ETA and protect your on-time delivery metric.'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Help & Support
          </h2>
          <p className="text-xs text-zinc-400 font-normal">
            Get quick help with your deliveries, payments, and account
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewTicketForm(!showNewTicketForm)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F47B20] to-[#ea580c] text-white font-bold text-xs shadow-md shadow-[#F47B20]/20 hover:brightness-110 transition cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{showNewTicketForm ? 'Close Form' : 'Send a Support Request'}</span>
        </button>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* New Request Form */}
      {showNewTicketForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4 shadow-xl"
        >
          <h3 className="text-sm font-bold text-white">Create New Support Request</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Problem Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-white"
              >
                <option value="DELIVERY_DELAYED">Delivery or Route Problem</option>
                <option value="PAYMENT_REFUND">Cash to Collect or Payment Problem</option>
                <option value="FOOD_QUALITY">Restaurant Delay or Food Issue</option>
                <option value="OTHER">Customer or App Issue</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400">Order Number (Optional)</label>
              <input
                type="text"
                placeholder="e.g. ORD-8921-5512"
                value={form.orderNumber}
                onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-white font-mono"
              >
              </input>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="text-[11px] font-semibold text-zinc-400">Subject</label>
            <input
              type="text"
              placeholder="Brief description of the problem"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-white"
              required
            />
          </div>

          <div className="space-y-1 text-xs">
            <label className="text-[11px] font-semibold text-zinc-400">Details</label>
            <textarea
              rows={3}
              placeholder="Explain what happened in one or two simple sentences..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-black/60 border border-white/15 rounded-xl text-white"
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowNewTicketForm(false)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-zinc-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#F47B20] text-white text-xs font-bold hover:bg-[#ea580c] transition cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Submit Request'}
            </button>
          </div>
        </form>
      )}

      {/* Previous Requests Section */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#F47B20]" />
          <span>My Support Requests</span>
        </h3>

        {loading ? (
          <p className="text-xs text-zinc-400">Loading your requests...</p>
        ) : tickets.length === 0 ? (
          <p className="text-xs text-zinc-400">
            You have not submitted any support requests yet.
          </p>
        ) : (
          <div className="divide-y divide-white/10">
            {tickets.map((t) => (
              <div key={t.id} className="py-3.5 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-zinc-300 font-semibold">{t.ticketNumber}</span>
                    <span className="font-bold text-white">{t.subject}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      t.status === 'RESOLVED'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-amber-500/10 text-amber-400'
                    }`}
                  >
                    {t.status === 'RESOLVED' ? 'Resolved' : 'Open'}
                  </span>
                </div>
                <p className="text-zinc-400">{t.description}</p>
                {t.resolutionNote && (
                  <p className="text-[11px] text-emerald-400 font-medium pt-1">
                    Support reply: {t.resolutionNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Frequently Asked Questions */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#141417] border border-white/10 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#D6A34A]" />
          <span>Frequently Asked Questions</span>
        </h3>

        <div className="space-y-2">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-xl bg-black/40 border border-white/5 overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                  className="w-full p-3.5 text-left flex items-center justify-between text-xs font-semibold text-white hover:text-[#F47B20] transition"
                >
                  <span>{faq.q}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                </button>
                {isExpanded && (
                  <div className="px-3.5 pb-3.5 text-xs text-zinc-400 border-t border-white/5 pt-2">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
