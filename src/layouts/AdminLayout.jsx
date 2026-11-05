import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminAlerts } from '../hooks/useAdminAlerts';
import { useStoreConfig } from '../context/StoreConfigContext';
import toast from 'react-hot-toast';

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { logout } = useAuth();
  const { storeConfig } = useStoreConfig();

  const storeName = storeConfig?.identity?.name || 'AL SULTAN';
  const originCity = storeConfig?.identity?.originCity || 'DUBAI';
  const storeLogo = storeConfig?.identity?.logoUrl || '/logo.png';

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [filterTab, setFilterTab] = useState('unread'); // 'unread' or 'all'

  const notificationsRef = useRef(null);
  const profileRef = useRef(null);

  const rawAlerts = useAdminAlerts();

  // Persistent tracking in localStorage
  const [readAlertIds, setReadAlertIds] = useState(() => {
    try {
      const saved = localStorage.getItem('al_sultan_admin_read_alerts');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [dismissedAlertIds, setDismissedAlertIds] = useState(() => {
    try {
      const saved = localStorage.getItem('al_sultan_admin_dismissed_alerts');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    if (isNotificationsOpen || isProfileOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isNotificationsOpen, isProfileOpen]);

  // Filter alerts based on persistent status
  const activeAlerts = rawAlerts.filter(a => !dismissedAlertIds.has(a.id));
  const unreadAlerts = activeAlerts.filter(a => !readAlertIds.has(a.id));
  const unreadCount = unreadAlerts.length;

  const displayedAlerts = filterTab === 'unread' ? unreadAlerts : activeAlerts;

  const markAlertAsRead = (id) => {
    setReadAlertIds(prev => {
      const updated = new Set(prev);
      updated.add(id);
      try {
        localStorage.setItem('al_sultan_admin_read_alerts', JSON.stringify(Array.from(updated)));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const dismissAlert = (id, e) => {
    if (e) e.stopPropagation();
    setDismissedAlertIds(prev => {
      const updated = new Set(prev);
      updated.add(id);
      try {
        localStorage.setItem('al_sultan_admin_dismissed_alerts', JSON.stringify(Array.from(updated)));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleMarkAllRead = () => {
    const allActiveIds = activeAlerts.map(a => a.id);
    const updated = new Set([...readAlertIds, ...allActiveIds]);
    setReadAlertIds(updated);
    try {
      localStorage.setItem('al_sultan_admin_read_alerts', JSON.stringify(Array.from(updated)));
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearAll = () => {
    const allActiveIds = activeAlerts.map(a => a.id);
    const updated = new Set([...dismissedAlertIds, ...allActiveIds]);
    setDismissedAlertIds(updated);
    try {
      localStorage.setItem('al_sultan_admin_dismissed_alerts', JSON.stringify(Array.from(updated)));
    } catch (e) {
      console.error(e);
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
    <div className="bg-[#FCF9F4] text-[#1c1c19] font-body text-sm min-h-screen flex flex-col antialiased">
      {/* TOP HEADER */}
      <header className="fixed top-0 inset-x-0 z-50 pt-safe bg-[#FAF7F2]/95 backdrop-blur-xl border-b border-[#D4AF37]/25 shadow-[0_1px_8px_rgba(45,36,36,0.04)] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Menu Button (Mobile & Tablet) */}
            <button 
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open Menu" 
              className="lg:hidden w-10 h-10 flex items-center justify-center text-[#1A1414] active:scale-95 transition-transform cursor-pointer" 
              type="button"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>
            
            {/* Royal Logo Crest */}
            <Link to="/admin" className="flex items-center gap-2.5">
              <img alt={`${storeName} Logo`} className="h-9 w-auto object-contain rounded shadow-sm" src={storeLogo} onError={(e) => { e.target.src = '/logo.png'; }} />
              <div className="flex flex-col text-left">
                <span className="font-headline text-[1.25rem] leading-none font-bold text-[#58111A] tracking-tight">{storeName}</span>
                <span className="text-[9px] font-bold text-[#C5A059] tracking-widest uppercase mt-0.5 font-label">Admin • {originCity}</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Bar */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5">
            <Link 
              to="/admin" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath === '/admin' 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">dashboard</span>
              <span>Dashboard</span>
            </Link>

            <Link 
              to="/admin/products" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/products') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">inventory_2</span>
              <span>Products</span>
            </Link>

            <Link 
              to="/admin/categories" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/categories') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">category</span>
              <span>Categories</span>
            </Link>

            <Link 
              to="/admin/orders" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/orders') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">receipt_long</span>
              <span>Orders</span>
            </Link>

            <Link 
              to="/admin/customers" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/customers') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">person_pin</span>
              <span>Customers</span>
            </Link>

            <Link 
              to="/admin/promotions" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/promotions') || currentPath.includes('/admin/storefront-settings')
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">campaign</span>
              <span>Promotions</span>
            </Link>

            <Link 
              to="/admin/reviews" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/reviews') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">reviews</span>
              <span>Reviews</span>
            </Link>

            <Link 
              to="/admin/store-settings" 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
                currentPath.includes('/admin/store-settings') 
                  ? 'bg-[#58111A] text-white shadow-xs' 
                  : 'text-[#6B5E5E] hover:text-[#58111A] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">palette</span>
              <span>Theme & Store</span>
            </Link>
          </nav>
          
          {/* Header Actions */}
          <div className="flex items-center gap-2">
            {/* View User Storefront Quick Button (Desktop & Mobile) */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider bg-white hover:bg-[#FAF7F2] text-[#58111A] border border-[#D4AF37]/40 shadow-2xs hover:border-[#58111A] hover:shadow-xs transition-all active:scale-95 cursor-pointer"
              title="Go to customer storefront (User side)"
            >
              <span className="material-symbols-outlined text-[17px] text-[#C5A059]">storefront</span>
              <span className="hidden sm:inline">View Store</span>
              <span className="material-symbols-outlined text-[13px] text-gray-400">arrow_outward</span>
            </Link>

            {/* Notifications Dropdown Container */}
            <div ref={notificationsRef} className="relative">
              <button 
                onClick={() => {
                  setIsNotificationsOpen(prev => !prev);
                  setIsProfileOpen(false);
                }}
                aria-label="Notifications" 
                className="w-10 h-10 relative flex items-center justify-center text-[#1A1414] hover:text-[#58111A] transition-colors rounded-full hover:bg-[#FAF7F2] active:scale-95 cursor-pointer" 
                type="button"
              >
                <span className="material-symbols-outlined text-[23px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#58111A] text-white text-[10px] font-bold flex items-center justify-center leading-none shadow-sm animate-in zoom-in-75 duration-200">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
              
              {/* Notifications Dropdown Tray */}
              {isNotificationsOpen && (
                <div className="absolute top-12 right-0 sm:-right-4 w-80 sm:w-96 bg-white border border-[#D4AF37]/35 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* Tray Header */}
                  <div className="px-4 py-3 bg-[#FAF7F2] border-b border-[#F4EFEB] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-headline text-sm font-bold text-[#58111A]">Operations Center</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#58111A]/10 text-[#58111A] text-[10px] font-bold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllRead} 
                          className="text-[11px] font-semibold text-[#58111A] hover:text-[#C5A059] transition-colors flex items-center gap-0.5 cursor-pointer"
                          title="Mark all as read"
                        >
                          <span className="material-symbols-outlined text-[15px]">done_all</span>
                          <span>Mark read</span>
                        </button>
                      )}
                      {activeAlerts.length > 0 && (
                        <button 
                          onClick={handleClearAll} 
                          className="text-[11px] font-semibold text-gray-500 hover:text-rose-700 transition-colors flex items-center gap-0.5 cursor-pointer"
                          title="Dismiss all alerts"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete_sweep</span>
                          <span>Clear</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filter Tabs */}
                  <div className="px-3 py-2 bg-white border-b border-[#F4EFEB] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFilterTab('unread')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        filterTab === 'unread'
                          ? 'bg-[#58111A] text-white shadow-xs'
                          : 'bg-[#FAF7F2] text-gray-600 hover:text-[#58111A]'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterTab('all')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        filterTab === 'all'
                          ? 'bg-[#58111A] text-white shadow-xs'
                          : 'bg-[#FAF7F2] text-gray-600 hover:text-[#58111A]'
                      }`}
                    >
                      All ({activeAlerts.length})
                    </button>
                  </div>

                  {/* Notification Items List */}
                  <div className="flex flex-col max-h-80 overflow-y-auto divide-y divide-[#F4EFEB]">
                    {displayedAlerts.length === 0 ? (
                      <div className="py-8 px-4 text-center flex flex-col items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mb-2">
                          <span className="material-symbols-outlined text-xl">check_circle</span>
                        </div>
                        <p className="text-xs font-bold text-[#1A1414]">
                          {filterTab === 'unread' ? 'All caught up!' : 'No operational alerts'}
                        </p>
                        <p className="text-[11px] text-[#6B5E5E] mt-0.5">
                          {filterTab === 'unread' 
                            ? 'No unread notifications requiring immediate attention.' 
                            : 'Your royal storefront is running smoothly.'}
                        </p>
                      </div>
                    ) : (
                      displayedAlerts.map(n => {
                        const isUnread = !readAlertIds.has(n.id);
                        return (
                          <div 
                            key={n.id} 
                            onClick={() => handleNotificationClick(n)}
                            className={`px-4 py-3 transition-colors flex items-start gap-3 cursor-pointer group ${
                              isUnread 
                                ? 'bg-[#FAF7F2]/80 hover:bg-[#FAF7F2]' 
                                : 'bg-white hover:bg-[#FAF7F2]/40 opacity-80'
                            }`}
                          >
                            {/* Type Icon Badge */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              n.type === 'order' 
                                ? 'bg-[#58111A]/10 text-[#58111A]' 
                                : 'bg-amber-100 text-amber-900'
                            }`}>
                              <span className="material-symbols-outlined text-[17px]">
                                {n.type === 'order' ? 'local_mall' : 'inventory_2'}
                              </span>
                            </div>

                            {/* Notification Copy */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <div className="flex items-center gap-1.5 truncate">
                                  {isUnread && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#58111A] shrink-0" />
                                  )}
                                  <span className={`font-headline text-xs truncate ${
                                    isUnread ? 'font-bold text-[#1A1414]' : 'font-medium text-gray-700'
                                  }`}>
                                    {n.title}
                                  </span>
                                </div>
                                <span className="text-[10px] text-[#C5A059] font-semibold shrink-0">{n.time}</span>
                              </div>
                              <p className="font-body text-[11px] text-[#6B5E5E] leading-relaxed line-clamp-2">{n.message}</p>
                            </div>

                            {/* Dismiss Button */}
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

                  {/* Tray Footer */}
                  <div className="px-4 py-2.5 bg-[#FAF7F2]/60 border-t border-[#F4EFEB] flex items-center justify-between text-[11px] text-[#6B5E5E]">
                    <span>Orders & Stock Watcher</span>
                    <Link
                      to="/admin/orders"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-[#58111A] hover:text-[#C5A059] font-bold transition-colors"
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
                className="w-8 h-8 rounded-full bg-[#58111A] border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shadow-sm ml-0.5 active:scale-95 transition-transform cursor-pointer"
                aria-label="Admin Profile"
              >
                <span className="material-symbols-outlined text-[17px]">person</span>
              </button>

              {/* Profile Dropdown */}
              {isProfileOpen && (
                <div className="absolute top-12 right-0 w-52 bg-white border border-[#D4AF37]/30 rounded-xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-[#F4EFEB]">
                    <span className="font-headline text-sm font-bold text-[#58111A]">Admin</span>
                    <span className="block text-[10px] text-gray-400 font-medium">Store Operations</span>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setIsProfileOpen(false)}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-[#58111A] hover:bg-[#FAF7F2] flex items-center justify-between transition-colors border-b border-[#F4EFEB]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#C5A059]">storefront</span>
                      <span>View Storefront</span>
                    </div>
                    <span className="material-symbols-outlined text-[14px] text-gray-400">arrow_outward</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-[#ba1a1a] hover:bg-[#FFDAD6]/30 flex items-center gap-2 transition-colors mt-1 cursor-pointer"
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
            className="fixed inset-0 bg-[#1A1414]/40 backdrop-blur-sm z-[60] transition-opacity"
            onClick={() => setIsMenuOpen(false)}
          ></div>
          <div className="fixed top-0 left-0 bottom-0 w-3/4 max-w-sm bg-[#FAF7F2] z-[70] shadow-2xl flex flex-col transform transition-transform duration-300">
            <div className="h-20 px-4 flex items-center justify-between border-b border-[#D4AF37]/20">
              <span className="font-headline text-lg font-bold text-[#58111A]">Menu</span>
              <button onClick={() => setIsMenuOpen(false)} className="w-10 h-10 flex items-center justify-center text-[#6B5E5E]">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-1">
              <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">dashboard</span>
                <span className="font-bold">Dashboard</span>
              </Link>
              <Link to="/admin/products" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">inventory_2</span>
                <span className="font-bold">Products</span>
              </Link>
              <Link to="/admin/categories" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">category</span>
                <span className="font-bold">Categories</span>
              </Link>
              <Link to="/admin/promotions" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">campaign</span>
                <span className="font-bold">Banners & Promotions</span>
              </Link>
              <Link to="/admin/reviews" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">reviews</span>
                <span className="font-bold">Customer Reviews</span>
              </Link>
              <Link to="/admin/store-settings" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">palette</span>
                <span className="font-bold">Theme & Store Setup</span>
              </Link>
              <Link to="/admin/orders" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">receipt_long</span>
                <span className="font-bold">Orders</span>
              </Link>
              <Link to="/admin/customers" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">person_pin</span>
                <span className="font-bold">Customers</span>
              </Link>
              <div className="h-px bg-[#D4AF37]/20 my-2 mx-4"></div>
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#1A1414] hover:bg-[#EBE8E3] transition-colors">
                <span className="material-symbols-outlined text-[#C5A059]">storefront</span>
                <span className="font-bold">View Storefront</span>
              </Link>
              <div className="h-px bg-[#D4AF37]/20 my-2 mx-4"></div>
              <button onClick={handleLogout} className="px-4 py-3 rounded-lg flex items-center gap-3 text-[#ba1a1a] hover:bg-[#FFDAD6]/30 transition-colors text-left cursor-pointer">
                <span className="material-symbols-outlined">logout</span>
                <span className="font-bold">Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* MAIN SCROLLABLE CONTENT */}
      <main className="flex-1 flex flex-col relative w-full pt-20 pb-24 lg:pb-12 bg-[#FCF9F4] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
          <Outlet />
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-[#FAF7F2]/95 backdrop-blur-xl border-t border-[#D4AF37]/25 shadow-[0_-2px_12px_rgba(45,36,36,0.06)]">
        <div className="flex items-center justify-around h-16 px-1">
          <Link to="/admin" className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[44px] transition-colors ${currentPath === '/admin' ? 'text-[#58111A] font-semibold' : 'text-[#6B5E5E] hover:text-[#58111A]'}`}>
            <span className="material-symbols-outlined text-[21px]">dashboard</span>
            <span className="text-[9px] uppercase font-bold tracking-wider font-label">Dashboard</span>
            <span className="text-[8px] font-headline text-[#C5A059] -mt-0.5 leading-none">الرئيسية</span>
            {currentPath === '/admin' && <span className="w-1 h-1 rounded-full bg-[#58111A] mt-0.5"></span>}
          </Link>
          
          <Link to="/admin/products" className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[44px] transition-colors ${currentPath.includes('/admin/products') ? 'text-[#58111A] font-semibold' : 'text-[#6B5E5E] hover:text-[#58111A]'}`}>
            <span className="material-symbols-outlined text-[21px]">inventory_2</span>
            <span className="text-[9px] uppercase font-bold tracking-wider font-label">Products</span>
            <span className="text-[8px] font-headline text-[#6B5E5E] -mt-0.5 leading-none">المنتجات</span>
            {currentPath.includes('/admin/products') && <span className="w-1 h-1 rounded-full bg-[#58111A] mt-0.5"></span>}
          </Link>

          <Link to="/admin/categories" className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[44px] transition-colors ${currentPath.includes('/admin/categories') ? 'text-[#58111A] font-semibold' : 'text-[#6B5E5E] hover:text-[#58111A]'}`}>
            <span className="material-symbols-outlined text-[21px]">category</span>
            <span className="text-[9px] uppercase font-bold tracking-wider font-label">Categories</span>
            <span className="text-[8px] font-headline text-[#6B5E5E] -mt-0.5 leading-none">الأقسام</span>
            {currentPath.includes('/admin/categories') && <span className="w-1 h-1 rounded-full bg-[#58111A] mt-0.5"></span>}
          </Link>

          <Link to="/admin/orders" className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[44px] transition-colors ${currentPath.includes('/admin/orders') ? 'text-[#58111A] font-semibold' : 'text-[#6B5E5E] hover:text-[#58111A]'}`}>
            <span className="material-symbols-outlined text-[21px]">receipt_long</span>
            <span className="text-[9px] uppercase font-bold tracking-wider font-label">Orders</span>
            <span className="text-[8px] font-headline text-[#6B5E5E] -mt-0.5 leading-none">الطلبات</span>
            {currentPath.includes('/admin/orders') && <span className="w-1 h-1 rounded-full bg-[#58111A] mt-0.5"></span>}
          </Link>

          <Link to="/admin/customers" className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] min-h-[44px] transition-colors ${currentPath.includes('/admin/customers') ? 'text-[#58111A] font-semibold' : 'text-[#6B5E5E] hover:text-[#58111A]'}`}>
            <span className="material-symbols-outlined text-[21px]">person_pin</span>
            <span className="text-[9px] uppercase font-bold tracking-wider font-label">Customers</span>
            <span className="text-[8px] font-headline text-[#6B5E5E] -mt-0.5 leading-none">العملاء</span>
            {currentPath.includes('/admin/customers') && <span className="w-1 h-1 rounded-full bg-[#58111A] mt-0.5"></span>}
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default AdminLayout;
