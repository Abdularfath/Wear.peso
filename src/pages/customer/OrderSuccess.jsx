import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useLocalization } from '../../context/LocalizationContext';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import toast from 'react-hot-toast';

const OrderSuccess = () => {
  const { id } = useParams();
  const { getOrderById } = useOrders();
  const { formatPrice } = useLocalization();
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const storeName = content?.identity?.name || storeConfig?.identity?.name || 'Your Store';
  const commerce = content?.commerce || {};
  const taxLabel = commerce.taxLabel || 'Tax / VAT';
  const taxRatePercent = Number(commerce.taxRatePercent ?? 5);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        if (searchParams.get('simulateError') === 'true') {
          throw new Error("Failed to retrieve order: Permission revoked or connection offline.");
        }
        const orderData = await getOrderById(id);
        if (orderData) {
          setOrder(orderData);
        } else {
          setError('Order not found.');
        }
      } catch (err) {
        toast.error(err?.message || err || "An error occurred");
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return <div className="flex justify-center p-20"><div className="w-8 h-8 rounded-full bg-gold-burnished animate-pulse"></div></div>;
  }

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <h2 className="font-headline-md text-burgundy-royal mb-2">Order Not Found</h2>
        <p className="text-charcoal-muted font-body-sm mb-6">{error || 'Could not retrieve order details.'}</p>
        <Link to="/collections" className="px-6 py-2 bg-burgundy-royal text-pure-white rounded-[14px] font-label-button">Return to Store</Link>
      </div>
    );
  }

  return (
    <>
      <div dir="ltr" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-32 flex flex-col space-y-space-md">
        <section className="py-space-xs">
          <div className="bg-burgundy-royal text-on-primary rounded-[14px] p-space-lg shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col gap-space-xs">
              <h1 className="font-headline-md text-headline-md text-pure-white leading-tight">
                {`${storeName} Order Confirmed`}
              </h1>
              <p className="font-headline-sm text-headline-sm text-gold-radiant leading-none">
                Order Received Successfully
              </p>
              <div className="flex flex-wrap items-center justify-between gap-space-2xs mt-space-xs pt-space-xs bg-burgundy-deep/60 px-space-sm py-space-xs rounded-[10px]">
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps text-surface-container-high uppercase">Order Reference</span>
                  <span className="font-body-md text-body-md font-semibold text-pure-white truncate max-w-[200px]">#{order.id}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-space-xs">
          <div className="bg-surface-container-lowest rounded-[14px] p-space-md shadow-md flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title-editorial text-title-editorial text-charcoal-noir">Consignment Contents</h2>
              <span className="font-label-caps text-label-caps text-gold-burnished uppercase">
                {(() => {
                  const totalQty = (order.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
                  return `${totalQty} ${totalQty === 1 ? 'Item' : 'Items'}`;
                })()}
              </span>
            </div>
            
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex gap-space-sm bg-cream-alabaster rounded-[14px] p-4 sm:p-5 mb-2">
                {item.imageUrl ? (
                    <div className="w-16 h-16 rounded-[10px] bg-white border border-gold-border/20 p-1 flex items-center justify-center flex-shrink-0 shadow-xs">
                      <img className="w-full h-full object-contain filter drop-shadow-xs" src={item.imageUrl} alt={item.name} />
                    </div>
                ) : (
                    <div className="w-16 h-16 rounded-[10px] bg-surface-container-high flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-gold-burnished">image</span>
                    </div>
                )}
                <div className="flex flex-col justify-between flex-grow min-w-0">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-headline-sm text-headline-sm text-burgundy-royal truncate pr-2">{item.name}</h3>
                      <span className="font-body-md text-body-md font-semibold text-charcoal-noir whitespace-nowrap">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-space-2xs">
                    <span className="font-label-caps text-label-caps text-charcoal-muted">Qty: {item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}

            {order.complimentaryGift && (
              <div className="flex items-center justify-between p-4 rounded-[14px] bg-gold-fill-soft/40 border border-gold-border/40 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-gold-burnished">card_giftcard</span>
                  <div>
                    <span className="font-semibold text-burgundy-royal block">Complimentary Gift</span>
                    <span className="text-charcoal-noir text-[11px]">{order.complimentaryGift.name}</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[10px] uppercase">
                  FREE
                </span>
              </div>
            )}

            <div className="bg-surface-container-high rounded-[14px] p-4 sm:p-5 flex flex-col gap-space-2xs mt-2">
              <div className="flex justify-between font-body-sm text-body-sm text-charcoal-muted">
                <span>Subtotal</span>
                <span>{formatPrice(order.pricing?.subtotal ?? (order.total || 0))}</span>
              </div>
              <div className="flex justify-between font-body-sm text-body-sm text-charcoal-muted">
                <span>Shipping</span>
                <span>{formatPrice(order.pricing?.shipping || 0)}</span>
              </div>
              <div className="flex justify-between font-body-sm text-body-sm text-charcoal-muted">
                <span>{`${taxLabel} (${taxRatePercent}%)`}</span>
                <span>{formatPrice(order.pricing?.vat || 0)}</span>
              </div>
              <div className="flex justify-between font-body-md text-body-md font-bold text-charcoal-noir pt-space-2xs">
                <span>Total Billed Amount</span>
                <span className="text-burgundy-royal">{formatPrice(order.pricing?.total ?? order.total ?? 0)}</span>
              </div>
              {order.payment && (
                <div className="flex items-center justify-between font-body-sm text-body-sm pt-space-2xs border-t border-surface-container-highest">
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    <span>Payment Confirmed ({order.payment.method?.includes('stripe') ? 'Card Payment' : order.payment.method})</span>
                  </span>
                  <span className="font-mono text-[11px] text-charcoal-muted">
                    {order.payment.paymentIntentId?.slice(0, 18)}...
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="pt-space-xs pb-space-lg">
          <div className="bg-surface-container-high rounded-[14px] p-space-md flex flex-col gap-space-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-caps text-label-caps text-gold-burnished uppercase">Order Status</span>
                <h3 className="font-headline-sm text-headline-sm text-burgundy-royal capitalize">{order.status || 'Pending'}</h3>
              </div>
              <span className="material-symbols-outlined text-gold-antique text-[24px]">workspace_premium</span>
            </div>
            <div className="grid grid-cols-2 gap-space-xs">
              <Link to="/collections" className="min-h-[44px] px-space-sm py-space-xs rounded-[14px] bg-burgundy-royal text-on-primary flex items-center justify-center gap-space-2xs shadow-sm hover:bg-burgundy-deep">
                <span className="material-symbols-outlined text-[18px] text-gold-radiant">shopping_basket</span>
                <span className="font-label-button text-label-button text-pure-white">Continue Shopping</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default OrderSuccess;
