import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router';
import { AuthProvider } from './lib/auth';
import { CatalogProvider } from './lib/CatalogContext';
import { WishlistProvider } from './lib/wishlist';
import { BagProvider } from './lib/bag';
import { trackSessionVisit } from './lib/analytics';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { BundlesPage } from './pages/BundlesPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { AboutPage, ContactPage, FaqPage, LegalPage } from './pages/StaticPages';
import {
  ForgotPasswordPage,
  LoginPage,
  ResetPasswordPage,
  SignUpPage,
} from './pages/account/AuthPages';
import {
  AccountPage,
  LibraryPage,
  MyReviewsPage,
  OrdersPage,
  WishlistPage,
} from './pages/account/AccountPages';
import {
  AdminAnalyticsPage,
  AdminCustomersPage,
  AdminDashboardPage,
  AdminOrdersPage,
} from './pages/admin/AdminOverviewPages';
import {
  AdminBooksPage,
  AdminCategoriesPage,
  AdminCouponsPage,
  AdminGenresPage,
  AdminReviewsPage,
} from './pages/admin/AdminCatalogPages';
import {
  AdminHomepagePage,
  AdminSettingsPage,
  AdminSubscribersPage,
} from './pages/admin/AdminSitePages';

function VisitTracker() {
  const location = useLocation();
  useEffect(() => {
    if (!location.pathname.startsWith('/admin')) {
      void trackSessionVisit();
    }
  }, [location.pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <VisitTracker />
      <AuthProvider>
        <CatalogProvider>
          <WishlistProvider>
            <BagProvider>
              <Routes>
                {/* Admin Routes (separate protected layout) */}
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/books" element={<AdminBooksPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/genres" element={<AdminGenresPage />} />
                <Route path="/admin/orders" element={<AdminOrdersPage />} />
                <Route path="/admin/customers" element={<AdminCustomersPage />} />
                <Route path="/admin/coupons" element={<AdminCouponsPage />} />
                <Route path="/admin/reviews" element={<AdminReviewsPage />} />
                <Route path="/admin/homepage" element={<AdminHomepagePage />} />
                <Route path="/admin/subscribers" element={<AdminSubscribersPage />} />
                <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />

                {/* Public & Customer Routes */}
                <Route
                  path="*"
                  element={
                    <Layout>
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/books" element={<ShopPage mode="all" />} />
                        <Route path="/category/:slug" element={<ShopPage mode="category" />} />
                        <Route path="/genre/:slug" element={<ShopPage mode="genre" />} />
                        <Route path="/bestsellers" element={<ShopPage mode="bestsellers" />} />
                        <Route path="/new-releases" element={<ShopPage mode="new" />} />
                        <Route path="/free-books" element={<ShopPage mode="free" />} />
                        <Route path="/bundles" element={<BundlesPage />} />
                        <Route path="/book/:slug" element={<BookDetailPage />} />

                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/faq" element={<FaqPage />} />
                        <Route path="/privacy" element={<LegalPage kind="privacy" />} />
                        <Route path="/terms" element={<LegalPage kind="terms" />} />
                        <Route path="/refund-policy" element={<LegalPage kind="refund" />} />

                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/signup" element={<SignUpPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route path="/reset-password" element={<ResetPasswordPage />} />
                        <Route path="/wishlist" element={<WishlistPage />} />

                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/account/library" element={<LibraryPage />} />
                        <Route path="/account/orders" element={<OrdersPage />} />
                        <Route path="/account/wishlist" element={<WishlistPage insideAccount />} />
                        <Route path="/account/reviews" element={<MyReviewsPage />} />
                      </Routes>
                    </Layout>
                  }
                />
              </Routes>
            </BagProvider>
          </WishlistProvider>
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
