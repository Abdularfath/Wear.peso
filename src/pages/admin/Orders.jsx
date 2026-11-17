import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useOrders } from '../../hooks/useOrders';
import { useProducts } from '../../hooks/useProducts';
import { useCustomers } from '../../hooks/useCustomers';
import { useSiteContent } from '../../hooks/useSiteContent';
import { useLocalization } from '../../context/LocalizationContext';
import toast from 'react-hot-toast';

const Orders = () => {
  const { fetchOrders, placeOrder, deleteOrder, loading } = useOrders();
  const { products } = useProducts();
  const { customers } = useCustomers();
  const { content } = useSiteContent();
  const { currency } = useLocalization();
  const currencyCode = content?.integrations?.defaultCurrency || content?.identity?.defaultCurrency || currency || 'USD';
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  
  const getInitialFilter = () => {
    try {
      const sp = new URLSearchParams(location.search);
      const s = sp.get('status');
      if (s && ['pending', 'processing', 'shipped', 'completed', 'cancelled'].includes(s.toLowerCase())) {
        return s.toLowerCase();
      }
    } catch (e) {}
    return 'all';
  };

  const [filter, setFilter] = useState(getInitialFilter);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const s = sp.get('status');
    if (s && ['pending', 'processing', 'shipped', 'completed', 'cancelled', 'all'].includes(s.toLowerCase())) {
      setFilter(s.toLowerCase());
    }
  }, [location.search]);

  // Create Order Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  // New Order Form state
  const [orderCustomer, setOrderCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    emirate: 'Dubai',
    address: '',
    isGift: false
  });
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedProductQty, setSelectedProductQty] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [paymentStatus, setPaymentStatus] = useState('pending_cod');
  const [initialStatus, setInitialStatus] = useState('pending');
  const [courierPartner, setCourierPartner] = useState('Mercedes Sprinter Chilled Fleet');
  const [orderNotes, setOrderNotes] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);

  const subtotal = selectedItems.reduce((acc, item) => acc + (Number(item.price) || 0) * (Number(item.quantity) || 1), 0);
  const discountVal = Math.min(subtotal, Math.max(0, Number(discountAmount) || 0));
  const effectiveSubtotal = Math.max(0, subtotal - discountVal);
  const shippingVal = (effectiveSubtotal >= 500 || effectiveSubtotal === 0) ? 0 : 35;
  const vatVal = effectiveSubtotal * 0.05;
  const grandTotal = effectiveSubtotal + shippingVal + vatVal;

  const handleAddItem = () => {
    if (!selectedProductId) return;
    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) return;
    const existingIndex = selectedItems.findIndex(i => i.id === prod.id);
    if (existingIndex >= 0) {
      setSelectedItems(prev => {
        const copy = [...prev];
        copy[existingIndex].quantity += Number(selectedProductQty) || 1;
        return copy;
      });
    } else {
      setSelectedItems(prev => [
        ...prev,
        {
          id: prod.id,
          name: prod.name,
          price: Number(prod.price) || 0,
          quantity: Number(selectedProductQty) || 1,
          imageUrl: prod.imageUrl || '',
          sku: prod.sku || ''
        }
      ]);
    }
    setSelectedProductId('');
    setSelectedProductQty(1);
  };

  const handleRemoveItem = (id) => {
    setSelectedItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSelectCustomer = (customerId) => {
    const cust = customers.find(c => c.id === customerId);
    if (cust) {
      setOrderCustomer({
        fullName: cust.fullName || cust.displayName || '',
        phone: cust.phone || '',
        email: cust.email || '',
        emirate: cust.emirate || 'Dubai',
        address: cust.address || '',
        isGift: false
      });
    }
  };

  const handleCreateOrderSubmit = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      toast.error('Please add at least one product to the consignment.');
      return;
    }
    if (!orderCustomer.fullName.trim() || !orderCustomer.phone.trim() || !orderCustomer.address.trim()) {
      toast.error('Please complete recipient name, mobile number, and address.');
      return;
    }
    setIsCreatingOrder(true);
    try {
      const orderPayload = {
        customerInfo: {
          fullName: orderCustomer.fullName.trim(),
          phone: orderCustomer.phone.trim(),
          email: orderCustomer.email.trim() || 'concierge@yourstore.com',
          city: orderCustomer.city || orderCustomer.emirate || 'Global',
          address: orderCustomer.address.trim(),
          isGift: Boolean(orderCustomer.isGift)
        },
        items: selectedItems,
        pricing: {
          subtotal,
          discount: discountVal,
          shipping: shippingVal,
          vat: vatVal,
          total: grandTotal,
          currency: currencyCode,
          formattedTotal: `${currencyCode} ${grandTotal.toFixed(2)}`
        },
        payment: {
          method: paymentMethod,
          status: paymentStatus,
          amount: grandTotal,
          currency: currencyCode,
          formattedTotal: `${currencyCode} ${grandTotal.toFixed(2)}`,
          paymentIntentId: `manual_${Date.now()}`,
          paidAt: paymentStatus === 'paid' ? new Date().toISOString() : null
        },
        shippingDetails: {
          courierPartner: courierPartner || 'Mercedes Sprinter Chilled Fleet',
          dispatchNotes: orderNotes || 'Created via Sovereign Admin Console'
        },
        source: 'admin_concierge',
        status: initialStatus,
        userId: 'admin_manual',
        createdAt: new Date().toISOString()
      };

      const newId = await placeOrder(orderPayload);
      setOrders(prev => [{ id: newId, ...orderPayload }, ...prev]);
      toast.success(`Consignment #${newId.slice(0, 8).toUpperCase()} created successfully`);
      setIsCreateModalOpen(false);
      setOrderCustomer({ fullName: '', phone: '', email: '', emirate: 'Dubai', address: '', isGift: false });
      setSelectedItems([]);
      setDiscountAmount(0);
      setOrderNotes('');
    } catch (err) {
      toast.error('Failed to create order: ' + err.message);
    } finally {
      setIsCreatingOrder(false);
    }
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await fetchOrders();
        setOrders(data);
      } catch (err) {
            toast.error(err?.message || err || "An error occurred");
        console.error(err);
      }
    };
    loadOrders();
  }, []);

  const handleDeleteOrder = async (orderId, e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete order #${orderId.slice(0, 8).toUpperCase()}? This action cannot be undone.`)) {
      try {
        await deleteOrder(orderId);
        setOrders(prev => prev.filter(o => o.id !== orderId));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const safeOrders = Array.isArray(orders) ? orders : [];

  const filteredOrders = safeOrders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = (order.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (order.customerInfo?.fullName || order.shippingAddress?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return <div className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-caps text-[10px] font-bold flex items-center gap-1 shadow-xs"><span className="material-symbols-outlined text-[12px]">schedule</span>PENDING</div>;
      case 'processing':
        return <div className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 font-label-caps text-[10px] font-bold flex items-center gap-1 shadow-xs"><span className="material-symbols-outlined text-[12px]">autorenew</span>PROCESSING</div>;
      case 'shipped':
        return <div className="px-2 py-0.5 rounded-full bg-blue-200 text-blue-900 font-label-caps text-[10px] font-bold flex items-center gap-1 shadow-xs"><span className="material-symbols-outlined text-[12px]">flight_takeoff</span>SHIPPED</div>;
      case 'completed':
        return <div className="px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 font-label-caps text-[10px] font-bold flex items-center gap-1 shadow-xs"><span className="material-symbols-outlined text-[12px]">check_circle</span>COMPLETED</div>;
      case 'cancelled':
        return <div className="px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 font-label-caps text-[10px] font-bold flex items-center gap-1 shadow-xs"><span className="material-symbols-outlined text-[12px]">cancel</span>CANCELLED</div>;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col w-full py-4 space-y-4">
      <div className="px-4 py-2 bg-surface-container rounded-xl flex items-center justify-between overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-space-xs shrink-0">
          <span className="material-symbols-outlined text-[14px] text-primary">tune</span>
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Production Environment:</span>
        </div>
        <div className="flex items-center gap-space-xs shrink-0">
          <span className="px-space-sm py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-label-caps text-[9px] shadow-sm">Live Firestore Connected</span>
        </div>
      </div>
      
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-space-xs">
              <span className="w-1.5 h-4 rounded-full bg-primary"></span>
              <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">Orders & Fulfillment</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-[#8B5A2B] hover:bg-[#6F441F] text-white px-3.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1.5 font-blanka tracking-wider text-xs uppercase active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px] text-white">add</span>
                <span>+ Create Order</span>
              </button>
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                <span className="font-data-mono text-[11px] text-on-surface font-semibold tracking-tight">LIVE METRICS</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant">
            <p className="font-body-sm text-body-sm text-outline flex items-center gap-1">
              <span>Order Management & Armored Logistics</span>
              <span className="text-[10px]">• GCC & India Network</span>
            </p>
          </div>
        </div>
        
        <div className="mt-space-xs p-space-sm rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <div className="w-9 h-9 rounded-lg bg-surface-container-high flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
            </div>
            <div className="flex flex-col">
              <span className="font-body-md text-body-md font-semibold text-on-surface">{safeOrders.length} Orders Total</span>
              <span className="font-label-caps text-label-caps text-outline tracking-wider">MUMBAI & DUBAI CONSOLE</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container">
            <span className="material-symbols-outlined text-[14px]">notification_important</span>
            <span className="font-data-mono text-data-mono font-bold">{safeOrders.filter(o => o.status === 'pending').length} Action Req.</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-space-xs">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
          <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder:text-outline/70 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm transition-all" placeholder="Search by Order ID or Customer..." type="text"/>
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-space-xs overflow-x-auto no-scrollbar py-1">
        {['all', 'pending', 'processing', 'shipped', 'completed', 'cancelled'].map(status => (
          <button 
            key={status}
            onClick={() => setFilter(status)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-title-md text-body-sm shadow-xs transition-all capitalize flex items-center gap-1.5 ${filter === status ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] font-bold' : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container border border-outline-variant/30'}`}
          >
            {status}
            <span className={`text-body-sm ${filter === status ? 'opacity-90 font-bold' : 'text-outline'}`}>
              {status === 'all' ? safeOrders.length : safeOrders.filter(o => o.status === status).length}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
        {loading ? (
          <div className="flex justify-center p-8"><div className="w-8 h-8 rounded-full bg-primary animate-pulse"></div></div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
            <article key={order.id} className="p-space-md rounded-xl bg-surface-container-lowest shadow-md flex flex-col gap-space-sm relative overflow-hidden transition-all hover:shadow-lg">
              <div className="absolute top-0 left-0 w-1 h-full bg-primary-container"></div>
              <div className="flex items-start justify-between gap-space-sm pl-1">
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-data-mono text-data-mono font-bold text-secondary">#{order.id.slice(0, 8).toUpperCase()}</span>
                    <span className="font-label-caps text-[10px] text-outline">• {new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="font-title-md text-title-md text-on-surface font-semibold mt-0.5">{order.customerInfo?.fullName || order.shippingAddress?.fullName || 'Guest User'}</h3>
                  <p className="font-body-sm text-body-sm text-outline flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">pin_drop</span> {order.customerInfo?.emirate || order.shippingAddress?.city || 'UAE'} • {order.customerInfo?.isGift ? 'Gift Wrap' : 'Standard'}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {getStatusBadge(order.status)}
                </div>
              </div>
              
              <div className="ml-1 p-space-sm rounded-lg bg-surface-container-low flex items-center gap-space-sm">
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-surface-variant flex items-center justify-center">
                   {order.items?.[0]?.imageUrl ? <img src={order.items[0].imageUrl} className="w-full h-full object-cover" /> : <span className="material-symbols-outlined">inventory_2</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-body-sm text-body-sm text-on-surface font-medium truncate">{order.items?.map(i => `${i.name} (x${i.quantity})`).join(', ')}</div>
                  <div className="font-label-caps text-label-caps text-outline uppercase tracking-wider">{order.items?.length || 0} Luxury Items • Cold-Chain Packed</div>
                </div>
              </div>
              
              <div className="pl-1 pt-1 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-label-caps text-label-caps text-outline">NET VALUE</span>
                  <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    {(() => {
                      const rawVal = order.pricing?.total ?? order.total ?? order.totalAmount ?? order.pricing?.amount ?? 0;
                      const numVal = Number(rawVal) || 0;
                      const curr = order.pricing?.currency || order.payment?.currency || currencyCode;
                      if (curr !== currencyCode) {
                        return (
                          <>
                            <span>{order.pricing?.formattedTotal || `${curr} ${numVal.toFixed(2)}`}</span>
                            <span className="text-[10px] text-outline font-normal block font-data-mono">Base: {currencyCode} {numVal.toFixed(2)}</span>
                          </>
                        );
                      }
                      return `${curr} ${numVal.toFixed(2)}`;
                    })()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => handleDeleteOrder(order.id, e)} 
                    className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 flex items-center justify-center transition-colors shadow-xs active:scale-95" 
                    title="Delete Consignment"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <button onClick={() => navigate(`/admin/orders/${order.id}`)} className="px-3.5 py-2 rounded-lg bg-[#8B5A2B] text-white font-title-md text-body-sm flex items-center gap-1.5 shadow-xs active:scale-95 transition-transform hover:bg-[#6F441F]">
                    <span>View Order</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-8 bg-surface-container-lowest rounded-xl border border-surface-variant text-center">
            <span className="material-symbols-outlined text-[32px] text-outline mb-2">search_off</span>
            <span className="font-title-md text-on-surface">No orders found</span>
          </div>
        )}
      </div>

      {/* MANUAL CONCIERGE ORDER CREATION MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-[#D4AF37]/40 rounded-2xl max-w-2xl w-full min-w-0 p-4 sm:p-6 shadow-2xl flex flex-col max-h-[88dvh] sm:max-h-[90dvh] my-auto overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EEEEEE] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#111827] text-[22px]">shopping_bag</span>
                <div>
                  <h3 className="font-caslon text-lg font-bold text-[#111111]">Create VIP Consignment Order</h3>
                  <p className="text-[11px] text-[#666666] font-blanka">Record telephone, WhatsApp, or Boutique concierge order into live database.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)} 
                className="text-[#666666] hover:text-[#111111] p-1 cursor-pointer"
                disabled={isCreatingOrder}
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleCreateOrderSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto overflow-x-hidden py-3 space-y-4 pr-1">
                {/* 1. Recipient Details */}
                <div className="p-3 bg-[#F8F8F7] rounded-xl border border-[#EAEAEA] space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <span className="text-[11px] font-blanka font-bold text-[#111111] uppercase tracking-wider flex items-center gap-1 shrink-0">
                      <span className="material-symbols-outlined text-sm text-[#111827]">person</span>
                      1. Recipient Dossier
                    </span>
                    {customers.length > 0 && (
                      <select
                        onChange={(e) => handleSelectCustomer(e.target.value)}
                        className="text-[11px] bg-white border border-[#E5E5E5] rounded px-2 py-1 text-[#111111] focus:outline-none w-full sm:w-auto max-w-full truncate font-blanka"
                      >
                        <option value="">-- Autofill from Registered Patron --</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.fullName || c.email} ({c.vipTier || 'Standard'})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-0.5">Full Name / Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. H.E. Tariq Al-Nuaimi"
                        value={orderCustomer.fullName}
                        onChange={(e) => setOrderCustomer(prev => ({ ...prev, fullName: e.target.value }))}
                        className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-0.5">Mobile Phone *</label>
                      <input
                        type="tel"
                        required
                        placeholder="+971 50 000 0000"
                        value={orderCustomer.phone}
                        onChange={(e) => setOrderCustomer(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-0.5">Email (For receipt invoice)</label>
                      <input
                        type="email"
                        placeholder="patron@royaldomain.ae"
                        value={orderCustomer.email}
                        onChange={(e) => setOrderCustomer(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-0.5">Emirate / Territory</label>
                      <select
                        value={orderCustomer.emirate}
                        onChange={(e) => setOrderCustomer(prev => ({ ...prev, emirate: e.target.value }))}
                        className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="Dubai">Dubai (Next-Day Chilled Dispatch)</option>
                        <option value="Abu Dhabi">Abu Dhabi (Sovereign Courier)</option>
                        <option value="Sharjah">Sharjah</option>
                        <option value="Ajman">Ajman</option>
                        <option value="Ras Al Khaimah">Ras Al Khaimah</option>
                        <option value="Fujairah">Fujairah</option>
                        <option value="Umm Al Quwain">Umm Al Quwain</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-0.5">Delivery Address / Palace / Villa *</label>
                      <input
                        type="text"
                        required
                        placeholder="Emirates Hills, Sector P, Villa #14"
                        value={orderCustomer.address}
                        onChange={(e) => setOrderCustomer(prev => ({ ...prev, address: e.target.value }))}
                        className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Select Items */}
                <div className="p-3 bg-white rounded-xl border border-[#EAEAEA] space-y-2.5 shadow-xs">
                  <span className="text-[11px] font-blanka font-bold text-[#111111] uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-[#111827]">watch</span>
                    2. Consignment Items ({selectedItems.length} added)
                  </span>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <select
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full sm:flex-1 min-w-0 bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-[#111111] focus:outline-none focus:border-[#111827] truncate font-blanka"
                    >
                      <option value="">-- Choose Timepiece from Vault --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {currencyCode} {p.price} (Stock: {p.stock ?? 0})
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                      <div className="flex items-center gap-1.5 bg-[#F8F8F7] border border-[#E0E0E0] rounded-lg px-2.5 py-1.5 shrink-0">
                        <span className="text-[10px] text-[#666666] font-semibold uppercase font-blanka">Qty</span>
                        <input
                          type="number"
                          min="1"
                          value={selectedProductQty}
                          onChange={(e) => setSelectedProductQty(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-12 bg-transparent text-xs text-center font-mono text-[#111111] focus:outline-none"
                          aria-label="Quantity"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleAddItem}
                        disabled={!selectedProductId}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1 px-4 py-2 sm:py-1.5 bg-[#8B5A2B] text-white hover:bg-[#6F441F] rounded-lg text-xs font-semibold uppercase active:scale-95 disabled:opacity-40 cursor-pointer shadow-xs min-h-[36px] sm:min-h-0 font-blanka"
                      >
                        <span className="material-symbols-outlined text-[15px]">add</span>
                        <span>Add Item</span>
                      </button>
                    </div>
                  </div>

                  {selectedItems.length > 0 ? (
                    <div className="divide-y divide-[#F0F0F0] border border-[#EEEEEE] rounded-lg overflow-hidden">
                      {selectedItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-2 bg-[#FAFAFA] text-xs gap-2">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {item.imageUrl && (
                              <img src={item.imageUrl} alt={item.name} className="w-8 h-8 rounded object-contain shrink-0 border border-[#E5E5E5] bg-white" />
                            )}
                            <div className="min-w-0 flex-1 truncate">
                              <p className="font-semibold text-[#111111] truncate font-caslon">{item.name}</p>
                              <p className="text-[10px] text-[#666666] font-blanka">{currencyCode} {item.price} × {item.quantity}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                            <span className="font-mono font-bold text-[#111111]">{currencyCode} {(item.price * item.quantity).toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer rounded hover:bg-rose-50"
                              title="Remove item"
                            >
                              <span className="material-symbols-outlined text-[16px]">close</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#6B5E5E] italic text-center py-2 bg-[#FAF7F2]/60 rounded-lg">
                      No products added yet. Select a product above to add to this order.
                    </p>
                  )}
                </div>

                {/* 3. Payment & Dispatch Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-[#FAF7F2] rounded-xl border border-[#e8e2d8]">
                  <div>
                    <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none"
                    >
                      <option value="cod">Cash on Delivery (COD)</option>
                      <option value="card_on_delivery">Card on Delivery (Mobile Terminal)</option>
                      <option value="bank_transfer">Direct Bank Transfer</option>
                      <option value="vip_credit">VIP Concierge Account Credit</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-1">Payment Status</label>
                    <select
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                      className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none"
                    >
                      <option value="pending_cod">Pending (Collect on Arrival)</option>
                      <option value="paid">Prepaid / Settled</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-1">Initial Order Status</label>
                    <select
                      value={initialStatus}
                      onChange={(e) => setInitialStatus(e.target.value)}
                      className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none"
                    >
                      <option value="pending">Pending (Awaiting Pack)</option>
                      <option value="processing">Processing (Cold-Chain Prep)</option>
                      <option value="shipped">Shipped (In Fleet Transit)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-1">Special Discount ({currencyCode})</label>
                    <input
                      type="number"
                      min="0"
                      value={discountAmount}
                      onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                      placeholder="0"
                      className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs font-mono text-[#1A1414] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[10px] font-semibold text-[#6B5E5E] uppercase block mb-1">Concierge Dispatch Instructions</label>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="e.g. Call 15 mins prior; deliver to main security majlis gate"
                      className="w-full bg-white border border-[#dfd7ca] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1414] focus:outline-none"
                    />
                  </div>
                </div>

                {/* 4. Financial Breakdown */}
                <div className="p-3 bg-white border border-[#D4AF37]/30 rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between text-[#6B5E5E]">
                    <span>Items Subtotal:</span>
                    <span className="font-mono">{currencyCode} {subtotal.toFixed(2)}</span>
                  </div>
                  {discountVal > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Concierge Discount Privilege:</span>
                      <span className="font-mono">- {currencyCode} {discountVal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#666666]">
                    <span>Insured Armored Courier Delivery:</span>
                    <span className="font-mono">{shippingVal === 0 ? 'COMPLIMENTARY' : `${currencyCode} ${shippingVal.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-[#666666]">
                    <span>UAE VAT (5%):</span>
                    <span className="font-mono">{currencyCode} {vatVal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#111111] pt-1.5 border-t border-[#EEEEEE]">
                    <span>Total Consignment Value:</span>
                    <span className="font-mono text-base">{currencyCode} {grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Pinned Action Footer */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#EEEEEE] bg-white shrink-0 mt-auto">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  disabled={isCreatingOrder}
                  className="px-4 py-2 border border-[#E5E5E5] text-[#666666] hover:bg-[#F5F5F5] rounded-lg text-xs font-semibold uppercase tracking-wider cursor-pointer font-blanka"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingOrder || selectedItems.length === 0}
                  className="px-4 py-2 bg-[#4a0e17] text-white hover:bg-[#3d0b13] rounded-lg text-xs font-semibold uppercase tracking-wider transition-all shadow-xs flex items-center gap-1.5 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isCreatingOrder && <span className="w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin"></span>}
                  <span className="material-symbols-outlined text-[16px] text-[#E5C158]">local_shipping</span>
                  <span>{isCreatingOrder ? 'Dispatching...' : 'Create Royal Order'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
