import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { analyticsAPI } from '../../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, Cell, PieChart, Pie
} from 'recharts';
import {
  TrendingUp,
  ShoppingCart,
  People,
  Inventory,
  Assessment,
  Receipt,
  ArrowUpward,
  FileDownload,
  Refresh,
  CalendarMonth,
  Storefront,
} from '@mui/icons-material';

const Analytics = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [timeRange, setTimeRange] = useState('30');
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [productData, setProductData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === 'sales') {
        const data = await analyticsAPI.getAdminDashboard(timeRange);
        setDashboardData(data);
      } else if (activeTab === 'orders') {
        const data = await analyticsAPI.getRevenueReport(timeRange);
        setRevenueData(data);
      } else if (activeTab === 'customers') {
        const data = await analyticsAPI.getCustomerAnalytics(timeRange);
        setCustomerData(data);
      } else if (activeTab === 'inventory') {
        const data = await analyticsAPI.getProductAnalytics();
        setProductData(data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, timeRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = (format) => {
    toast.info(`Preparing ${format.toUpperCase()} export...`);
    setTimeout(() => {
      toast.success(`${format.toUpperCase()} export ready.`);
    }, 1500);
  };

  const reportTabs = [
    { id: 'sales', label: 'Sales Overview', icon: TrendingUp },
    { id: 'orders', label: 'Revenue', icon: Receipt },
    { id: 'customers', label: 'Customers', icon: People },
    { id: 'inventory', label: 'Products', icon: Inventory },
  ];

  const renderOverviewCards = () => {
    if (!dashboardData?.overview) return null;
    const { overview } = dashboardData;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Revenue', value: `₹${overview.total_revenue.toLocaleString()}`, icon: TrendingUp, color: 'emerald', sub: `${overview.revenue_growth > 0 ? '+' : ''}${overview.revenue_growth}% vs last period` },
          { label: 'Total Orders', value: overview.total_orders, icon: ShoppingCart, color: 'blue', sub: `Avg. ₹${overview.average_order_value.toFixed(0)} per order` },
          { label: 'Customers', value: overview.total_customers, icon: People, color: 'indigo', sub: `+${overview.new_customers} new this period` },
          { label: 'Products', value: overview.total_products, icon: Inventory, color: 'orange', sub: `${overview.low_stock_products} low stock` },
        ].map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 bg-${card.color}-50 text-${card.color}-600 rounded-xl group-hover:scale-110 transition-transform`}>
                <card.icon fontSize="small" />
              </div>
            </div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
            <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
            {card.sub && <p className="text-xs text-gray-500 mt-2">{card.sub}</p>}
          </div>
        ))}
      </div>
    );
  };

  const renderSalesReport = () => {
    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

    return (
      <div className="space-y-6">
        {renderOverviewCards()}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-gray-900">Monthly Revenue</h3>
              <p className="text-xs text-gray-400">Last 12 months</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardData?.revenue_trend || []}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-base font-semibold text-gray-900 mb-6">Top Customers</h3>
            <div className="space-y-4">
              {dashboardData?.top_customers?.map((customer, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {customer.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900">{customer.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(100, (customer.total_spent / 50000) * 100)}%` }}></div>
                      </div>
                      <span className="text-xs text-gray-500">₹{customer.total_spent.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-base font-semibold text-gray-900">Orders by Platform</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
                <tr>
                  <th className="px-6 py-3">Platform</th>
                  <th className="px-6 py-3 text-right">Orders</th>
                  <th className="px-6 py-3 text-right">Revenue</th>
                  <th className="px-6 py-3 text-center">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {dashboardData?.orders_by_platform?.map((p, idx) => {
                  const totalOrders = dashboardData.orders_by_platform.reduce((acc, curr) => acc + curr.count, 0);
                  const share = ((p.count / totalOrders) * 100).toFixed(1);
                  return (
                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-gray-900 capitalize flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-indigo-500"></div> {p.platform}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-700">{p.count}</td>
                      <td className="px-6 py-4 text-right text-sm text-gray-700">₹{p.revenue.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${share}%` }}></div>
                          </div>
                          <span className="text-xs text-gray-500">{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderRevenueReport = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-semibold text-gray-900">Daily Revenue</h3>
            <p className="text-xs text-gray-400 mt-1">Revenue per day for the selected period</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400 block mb-1">Peak Day</span>
            <span className="text-base font-bold text-indigo-600">₹{Math.max(...(revenueData?.daily_revenue?.map(d => d.revenue) || [0])).toLocaleString()}</span>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData?.daily_revenue || []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" hide />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="revenue" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-6">Revenue by Platform</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenueData?.platform_revenue?.map(p => ({ name: p.platform, value: p.revenue })) || []}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {revenueData?.platform_revenue?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#6366f1', '#10b981', '#f59e0b'][index % 3]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-2xl text-white relative overflow-hidden flex flex-col justify-center">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <TrendingUp sx={{ fontSize: 200 }} />
          </div>
          <p className="text-indigo-200 uppercase tracking-widest text-xs font-semibold mb-3">Total Revenue</p>
          <h2 className="text-4xl font-bold mb-4">₹{revenueData?.total_revenue?.toLocaleString() || 0}</h2>
          <div className="flex items-center gap-2 text-indigo-100 text-sm">
            <CalendarMonth fontSize="small" />
            Last {timeRange} days
          </div>
          <button onClick={() => handleExport('pdf')} className="mt-8 bg-white/10 hover:bg-white/20 border border-white/20 py-2.5 px-5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all w-fit">
            Export Report
          </button>
        </div>
      </div>
    </div>
  );

  const renderCustomerReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Active Customers</p>
            <h4 className="text-3xl font-bold text-gray-900">{customerData?.active_customers || 0}</h4>
            <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1"><ArrowUpward fontSize="inherit" /> Active in last {timeRange} days</p>
          </div>
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Refresh fontSize="large" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Total Customers</p>
            <h4 className="text-3xl font-bold text-gray-900">{customerData?.total_customers || 0}</h4>
            <p className="text-xs text-gray-500 mt-2">All registered customers</p>
          </div>
          <div className="p-4 bg-pink-50 text-pink-600 rounded-2xl">
            <People fontSize="large" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-6">New Customers per Month</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={customerData?.customer_growth || []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="new_customers" stroke="#ec4899" strokeWidth={2} fill="#fdf2f8" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Top Customers by Spend</h3>
          <div className="space-y-3">
            {customerData?.top_spenders?.map((customer, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-200 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white border rounded-lg flex items-center justify-center text-xs font-bold text-gray-500">
                    #{idx + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{customer.name}</p>
                    <p className="text-xs text-gray-400">{customer.orders} orders</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-indigo-600">₹{customer.total_spent.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderInventoryReport = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-base font-semibold text-gray-900">Top Selling Products</h3>
            <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">By Revenue</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
                <tr>
                  <th className="px-6 py-3">Product</th>
                  <th className="px-6 py-3 text-right">Units Sold</th>
                  <th className="px-6 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {productData?.top_products?.map((p, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-900">{p.product__name}</p>
                      <p className="text-xs text-gray-400">SKU: {p.product__sku || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-indigo-600">{p.quantity_sold}</td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">₹{p.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h4 className="text-red-500 font-semibold mb-4 text-sm">Out of Stock</h4>
            <div className="space-y-2">
              {productData?.out_of_stock_alerts?.slice(0, 5).map((p, idx) => (
                <div key={idx} className="bg-red-50 p-3 rounded-xl border border-red-100">
                  <p className="text-xs font-semibold text-red-900 line-clamp-1">{p.name}</p>
                  <p className="text-xs text-red-400 mt-0.5">0 units in stock</p>
                </div>
              ))}
              {(!productData?.out_of_stock_alerts || productData.out_of_stock_alerts.length === 0) && (
                <p className="text-xs text-gray-400 text-center py-6">All products are in stock</p>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm">
            <h4 className="text-orange-500 font-semibold mb-4 text-sm">Low Stock</h4>
            <div className="space-y-2">
              {productData?.low_stock_alerts?.slice(0, 5).map((p, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 border-b last:border-0">
                  <p className="text-xs font-medium text-gray-800 line-clamp-1 flex-1 pr-3">{p.name}</p>
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg whitespace-nowrap">{p.stock_quantity} / {p.low_stock_threshold}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-gray-50">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white">
            <Assessment />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-xs text-gray-400 mt-0.5">Track your store performance</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
            {['7', '30', '90', '365'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                  timeRange === range
                    ? 'bg-gray-900 text-white shadow'
                    : 'text-gray-400 hover:text-gray-700'
                }`}
              >
                {range === '365' ? '1 Year' : `${range} Days`}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2.5 bg-white text-gray-400 rounded-xl border border-gray-100 hover:text-gray-700 transition-all shadow-sm disabled:opacity-50"
            >
              <Refresh className={loading ? 'animate-spin text-indigo-600' : ''} fontSize="small" />
            </button>
            <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-xl">
              {['csv', 'pdf'].map((format) => (
                <button
                  key={format}
                  onClick={() => handleExport(format)}
                  className="flex items-center gap-1.5 px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-all text-xs font-semibold uppercase"
                >
                  <FileDownload fontSize="inherit" />
                  {format}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex overflow-x-auto pb-2 gap-2 mb-8 no-scrollbar">
        {reportTabs.map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-2.5 px-5 rounded-xl font-semibold text-sm transition-all whitespace-nowrap border ${
                activeTab === tab.id
                  ? 'bg-white border-indigo-500 text-indigo-600 shadow-sm'
                  : 'bg-white border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-200'
              }`}
            >
              <IconComponent fontSize="small" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 bg-white rounded-2xl border border-dashed border-gray-200">
          <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-400 text-sm">Loading data...</p>
        </div>
      ) : (
        <div>
          {activeTab === 'sales' && renderSalesReport()}
          {activeTab === 'orders' && renderRevenueReport()}
          {activeTab === 'customers' && renderCustomerReport()}
          {activeTab === 'inventory' && renderInventoryReport()}
        </div>
      )}
    </div>
  );
};

export default Analytics;
