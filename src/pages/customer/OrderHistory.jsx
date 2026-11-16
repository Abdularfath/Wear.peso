import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../hooks/useOrders';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

const OrderHistory = () => {
  const { currentUser } = useAuth();
  const { fetchOrders } = useOrders();
  const { formatPrice, language, isRTL } = useLocalization();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getOrders = async () => {
      if (!currentUser?.uid) return;
      try {
        const searchParams = new URLSearchParams(window.location.search);
        if (searchParams.get('simulateError') === 'true') {
          throw new Error("Failed to retrieve royal dispatches: Permission revoked or connection offline.");
        }
        const data = await fetchOrders(currentUser.uid);
        setOrders(data);
      } catch (err) {
            toast.error(err?.message || err || "An error occurred");
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    getOrders();
  }, [currentUser]);

  return (
    <>
      <div dir={isRTL ? 'rtl' : 'ltr'} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-space-lg pt-3 md:pt-6 pb-32 flex flex-col">
        {/* Editorial Section Header */}
        <div className="flex flex-col pt-space-xs">
          <div className="flex items-center gap-space-xs text-gold-antique mb-space-2xs">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            <span className="font-label-caps text-label-caps uppercase tracking-widest">{isRTL ? 'الأرشيف الملكي للتوصيل' : 'Royal Heritage Archives'}</span>
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-burgundy-royal leading-tight">
            {isRTL ? 'سجل الطلبات وتتبع الشحنات' : 'Order History & Dispatch Archive'}
          </h1>
          <p className="font-body-sm text-body-sm text-charcoal-muted mt-space-2xs flex items-center gap-space-xs">
            <span>{isRTL ? 'سجل الطلبات والأرشيف الملكي' : 'Royal Archive & Concierge Dispatches'}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold-antique inline-block"></span>
            <span>{isRTL ? 'خزينة الشحنات الفاخرة' : 'Concierge Dispatch Vault'}</span>
          </p>
        </div>

        {/* Vault Navigation Segmented Tabs */}
        <div className="w-full overflow-x-auto no-scrollbar py-space-2xs">
          <div className="flex gap-space-xs min-w-max bg-surface-container p-1 rounded-[14px] shadow-inner">
            <button className="px-space-md py-space-xs rounded-[10px] bg-burgundy-royal text-pure-white font-label-button text-label-button shadow-sm flex items-center gap-space-xs transition-all">
              <span>{isRTL ? 'جميع الطلبات' : 'All Orders'}</span>
              <span className="bg-gold-antique text-burgundy-deep text-[10px] font-bold px-1.5 py-0.5 rounded-full">{orders.length}</span>
            </button>
          </div>
        </div>

        {loading ? (
           <div className="flex justify-center p-12">
             <div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div>
           </div>
        ) : error ? (
           <div className="text-center p-8 bg-surface-container-lowest rounded-[14px] text-burgundy-royal">{error}</div>
        ) : orders.length === 0 ? (
           <div className="text-center p-8 bg-surface-container-lowest rounded-[14px] flex flex-col items-center gap-4 mt-4">
              <span className="material-symbols-outlined text-[48px] text-charcoal-muted">inventory_2</span>
              <p className="text-charcoal-muted font-body-sm">{isRTL ? 'لا توجد طلبات في أرشيفك حتى الآن.' : 'You have no royal dispatches in your archive yet.'}</p>
              <Link to="/collections" className="px-6 py-2 bg-burgundy-royal text-pure-white rounded-[14px] font-label-button">{isRTL ? 'تصفح التشكيلات' : 'Begin Curating'}</Link>
           </div>
        ) : (
          <div className="flex flex-col gap-space-md">
            {orders.map(order => (
              <div key={order.id} className="flex flex-col bg-surface-container-lowest rounded-[14px] p-space-md shadow-sm">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <h3 className="font-title-editorial text-title-editorial text-burgundy-royal mt-0.5">{isRTL ? `طلب #${order.id}` : `Order #${order.id}`}</h3>
                    <p className="font-body-sm text-body-sm text-charcoal-muted mt-1">{isRTL ? 'تاريخ الطلب: ' : 'Placed on '}{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full font-label-caps text-label-caps ${order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' : 'bg-surface-container text-charcoal-espresso capitalize'}`}>{order.status || 'Pending'}</span>
                </div>
                
                <div className="flex items-center gap-space-sm bg-surface-container-low p-4 sm:p-5 rounded-[10px] my-space-sm">
                   <div className="flex flex-col min-w-0 flex-1">
                     <span className="font-label-button text-label-button text-charcoal-noir line-clamp-1">{order.items?.length || 0} {isRTL ? 'منتجات محجوزة' : 'Items Reserved'}</span>
                     <span className="font-headline-sm text-headline-sm text-burgundy-royal mt-0.5">{formatPrice(order.pricing?.total ?? order.total ?? 0)}</span>
                   </div>
                </div>
                
                <div className="flex flex-col gap-space-xs">
                  <Link to={`/account/orders/${order.id}`} className="w-full py-2.5 px-space-md bg-burgundy-royal text-pure-white rounded-[14px] font-label-button text-label-button shadow-sm hover:bg-burgundy-deep flex items-center justify-center gap-space-xs transition-colors">
                    <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                    <span>{isRTL ? 'عرض تفاصيل الطلب والشحنة' : 'View Dispatch Details'}</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default OrderHistory;
