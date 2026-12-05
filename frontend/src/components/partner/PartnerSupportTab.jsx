import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  LifeBuoy,
  Plus,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  X,
  Send,
  ShieldCheck,
  FileText
} from 'lucide-react';

export default function PartnerSupportTab({ restaurant, user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const [formData, setFormData] = useState({
    category: 'ORDER_ISSUE',
    subject: '',
    description: '',
    orderId: '',
    priority: 'MEDIUM'
  });

  const [expandedFaq, setExpandedFaq] = useState(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get('/support/tickets/my-tickets');
      if (res.data) {
        setTickets(res.data);
      }
    } catch (err) {
      console.error('Failed to load support tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.description.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in both the subject and problem description.' });
      return;
    }

    setSubmitting(true);
    setStatusMsg(null);

    try {
      const res = await api.post('/support/tickets', {
        category: formData.category,
        subject: formData.subject.trim(),
        description: formData.description.trim(),
        orderId: formData.orderId.trim() || null,
        priority: formData.priority
      });

      setStatusMsg({ type: 'success', text: 'Support request submitted! An administrator will respond shortly.' });
      setFormData({
        category: 'ORDER_ISSUE',
        subject: '',
        description: '',
        orderId: '',
        priority: 'MEDIUM'
      });
      setShowCreateModal(false);
      fetchTickets();
      setTimeout(() => setStatusMsg(null), 5000);
    } catch (err) {
      console.error('Failed to submit ticket:', err);
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit support request. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'When will my Cash on Delivery (COD) earnings be deposited into my bank?',
      a: 'All completed orders are tallied every Sunday midnight. Net earnings (after the 10% platform service fee) are automatically deposited directly into your verified bank account every Monday morning via NEFT/IMPS.'
    },
    {
      q: 'How do I add a new dish or change food prices?',
      a: 'Open the "Menu & Food Items" tab from the sidebar. You can edit dish descriptions, upload appetizing food images, update prices, or toggle availability on/off instantly.'
    },
    {
      q: 'Why is my restaurant status showing "Waiting for Approval"?',
      a: 'Newly registered restaurants are reviewed by FoodWala administrators within 24 hours to verify kitchen hygiene and FSSAI credentials before enabling online ordering.'
    },
    {
      q: 'What should I do if a delivery partner takes too long to arrive for pickup?',
      a: 'In the "Delivery & Pickup" tab, delayed pickups are flagged automatically with an alert. You can call the assigned partner directly or click "Request Nearby Driver" to assign an alternate available rider.'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-[#F47B20]" />
            <span>Help & Support</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Submit inquiries, track complaints, and receive assistance from FoodWala administrators
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="self-start sm:self-auto px-4 py-2 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white font-bold text-xs rounded-xl shadow-md shadow-[#F47B20]/25 transition cursor-pointer flex items-center gap-1.5 hover:brightness-110 active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Create Support Request</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Support Requests List */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <h3 className="font-bold text-base text-white">Your Support Requests</h3>
          <span className="text-xs text-zinc-400 tabular-nums">
            {tickets.length} total request{tickets.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-zinc-500 text-xs flex flex-col items-center gap-2">
            <div className="w-5 h-5 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
            <span>Loading support requests...</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-10 text-zinc-400 text-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p className="font-semibold text-white">No active support requests</p>
            <p className="text-zinc-500">
              If you ever have an issue with orders, driver handovers, or payments, submit a request here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-3 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white text-sm">#{t.id?.slice(-6) || 'TICKET'}</span>
                    <span className="font-semibold px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300">
                      {t.category?.replace('_', ' ') || 'GENERAL'}
                    </span>
                    <span className="text-zinc-400 font-medium">
                      {t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN') : 'Recent'}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider self-start sm:self-auto ${
                      t.status === 'RESOLVED' || t.status === 'CLOSED'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : t.status === 'IN_PROGRESS'
                        ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {t.status || 'OPEN'}
                  </span>
                </div>

                <div>
                  <h4 className="font-bold text-white text-xs">{t.subject}</h4>
                  <p className="text-zinc-300 mt-1 leading-relaxed">{t.description}</p>
                </div>

                {/* Admin Response Box if available */}
                {(t.adminResponse || t.resolutionNote) && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1">
                    <span className="font-bold text-emerald-400 block text-[11px] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      FoodWala Admin Resolution:
                    </span>
                    <p className="text-zinc-200 text-xs">
                      {t.adminResponse || t.resolutionNote}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Helpful FAQ Accordion */}
      <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
        <div>
          <h3 className="font-bold text-base text-white">Frequently Asked Questions</h3>
          <p className="text-xs text-zinc-400 mt-0.5">Quick answers to common restaurant owner inquiries</p>
        </div>

        <div className="divide-y divide-white/10 text-xs">
          {faqs.map((faq, i) => (
            <div key={i} className="py-3">
              <button
                type="button"
                onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                className="w-full flex items-center justify-between text-left font-bold text-white hover:text-[#F47B20] transition cursor-pointer"
              >
                <span>{faq.q}</span>
                {expandedFaq === i ? (
                  <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0 ml-2" />
                )}
              </button>
              {expandedFaq === i && (
                <p className="text-zinc-300 mt-2 leading-relaxed pl-2 border-l-2 border-[#F47B20]">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Create Support Request Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#18181f] rounded-2xl max-w-lg w-full border border-white/10 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-[#F47B20]" />
                <span>Create Support Request</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Issue Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]"
                >
                  <option value="ORDER_ISSUE" className="bg-[#18181f]">Order Issue / Food Problem</option>
                  <option value="PAYMENT_ISSUE" className="bg-[#18181f]">Payment / COD Bank Transfer</option>
                  <option value="DELIVERY_ISSUE" className="bg-[#18181f]">Delivery Partner Issue</option>
                  <option value="VERIFICATION_ISSUE" className="bg-[#18181f]">Document Verification / Approval</option>
                  <option value="OTHER" className="bg-[#18181f]">Other Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g. Inquiry regarding Monday bank payout"
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Related Order Number (Optional)</label>
                  <input
                    type="text"
                    value={formData.orderId}
                    onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                    placeholder="e.g. #1002"
                    className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-[#F47B20]"
                  >
                    <option value="MEDIUM" className="bg-[#18181f]">Normal</option>
                    <option value="HIGH" className="bg-[#18181f]">High Priority</option>
                    <option value="URGENT" className="bg-[#18181f]">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Problem Description *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your issue or question in detail..."
                  className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:border-[#F47B20]"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-300 rounded-xl font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white font-bold rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
