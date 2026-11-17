import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LocalizationProvider } from './context/LocalizationContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from 'react-hot-toast';

// Layouts
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';

// Customer Pages
import Home from './pages/customer/Home';
import Collections from './pages/customer/Collections';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Login from './pages/customer/Login';
import Signup from './pages/customer/Signup';
import Wishlist from './pages/customer/Wishlist';
import ProfileEdit from './pages/customer/ProfileEdit';
import OrderHistory from './pages/customer/OrderHistory';
import OrderSuccess from './pages/customer/OrderSuccess';
import Addresses from './pages/customer/Addresses';
import Account from './pages/customer/Account';
import Team from './pages/customer/Team';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import ProductEdit from './pages/admin/ProductEdit';
import Categories from './pages/admin/Categories';
import CollectionsAdmin from './pages/admin/CollectionsAdmin';
import Customers from './pages/admin/Customers';
import OrderDetail from './pages/admin/OrderDetail';
import Orders from './pages/admin/Orders';
import Products from './pages/admin/Products';
import Reviews from './pages/admin/Reviews';
import SiteContentAdmin from './pages/admin/SiteContentAdmin';
import AdminLogin from './pages/admin/Login';
import { StoreConfigProvider } from './context/StoreConfigContext';

function App() {
  return (
    <StoreConfigProvider>
      <LocalizationProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
            <Router>
            <ScrollToTop />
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
                <Route path="/admin/site-content" element={<SiteContentAdmin />} />
                <Route path="/admin/content" element={<Navigate to="/admin/site-content" replace />} />
                <Route path="/admin/brand" element={<Navigate to="/admin/site-content" replace />} />
                <Route path="/admin/promotions" element={<Navigate to="/admin/collections" replace />} />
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
