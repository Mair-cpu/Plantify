import { Outlet } from 'react-router';
import { CartDrawer } from '../../features/cart/CartDrawer';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

/**
 * Primary application shell with sticky header, main landmark, cart drawer, and footer.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-clip bg-bg-base text-text-primary">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
