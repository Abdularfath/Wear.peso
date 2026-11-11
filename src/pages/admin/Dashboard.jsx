import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useProducts } from '../../hooks/useProducts';
import { useCustomers } from '../../hooks/useCustomers';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { fetchOrders } = useOrders();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const { products, loading: loadingProducts } = useProducts();
  const { customers, loading: loadingCustomers } = useCustomers();
  const { storeConfig } = useStoreConfig();

  const storeName = storeConfig?.identity?.name || 'ZSW_Watches';
  const originCity = storeConfig?.identity?.originCity || 'DUBAI';
  const currencyCode = storeConfig?.identity?.defaultCurrency || 'AED';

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
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getOrderDate = (o) => {
      if (!o) return null;
      if (o.createdAt?.toDate) return o.createdAt.toDate();
      if (o.createdAt?.seconds) return new Date(o.createdAt.seconds * 1000);
      if (o.createdAt) return new Date(o.createdAt);
      return null;
    };

    const getOrderTotal = (o) => {
      if (!o) return 0;
      const val = o.pricing?.total ?? o.total ?? 0;
      return typeof val === 'number' ? val : (parseFloat(val) || 0);
    };

    const todaysOrders = orders.filter(o => {
      const d = getOrderDate(o);
      return d && d >= today && o.status !== 'cancelled';
    });

    const todaysSales = todaysOrders.reduce((sum, o) => sum + getOrderTotal(o), 0);

    const pendingOrders = orders.filter(o => o.status === 'pending');
    const completedOrders = orders.filter(o => o.status === 'delivered' || o.status === 'completed');

    const lowStockProducts = products.filter(p => {
      if (p.stock === undefined || p.stock === null || p.stock === '') return false;
      const stock = Number(p.stock);
      if (isNaN(stock)) return false;
      const alertThreshold = (p.minimumStockAlert !== undefined && p.minimumStockAlert !== null && p.minimumStockAlert !== '' && Number(p.minimumStockAlert) > 0)
        ? Number(p.minimumStockAlert)
        : 5;
      return stock <= alertThreshold;
    });

    return {
      totalOrders: orders.length,
      todaysOrders: todaysOrders.length,
      todaysSales,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      totalCustomers: customers.length,
      lowStockProducts
    };
  }, [orders, products, customers]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 w-full animate-pulse p-4">
        <div className="h-36 rounded-xl bg-[#EBE8E3] border border-[#D4AF37]/20"></div>
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="h-24 rounded-xl bg-[#EBE8E3] border border-[#D4AF37]/20"></div>
          <div className="h-24 rounded-xl bg-[#EBE8E3] border border-[#D4AF37]/20"></div>
          <div className="h-24 rounded-xl bg-[#EBE8E3] border border-[#D4AF37]/20"></div>
          <div className="h-24 rounded-xl bg-[#EBE8E3] border border-[#D4AF37]/20"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Announcement Ticker Ribbon */}
      <div className="w-full bg-[#420A11] px-4 py-2.5 flex items-center justify-center gap-2 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse"></span>
        <p className="text-[10px] uppercase font-bold text-[#E5C158] tracking-widest text-center font-label">
          • LIVE STORE OPERATIONS • {storeName.toUpperCase()} &amp; {originCity.toUpperCase()} DISPATCH •
        </p>
      </div>

      <div className="flex flex-col w-full gap-5 pb-12 pt-3">
        {/* KPI Grid: Responsive row on desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 w-full">
          {/* KPI 1: Hero Today's Gross Sales */}
          <div className="sm:col-span-2 lg:col-span-2 bg-gradient-to-br from-[#4A0E17] via-[#35070D] to-[#200307] text-white p-5 rounded-xl border border-[#D4AF37]/35 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#D4AF37]/10 blur-xl pointer-events-none"></div>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#E5C158]">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-[#E5C158] uppercase tracking-widest font-label">Today's Gross Sales</span>
                  <span className="text-[10px] text-[#F9B5BA]/80 font-headline">مبيعات اليوم الإجمالية</span>
                </div>
              </div>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F050A]/80 border border-[#D4AF37]/30 text-[#E5C158] text-[11px] font-bold font-label shadow-sm">
                <span className="material-symbols-outlined text-[13px]">trending_up</span>
                <span>Live</span>
              </div>
            </div>
            <div className="flex items-baseline justify-between mt-4 relative z-10">
              <span className="font-headline text-3xl md:text-4xl text-[#E5C158] font-bold tracking-tight">
                {currencyCode} {stats.todaysSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-[#FAF7F2]/75 font-body">{stats.todaysOrders} orders today</span>
            </div>
          </div>

          {/* KPI 2: Total Orders */}
          <Link to="/admin/orders" className="bg-white p-4 rounded-xl border border-[#D4AF37]/25 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#6B5E5E] uppercase tracking-wider font-label group-hover:text-[#58111A]">Total Orders</span>
              <div className="w-8 h-8 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/25 flex items-center justify-center text-[#58111A] group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[17px]">receipt_long</span>
              </div>
            </div>
            <div className="mt-3 flex flex-col">
              <span className="font-headline text-2xl font-bold text-[#1A1414] leading-none">{stats.totalOrders}</span>
              <span className="text-[11px] text-[#6B5E5E] mt-1">All Time Overview</span>
            </div>
          </Link>

          {/* KPI 3: Pending Orders */}
          <Link to="/admin/orders?status=pending" className="bg-white p-4 rounded-xl border-l-4 border-l-[#58111A] border border-[#D4AF37]/25 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#77282F] uppercase tracking-wider font-label">Pending Orders</span>
              <div className="w-8 h-8 rounded-full bg-[#FDE8E9] flex items-center justify-center text-[#58111A] group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[17px]">pending_actions</span>
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="font-headline text-2xl font-bold text-[#58111A] leading-none">{stats.pendingOrders}</span>
              <span className="px-2 py-0.5 rounded bg-[#FDE8E9] text-[#77282F] text-[9px] font-bold uppercase font-label">Action Req.</span>
            </div>
          </Link>

          {/* KPI 4: Customers */}
          <Link to="/admin/customers" className="bg-white p-4 rounded-xl border border-[#D4AF37]/25 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#6B5E5E] uppercase tracking-wider font-label group-hover:text-[#58111A]">Customers</span>
              <div className="w-8 h-8 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/25 flex items-center justify-center text-[#58111A] group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[17px]">group</span>
              </div>
            </div>
            <div className="mt-3 flex flex-col">
              <span className="font-headline text-2xl font-bold text-[#1A1414] leading-none">{stats.totalCustomers}</span>
              <span className="text-[11px] text-[#6B5E5E] mt-1">Registered Patrons</span>
            </div>
          </Link>
        </div>

        {/* Desktop Split View: Operations Queue & Low Stock Watcher */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
          {/* Main Column (lg:col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Operational Dispatch Queue Banner */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-bold text-[#6B5E5E] uppercase tracking-widest font-label">Operational Dispatch Queue</span>
                <span className="text-[11px] font-bold text-[#58111A] font-label">Priority 1 Dispatch</span>
              </div>
              
              <Link to="/admin/orders?status=pending" className="group flex items-center justify-between p-4 bg-[#58111A] text-white rounded-xl shadow-md border border-[#D4AF37]/30 hover:shadow-lg transition-all active:scale-[0.99]">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#D4AF37] flex items-center justify-center text-[#420A11] shrink-0 shadow-sm">
                    <span className="material-symbols-outlined text-[26px]">notification_important</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-headline text-lg font-bold text-white truncate">Pending Orders</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#E5C158] text-[10px] font-bold uppercase font-label">Needs Packaging</span>
                    </div>
                    <span className="text-xs text-[#E5C158] font-body mt-0.5">{stats.pendingOrders} orders await packing and dispatch</span>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full bg-white/10 group-hover:bg-[#D4AF37] text-[#E5C158] group-hover:text-[#420A11] flex items-center justify-center transition-colors shrink-0">
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </div>
              </Link>
            </div>

            {/* Quick Management Shortcuts */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <Link to="/admin/orders" className="p-3.5 rounded-xl bg-white border border-[#D4AF37]/20 shadow-xs hover:border-[#58111A] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#58111A] flex items-center justify-center group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                </div>
                <span className="font-headline text-xs font-bold text-[#1A1414]">All Orders</span>
                <span className="text-[10px] text-[#6B5E5E]">View and fulfill {stats.totalOrders} orders</span>
              </Link>

              <Link to="/admin/products" className="p-3.5 rounded-xl bg-white border border-[#D4AF37]/20 shadow-xs hover:border-[#58111A] hover:shadow-sm transition-all flex flex-col gap-1.5 group">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#58111A] flex items-center justify-center group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[18px]">inventory_2</span>
                </div>
                <span className="font-headline text-xs font-bold text-[#1A1414]">Products Catalog</span>
                <span className="text-[10px] text-[#6B5E5E]">Manage inventory & stock</span>
              </Link>

              <Link to="/admin/customers" className="p-3.5 rounded-xl bg-white border border-[#D4AF37]/20 shadow-xs hover:border-[#58111A] hover:shadow-sm transition-all flex flex-col gap-1.5 group col-span-2 sm:col-span-1">
                <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] text-[#58111A] flex items-center justify-center group-hover:bg-[#58111A] group-hover:text-white transition-colors">
                  <span className="material-symbols-outlined text-[18px]">badge</span>
                </div>
                <span className="font-headline text-xs font-bold text-[#1A1414]">VIP Patrons</span>
                <span className="text-[10px] text-[#6B5E5E]">{stats.totalCustomers} registered accounts</span>
              </Link>
            </div>
          </div>

          {/* Right Column (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Low Stock Products Section */}
            <div className="flex flex-col gap-3 bg-white p-4 rounded-xl border border-[#D4AF37]/25 shadow-sm">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-[#D4AF37]/15">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#58111A] text-[20px]">warning</span>
                  <h3 className="font-headline text-base text-[#58111A] font-bold">Low Stock Watcher</h3>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#58111A] text-[#E5C158] text-[10px] font-bold font-label">
                    {stats.lowStockProducts.length}
                  </span>
                </div>
                <Link to="/admin/products" className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C5A059] hover:text-[#58111A] uppercase tracking-wider font-label transition-colors">
                  <span>View All</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </div>
              
              {stats.lowStockProducts.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#6B5E5E]">
                  All inventory stocks are healthy above alert thresholds.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {stats.lowStockProducts.map(product => (
                    <div key={product.id} className="flex items-center justify-between p-2.5 rounded-lg bg-[#FAF7F2] border border-[#D4AF37]/20 hover:bg-[#F4EFEB] transition-all">
                      <div className="flex items-center gap-3 min-w-0">
                        {product.imageUrl ? (
                          <img alt={product.name} className="w-12 h-12 rounded-md object-contain p-0.5 bg-white shrink-0 border border-[#D4AF37]/25 shadow-sm" src={product.imageUrl} />
                        ) : (
                          <div className="w-12 h-12 rounded-md bg-[#FAF7F2] shrink-0 border border-[#D4AF37]/25 shadow-sm flex items-center justify-center text-[#C5A059]">
                            <span className="material-symbols-outlined text-[20px]">image</span>
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-headline text-xs font-bold text-[#1A1414] truncate">{product.name}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] text-[#BA1A1A] font-bold">{product.stock} units left</span>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] text-[9px] font-bold uppercase font-label">
                              {Number(product.stock) === 0 ? 'Out of Stock' : 'Low Stock'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Link to={`/admin/products/edit/${product.id}`} className="shrink-0 px-2.5 py-1 bg-[#58111A] text-[#E5C158] hover:bg-[#420A11] rounded text-[10px] font-bold uppercase tracking-wider font-label transition-all shadow-sm active:scale-95 ml-2">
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
    </>
  );
};

export default Dashboard;
