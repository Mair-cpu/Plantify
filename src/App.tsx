import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './components/layout';
import { AuthProvider } from './features/auth/AuthProvider';
import { CartProvider } from './features/cart/CartProvider';
import { AdminRoute } from './routes/AdminRoute';

const LandingPage = lazy(() => import('./pages/landing/LandingPage'));
const StorePage = lazy(() => import('./pages/store/StorePage'));
const ProductDetailPage = lazy(() => import('./pages/store/ProductDetailPage'));
const DetectPage = lazy(() => import('./pages/detect/DetectPage'));
const CheckoutPage = lazy(() => import('./pages/checkout/CheckoutPage'));
const PrivacyPage = lazy(() => import('./pages/legal/PrivacyPage'));
const ContactPage = lazy(() => import('./pages/contact/ContactPage'));
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-16 text-text-muted"
    >
      Loading Plantify…
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="store" element={<StorePage />} />
                <Route path="store/:productId" element={<ProductDetailPage />} />
                <Route path="detect" element={<DetectPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="admin/login" element={<AdminLoginPage />} />

                {/* Legacy customer-auth paths redirect cleanly now that shopping is guest-first */}
                <Route path="signin" element={<Navigate to="/admin/login" replace />} />
                <Route path="account" element={<Navigate to="/store" replace />} />

                <Route element={<AdminRoute />}>
                  <Route path="admin" element={<AdminPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
