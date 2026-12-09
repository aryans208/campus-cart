import { Routes, Route } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import ProtectedRoute, { GuestRoute } from '../components/layout/ProtectedRoute';
import Home from '../pages/Home';
import Browse from '../pages/Browse';
import ProductDetails from '../pages/ProductDetails';
import { Login, Register } from '../pages/Auth';
import { CreateListing, EditListing } from '../pages/Listing';
import Wishlist from '../pages/Wishlist';
import Dashboard from '../pages/Dashboard';
import SellerProfile from '../pages/SellerProfile';
import NotFound from '../pages/NotFound';

// Authentication comes first: the login/sign-up screen is the only thing a guest can see.
// Every marketplace page sits behind ProtectedRoute; guests are sent to /login and,
// after logging in, returned to the page they originally asked for.
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="browse" element={<Browse />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="sellers/:id" element={<SellerProfile />} />
          <Route path="sell" element={<CreateListing />} />
          <Route path="sell/:id/edit" element={<EditListing />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
