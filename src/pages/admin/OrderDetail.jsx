import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useStoreConfig } from '../../context/StoreConfigContext';
import { useBackend } from '../../core/context/BackendContext';
import { useLocalization } from '../../context/LocalizationContext';
import { sendStatusUpdateEmail } from '../../services/emailService';
import { buildShippingReceiptData } from '../../utils/shippingReceiptData';
import { generateShippingReceiptPdf } from '../../utils/shippingReceiptPdf';
import PrintableShippingReceipt from '../../components/admin/PrintableShippingReceipt';
import toast from 'react-hot-toast';

const DEFAULT_COURIER_PARTNERS = [
  'Armored Courier VIP Fleet',
  'Ferrari Logistics Secure',
  'Malca-Amit Luxury Transit',
  'FedEx Priority Express Insured',
  'DHL Express GCC VIP',
  'Bespoke White-Glove Concierge'
];

const OrderDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getOrderById, updateOrderStatus, updateOrderDetails, deleteOrder } = useOrders();
  const { content } = useSiteContent();
  const { storeConfig } = useStoreConfig();
  const { users: userRepo } = useBackend();
  const { currency } = useLocalization();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusInput, setStatusInput] = useState('');
  const [updating, setUpdating] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Dispatch & Tracking form state
  const [courierPartner, setCourierPartner] = useState('');
  const [courierPartners, setCourierPartners] = useState(() => {
    try {
      const saved = localStorage.getItem('zsw_courier_partners');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { /* ignore */ }
    return DEFAULT_COURIER_PARTNERS;
  });
  const [showCourierModal, setShowCourierModal] = useState(false);
  const [newCourierName, setNewCourierName] = useState('');
  const [editingCourierIdx, setEditingCourierIdx] = useState(null);
  const [editingCourierValue, setEditingCourierValue] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');
  const [dispatchNotes, setDispatchNotes] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getOrderById(id);
        if (data) {
          setOrder(data);
          setStatusInput(data.status);
          setCourierPartner(data.shippingDetails?.courierPartner || 'Armored Courier VIP Fleet');
          setTrackingNumber(data.shippingDetails?.trackingNumber || '');
          setTrackingUrl(data.shippingDetails?.trackingUrl || '');
          setDispatchNotes(data.shippingDetails?.dispatchNotes || '');
          setRecipientPhone(data.customerInfo?.phone || data.shippingAddress?.phone || '');
          setRecipientAddress(data.customerInfo?.address || data.shippingAddress?.addressLine1 || '');
        }
      } catch (err) {
        toast.error(err?.message || err || "An error occurred");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try {
      if (searchParams.get('simulateError') === 'true' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        await new Promise(res => setTimeout(res, 500));
        throw new Error('Network connection dropped. Failed to update status.');
      }
      await updateOrderStatus(id, statusInput);
      setOrder(prev => ({ ...prev, status: statusInput }));
      setToastMessage(`Order status updated to ${statusInput.toUpperCase()}`);
      setTimeout(() => setToastMessage(''), 3000);

      // Asynchronously trigger customer fulfillment status notification
      if (order) {
        const effectiveStoreConfig = {
          ...storeConfig,
          ...content,
          contact: {
            ...(storeConfig?.contact || {}),
            ...(content?.contact || {})
          },
          integrations: {
            ...(storeConfig?.integrations || {}),
            ...(content?.integrations || {})
          },
          notifications: {
            ...(storeConfig?.notifications || {}),
            ...(content?.integrations || {})
          }
        };
        const sendIfSubscribed = async () => {
          if (order?.userId) {
            try {
              const userDoc = await userRepo.getUserDoc(order.userId);
              if (userDoc?.telematicsAlerts?.liveTelematics === false) {
                return;
              }
            } catch {
              // If user doc lookup fails, proceed with default notification
            }
          }
          await sendStatusUpdateEmail({
            order: { ...order, id, status: statusInput },
            newStatus: statusInput,
            dispatchDetails: {
              courierPartner,
              trackingNumber,
              trackingUrl,
              dispatchNotes
            },
            storeConfig: effectiveStoreConfig
          });
        };
        sendIfSubscribed().catch(err => {
          console.warn('[OrderDetail] Status email dispatch warning:', err?.message || err);
        });
      }
    } catch (err) {
      const errMsg = err?.message || "Failed to update status";
      toast.error(errMsg);
      alert("Failed to update status: " + errMsg);
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveDispatchDetails = async (e) => {
    e.preventDefault();
    setSavingDetails(true);
    try {
      const updates = {
        shippingDetails: {
          courierPartner,
          trackingNumber,
          trackingUrl,
          dispatchNotes
        },
        customerInfo: {
          ...(order.customerInfo || {}),
          phone: recipientPhone,
          address: recipientAddress
        }
      };
      await updateOrderDetails(id, updates);
      setOrder(prev => ({
        ...prev,
        ...updates
      }));

      // If order is shipped or in transit, trigger updated courier notification to collector
      if (order && (order.status === 'shipped' || statusInput === 'shipped')) {
        const effectiveStoreConfig = {
          ...storeConfig,
          ...content,
          contact: {
            ...(storeConfig?.contact || {}),
            ...(content?.contact || {})
          },
          integrations: {
            ...(storeConfig?.integrations || {}),
            ...(content?.integrations || {})
          },
          notifications: {
            ...(storeConfig?.notifications || {}),
            ...(content?.integrations || {})
          }
        };
        const sendTrackingIfSubscribed = async () => {
          if (order?.userId) {
            try {
              const userDoc = await userRepo.getUserDoc(order.userId);
              if (userDoc?.telematicsAlerts?.liveTelematics === false) {
                return;
              }
            } catch {
              // If user doc lookup fails, proceed with default notification
            }
          }
          await sendStatusUpdateEmail({
            order: { ...order, ...updates, id, status: statusInput || order.status },
            newStatus: statusInput || order.status,
            dispatchDetails: updates.shippingDetails,
            storeConfig: effectiveStoreConfig
          });
        };
        sendTrackingIfSubscribed().catch(err => {
          console.warn('[OrderDetail] Dispatch tracking email dispatch warning:', err?.message || err);
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingDetails(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (window.confirm(`Are you sure you want to permanently delete order #${id.slice(0, 8).toUpperCase()}? This action cannot be undone.`)) {
      try {
        await deleteOrder(id);
        navigate('/admin/orders');
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return <div className="flex justify-center p-20"><div className="w-8 h-8 rounded-full bg-primary animate-pulse"></div></div>;
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center p-20 text-center">
        <span className="material-symbols-outlined text-[48px] text-outline mb-4">search_off</span>
        <h2 className="font-headline-md text-on-surface mb-2">Order Not Found</h2>
        <Link to="/admin/orders" className="px-6 py-2 bg-primary text-on-primary rounded font-label-button">Back to Orders</Link>
      </div>
    );
  }

  const { customerInfo, items, pricing, createdAt, status } = order;

  const itemTotal = (items || []).reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const rawTotal = pricing?.total ?? order.total ?? order.totalAmount ?? pricing?.amount ?? itemTotal;
  const numTotal = Number(rawTotal) || 0;
  const rawSubtotal = pricing?.subtotal ?? (itemTotal > 0 ? itemTotal : numTotal);
  const numSubtotal = Number(rawSubtotal) || 0;
  const rawShipping = pricing?.shipping ?? (numSubtotal >= 500 || numSubtotal === 0 ? 0 : 35);
  const numShipping = Number(rawShipping) || 0;
  const rawVat = pricing?.vat ?? (pricing?.vat !== undefined ? pricing.vat : (numTotal > numSubtotal ? Math.max(0, numTotal - numSubtotal - numShipping) : 0));
  const numVat = Number(rawVat) || 0;
  const baseCurrencyCode = content?.identity?.baseCurrency || content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || currency || 'INR';
  const currencyCode = pricing?.currency || order.payment?.currency || baseCurrencyCode;

  const receiptData = buildShippingReceiptData({
    order,
    content,
    storeConfig,
    logisticsOverrides: {
      courierPartner,
      trackingNumber,
      trackingUrl,
      dispatchNotes
    },
    recipientOverrides: {
      phone: recipientPhone,
      address: recipientAddress
    },
    fallbackCurrency: baseCurrencyCode
  });

  const handleDownloadPdfReceipt = () => {
    try {
      const { fileName } = generateShippingReceiptPdf(receiptData);
      toast.success(`Downloaded ${fileName}`);
    } catch (err) {
      console.error('Failed to generate shipping receipt PDF:', err);
      toast.error('Unable to generate PDF shipping receipt.');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <>
      <div className="flex flex-col w-full py-4 space-y-6 print:hidden">
        {toastMessage && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-md">
            <div className="bg-[#111827] text-white px-5 py-3.5 rounded-xl shadow-xl border border-[#C5A880]/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#C5A880] text-[20px]">verified</span>
                <span className="text-sm tracking-wide font-medium text-white">{toastMessage}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-space-sm pt-space-md pb-space-lg">
          <div className="flex items-center justify-between">
            <Link to="/admin/orders" className="inline-flex items-center gap-space-xs text-secondary hover:text-on-surface transition-colors py-1 group">
              <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5">arrow_back</span>
              <span className="font-label-caps text-label-caps tracking-widest uppercase">Back to Orders Queue</span>
            </Link>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handlePrintReceipt}
                className="px-3 py-1.5 rounded-lg bg-white text-[#111827] hover:bg-gray-50 border border-gray-300 font-label-caps text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdfReceipt}
                className="px-3 py-1.5 rounded-lg bg-[#111827] text-white hover:bg-black border border-[#111827] font-label-caps text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-[#E5C158]">picture_as_pdf</span>
                <span>Shipping Receipt (PDF)</span>
              </button>
              <button 
                onClick={handleDeleteOrder} 
                className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-label-caps text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
                <span>Delete Consignment</span>
              </button>
              <div className="flex items-center gap-space-xs px-space-sm py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-caps text-label-caps">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>LIVE DATABASE</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-space-xs mt-1">
            <div>
              <div className="flex items-center gap-space-sm flex-wrap">
                <h1 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg-mobile sm:text-headline-lg text-on-surface font-semibold tracking-tight">Order Details</h1>
                <span className="font-headline-sm text-headline-sm text-primary-container font-serif">#{order.id.slice(0,8).toUpperCase()}</span>
              </div>
              <p className="font-body-sm text-body-sm text-secondary font-medium tracking-wide">Order Information • Sovereign Consignment</p>
            </div>
            <div className="flex items-center gap-space-md text-on-surface-variant font-data-mono text-data-mono mt-1 sm:mt-0">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">calendar_today</span> {new Date(createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            
            <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between pb-space-xs">
                <div className="flex items-center gap-space-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
                  <h2 className="font-title-md text-title-md text-on-surface">Consignment Telemetry</h2>
                </div>
                <div className="px-space-md py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-data-mono text-data-mono font-semibold tracking-wide flex items-center gap-1 shadow-sm">
                  <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                  <span className="uppercase">Order Status: {status}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-space-sm items-center pt-space-xs">
                <div className="relative w-full sm:flex-1">
                  <select value={statusInput} onChange={(e) => setStatusInput(e.target.value)} className="w-full bg-surface-container-high text-on-surface text-body-md font-body-md px-space-md py-2.5 rounded-lg appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary-container pr-9">
                    <option value="pending">Pending Verification</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Delivered / Completed</option>
                    <option value="cancelled">Cancelled & Revoked</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">expand_more</span>
                </div>
                <button disabled={updating || statusInput === status} onClick={handleUpdateStatus} className="w-full sm:w-auto px-space-lg py-2.5 bg-primary-container text-on-primary-container rounded-lg font-title-md text-body-md font-semibold tracking-wide shadow hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-space-xs disabled:opacity-50">
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span>{updating ? 'Updating...' : 'Update Status'}</span>
                </button>
              </div>
            </section>

            {/* Logistics & Dispatch Tracking Manager */}
            <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md border border-[#D4AF37]/25">
              <div className="flex items-center justify-between pb-space-xs border-b border-[#FAF7F2]">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-[#C5A059] text-[20px]">local_shipping</span>
                  <h2 className="font-title-md text-title-md text-on-surface font-semibold">Fulfillment & Tracking</h2>
                </div>
              </div>

              <form onSubmit={handleSaveDispatchDetails} className="flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider">Courier Partner</label>
                      <button
                        type="button"
                        onClick={() => setShowCourierModal(true)}
                        className="text-[10px] font-blanka font-semibold text-[#8B5A2B] hover:text-[#6F441F] uppercase tracking-wider cursor-pointer"
                      >
                        + Add / Edit
                      </button>
                    </div>
                    <select
                      value={courierPartner}
                      onChange={(e) => setCourierPartner(e.target.value)}
                      className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                    >
                      {Array.from(new Set([...courierPartners, ...(courierPartner ? [courierPartner] : [])])).map((partner) => (
                        <option key={partner} value={partner}>{partner}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">Waybill / Tracking No.</label>
                    <input
                      type="text"
                      placeholder="e.g. DXB-1916-98234"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111827]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">Tracking URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://track.courier.com/..."
                    value={trackingUrl}
                    onChange={(e) => setTrackingUrl(e.target.value)}
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-blanka font-semibold text-[#111111] uppercase tracking-wider block mb-1">Internal Dispatch Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Notes on vault pack, security seals, serial checks, or recipient instructions..."
                    value={dispatchNotes}
                    onChange={(e) => setDispatchNotes(e.target.value)}
                    className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827] font-blanka"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={savingDetails}
                    className="px-4 py-2 bg-[#4a0e17] text-white hover:bg-[#3d0b13] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#E5C158]">save</span>
                    <span>{savingDetails ? 'Saving...' : 'Update Logistics Details'}</span>
                  </button>
                </div>
              </form>
            </section>

            <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between pb-space-2xs">
                <div>
                  <h2 className="font-title-md text-title-md text-on-surface font-semibold">Ordered Consignments</h2>
                  <p className="font-body-sm text-body-sm text-outline">{items?.length || 0} items in temperature-monitored package</p>
                </div>
              </div>
              
              <div className="flex flex-col gap-space-sm">
                {items?.map(item => (
                  <div key={item.id} className="flex items-start gap-space-md p-space-md bg-surface-container-low rounded-lg transition-all hover:bg-surface-container">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-container-high shrink-0 shadow-sm relative">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><span className="material-symbols-outlined text-outline">image</span></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-space-xs">
                        <div className="min-w-0 flex-1 pr-2">
                          <h3 className="font-title-md text-body-lg text-on-surface font-semibold break-words" title={item.name}>{item.name}</h3>
                          <p className="font-body-sm text-body-sm text-secondary font-medium truncate">{item.category}</p>
                        </div>
                        <span className="font-data-mono text-body-lg font-bold text-on-surface shrink-0">{currencyCode} {(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 font-data-mono text-body-sm text-outline">
                        <span className="bg-surface-container-highest px-space-xs py-0.5 rounded text-on-surface-variant font-medium">Qty: {item.quantity}</span>
                        <span>Unit: {currencyCode} {item.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}

                {order.complimentaryGift && (
                  <div className="flex gap-space-md p-space-md bg-[#F8F8F7] border border-[#E5E5E5] rounded-xl">
                    <div className="w-14 h-14 rounded-lg bg-[#DFDDD1] border border-[#D5D1C3] text-[#8B5A2B] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl">card_giftcard</span>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#666666] tracking-wider block font-blanka">Complimentary Gift Perk</span>
                          <h4 className="font-caslon text-body-md font-semibold text-[#111111]">{order.complimentaryGift.name}</h4>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider font-blanka">
                          FREE / QUALIFIED
                        </span>
                      </div>
                      <span className="text-[11px] text-[#666666] font-blanka">Pack with timepiece (Order threshold {currencyCode} {order.complimentaryGift.threshold || 500} met)</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-space-lg">
            <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md h-auto">
              <div className="flex items-center gap-space-xs pb-space-2xs">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                <h2 className="font-caslon text-title-md text-[#111111]">Recipient Profile</h2>
              </div>
              <div className="flex flex-col gap-space-md bg-surface-container-low p-space-md rounded-xl">
                <div className="flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-outline text-[16px]">person</span>
                  </div>
                  <div>
                    <span className="font-blanka text-label-caps text-outline block mb-0.5">Client Name</span>
                    <span className="font-caslon text-body-md text-[#111111] font-semibold block">{customerInfo?.fullName || order.shippingAddress?.fullName || 'Client'}</span>
                  </div>
                </div>
                
                <div className="h-px bg-surface-container-highest"></div>
                
                <div className="flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-outline text-[16px]">call</span>
                  </div>
                  <div className="flex-1">
                    <span className="font-blanka text-label-caps text-outline block mb-0.5">Contact Phone & Email</span>
                    <input 
                      type="text" 
                      value={recipientPhone} 
                      onChange={(e) => setRecipientPhone(e.target.value)} 
                      placeholder="e.g. +971 50 123 4567" 
                      className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded px-2.5 py-1 text-xs font-mono text-[#111111] focus:outline-none focus:border-[#111827]"
                    />
                    <span className="font-blanka text-body-sm text-secondary block mt-1">{customerInfo?.email || order.email || 'concierge@yourstore.com'}</span>
                  </div>
                </div>
                
                <div className="h-px bg-surface-container-highest"></div>
                
                <div className="flex items-start gap-space-sm">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-outline text-[16px]">pin_drop</span>
                  </div>
                  <div className="flex-1">
                    <span className="font-blanka text-label-caps text-outline block mb-0.5">Destination Manifest</span>
                    <span className="font-caslon text-body-md text-[#111111] font-semibold block">{customerInfo?.emirate || order.shippingAddress?.city || 'Dubai, UAE'}</span>
                    <textarea 
                      rows={2} 
                      value={recipientAddress} 
                      onChange={(e) => setRecipientAddress(e.target.value)} 
                      placeholder="Palace / Villa address..." 
                      className="w-full bg-[#F8F8F7] border border-[#E5E5E5] rounded px-2.5 py-1 text-xs text-[#111111] focus:outline-none focus:border-[#111827] mt-1 font-blanka"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveDispatchDetails}
                    disabled={savingDetails}
                    className="px-3 py-1.5 bg-[#8B5A2B] text-white hover:bg-[#6F441F] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1 active:scale-95 disabled:opacity-50 cursor-pointer font-blanka"
                  >
                    <span className="material-symbols-outlined text-[14px]">save</span>
                    <span>{savingDetails ? 'Saving...' : 'Save Recipient Details'}</span>
                  </button>
                </div>
                
                {customerInfo?.isGift && (
                  <div className="mt-2 p-space-sm bg-primary-container/20 border border-primary-container/30 rounded-lg flex gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[18px]">redeem</span>
                    <div>
                      <span className="font-label-caps text-label-caps text-primary font-bold block mb-0.5">Imperial Gift Protocol</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">White-glove wrapping requested. Omit pricing invoice.</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
            
            <section className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center gap-space-xs pb-space-2xs">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                <h2 className="font-title-md text-title-md text-on-surface">Financial Ledger</h2>
              </div>
              
              <div className="flex flex-col gap-space-xs font-data-mono text-body-md">
                <div className="flex justify-between items-center text-outline">
                  <span>Gross Item Total</span>
                  <span className="text-on-surface">{currencyCode} {numSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-outline">
                  <span>Insured Transit Logistics</span>
                  <span className="text-on-surface">{numShipping === 0 ? 'FREE' : `${currencyCode} ${numShipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between items-center text-outline">
                  <span>Federal VAT (5%)</span>
                  <span className="text-on-surface">{currencyCode} {numVat.toFixed(2)}</span>
                </div>
                
                <div className="h-px bg-surface-container-highest my-space-xs"></div>
                
                <div className="flex justify-between items-center text-title-lg font-bold">
                  <span className="text-secondary">Net Remittance</span>
                  <div className="flex flex-col items-end">
                    <span className="text-on-surface">
                      {pricing?.formattedTotal || `${currencyCode} ${numTotal.toFixed(2)}`}
                    </span>
                    {currencyCode !== baseCurrencyCode && (
                      <span className="text-xs font-normal text-outline">Base: {baseCurrencyCode} {numTotal.toFixed(2)}</span>
                    )}
                  </div>
                </div>

                {order.payment && (
                  <div className="mt-2 pt-2 border-t border-surface-container-highest flex flex-col gap-1 text-[11px] text-outline">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-secondary">Settlement Currency</span>
                      <span className="font-mono uppercase font-bold text-secondary">{order.payment.currency || currencyCode || 'AED'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-secondary">Gateway</span>
                      <span className="font-mono uppercase text-on-surface">{order.payment.method}</span>
                    </div>
                    {order.payment.paymentIntentId && (
                      <div className="flex justify-between items-center">
                        <span>Payment Intent</span>
                        <span className="font-mono text-on-surface truncate max-w-[170px]" title={order.payment.paymentIntentId}>{order.payment.paymentIntentId}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span>Remittance Status</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold uppercase text-[10px]">
                        {order.payment.status || 'PAID'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
      {showCourierModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 print:hidden">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E5E2] shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-caslon text-xl font-semibold text-[#111827]">
                Manage Courier Partners
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCourierModal(false);
                  setEditingCourierIdx(null);
                  setNewCourierName('');
                }}
                className="text-[#64748B] hover:text-[#111827] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add new courier partner..."
                value={newCourierName}
                onChange={(e) => setNewCourierName(e.target.value)}
                className="flex-1 bg-[#F8F8F7] border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#111827]"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = newCourierName.trim();
                  if (!trimmed) return;
                  const updated = Array.from(new Set([...courierPartners, trimmed]));
                  setCourierPartners(updated);
                  localStorage.setItem('zsw_courier_partners', JSON.stringify(updated));
                  setCourierPartner(trimmed);
                  setNewCourierName('');
                  toast.success(`Added "${trimmed}"`);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-white bg-[#8B5A2B] hover:bg-[#6F441F] font-blanka cursor-pointer"
              >
                Add
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-[#F0F0EE] border border-[#E5E5E2] rounded-xl">
              {courierPartners.map((partner, idx) => (
                <div key={partner} className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                  {editingCourierIdx === idx ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="text"
                        value={editingCourierValue}
                        onChange={(e) => setEditingCourierValue(e.target.value)}
                        className="flex-1 bg-[#F8F8F7] border border-[#E5E5E5] rounded px-2 py-1 text-xs text-[#111111]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = editingCourierValue.trim();
                          if (!trimmed) return;
                          const oldName = courierPartners[idx];
                          const updated = courierPartners.map((p, i) => (i === idx ? trimmed : p));
                          setCourierPartners(updated);
                          localStorage.setItem('zsw_courier_partners', JSON.stringify(updated));
                          if (courierPartner === oldName) setCourierPartner(trimmed);
                          setEditingCourierIdx(null);
                          toast.success('Courier partner updated');
                        }}
                        className="text-emerald-700 font-semibold cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-[#111827] font-medium truncate">{partner}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourierIdx(idx);
                            setEditingCourierValue(partner);
                          }}
                          className="text-[#8B5A2B] hover:text-[#6F441F] font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        {courierPartners.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updated = courierPartners.filter((_, i) => i !== idx);
                              setCourierPartners(updated);
                              localStorage.setItem('zsw_courier_partners', JSON.stringify(updated));
                              if (courierPartner === partner) setCourierPartner(updated[0]);
                            }}
                            className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <PrintableShippingReceipt receipt={receiptData} />
    </>
  );
};

export default OrderDetail;
