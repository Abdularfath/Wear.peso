import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LocalizationProvider } from './context/LocalizationContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from 'react-hot-toast';
import { StoreConfigProvider } from './context/StoreConfigContext';

// Layouts
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

// Core Primary Storefront Entry (Synchronous for Instant LCP/FCP)
import Home from './pages/customer/Home';

// Lazy-Loaded Customer Pages (Code-Split)
const Collections = lazy(() => import('./pages/customer/Collections'));
const ProductDetail = lazy(() => import('./pages/customer/ProductDetail'));
const Cart = lazy(() => import('./pages/customer/Cart'));
const Checkout = lazy(() => import('./pages/customer/Checkout'));
const Login = lazy(() => import('./pages/customer/Login'));
const Signup = lazy(() => import('./pages/customer/Signup'));
const Wishlist = lazy(() => import('./pages/customer/Wishlist'));
const ProfileEdit = lazy(() => import('./pages/customer/ProfileEdit'));
const OrderHistory = lazy(() => import('./pages/customer/OrderHistory'));
const OrderSuccess = lazy(() => import('./pages/customer/OrderSuccess'));
const Addresses = lazy(() => import('./pages/customer/Addresses'));
const Account = lazy(() => import('./pages/customer/Account'));
const Team = lazy(() => import('./pages/customer/Team'));

// Lazy-Loaded Admin Pages (Code-Split to Isolate Storefront Bundle)
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ProductEdit = lazy(() => import('./pages/admin/ProductEdit'));
const Categories = lazy(() => import('./pages/admin/Categories'));
const CollectionsAdmin = lazy(() => import('./pages/admin/CollectionsAdmin'));
const Customers = lazy(() => import('./pages/admin/Customers'));
const OrderDetail = lazy(() => import('./pages/admin/OrderDetail'));
const Orders = lazy(() => import('./pages/admin/Orders'));
const Products = lazy(() => import('./pages/admin/Products'));
const Reviews = lazy(() => import('./pages/admin/Reviews'));
const SiteContentAdmin = lazy(() => import('./pages/admin/SiteContentAdmin'));
const Coupons = lazy(() => import('./pages/admin/Coupons'));
const AdminLogin = lazy(() => import('./pages/admin/Login'));

const HorologicalSuspenseLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center bg-[#FAF8F5]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-9 h-9 border-2 border-[#111827] border-t-[#C5A880] rounded-full animate-spin"></div>
      <span className="text-[#8B5A2B] font-blanka text-[10px] uppercase tracking-widest font-semibold">Calibrating Atelier Registry...</span>
    </div>
  </div>
);

function App() {
  return (
    <StoreConfigProvider>
      <LocalizationProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
            <Router>
            <ScrollToTop />
            <Suspense fallback={<HorologicalSuspenseLoader />}>
              <Routes>
                {/* Customer Portal */}
                <Route element={<CustomerLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/team" element={<Team />} />
                  <Route path="/about" element={<Team />} />
                  {/* Legacy routes redirected to collections */}
                  <Route path="/concierge" element={<Navigate to="/collections" replace />} />
                  <Route path="/gift-box" element={<Navigate to="/collections" replace />} />
                  <Route path="/account/orders/:id" element={<OrderSuccess />} />

                  {/* Protected Customer Routes */}
                  <Route element={<ProtectedRoute />}>
                    <Route path="/account" element={<Account />} />
                    <Route path="/account/profile" element={<ProfileEdit />} />
                    <Route path="/profile-edit" element={<Navigate to="/account/profile" replace />} />
                    <Route path="/account/orders" element={<OrderHistory />} />
                    <Route path="/account/addresses" element={<Addresses />} />
                  </Route>
                </Route>
                
                {/* Store Operations Admin Portal Without Layout */}
                <Route path="/admin/login" element={<AdminLogin />} />
                
                {/* Store Operations Admin Portal With Layout (Protected) */}
                <Route element={<ProtectedRoute requiredRole={['admin', 'store_admin']} />}>
                  <Route element={<AdminLayout />}>
                    <Route path="/admin" element={<Dashboard />} />
                    <Route path="/admin/products" element={<Products />} />
                    <Route path="/admin/products/edit/:id?" element={<ProductEdit />} />
                    <Route path="/admin/categories" element={<Categories />} />
                    <Route path="/admin/collections" element={<CollectionsAdmin />} />
                    <Route path="/admin/coupons" element={<Coupons />} />
                    <Route path="/admin/site-content" element={<SiteContentAdmin />} />
                    <Route path="/admin/content" element={<Navigate to="/admin/site-content" replace />} />
                    <Route path="/admin/brand" element={<Navigate to="/admin/site-content" replace />} />
                    <Route path="/admin/promotions" element={<Navigate to="/admin/coupons" replace />} />
                    <Route path="/admin/store-settings" element={<Navigate to="/admin/site-content" replace />} />
                    <Route path="/admin/theme-studio" element={<Navigate to="/admin/site-content" replace />} />
                    <Route path="/admin/storefront-settings" element={<Navigate to="/admin/site-content" replace />} />
                    <Route path="/admin/reviews" element={<Reviews />} />
                    <Route path="/admin/customers" element={<Customers />} />
                    <Route path="/admin/orders" element={<Orders />} />
                    <Route path="/admin/orders/:id" element={<OrderDetail />} />
                  </Route>
                </Route>

                {/* Legacy Super Admin studio paths safely rerouted to Store Operations Admin */}
                <Route path="/master-login" element={<Navigate to="/admin/login" replace />} />
                <Route path="/master-template" element={<Navigate to="/admin" replace />} />
                <Route path="/master-studio" element={<Navigate to="/admin" replace />} />
                <Route path="/template-portal" element={<Navigate to="/admin" replace />} />
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Router>
        </WishlistProvider>
      </CartProvider>
      <Toaster 
        position="top-center" 
        containerStyle={{
          top: 90,
          zIndex: 99999
        }}
        toastOptions={{
          duration: 4000
        }}
      />
    </AuthProvider>
    </LocalizationProvider>
    </StoreConfigProvider>
  );
}

export default App;
