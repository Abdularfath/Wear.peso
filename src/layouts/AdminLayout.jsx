import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminAlerts } from '../hooks/useAdminAlerts';
import { useStoreConfig } from '../context/StoreConfigContext';
import toast from 'react-hot-toast';

const AdminLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const { storeConfig } = useStoreConfig();

  // Real-time Firestore & LocalStorage synchronized alerts
  const alertsHookData = useAdminAlerts();
  const activeAlerts = Array.isArray(alertsHookData)
    ? alertsHookData
    : (Array.isArray(alertsHookData?.alerts) ? alertsHookData.alerts : []);
  const unreadCount = typeof alertsHookData?.unreadCount === 'number' ? alertsHookData.unreadCount : activeAlerts.length;
  const dismissAlertHook = typeof alertsHookData?.dismissAlert === 'function' ? alertsHookData.dismissAlert : () => {};
  const markAlertAsRead = typeof alertsHookData?.markAlertAsRead === 'function' ? alertsHookData.markAlertAsRead : () => {};

  // Notification sound & Local Dismissed cache
  const [dismissedAlertIds, setDismissedAlertIds] = useState(() => {
    try {
      const saved = localStorage.getItem('zsw_admin_dismissed_alerts');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [readAlertIds, setReadAlertIds] = useState(() => {
    try {
      const saved = localStorage.getItem('zsw_admin_read_alerts');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);
  const navRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateNavScrollState = () => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateNavScrollState();
    window.addEventListener('resize', updateNavScrollState);
    return () => window.removeEventListener('resize', updateNavScrollState);
  }, [currentPath]);

  const scrollNavBy = (delta) => {
    const el = navRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter out locally dismissed alerts with defensive checks
  const displayAlerts = (activeAlerts || []).filter(a => a && a.id && !dismissedAlertIds.has(a.id));
  const unreadAlertsCount = (displayAlerts || []).filter(a => a && a.id && !readAlertIds.has(a.id)).length;

  const dismissAlert = (id, e) => {
    if (e) e.stopPropagation();
    dismissAlertHook(id);
    setDismissedAlertIds(prev => {
      const updated = new Set([...prev, id]);
      try {
        localStorage.setItem('zsw_admin_dismissed_alerts', JSON.stringify(Array.from(updated)));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  const handleMarkAllRead = () => {
    const allActiveIds = (activeAlerts || []).map(a => a?.id).filter(Boolean);
    const updated = new Set([...readAlertIds, ...allActiveIds]);
    setReadAlertIds(updated);
    try {
      localStorage.setItem('zsw_admin_read_alerts', JSON.stringify(Array.from(updated)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = () => {
    const allActiveIds = (activeAlerts || []).map(a => a?.id).filter(Boolean);
    const updated = new Set([...dismissedAlertIds, ...allActiveIds]);
    setDismissedAlertIds(updated);
    try {
      localStorage.setItem('zsw_admin_dismissed_alerts', JSON.stringify(Array.from(updated)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = (n) => {
    markAlertAsRead(n.id);
    setIsNotificationsOpen(false);
    if (n.type === 'order') {
      navigate(`/admin/orders/${n.id.replace('order-', '')}`);
    } else if (n.type === 'stock') {
      navigate(`/admin/products/edit/${n.id.replace('product-', '')}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      toast.error(error?.message || error || "An error occurred");
      console.error('Failed to log out', error);
    }
  };

  return (
    <div className="bg-[#F8F8F7] text-[#111111] font-sans text-sm min-h-screen flex flex-col antialiased">
      {/* TOP HEADER */}
      <header className="fixed top-0 inset-x-0 z-50 pt-safe bg-white/95 backdrop-blur-xl border-b border-[#EAEAEA] shadow-[0_1px_6px_rgba(0,0,0,0.04)] px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="w-full max-w-[1680px] mx-auto h-20 flex items-center justify-between gap-2 xl:gap-4">
          {/* Immovable Brand Identity (Logo + Store Name) */}
          <div className="shrink-0 flex items-center gap-2.5 sm:gap-3 select-none">
            {/* Menu Button (Mobile & Tablet) */}
            <button 
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open Menu" 
              className="lg:hidden w-10 h-10 flex items-center justify-center text-[#111111] active:scale-95 transition-transform cursor-pointer shrink-0" 
              type="button"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>
            
            {/* Dynamic Store Logo & Persistent Name */}
            <Link to="/admin" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              {storeConfig?.identity?.logoUrl ? (
                <div className="flex items-center justify-center p-1 bg-white border border-[#D5D1C3] rounded shadow-xs max-w-[130px] h-10 shrink-0">
                  <img
                    src={storeConfig.identity.logoUrl}
                    alt={storeConfig?.identity?.name || 'Your Store Logo'}
                    className="h-full w-auto object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center px-2.5 py-1 bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] rounded shadow-xs shrink-0">
                  <span className="font-caslon italic text-[8px] leading-none text-[#555555]">Your</span>
                  <span className="font-caslon font-bold text-[15px] tracking-tight leading-none text-[#111111] my-0.5">Store</span>
                  <span className="font-caslon italic text-[8px] leading-none text-[#555555]">Atelier</span>
                </div>
              )}

              {/* Persistent Store Name Display */}
              <div className="hidden sm:flex flex-col leading-tight border-l border-[#D5D1C3] pl-2.5 sm:pl-3">
                <span className="font-caslon font-bold text-sm tracking-tight text-[#111111] truncate max-w-[160px]">
                  {storeConfig?.identity?.name || 'ZSW Watches'}
                </span>
                <span className="font-blanka text-[9px] uppercase tracking-wider text-[#8B5A2B] font-semibold">
                  Executive Suite
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Bar with Scroll Arrows */}
          <div className="hidden lg:flex items-center gap-1 min-w-0 shrink">
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollNavBy(-220)}
                aria-label="Scroll navigation left"
                className="w-7 h-7 rounded-full border border-[#D5D1C3] bg-white hover:bg-[#F4F2EE] text-[#111111] flex items-center justify-center shrink-0 shadow-2xs cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
            )}
            <nav
              ref={navRef}
              onScroll={updateNavScrollState}
              className="flex items-center gap-1 xl:gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 shrink min-w-0"
            >
            <Link 
              to="/admin" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1 xl:gap-1.5 shrink-0 ${
                currentPath === '/admin' 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">dashboard</span>
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/admin/products" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1 xl:gap-1.5 shrink-0 ${
                currentPath.includes('/admin/products') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">inventory_2</span>
              <span>Products</span>
            </Link>

            {/* Categories (Product Features & Taxonomy) */}
            <Link 
              to="/admin/categories" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/categories') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">category</span>
              <span>Categories</span>
            </Link>

            {/* Collections (Product Groupings & Curation) */}
            <Link 
              to="/admin/collections" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/collections') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">auto_awesome_motion</span>
              <span>Collections</span>
            </Link>

            {/* Coupons & Promotions */}
            <Link 
              to="/admin/coupons" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/coupons') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">loyalty</span>
              <span>Coupons</span>
            </Link>

            {/* Site Content & Brand Studio */}
            <Link 
              to="/admin/site-content" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/site-content') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">edit_document</span>
              <span>Site Content</span>
            </Link>

            <Link 
              to="/admin/orders" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/orders') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">receipt_long</span>
              <span>Orders</span>
            </Link>

            <Link 
              to="/admin/customers" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/customers') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">person_pin</span>
              <span>Customers</span>
            </Link>

            <Link 
              to="/admin/reviews" 
              className={`px-2 xl:px-2.5 py-1.5 rounded-[4px] text-[11px] xl:text-xs font-blanka font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5 shrink-0 ${
                currentPath.includes('/admin/reviews') 
                  ? 'bg-[#DFDDD1] text-[#111111] border border-[#D5D1C3] shadow-xs' 
                  : 'text-[#555555] hover:text-[#111111] hover:bg-[#F4F2EE]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">reviews</span>
              <span>Reviews</span>
            </Link>
            </nav>
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollNavBy(220)}
                aria-label="Scroll navigation right"
                className="w-7 h-7 rounded-full border border-[#D5D1C3] bg-white hover:bg-[#F4F2EE] text-[#111111] flex items-center justify-center shrink-0 shadow-2xs cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            )}
          </div>
          
          {/* Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* View Storefront Quick Button */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[4px] text-xs font-blanka font-semibold uppercase tracking-wider bg-white hover:bg-[#F4F2EE] text-[#111111] border border-[#D4D4D4] shadow-2xs hover:border-black hover:shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Go to customer storefront (User side)"
            >
              <span className="material-symbols-outlined text-[17px] text-[#8B5A2B]">storefront</span>
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            {/* Notifications Bell Dropdown */}
            <div ref={notificationsRef} className="relative">
              <button 
                onClick={() => {
                  setIsNotificationsOpen(prev => !prev);
                  setIsProfileOpen(false);
                }}
                aria-label="View notifications" 
                className="w-10 h-10 relative flex items-center justify-center text-[#111111] hover:text-black transition-colors rounded-full hover:bg-[#F4F2EE] active:scale-95 cursor-pointer" 
                type="button"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                {unreadAlertsCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8B5A2B] text-white border border-[#D5D1C3] text-[10px] font-bold flex items-center justify-center leading-none shadow-sm animate-in zoom-in-75 duration-200">
                    {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                  </span>
                )}
              </button>

              {/* Notification Tray */}
              {isNotificationsOpen && (
                <div className="absolute top-12 right-0 w-80 sm:w-96 bg-white border border-[#EAEAEA] rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Tray Header */}
                  <div className="px-4 py-3 bg-[#F8F8F7] border-b border-[#EAEAEA] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-caslon text-base font-semibold text-[#111111]">Alerts &amp; Dispatch</span>
                      {unreadAlertsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-[#DFDDD1] text-[#8B5A2B] text-[10px] font-blanka font-semibold">
                          {unreadAlertsCount} New
                        </span>
                      )}
                    </div>
                    {displayAlerts.length > 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-blanka font-semibold text-[#8B5A2B] hover:text-black transition-colors flex items-center gap-0.5 cursor-pointer"
                        >
                          Mark all read
                        </button>
                        <span className="text-gray-300">•</span>
                        <button
                          type="button"
                          onClick={handleClearAll}
                          className="text-[11px] font-blanka font-semibold text-gray-500 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Alerts List */}
                  <div className="max-h-96 overflow-y-auto divide-y divide-[#F1F1F0]">
                    {displayAlerts.length === 0 ? (
                      <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-800 flex items-center justify-center mb-2">
                          <span className="material-symbols-outlined text-[20px]">check_circle</span>
                        </div>
                        <p className="font-caslon text-sm font-semibold text-[#111111]">All Vault Operations Clear</p>
                        <p className="font-blanka text-xs text-[#777777] mt-0.5">No unhandled orders or stock alerts.</p>
                      </div>
                    ) : (
                      (displayAlerts || []).map(n => {
                        const isUnread = !readAlertIds.has(n.id);
                        return (
                          <div 
                            key={n.id} 
                            onClick={() => handleNotificationClick(n)}
                            className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-[#F9F9F8] ${
                              isUnread ? 'bg-[#FCFBF9]' : 'bg-white'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              n.type === 'order' 
                                ? 'bg-[#DFDDD1] text-[#8B5A2B]' 
                                : 'bg-amber-100 text-amber-900'
                            }`}>
                              <span className="material-symbols-outlined text-[17px]">
                                {n.type === 'order' ? 'local_mall' : 'inventory_2'}
                              </span>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <div className="flex items-center gap-1.5 truncate">
                                  {isUnread && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#C5A880] shrink-0" />
                                  )}
                                  <span className={`font-blanka text-xs truncate ${
                                    isUnread ? 'font-bold text-[#111111]' : 'font-medium text-gray-700'
                                  }`}>
                                    {n.title}
                                  </span>
                                </div>
                                <span className="text-[10px] font-blanka text-[#8B5A2B] font-semibold shrink-0">{n.time}</span>
                              </div>
                              <p className="font-blanka text-[11px] text-[#555555] leading-relaxed line-clamp-2">{n.message}</p>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => dismissAlert(n.id, e)}
                              className="w-6 h-6 rounded-full flex items-center justify-center text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer active:scale-90"
                              title="Dismiss"
                              aria-label="Dismiss alert"
                            >
                              <span className="material-symbols-outlined text-[15px]">close</span>
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="px-4 py-2.5 bg-[#F8F8F7] border-t border-[#EAEAEA] flex items-center justify-between text-[11px] text-[#555555]">
                    <span>Orders &amp; Stock Watcher</span>
                    <Link
                      to="/admin/orders"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-[#8B5A2B] hover:underline font-blanka font-bold transition-colors"
                    >
                      View All Orders →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown Container */}
            <div ref={profileRef} className="relative">
              <button 
                onClick={() => {
                  setIsProfileOpen(prev => !prev);
                  setIsNotificationsOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-[#DFDDD1] border border-[#D5D1C3] flex items-center justify-center text-[#111111] shadow-sm ml-0.5 active:scale-95 transition-transform cursor-pointer"
                aria-label="Admin Profile"
              >
                <span className="material-symbols-outlined text-[17px]">person</span>
              </button>

              {isProfileOpen && (
                <div className="absolute top-12 right-0 w-52 bg-white border border-[#EAEAEA] rounded-xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-[#EAEAEA]">
                    <span className="font-caslon text-base font-normal text-[#111111]">Store Operations</span>
                    <span className="block text-[10px] font-blanka text-gray-400 font-medium">Executive Terminal</span>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full text-left px-4 py-2.5 text-xs font-blanka font-bold text-[#111111] hover:bg-[#F8F8F7] flex items-center justify-between transition-colors border-b border-[#EAEAEA]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#8B5A2B]">storefront</span>
                      <span>View Storefront</span>
                    </div>
                    <span className="material-symbols-outlined text-[14px] text-gray-400">arrow_outward</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[#ba1a1a] hover:bg-red-50 flex items-center gap-2 transition-colors mt-1 cursor-pointer font-blanka"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Secure Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER MENU */}
      {isMenuOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          ></div>
          <div className="fixed top-0 left-0 bottom-0 w-3/4 max-w-sm bg-white z-[70] shadow-2xl flex flex-col transform transition-transform duration-300">
            <div className="h-20 px-4 flex items-center justify-between border-b border-[#EAEAEA]">
              <div className="flex items-center gap-2">
                <span className="font-caslon text-xl font-bold text-[#111111]">{storeConfig?.identity?.name || 'Your Store'}</span>
              </div>
              <button onClick={() => setIsMenuOpen(false)} className="w-10 h-10 flex items-center justify-center text-[#555555]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-1">
              <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">dashboard</span>
                <span className="font-semibold">Dashboard</span>
              </Link>
              <Link to="/admin/products" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">inventory_2</span>
                <span className="font-semibold">Products</span>
              </Link>
              <Link to="/admin/categories" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">category</span>
                <span className="font-semibold">Categories</span>
              </Link>
              <Link to="/admin/collections" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">auto_awesome_motion</span>
                <span className="font-semibold">Collections</span>
              </Link>
              <Link to="/admin/coupons" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">loyalty</span>
                <span className="font-semibold">Coupons &amp; Vouchers</span>
              </Link>
              <Link to="/admin/site-content" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">edit_document</span>
                <span className="font-semibold">Site Content</span>
              </Link>
              <Link to="/admin/orders" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">receipt_long</span>
                <span className="font-semibold">Orders</span>
              </Link>
              <Link to="/admin/customers" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">person_pin</span>
                <span className="font-semibold">Customers</span>
              </Link>
              <Link to="/admin/reviews" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">reviews</span>
                <span className="font-semibold">Customer Reviews</span>
              </Link>
              <div className="h-px bg-[#EAEAEA] my-2 mx-4"></div>
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#111111] hover:bg-[#F4F2EE] transition-colors font-blanka">
                <span className="material-symbols-outlined text-[#8B5A2B]">storefront</span>
                <span className="font-semibold">View Storefront</span>
              </Link>
              <div className="h-px bg-[#EAEAEA] my-2 mx-4"></div>
              <button onClick={handleLogout} className="px-4 py-3 rounded-lg flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer font-blanka">
                <span className="material-symbols-outlined">logout</span>
                <span className="font-semibold">Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* MAIN SCROLLABLE CONTENT */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-24 lg:pb-12 bg-[#F8F8F7] px-4 sm:px-6 lg:px-8 print:pt-0 print:pb-0 print:px-0 print:bg-white">
        <div className="w-full max-w-[1680px] mx-auto flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-white/95 backdrop-blur-xl border-t border-[#EAEAEA] shadow-[0_-2px_12px_rgba(0,0,0,0.04)] print:hidden">
        <div className="flex items-center justify-around h-16 px-1 font-blanka">
          <Link to="/admin" className={`flex flex-col items-center justify-center gap-0.5 min-w-[55px] min-h-[44px] transition-colors ${currentPath === '/admin' ? 'text-[#8B5A2B] font-bold' : 'text-[#666666] hover:text-[#111111]'}`}>
            <span className="material-symbols-outlined text-[20px]">dashboard</span>
            <span className="text-[9px] uppercase tracking-wider">Home</span>
            {currentPath === '/admin' && <span className="w-1 h-1 rounded-full bg-[#8B5A2B] mt-0.5"></span>}
          </Link>
          <Link to="/admin/products" className={`flex flex-col items-center justify-center gap-0.5 min-w-[55px] min-h-[44px] transition-colors ${currentPath.includes('/admin/products') ? 'text-[#8B5A2B] font-bold' : 'text-[#666666] hover:text-[#111111]'}`}>
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            <span className="text-[9px] uppercase tracking-wider">Watches</span>
            {currentPath.includes('/admin/products') && <span className="w-1 h-1 rounded-full bg-[#8B5A2B] mt-0.5"></span>}
          </Link>
          <Link to="/admin/categories" className={`flex flex-col items-center justify-center gap-0.5 min-w-[55px] min-h-[44px] transition-colors ${currentPath.includes('/admin/categories') ? 'text-[#8B5A2B] font-bold' : 'text-[#666666] hover:text-[#111111]'}`}>
            <span className="material-symbols-outlined text-[20px]">category</span>
            <span className="text-[9px] uppercase tracking-wider">Categories</span>
            {currentPath.includes('/admin/categories') && <span className="w-1 h-1 rounded-full bg-[#8B5A2B] mt-0.5"></span>}
          </Link>
          <Link to="/admin/collections" className={`flex flex-col items-center justify-center gap-0.5 min-w-[55px] min-h-[44px] transition-colors ${currentPath.includes('/admin/collections') ? 'text-[#8B5A2B] font-bold' : 'text-[#666666] hover:text-[#111111]'}`}>
            <span className="material-symbols-outlined text-[20px]">auto_awesome_motion</span>
            <span className="text-[9px] uppercase tracking-wider">Collections</span>
            {currentPath.includes('/admin/collections') && <span className="w-1 h-1 rounded-full bg-[#8B5A2B] mt-0.5"></span>}
          </Link>
          <Link to="/admin/orders" className={`flex flex-col items-center justify-center gap-0.5 min-w-[55px] min-h-[44px] transition-colors ${currentPath.includes('/admin/orders') ? 'text-[#8B5A2B] font-bold' : 'text-[#666666] hover:text-[#111111]'}`}>
            <span className="material-symbols-outlined text-[20px]">receipt_long</span>
            <span className="text-[9px] uppercase tracking-wider">Orders</span>
            {currentPath.includes('/admin/orders') && <span className="w-1 h-1 rounded-full bg-[#8B5A2B] mt-0.5"></span>}
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default AdminLayout;
