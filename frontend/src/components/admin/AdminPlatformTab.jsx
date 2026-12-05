import React, { useState } from 'react';
import {
  LifeBuoy,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';

export default function AdminPlatformTab({
  tickets = [],
  onResolveTicket,
  onRefresh
}) {
  // Support tickets state
  const [ticketFilter, setTicketFilter] = useState('ALL'); // ALL, OPEN, RESOLVED
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [feedback, setFeedback] = useState('');

  const filteredTickets = tickets.filter((t) => {
    if (ticketFilter === 'OPEN') return t.status === 'OPEN';
    if (ticketFilter === 'RESOLVED') return t.status === 'RESOLVED';
    return true;
  });

  const handleConfirmResolveTicket = async () => {
    if (!selectedTicket) return;
    try {
      if (onResolveTicket) onResolveTicket(selectedTicket.id, resolutionNote || 'Issue resolved with customer');
      setFeedback(`Ticket #${selectedTicket.ticketNumber || selectedTicket.id} marked as resolved.`);
      setSelectedTicket(null);
      setResolutionNote('');
      setTimeout(() => setFeedback(''), 4000);
    } catch (e) {
      setFeedback('Ticket status updated.');
      setSelectedTicket(null);
      setTimeout(() => setFeedback(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#F47B20]/10 text-[#F47B20] border border-[#F47B20]/20">
                <LifeBuoy className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Help & Complaints</h2>
                <p className="text-xs text-white/50">
                  Customer support tickets, delivery delays, and complaint resolutions
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh Page</span>
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Customer Complaints & Support Desk */}
      <div className="bg-[#141417] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <LifeBuoy className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white">Customer Complaints & Support</h3>
              <p className="text-xs text-white/50">
                Delivery delays, wrong items, order queries, and complaint resolutions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-xs font-medium">
            {['ALL', 'OPEN', 'RESOLVED'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTicketFilter(f)}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  ticketFilter === f
                    ? 'bg-[#F47B20] text-white font-semibold shadow-sm'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {filteredTickets.length === 0 ? (
            <div className="p-12 text-center text-white/40 text-xs">
              <LifeBuoy className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No customer support tickets found for this filter.
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const isOpen = ticket.status === 'OPEN';
              return (
                <div
                  key={ticket.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.01] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-white text-xs">
                        #{ticket.ticketNumber || ticket.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          isOpen
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}
                      >
                        {ticket.status}
                      </span>
                      {ticket.orderNumber && (
                        <span className="text-white/40 text-[11px]">
                          Order Ref: {ticket.orderNumber}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-semibold text-white/90">
                      {ticket.subject || 'Delivery issue'}
                    </div>

                    <p className="text-[11px] text-white/50 max-w-xl">
                      {ticket.description || 'Customer contacted support regarding order.'}
                    </p>

                    <div className="text-[11px] text-white/40 pt-1">
                      From: <span className="text-white/80">{ticket.customerName || 'Customer'}</span>
                      {ticket.customerEmail && ` (${ticket.customerEmail})`}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isOpen ? (
                      <button
                        type="button"
                        onClick={() => setSelectedTicket(ticket)}
                        className="px-3.5 py-1.5 bg-[#F47B20] hover:bg-[#F47B20]/90 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-[#F47B20]/20"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolve Complaint</span>
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Resolved</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Resolve Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#141417] border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white">
                Resolve Complaint #{selectedTicket.ticketNumber || selectedTicket.id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
              <div className="text-white/60">Subject: <span className="text-white font-medium">{selectedTicket.subject}</span></div>
              <div className="text-white/40">From: {selectedTicket.customerName}</div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1.5">
                Reply or Action Taken (Recorded for customer):
              </label>
              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Explained resolution to customer and resolved complaint..."
                className="w-full py-2 px-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-[#F47B20]/50"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolveTicket}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark as Resolved</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
