import React from 'react';
import { X, Printer, Download, CheckCircle, Store, MapPin, Receipt, ShieldCheck } from 'lucide-react';

const InvoiceModal = ({ isOpen = true, onClose, order }) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `INV-${order.orderNumber?.replace('ORD-', '') || '2026-001'}`;
  const invoiceDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Recent';

  const itemTotal = order.pricing?.itemTotal || 0;
  const halfTax = ((order.pricing?.tax || 0) / 2).toFixed(2);
  const deliveryFee = order.pricing?.deliveryFee || 0;
  const discount = order.pricing?.discount || 0;
  const finalAmount = order.pricing?.finalAmount || 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-gray-100 dark:border-white/10 animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Actions Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-white/10 bg-gray-50/70 dark:bg-slate-800/80 print:hidden">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-brand-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Tax Invoice</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold shadow-sm transition"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div id="foodiego-invoice" className="p-8 space-y-6 text-gray-800 dark:text-gray-200 bg-white dark:bg-slate-900 print:text-black print:bg-white print:p-0">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 dark:border-white/10 pb-6 print:border-gray-300">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-brand-500 text-white flex items-center justify-center font-black text-sm">
                  FG
                </div>
                <h1 className="text-xl font-black tracking-tight text-gray-900 dark:text-white print:text-black">
                  FoodieGo <span className="text-xs font-medium text-brand-600">Bengaluru</span>
                </h1>
              </div>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                FoodieGo Technologies India Pvt. Ltd.
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500">
                GSTIN: 29AABCU9603R1ZM • FSSAI Lic. No: 11222999000142
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-black tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 rounded">
                ORIGINAL TAX INVOICE
              </span>
              <p className="text-sm font-black text-gray-900 dark:text-white print:text-black mt-1">
                {invoiceNumber}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Date: {invoiceDate}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Order: #{order.orderNumber}</p>
            </div>
          </div>

          {/* Restaurant & Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/50 border border-gray-100 dark:border-white/5 print:bg-transparent print:border print:border-gray-200">
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                Billed From (Restaurant)
              </h4>
              <p className="font-bold text-sm text-gray-900 dark:text-white print:text-black">
                {order.restaurantName}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {order.restaurantAddress}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                FSSAI Lic: 11218334000318
              </p>
            </div>

            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                Delivered To (Customer)
              </h4>
              <p className="font-bold text-sm text-gray-900 dark:text-white print:text-black">
                {order.customerName}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {order.deliveryAddress?.street}, {order.deliveryAddress?.city} - {order.deliveryAddress?.postalCode || order.deliveryAddress?.zipCode}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                Phone: {order.customerPhone || 'Verified Member'}
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden print:border-gray-300">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 uppercase text-[10px] font-bold print:bg-gray-200 print:text-black">
                <tr>
                  <th className="py-2.5 px-4">#</th>
                  <th className="py-2.5 px-4">Item Description</th>
                  <th className="py-2.5 px-4 text-center">Type</th>
                  <th className="py-2.5 px-4 text-center">Qty</th>
                  <th className="py-2.5 px-4 text-right">Unit Price</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10 print:divide-gray-300">
                {order.items?.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-gray-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-gray-900 dark:text-white print:text-black">
                      {item.name}
                      {item.specialInstructions && (
                        <span className="block text-[10px] text-gray-400 italic">
                          "{item.specialInstructions}"
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-[10px] font-black ${item.isVeg ? 'text-emerald-600' : 'text-red-600'}`}>
                        {item.isVeg ? 'VEG' : 'NON-VEG'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-bold">{item.quantity}</td>
                    <td className="py-3 px-4 text-right">₹{item.price?.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-bold text-gray-900 dark:text-white print:text-black">
                      ₹{item.subtotal?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown & Totals */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
            <div className="space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
              <p className="font-bold text-gray-800 dark:text-gray-200 print:text-black">Payment Information</p>
              <p>Mode: <strong className="text-gray-900 dark:text-white print:text-black">{order.paymentMethod}</strong></p>
              <p>Transaction ID: <span className="font-semibold text-[11px] tabular-nums">{order.transactionId}</span></p>
              <p>Payment Status: <span className="font-bold text-emerald-600">{order.paymentStatus}</span></p>
              <div className="pt-2 flex items-center gap-1.5 text-[11px] text-emerald-600">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>GST Tax compliant computer-generated invoice.</span>
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Items Subtotal:</span>
                <span className="font-bold text-gray-900 dark:text-white print:text-black">₹{itemTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery Fee:</span>
                <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-gray-400 text-[11px]">
                <span>CGST (2.5%):</span>
                <span>₹{halfTax}</span>
              </div>
              <div className="flex justify-between text-gray-500 dark:text-gray-400 text-[11px]">
                <span>SGST (2.5%):</span>
                <span>₹{halfTax}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Discount:</span>
                  <span>- ₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-200 dark:border-white/10 flex justify-between font-bold text-sm text-gray-900 dark:text-white print:text-black">
                <span>Total Amount Paid:</span>
                <span className="text-brand-600 text-base font-bold tabular-nums">₹{finalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
