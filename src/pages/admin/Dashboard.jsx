import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useProducts } from '../../hooks/useProducts';
import { useCustomers } from '../../hooks/useCustomers';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import {
  SALES_RANGE_PRESETS,
  calculateSalesInRange,
  toDateTimeLocalInputValue
} from '../../utils/salesMetrics';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { fetchOrders } = useOrders();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [salesPreset, setSalesPreset] = useState('today');
  const [customStart, setCustomStart] = useState(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return toDateTimeLocalInputValue(start);
  });
  const [customEnd, setCustomEnd] = useState(() => toDateTimeLocalInputValue(new Date()));

  const { products, loading: loadingProducts } = useProducts();
  const { customers, loading: loadingCustomers } = useCustomers();
  const { storeConfig } = useStoreConfig();
  const { content } = useSiteContent();
  const { currency } = useLocalization();

  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const originCity = content?.identity?.originCity || storeConfig?.identity?.originCity || '';
  const currencyCode = content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || storeConfig?.identity?.defaultCurrency || currency || 'USD';

  useEffect(() => {
    const loadData = async () => {
      try {
        const fetchedOrders = await fetchOrders();
        setOrders(fetchedOrders || []);
      } catch (e) {
        toast.error(e?.message || e || "An error occurred");
        console.error(e);
      } finally {
        setLoadingOrders(false);
      }
    };
    loadData();
  }, []);

  const loading = loadingOrders || loadingProducts || loadingCustomers;

  const stats = useMemo(() => {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeProducts = Array.isArray(products) ? products : [];
    const safeCustomers = Array.isArray(customers) ? customers : [];

    const salesSummary = calculateSalesInRange(safeOrders, {
      preset: salesPreset,
      customStart,
      customEnd
    });

    const pendingOrders = safeOrders.filter(o => String(o.status || '').toLowerCase() === 'pending');
    const completedOrders = safeOrders.filter(o => {
      const s = String(o.status || '').toLowerCase();
      return s === 'delivered' || s === 'completed';
    });

    const lowStockProducts = safeProducts.filter(p => {
      if (p.stock === undefined || p.stock === null || p.stock === '') return false;
      const stock = Number(p.stock);
      if (isNaN(stock)) return false;
      const alertThreshold = (p.minimumStockAlert !== undefined && p.minimumStockAlert !== null && p.minimumStockAlert !== '' && Number(p.minimumStockAlert) > 0)
        ? Number(p.minimumStockAlert)
        : 5;
      return stock <= alertThreshold;
    });

    return {
      totalOrders: safeOrders.length,
      salesLabel: salesSummary.label,
      todaysOrders: salesSummary.orderCount,
      todaysSales: salesSummary.totalSales,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      totalCustomers: safeCustomers.length,
      lowStockProducts
    };
  }, [orders, products, customers, salesPreset, customStart, customEnd]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 w-full animate-pulse p-4">
        <div className="h-36 rounded-[6px] bg-white border border-[#EAEAEA]"></div>
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="h-24 rounded-[6px] bg-white border border-[#EAEAEA]"></div>
          <div className="h-24 rounded-[6px] bg-white border border-[#EAEAEA]"></div>
          <div className="h-24 rounded-[6px] bg-white border border-[#EAEAEA]"></div>
          <div className="h-24 rounded-[6px] bg-white border border-[#EAEAEA]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full gap-6 font-sans">
      {/* Top Operations Header Ribbon (Reference Luxury Linen Tone: #DFDDD1) */}
      <div className="w-full bg-[#DFDDD1] px-5 py-3 rounded-[6px] flex items-center justify-between gap-2 shadow-xs border border-[#D5D1C3]">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8B5A2B] animate-pulse"></span>
          <p className="text-[11px] font-blanka font-semibold uppercase text-[#111111] tracking-[0.16em]">
            LIVE STORE OPERATIONS • {storeName.toUpperCase()}{originCity ? ` • ${originCity.toUpperCase()}` : ''}
          </p>
        </div>
        <span className="text-[10px] font-blanka font-semibold text-[#8B5A2B] uppercase tracking-wider hidden sm:inline">
          {storeName ? `${storeName.toUpperCase()} ENGINE` : 'ATELIER ENGINE'}
        </span>
      </div>

      <div className="flex flex-col w-full gap-5 pb-12">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
          {/* KPI 1: Hero Gross Sales with Date-Time Range Filter */}
          <div className="sm:col-span-2 lg:col-span-2 bg-[#DFDDD1] text-[#111111] p-5 sm:p-6 rounded-[6px] border border-[#D5D1C3] shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden">
            <div className="flex items-center justify-between relative z-10 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/80 border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] shadow-2xs shrink-0">
                  <span className="material-symbols-outlined text-[19px]">payments</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-blanka font-semibold text-[#666666] uppercase tracking-[0.16em]">
                    {stats.salesLabel}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#2E7D32]/10 border border-[#2E7D32]/30 text-[#2E7D32] text-[10px] font-blanka font-semibold tracking-wider shrink-0">
                <span className="material-symbols-outlined text-[12px]">trending_up</span>
                <span>LIVE</span>
              </div>
            </div>

            {/* Date-Time Range Presets */}
            <div className="flex flex-wrap items-center gap-1.5 relative z-10">
              {SALES_RANGE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSalesPreset(preset.id)}
                  className={`px-2 py-1 rounded text-[10px] font-blanka font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                    salesPreset === preset.id
                      ? 'bg-[#111827] text-white shadow-2xs'
                      : 'bg-white/70 text-[#444444] hover:bg-white border border-[#D5D1C3]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Date-Time Range Inputs */}
            {salesPreset === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 relative z-10 bg-white/75 p-2.5 rounded border border-[#D5D1C3]">
                <div>
                  <label htmlFor="sales-range-start" className="block text-[9px] font-blanka font-bold uppercase text-[#555555] mb-0.5">
                    From (Date &amp; Time)
                  </label>
                  <input
                    id="sales-range-start"
                    type="datetime-local"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full bg-white border border-[#D5D1C3] rounded px-2 py-1 text-[11px] font-mono text-[#111111] focus:outline-none focus:border-[#111827]"
                  />
                </div>
                <div>
                  <label htmlFor="sales-range-end" className="block text-[9px] font-blanka font-bold uppercase text-[#555555] mb-0.5">
                    To (Date &amp; Time)
                  </label>
                  <input
                    id="sales-range-end"
                    type="datetime-local"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full bg-white border border-[#D5D1C3] rounded px-2 py-1 text-[11px] font-mono text-[#111111] focus:outline-none focus:border-[#111827]"
                  />
                </div>
              </div>
            )}

            <div className="flex items-baseline justify-between mt-1 relative z-10">
              <span className="font-caslon text-3xl md:text-4xl text-[#111111] font-normal tracking-tight">
                {currencyCode} {stats.todaysSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-[#666666] font-blanka">
                {stats.todaysOrders} {stats.todaysOrders === 1 ? 'order' : 'orders'} {salesPreset === 'today' ? 'today' : 'in range'}
              </span>
            </div>
          </div>

          {/* KPI 2: Total Orders */}
          <Link to="/admin/orders" className="bg-white p-5 rounded-[6px] border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-blanka font-semibold text-[#777777] uppercase tracking-wider group-hover:text-[#111111]">
                Total Orders
              </span>
              <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] border border-[#EAEAEA] flex items-center justify-center text-[#111111] group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                <span className="material-symbols-outlined text-[17px]">receipt_long</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col">
              <span className="font-caslon text-3xl font-normal text-[#111111] leading-none">{stats.totalOrders}</span>
              <span className="text-[11px] font-blanka text-[#777777] mt-1.5">All Time Overview</span>
            </div>
          </Link>

          {/* KPI 3: Pending Orders */}
          <Link to="/admin/orders?status=pending" className="bg-white p-5 rounded-[6px] border-l-4 border-l-[#8B5A2B] border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-blanka font-semibold text-[#8B5A2B] uppercase tracking-wider">
                Pending Orders
              </span>
              <div className="w-8 h-8 rounded-[4px] bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] group-hover:bg-[#8B5A2B] group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[17px]">pending_actions</span>
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-caslon text-3xl font-normal text-[#111111] leading-none">{stats.pendingOrders}</span>
              <span className="px-2 py-0.5 rounded bg-[#DFDDD1] text-[#8B5A2B] text-[9px] font-blanka font-semibold uppercase">Action Req.</span>
            </div>
          </Link>

          {/* KPI 4: Customers */}
          <Link to="/admin/customers" className="bg-white p-5 rounded-[6px] border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-blanka font-semibold text-[#777777] uppercase tracking-wider group-hover:text-[#111111]">
                Patrons
              </span>
              <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] border border-[#EAEAEA] flex items-center justify-center text-[#111111] group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                <span className="material-symbols-outlined text-[17px]">group</span>
              </div>
            </div>
            <div className="mt-4 flex flex-col">
              <span className="font-caslon text-3xl font-normal text-[#111111] leading-none">{stats.totalCustomers}</span>
              <span className="text-[11px] font-blanka text-[#777777] mt-1.5">Registered Clients</span>
            </div>
          </Link>
        </div>

        {/* Split View: Operations Queue & Low Stock Watcher */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
          {/* Main Column */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Operational Dispatch Queue Banner (Warm Linen: #DFDDD1) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-blanka font-semibold text-[#777777] uppercase tracking-widest">
                  Operational Dispatch Queue
                </span>
                <span className="text-[11px] font-blanka font-semibold text-[#8B5A2B]">
                  Priority 1 Dispatch
                </span>
              </div>
              
              <Link to="/admin/orders?status=pending" className="group flex items-center justify-between p-4 bg-[#DFDDD1] text-[#111111] rounded-[6px] shadow-xs border border-[#D5D1C3] hover:border-[#8B5A2B] transition-all active:scale-[0.99]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-[4px] bg-white/80 border border-[#D5D1C3] flex items-center justify-center text-[#8B5A2B] shrink-0 shadow-2xs">
                    <span className="material-symbols-outlined text-[24px]">notification_important</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-caslon text-xl font-normal text-[#111111] truncate">Pending Orders</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#2E7D32]/10 border border-[#2E7D32]/30 text-[#2E7D32] text-[10px] font-blanka font-semibold uppercase">
                        Awaiting Packaging
                      </span>
                    </div>
                    <span className="text-xs text-[#555555] font-blanka mt-0.5">{stats.pendingOrders} orders await packing and armored courier dispatch</span>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/80 border border-[#D5D1C3] group-hover:bg-[#8B5A2B] group-hover:text-white group-hover:border-[#8B5A2B] text-[#111111] flex items-center justify-center transition-colors shrink-0 shadow-2xs">
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </div>
              </Link>
            </div>

            {/* Quick Management Shortcuts */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link to="/admin/orders" className="p-4 rounded-[6px] bg-white border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] text-[#111111] flex items-center justify-center group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                  <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                </div>
                <span className="font-caslon text-base font-normal text-[#111111]">All Orders</span>
                <span className="text-[11px] font-blanka text-[#777777]">View and fulfill {stats.totalOrders} orders</span>
              </Link>

              <Link to="/admin/products" className="p-4 rounded-[6px] bg-white border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] text-[#111111] flex items-center justify-center group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                  <span className="material-symbols-outlined text-[18px]">inventory_2</span>
                </div>
                <span className="font-caslon text-base font-normal text-[#111111]">Product Catalog</span>
                <span className="text-[11px] font-blanka text-[#777777]">Manage inventory &amp; stock</span>
              </Link>

              <Link to="/admin/categories" className="p-4 rounded-[6px] bg-white border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] text-[#111111] flex items-center justify-center group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                  <span className="material-symbols-outlined text-[18px]">category</span>
                </div>
                <span className="font-caslon text-base font-normal text-[#111111]">Categories</span>
                <span className="text-[11px] font-blanka text-[#777777]">Curated taxonomy &amp; filters</span>
              </Link>

              <Link to="/admin/coupons" className="p-4 rounded-[6px] bg-white border border-[#EAEAEA] shadow-xs hover:border-[#8B5A2B] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-[4px] bg-[#F8F8F7] text-[#111111] flex items-center justify-center group-hover:bg-[#DFDDD1] group-hover:text-[#111111] transition-colors">
                  <span className="material-symbols-outlined text-[18px]">loyalty</span>
                </div>
                <span className="font-caslon text-base font-normal text-[#111111]">Promo Vouchers</span>
                <span className="text-[11px] font-blanka text-[#777777]">Discounts &amp; VIP codes</span>
              </Link>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Low Stock Watcher */}
            <div className="flex flex-col gap-3 bg-white p-5 rounded-[6px] border border-[#EAEAEA] shadow-xs">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#EAEAEA]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#8B5A2B] text-[20px]">inventory</span>
                  <h3 className="font-caslon text-xl text-[#111111] font-normal">Vault Stock Watcher</h3>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] text-[10px] font-blanka font-semibold">
                    {stats.lowStockProducts.length}
                  </span>
                </div>
                <Link to="/admin/products" className="inline-flex items-center gap-1 text-[11px] font-blanka font-semibold text-[#8B5A2B] hover:text-[#6F441F] uppercase tracking-wider transition-colors">
                  <span>View All</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
              
              {stats.lowStockProducts.length === 0 ? (
                <div className="p-6 text-center text-xs font-blanka text-[#777777]">
                  All product inventory stocks are healthy.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {stats.lowStockProducts.map(product => (
                    <div key={product.id} className="flex items-center justify-between p-3 rounded-[4px] bg-[#F8F8F7] border border-[#EAEAEA] hover:border-[#8B5A2B] transition-all">
                      <div className="flex items-center gap-3 min-w-0">
                        {product.imageUrl ? (
                          <img alt={product.name} className="w-12 h-12 rounded-[4px] object-contain p-0.5 bg-white shrink-0 border border-[#EAEAEA]" src={product.imageUrl} />
                        ) : (
                          <div className="w-12 h-12 rounded-[4px] bg-white shrink-0 border border-[#EAEAEA] flex items-center justify-center text-gray-400">
                            <span className="material-symbols-outlined text-[20px]">watch</span>
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="font-blanka text-xs font-semibold text-[#111111] truncate">{product.name}</span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] font-blanka text-red-600 font-bold">{product.stock} units left</span>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-[2px] bg-red-100 text-red-800 text-[9px] font-blanka font-semibold uppercase">
                              {Number(product.stock) === 0 ? 'Out of Stock' : 'Low Stock'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Link to={`/admin/products/edit/${product.id}`} className="shrink-0 px-3 py-1 bg-[#8B5A2B] text-white hover:bg-[#6F441F] rounded-[3px] text-[10px] font-blanka font-semibold uppercase tracking-wider transition-all shadow-xs active:scale-95 ml-2">
                        Restock
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
