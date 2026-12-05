import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import {
  FileBarChart,
  Download,
  Calendar,
  TrendingUp,
  Star,
  Award,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';

export default function PartnerReportsTab({ restaurant, restaurantId, stats }) {
  const activeRestaurantId = restaurant?.id || restaurantId;
  const [reportsData, setReportsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewTimeframe, setViewTimeframe] = useState('daily'); // 'daily', 'dishes', 'ratings'

  useEffect(() => {
    if (!activeRestaurantId) return;
    fetchReports();
  }, [activeRestaurantId]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/partner/restaurants/${activeRestaurantId}/reports`);
      if (res.data) {
        setReportsData(res.data);
      }
    } catch (err) {
      console.error('Failed to load restaurant reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!reportsData) return;
    const dailyRows = (reportsData.dailyReports || []).map(
      (d) => `${d.date},${d.dayName},${d.totalOrders},${d.deliveredOrders},${d.cancelledOrders},Rs ${d.sales}`
    );

    const dishRows = (reportsData.topSellingDishes || []).map(
      (d, i) => `#${i + 1},"${d.name}",${d.ordersCount},Rs ${d.totalRevenue}`
    );

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'FOODWALA RESTAURANT PERFORMANCE REPORT',
        `Restaurant,${restaurant?.name || 'Restaurant'}`,
        `Export Date,${new Date().toLocaleDateString('en-IN')}`,
        '',
        'DAILY PERFORMANCE (LAST 7 DAYS)',
        'Date,Day,Total Orders,Delivered Orders,Cancelled Orders,Delivered Sales',
        ...dailyRows,
        '',
        'TOP SELLING FOOD DISHES',
        'Rank,Dish Name,Quantity Ordered,Gross Revenue',
        ...dishRows
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FoodWala_Performance_Report_${(restaurant?.name || 'restaurant').replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalDelivered = reportsData?.dailyReports?.reduce((s, d) => s + (d.deliveredOrders || 0), 0) || 0;
  const totalSales7Days = reportsData?.dailyReports?.reduce((s, d) => s + (d.sales || 0), 0) || 0;
  const topDish = reportsData?.topSellingDishes?.[0]?.name || stats?.mostOrderedItem || 'No orders yet';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#18181f]/80 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileBarChart className="w-5 h-5 text-[#F47B20]" />
            <span>Restaurant Reports & Analytics</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Analyze daily sales, popular food dishes, and customer rating distributions
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="self-start sm:self-auto px-4 py-2 bg-gradient-to-r from-[#D6A34A] to-[#F47B20] text-white font-bold text-xs rounded-xl shadow-md shadow-[#F47B20]/25 transition cursor-pointer flex items-center gap-1.5 hover:brightness-110 active:scale-98"
        >
          <Download className="w-4 h-4" />
          <span>Download Performance CSV</span>
        </button>
      </div>

      {/* 4 Summary Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">7-Day Sales Volume</span>
          <p className="text-2xl font-bold text-white tabular-nums">
            ₹{totalSales7Days.toLocaleString('en-IN')}
          </p>
          <span className="text-[11px] text-emerald-400 font-medium">Delivered sales past 7 days</span>
        </div>

        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Orders Fulfilled</span>
          <p className="text-2xl font-bold text-teal-400 tabular-nums">
            {totalDelivered} orders
          </p>
          <span className="text-[11px] text-zinc-400 font-medium">Delivered in past 7 days</span>
        </div>

        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Top Selling Dish</span>
          <p className="text-sm font-bold text-white truncate mt-1">
            {topDish}
          </p>
          <span className="text-[11px] text-[#D6A34A] font-medium">Most ordered by diners</span>
        </div>

        <div className="bg-[#18181f]/80 rounded-2xl p-4 sm:p-5 border border-white/10 shadow-lg space-y-1">
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Customer Rating</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-2xl font-bold text-[#D6A34A] tabular-nums">
              {reportsData?.averageRating ? Number(reportsData.averageRating).toFixed(1) : '4.5'}
            </span>
            <Star className="w-5 h-5 fill-[#D6A34A] text-[#D6A34A]" />
          </div>
          <span className="text-[11px] text-zinc-400 font-medium">From {reportsData?.totalReviews || 0} reviews</span>
        </div>
      </div>

      {/* Sub-tab navigation */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'daily', label: '7-Day Performance Table' },
          { id: 'dishes', label: 'Popular Food Dishes' },
          { id: 'ratings', label: 'Rating Distribution' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setViewTimeframe(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              viewTimeframe === tab.id
                ? 'bg-[#F47B20]/15 text-[#F47B20] font-bold border border-[#F47B20]/30'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-zinc-500 text-xs flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-[#F47B20] border-t-transparent rounded-full animate-spin" />
          <span>Generating performance reports...</span>
        </div>
      ) : (
        <>
          {/* TAB 1: 7-Day Performance Table */}
          {viewTimeframe === 'daily' && (
            <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
              <div>
                <h3 className="font-bold text-base text-white">Daily Orders and Sales (Past 7 Days)</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Summary of orders placed, completed deliveries, and sales revenue</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/5 text-zinc-400 font-semibold border-b border-white/10">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Day</th>
                      <th className="py-2.5 px-3">Total Orders</th>
                      <th className="py-2.5 px-3">Delivered</th>
                      <th className="py-2.5 px-3">Cancelled</th>
                      <th className="py-2.5 px-3 text-right">Delivered Sales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {reportsData?.dailyReports?.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02] transition">
                        <td className="py-2.5 px-3 text-zinc-300 font-mono">{row.date}</td>
                        <td className="py-2.5 px-3 text-white font-semibold">{row.dayName}</td>
                        <td className="py-2.5 px-3 tabular-nums">{row.totalOrders}</td>
                        <td className="py-2.5 px-3 tabular-nums text-emerald-400 font-semibold">{row.deliveredOrders}</td>
                        <td className="py-2.5 px-3 tabular-nums text-rose-400">{row.cancelledOrders}</td>
                        <td className="py-2.5 px-3 text-right font-bold text-white tabular-nums">
                          ₹{row.sales?.toFixed(2) || '0.00'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Popular Food Dishes */}
          {viewTimeframe === 'dishes' && (
            <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
              <div>
                <h3 className="font-bold text-base text-white">Top 10 Selling Food Items</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Most ordered dishes ranked by total order volume</p>
              </div>

              {(!reportsData?.topSellingDishes || reportsData.topSellingDishes.length === 0) ? (
                <div className="p-8 text-center text-xs text-zinc-500">
                  No food order data recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/5 text-zinc-400 font-semibold border-b border-white/10">
                      <tr>
                        <th className="py-2.5 px-3">Rank</th>
                        <th className="py-2.5 px-3">Dish Name</th>
                        <th className="py-2.5 px-3 text-center">Orders Count</th>
                        <th className="py-2.5 px-3 text-right">Total Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {reportsData.topSellingDishes.map((dish, i) => (
                        <tr key={i} className="hover:bg-white/[0.02] transition">
                          <td className="py-2.5 px-3 font-bold text-[#F47B20]">#{i + 1}</td>
                          <td className="py-2.5 px-3 font-semibold text-white">{dish.name}</td>
                          <td className="py-2.5 px-3 text-center tabular-nums font-bold text-zinc-200">
                            {dish.ordersCount} orders
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-[#D6A34A] tabular-nums">
                            ₹{dish.totalRevenue?.toFixed(2) || '0.00'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Rating Distribution */}
          {viewTimeframe === 'ratings' && (
            <div className="bg-[#18181f]/80 rounded-2xl p-6 border border-white/10 shadow-lg space-y-4">
              <div>
                <h3 className="font-bold text-base text-white">Customer Rating Distribution</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Breakdown of customer reviews across 1 to 5 stars</p>
              </div>

              <div className="space-y-3 pt-2">
                {[5, 4, 3, 2, 1].map((stars) => {
                  const count = reportsData?.starDistribution?.[stars] || 0;
                  const total = reportsData?.totalReviews || 1;
                  const percent = Math.round((count / total) * 100);

                  return (
                    <div key={stars} className="flex items-center gap-4 text-xs">
                      <span className="font-bold w-14 text-zinc-300 flex items-center gap-1">
                        {stars} <Star className="w-3.5 h-3.5 fill-[#D6A34A] text-[#D6A34A]" />
                      </span>
                      <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-[#D6A34A] to-[#F47B20] rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-semibold text-zinc-400 tabular-nums">
                        {count} ({percent}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
